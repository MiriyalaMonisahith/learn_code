import { NextResponse } from "next/server";
import { PRIMERS_BY_PROJECT } from "@/curriculum/primers";
import { getProgressState, markPrimerTaskCompleted } from "@/lib/db/sqlite";
import { evaluatePrimerTask } from "@/lib/evaluators/primer-task";
import type { FileMap, PrimerTaskCheck } from "@/types/curriculum";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      mode?: "dom" | "js" | "sql";
      files?: FileMap;
      code?: string;
      isTs?: boolean;
      projectId?: number;
      taskId?: string;
    };

    const mode = body.mode ?? "js";
    const files: FileMap = body.files ?? {
      [body.isTs ? "app.ts" : mode === "sql" ? "query.sql" : "app.js"]:
        body.code ?? "",
    };

    let checks: PrimerTaskCheck[] = [];
    if (body.projectId && body.taskId) {
      const primer = PRIMERS_BY_PROJECT[body.projectId];
      for (const mod of primer?.modules ?? []) {
        const found = mod.tasks.find((t) => t.id === body.taskId);
        if (found) {
          checks = found.checks;
          break;
        }
      }
    }

    const result = await evaluatePrimerTask(mode, files, checks);
    let progress = null;
    if (body.projectId && body.taskId && checks.length > 0 && result.passed) {
      await markPrimerTaskCompleted(body.taskId, body.projectId);
      progress = await getProgressState();
    }

    return NextResponse.json({ ...result, progress });
  } catch (err) {
    return NextResponse.json(
      { runtimeError: err instanceof Error ? err.message : "Playground error" },
      { status: 500 }
    );
  }
}
