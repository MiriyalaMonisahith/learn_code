import { JSDOM } from "jsdom";
import { computeCssProperty } from "@/lib/evaluators/css-helper";
import { LAB_REACT_SOURCE } from "@/lib/evaluators/dom-runtime";
import { transpileModuleCode } from "@/lib/evaluators/js";
import type {
  AssertionResult,
  DomTestContext,
  DomTestSpec,
  EvaluationResult,
  FileMap,
  LogEntry,
} from "@/types/curriculum";

function formatArg(a: unknown): string {
  if (typeof a === "string") return a;
  try {
    return JSON.stringify(a);
  } catch {
    return String(a);
  }
}

export interface DomEvalOptions {
  isTs?: boolean;
  customFetch?: (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown>; text: () => Promise<string> }>;
}

export async function createJsdomEnvironment(
  files: FileMap,
  options: DomEvalOptions = {}
): Promise<{
  dom: JSDOM;
  ctx: DomTestContext;
  logs: LogEntry[];
  runtimeError?: string;
}> {
  const html = files["index.html"] ?? "<div id='app'></div>";
  const css = files["styles.css"] ?? "";
  const rawScript =
    files["app.tsx"] ?? files["app.ts"] ?? files["app.js"] ?? "";

  const isFullHtml = /<!doctype|<html/i.test(html);
  const fullHtml = isFullHtml
    ? html
    : `<!DOCTYPE html><html><head><style>${css}</style></head><body>${html}</body></html>`;

  const dom = new JSDOM(fullHtml, {
    url: "http://localhost:3000/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });

  const logs: LogEntry[] = [];
  let viewportWidth = 1024;
  let mockRoutes: Record<
    string,
    { status?: number; ok?: boolean; body: unknown; delayMs?: number }
  > = {};

  const win = dom.window as unknown as Record<string, unknown>;
  win.console = {
    log: (...args: unknown[]) =>
      logs.push({ level: "log", message: args.map(formatArg).join(" ") }),
    warn: (...args: unknown[]) =>
      logs.push({ level: "warn", message: args.map(formatArg).join(" ") }),
    error: (...args: unknown[]) =>
      logs.push({ level: "error", message: args.map(formatArg).join(" ") }),
  };

  win.fetch = async (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ) => {
    const u = String(url);
    if (u in mockRoutes) {
      const r = mockRoutes[u];
      if (r.delayMs) {
        await new Promise((resolve) => setTimeout(resolve, r.delayMs));
      }
      const status = r.status ?? 200;
      const ok = r.ok ?? (status >= 200 && status < 300);
      return {
        ok,
        status,
        statusText: ok ? "OK" : "Error",
        async json() {
          return r.body;
        },
        async text() {
          return typeof r.body === "string" ? r.body : JSON.stringify(r.body);
        },
      };
    }
    if (options.customFetch) {
      return options.customFetch(u, init);
    }
    throw new Error(`No mock fetch route registered for ${u}`);
  };

  // Inject LabReact and CommonJS shim
  dom.window.eval(LAB_REACT_SOURCE);
  dom.window.eval(`
    var module = { exports: {} };
    var exports = module.exports;
    function require(id) {
      return window.__labRequire ? window.__labRequire(id) : {};
    }
  `);

  let runtimeError: string | undefined;
  if (rawScript.trim().length > 0) {
    try {
      const isTs =
        options.isTs ||
        Boolean(files["app.tsx"] !== undefined || files["app.ts"] !== undefined);
      const jsCode = transpileModuleCode(rawScript, isTs);
      dom.window.eval(jsCode);
    } catch (err) {
      runtimeError = err instanceof Error ? err.message : String(err);
      logs.push({ level: "error", message: runtimeError });
    }
  }

  const doc = dom.window.document;
  const ctx: DomTestContext = {
    document: doc,
    window: dom.window as unknown as Window,
    query: (sel) => doc.querySelector(sel),
    queryAll: (sel) => Array.from(doc.querySelectorAll(sel)),
    text: (sel) => (doc.querySelector(sel)?.textContent ?? "").trim(),
    exists: (sel) => doc.querySelector(sel) !== null,
    count: (sel) => doc.querySelectorAll(sel).length,
    style: (sel, prop) => {
      const el = doc.querySelector(sel);
      if (!el) return "";
      const parsedVal = computeCssProperty(css, el, prop, viewportWidth);
      if (parsedVal) return parsedVal;
      const cs = dom.window.getComputedStyle(el);
      const kebab = prop.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
      return cs.getPropertyValue(kebab) || "";
    },
    setViewport: (w) => {
      viewportWidth = w;
    },
    type: (sel, value) => {
      const el = doc.querySelector(sel) as
        | HTMLInputElement
        | HTMLTextAreaElement
        | null;
      if (!el) throw new Error(`Element not found: ${sel}`);
      el.value = value;
      el.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
      el.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    },
    select: (sel, value) => {
      const el = doc.querySelector(sel) as HTMLSelectElement | null;
      if (!el) throw new Error(`Select not found: ${sel}`);
      el.value = value;
      el.dispatchEvent(new dom.window.Event("change", { bubbles: true }));
    },
    click: (sel) => {
      const el = doc.querySelector(sel) as HTMLElement | null;
      if (!el) throw new Error(`Element not found: ${sel}`);
      el.click();
    },
    submit: (sel) => {
      const el = doc.querySelector(sel) as HTMLFormElement | null;
      if (!el) throw new Error(`Form not found: ${sel}`);
      el.dispatchEvent(
        new dom.window.Event("submit", { bubbles: true, cancelable: true })
      );
    },
    wait: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    localStorage: dom.window.localStorage,
    setFetchRoutes: (routes) => {
      mockRoutes = routes;
    },
    expect: (passed, expected, actual) => ({ passed, expected, actual }),
  };

  return { dom, ctx, logs, runtimeError };
}

export async function evaluateDomStep(
  files: FileMap,
  tests: DomTestSpec[],
  options: DomEvalOptions = {}
): Promise<EvaluationResult> {
  const started = Date.now();
  const { dom, ctx, logs, runtimeError } = await createJsdomEnvironment(
    files,
    options
  );

  try {
    if (runtimeError) {
      return {
        passed: false,
        assertions: tests.map((t) => ({
          id: t.id,
          label: t.label,
          passed: false,
          expected: "DOM & script load without runtime error",
          actual: runtimeError,
          error: runtimeError,
        })),
        logs,
        runtimeError,
        durationMs: Date.now() - started,
      };
    }

    const assertions: AssertionResult[] = [];
    for (const test of tests) {
      try {
        const outcome = await test.fn(ctx);
        assertions.push({
          id: test.id,
          label: test.label,
          passed: outcome.passed,
          expected: outcome.expected,
          actual: outcome.actual,
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        assertions.push({
          id: test.id,
          label: test.label,
          passed: false,
          expected: "Assertion completes without error",
          actual: msg,
          error: msg,
        });
      }
    }

    return {
      passed: assertions.length > 0 && assertions.every((a) => a.passed),
      assertions,
      logs,
      durationMs: Date.now() - started,
    };
  } finally {
    dom.window.close();
  }
}
