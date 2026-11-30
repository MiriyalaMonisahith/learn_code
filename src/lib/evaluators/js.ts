import vm from "node:vm";
import ts from "typescript";
import type {
  AssertionResult,
  EvaluationResult,
  HttpExchange,
  JsTestContext,
  JsTestSpec,
  LogEntry,
} from "@/types/curriculum";

interface RouteEntry {
  method: string;
  pattern: string;
  paramNames: string[];
  regex: RegExp;
  handlers: Array<(...args: unknown[]) => unknown>;
}

interface MiddlewareEntry {
  prefix: string;
  isErrorHandler: boolean;
  fn: (...args: unknown[]) => unknown;
}

export interface SimulatedExpressApp {
  use: (...args: unknown[]) => SimulatedExpressApp;
  get: (path: string, ...handlers: Array<(...args: unknown[]) => unknown>) => SimulatedExpressApp;
  post: (path: string, ...handlers: Array<(...args: unknown[]) => unknown>) => SimulatedExpressApp;
  put: (path: string, ...handlers: Array<(...args: unknown[]) => unknown>) => SimulatedExpressApp;
  patch: (path: string, ...handlers: Array<(...args: unknown[]) => unknown>) => SimulatedExpressApp;
  delete: (path: string, ...handlers: Array<(...args: unknown[]) => unknown>) => SimulatedExpressApp;
  handle: (
    method: string,
    url: string,
    options?: { headers?: Record<string, string>; body?: unknown }
  ) => Promise<HttpExchange>;
}

function compileRoutePattern(pattern: string): {
  regex: RegExp;
  paramNames: string[];
} {
  const paramNames: string[] = [];
  const escaped = pattern
    .split("/")
    .map((segment) => {
      if (segment.startsWith(":")) {
        paramNames.push(segment.slice(1));
        return "([^/]+)";
      }
      return segment.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    })
    .join("/");
  return {
    regex: new RegExp(`^${escaped}/?$`),
    paramNames,
  };
}

export function createSimulatedExpress(): (() => SimulatedExpressApp) & {
  json: () => (req: unknown, res: unknown, next: () => void) => void;
} {
  function expressFactory(): SimulatedExpressApp {
    const routes: RouteEntry[] = [];
    const middlewares: MiddlewareEntry[] = [];

    const app: SimulatedExpressApp = {
      use(...args: unknown[]) {
        let prefix = "/";
        let fns: unknown[] = args;
        if (typeof args[0] === "string") {
          prefix = args[0];
          fns = args.slice(1);
        }
        for (const fn of fns) {
          if (typeof fn === "function") {
            middlewares.push({
              prefix,
              isErrorHandler: fn.length === 4,
              fn: fn as (...a: unknown[]) => unknown,
            });
          }
        }
        return app;
      },

      get(path: string, ...handlers) {
        const { regex, paramNames } = compileRoutePattern(path);
        routes.push({ method: "GET", pattern: path, regex, paramNames, handlers });
        return app;
      },
      post(path: string, ...handlers) {
        const { regex, paramNames } = compileRoutePattern(path);
        routes.push({ method: "POST", pattern: path, regex, paramNames, handlers });
        return app;
      },
      put(path: string, ...handlers) {
        const { regex, paramNames } = compileRoutePattern(path);
        routes.push({ method: "PUT", pattern: path, regex, paramNames, handlers });
        return app;
      },
      patch(path: string, ...handlers) {
        const { regex, paramNames } = compileRoutePattern(path);
        routes.push({ method: "PATCH", pattern: path, regex, paramNames, handlers });
        return app;
      },
      delete(path: string, ...handlers) {
        const { regex, paramNames } = compileRoutePattern(path);
        routes.push({ method: "DELETE", pattern: path, regex, paramNames, handlers });
        return app;
      },

      async handle(
        method: string,
        rawUrl: string,
        options?: { headers?: Record<string, string>; body?: unknown }
      ): Promise<HttpExchange> {
        const started = Date.now();
        const normalizedMethod = method.toUpperCase();
        const [pathname, queryString] = rawUrl.split("?");
        const cleanPath = pathname || "/";

        const query: Record<string, string> = {};
        if (queryString) {
          const sp = new URLSearchParams(queryString);
          for (const [k, v] of sp.entries()) {
            query[k] = v;
          }
        }

        const headers: Record<string, string> = {};
        if (options?.headers) {
          for (const [k, v] of Object.entries(options.headers)) {
            headers[k.toLowerCase()] = v;
          }
        }

        const req: {
          method: string;
          url: string;
          path: string;
          query: Record<string, string>;
          params: Record<string, string>;
          headers: Record<string, string>;
          body: unknown;
          get: (name: string) => string | undefined;
          user?: unknown;
        } = {
          method: normalizedMethod,
          url: rawUrl,
          path: cleanPath,
          query,
          params: {},
          headers,
          body: options?.body ?? {},
          get(name: string) {
            return headers[name.toLowerCase()];
          },
        };

        let statusCode = 200;
        let responseBody: unknown = undefined;
        let sent = false;
        const resHeaders: Record<string, string> = {};

        const res = {
          statusCode: 200,
          headersSent: false,
          status(code: number) {
            statusCode = code;
            res.statusCode = code;
            return res;
          },
          set(k: string, v: string) {
            resHeaders[k.toLowerCase()] = v;
            return res;
          },
          json(payload: unknown) {
            if (!sent) {
              sent = true;
              res.headersSent = true;
              responseBody = payload;
            }
            return res;
          },
          send(payload: unknown) {
            if (!sent) {
              sent = true;
              res.headersSent = true;
              responseBody = payload;
            }
            return res;
          },
          end(payload?: unknown) {
            if (!sent) {
              sent = true;
              res.headersSent = true;
              responseBody = payload ?? null;
            }
            return res;
          },
        };

        const normalMiddlewares = middlewares.filter(
          (m) =>
            !m.isErrorHandler &&
            (m.prefix === "/" || cleanPath.startsWith(m.prefix))
        );
        const errorMiddlewares = middlewares.filter(
          (m) =>
            m.isErrorHandler &&
            (m.prefix === "/" || cleanPath.startsWith(m.prefix))
        );

        let matchedRoute: RouteEntry | null = null;
        for (const r of routes) {
          if (r.method !== normalizedMethod) continue;
          const m = cleanPath.match(r.regex);
          if (m) {
            matchedRoute = r;
            r.paramNames.forEach((pName, idx) => {
              req.params[pName] = decodeURIComponent(m[idx + 1] ?? "");
            });
            break;
          }
        }

        const pipeline: Array<(...args: unknown[]) => unknown> = [
          ...normalMiddlewares.map((m) => m.fn),
          ...(matchedRoute
            ? matchedRoute.handlers
            : [
                (_req: unknown, r: unknown) => {
                  (r as typeof res)
                    .status(404)
                    .json({ error: `Cannot ${normalizedMethod} ${cleanPath}` });
                },
              ]),
        ];

        let capturedErr: unknown = null;

        for (const fn of pipeline) {
          if (sent) break;
          let nextCalled = false;
          let nextErr: unknown = null;
          const next = (err?: unknown) => {
            nextCalled = true;
            if (err !== undefined && err !== null) {
              nextErr = err;
            }
          };

          try {
            const maybePromise = fn(req, res, next);
            if (maybePromise && typeof (maybePromise as Promise<unknown>).then === "function") {
              await (maybePromise as Promise<unknown>);
            }
          } catch (err) {
            capturedErr = err;
            break;
          }

          if (nextErr !== null) {
            capturedErr = nextErr;
            break;
          }
          if (!sent && !nextCalled) {
            break;
          }
        }

        if (capturedErr !== null && !sent) {
          if (errorMiddlewares.length > 0) {
            for (const em of errorMiddlewares) {
              if (sent) break;
              let nextErr: unknown = null;
              const next = (err?: unknown) => {
                if (err !== undefined && err !== null) nextErr = err;
              };
              try {
                const maybePromise = em.fn(capturedErr, req, res, next);
                if (
                  maybePromise &&
                  typeof (maybePromise as Promise<unknown>).then === "function"
                ) {
                  await (maybePromise as Promise<unknown>);
                }
                if (nextErr !== null) capturedErr = nextErr;
              } catch (err2) {
                capturedErr = err2;
              }
            }
          }
          if (!sent) {
            const errObj = capturedErr as { status?: number; message?: string };
            statusCode = errObj?.status || 500;
            responseBody = `Unhandled Error: ${
              errObj?.message || String(capturedErr) || "Internal Server Error"
            }`;
          }
        }

        return {
          method: normalizedMethod,
          path: rawUrl,
          requestBody: options?.body,
          status: statusCode,
          responseBody,
          durationMs: Date.now() - started,
        };
      },
    };

    return app;
  }

  expressFactory.json = () => {
    return (_req: unknown, _res: unknown, next: () => void) => {
      next();
    };
  };

  return expressFactory;
}

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, idx) => deepEqual(v, b[idx]));
  }
  if (typeof a === "object" && typeof b === "object") {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      deepEqual(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k]
      )
    );
  }
  return false;
}

export function transpileModuleCode(code: string, isTs: boolean): string {
  const result = ts.transpileModule(code, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2020,
      module: ts.ModuleKind.CommonJS,
      allowJs: true,
      esModuleInterop: true,
      jsx: ts.JsxEmit.React,
    },
    reportDiagnostics: isTs,
  });
  return result.outputText;
}

function formatLogArg(arg: unknown): string {
  if (typeof arg === "string") return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
}

export function compileSandboxModule(
  code: string,
  options: { isTs?: boolean; extraGlobals?: Record<string, unknown> } = {}
): {
  exports: Record<string, unknown>;
  app: SimulatedExpressApp | null;
  logs: LogEntry[];
  setFetchQueue: JsTestContext["setFetchQueue"];
  runtimeError?: string;
} {
  const logs: LogEntry[] = [];
  const expressFn = createSimulatedExpress();
  let lastCreatedApp: SimulatedExpressApp | null = null;

  const wrappedExpress = Object.assign(
    () => {
      lastCreatedApp = expressFn();
      return lastCreatedApp;
    },
    { json: expressFn.json }
  );

  const fetchQueue: Array<{
    status?: number;
    ok?: boolean;
    body?: unknown;
    throwError?: string;
  }> = [];

  const mockFetch = async (url: string) => {
    const next = fetchQueue.shift();
    if (!next) {
      throw new Error(`Unexpected fetch(${url}) with empty mock queue`);
    }
    if (next.throwError) {
      throw new Error(next.throwError);
    }
    const status = next.status ?? 200;
    const ok = next.ok ?? (status >= 200 && status < 300);
    return {
      ok,
      status,
      statusText: ok ? "OK" : "Error",
      async json() {
        return next.body;
      },
      async text() {
        return typeof next.body === "string"
          ? next.body
          : JSON.stringify(next.body);
      },
    };
  };

  const moduleObj: { exports: Record<string, unknown> } = { exports: {} };

  const sandbox: Record<string, unknown> = {
    module: moduleObj,
    exports: moduleObj.exports,
    require: (id: string) => {
      if (id === "express") return wrappedExpress;
      throw new Error(`Module '${id}' is not available in this sandbox`);
    },
    express: wrappedExpress,
    fetch: mockFetch,
    URLSearchParams,
    Date,
    Math,
    JSON,
    Promise,
    Error,
    TypeError,
    Number,
    String,
    Boolean,
    Array,
    Object,
    Map,
    Set,
    RegExp,
    setTimeout,
    clearTimeout,
    console: {
      log: (...args: unknown[]) =>
        logs.push({ level: "log", message: args.map(formatLogArg).join(" ") }),
      warn: (...args: unknown[]) =>
        logs.push({ level: "warn", message: args.map(formatLogArg).join(" ") }),
      error: (...args: unknown[]) =>
        logs.push({ level: "error", message: args.map(formatLogArg).join(" ") }),
    },
    ...(options.extraGlobals ?? {}),
  };

  try {
    const transpiled = transpileModuleCode(code, Boolean(options.isTs));
    const context = vm.createContext(sandbox);
    const script = new vm.Script(transpiled, { filename: "user-code.js" });
    script.runInContext(context, { timeout: 2000 });
  } catch (err) {
    return {
      exports: {},
      app: null,
      logs,
      setFetchQueue: (q) => {
        fetchQueue.length = 0;
        fetchQueue.push(...q);
      },
      runtimeError: err instanceof Error ? err.message : String(err),
    };
  }

  const finalExports: Record<string, unknown> = {
    ...(typeof moduleObj.exports === "object" && moduleObj.exports !== null
      ? moduleObj.exports
      : {}),
  };

  // Also lift top-level function declarations if not explicitly exported
  for (const [key, val] of Object.entries(sandbox)) {
    if (
      typeof val === "function" &&
      !["require", "express", "fetch", "setTimeout", "clearTimeout"].includes(key) &&
      !(key in finalExports)
    ) {
      finalExports[key] = val;
    }
  }

  const modExp = moduleObj.exports as unknown as Partial<SimulatedExpressApp>;
  const finApp = finalExports.app as unknown as Partial<SimulatedExpressApp>;
  const exportedApp: SimulatedExpressApp | null =
    typeof modExp?.handle === "function"
      ? (modExp as SimulatedExpressApp)
      : typeof finApp?.handle === "function"
      ? (finApp as SimulatedExpressApp)
      : lastCreatedApp;

  return {
    exports: finalExports,
    app: exportedApp,
    logs,
    setFetchQueue: (q) => {
      fetchQueue.length = 0;
      fetchQueue.push(...q);
    },
  };
}

export async function evaluateJsStep(
  code: string,
  tests: JsTestSpec[],
  options: { isTs?: boolean } = {}
): Promise<EvaluationResult> {
  const started = Date.now();
  const compiled = compileSandboxModule(code, options);
  const httpExchanges: HttpExchange[] = [];

  if (compiled.runtimeError) {
    return {
      passed: false,
      assertions: tests.map((t) => ({
        id: t.id,
        label: t.label,
        passed: false,
        expected: "Code executes without runtime errors",
        actual: compiled.runtimeError!,
        error: compiled.runtimeError,
      })),
      logs: compiled.logs,
      httpExchanges,
      runtimeError: compiled.runtimeError,
      durationMs: Date.now() - started,
    };
  }

  const ctx: JsTestContext = {
    exports: compiled.exports,
    app: compiled.app,
    async request(method, url, reqOptions) {
      if (!compiled.app) {
        throw new Error(
          "No Express app found. Create one with `const app = express()` and `module.exports = app`."
        );
      }
      const ex = await compiled.app.handle(method, url, reqOptions);
      httpExchanges.push(ex);
      return ex;
    },
    setFetchQueue: compiled.setFetchQueue,
    logs: compiled.logs,
    deepEqual,
    expect(passed, expected, actual) {
      return { passed, expected, actual };
    },
  };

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
        expected: "Assertion completes without throwing",
        actual: `Error: ${msg}`,
        error: msg,
      });
    }
  }

  return {
    passed: assertions.length > 0 && assertions.every((a) => a.passed),
    assertions,
    logs: compiled.logs,
    httpExchanges,
    durationMs: Date.now() - started,
  };
}
