import { createJsdomEnvironment } from "@/lib/evaluators/dom";
import { compileSandboxModule } from "@/lib/evaluators/js";
import type {
  AssertionResult,
  EvaluationResult,
  FileMap,
  FullstackTestContext,
  FullstackTestSpec,
  HttpExchange,
} from "@/types/curriculum";

export async function evaluateFullstackStep(
  files: FileMap,
  tests: FullstackTestSpec[]
): Promise<EvaluationResult> {
  const started = Date.now();
  const serverCode = files["server.js"] ?? "";
  const compiledServer = compileSandboxModule(serverCode, { isTs: false });
  const httpExchanges: HttpExchange[] = [];

  if (compiledServer.runtimeError) {
    return {
      passed: false,
      assertions: tests.map((t) => ({
        id: t.id,
        label: t.label,
        passed: false,
        expected: "Backend server.js compiles without errors",
        actual: compiledServer.runtimeError!,
        error: compiledServer.runtimeError,
      })),
      logs: compiledServer.logs,
      httpExchanges,
      runtimeError: compiledServer.runtimeError,
      durationMs: Date.now() - started,
    };
  }

  const expressApp = compiledServer.app;
  const customFetch = async (
    url: string,
    init?: { method?: string; headers?: Record<string, string>; body?: string }
  ) => {
    if (!expressApp) {
      throw new Error(
        "No Express app exported from server.js. Ensure `module.exports = app`."
      );
    }
    let parsedBody: unknown = undefined;
    if (init?.body) {
      try {
        parsedBody = JSON.parse(init.body);
      } catch {
        parsedBody = init.body;
      }
    }
    const ex = await expressApp.handle(init?.method ?? "GET", url, {
      headers: init?.headers,
      body: parsedBody,
    });
    httpExchanges.push(ex);
    const ok = ex.status >= 200 && ex.status < 300;
    return {
      ok,
      status: ex.status,
      async json() {
        return ex.responseBody;
      },
      async text() {
        return typeof ex.responseBody === "string"
          ? ex.responseBody
          : JSON.stringify(ex.responseBody);
      },
    };
  };

  const { dom, ctx: domCtx, logs: domLogs, runtimeError: domErr } =
    await createJsdomEnvironment(files, { customFetch });

  const combinedLogs = [...compiledServer.logs, ...domLogs];

  try {
    if (domErr) {
      return {
        passed: false,
        assertions: tests.map((t) => ({
          id: t.id,
          label: t.label,
          passed: false,
          expected: "Frontend app.js loads without runtime errors",
          actual: domErr,
          error: domErr,
        })),
        logs: combinedLogs,
        httpExchanges,
        runtimeError: domErr,
        durationMs: Date.now() - started,
      };
    }

    const fsCtx: FullstackTestContext = {
      dom: domCtx,
      httpExchanges,
      async request(method, url, reqOptions) {
        if (!expressApp) {
          throw new Error(
            "No Express app exported from server.js. Ensure `module.exports = app`."
          );
        }
        const ex = await expressApp.handle(method, url, reqOptions);
        httpExchanges.push(ex);
        return ex;
      },
      expect: (passed, expected, actual) => ({ passed, expected, actual }),
    };

    const assertions: AssertionResult[] = [];
    for (const test of tests) {
      try {
        const outcome = await test.fn(fsCtx);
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
          expected: "Full-stack assertion completes without error",
          actual: msg,
          error: msg,
        });
      }
    }

    return {
      passed: assertions.length > 0 && assertions.every((a) => a.passed),
      assertions,
      logs: combinedLogs,
      httpExchanges,
      durationMs: Date.now() - started,
    };
  } finally {
    dom.window.close();
  }
}
