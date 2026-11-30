import { NextResponse } from "next/server";
import {
  compileSandboxModule,
  type SimulatedExpressApp,
} from "@/lib/evaluators/js";

const sessionApps = new Map<
  string,
  { serverCode: string; app: SimulatedExpressApp }
>();

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      bridgeId?: string;
      serverCode?: string;
      method?: string;
      url?: string;
      headers?: Record<string, string>;
      body?: unknown;
      reset?: boolean;
    };

    const bridgeId = body.bridgeId || "default";
    const serverCode = body.serverCode ?? "";

    if (body.reset) {
      sessionApps.delete(bridgeId);
    }

    let entry = sessionApps.get(bridgeId);
    if (!entry || entry.serverCode !== serverCode) {
      const compiled = compileSandboxModule(serverCode, { isTs: false });
      if (compiled.runtimeError || !compiled.app) {
        return NextResponse.json(
          {
            status: 500,
            body: {
              error:
                compiled.runtimeError ||
                "No Express app exported from server.js",
            },
          },
          { status: 200 }
        );
      }
      entry = { serverCode, app: compiled.app };
      sessionApps.set(bridgeId, entry);
      if (sessionApps.size > 40) {
        const firstKey = sessionApps.keys().next().value;
        if (firstKey) sessionApps.delete(firstKey);
      }
    }

    const exchange = await entry.app.handle(
      body.method ?? "GET",
      body.url ?? "/api/issues",
      {
        headers: body.headers,
        body: body.body,
      }
    );

    return NextResponse.json({
      status: exchange.status,
      body: exchange.responseBody,
      exchange,
    });
  } catch (err) {
    return NextResponse.json(
      {
        status: 500,
        body: {
          error: err instanceof Error ? err.message : "Proxy request failed",
        },
      },
      { status: 200 }
    );
  }
}
