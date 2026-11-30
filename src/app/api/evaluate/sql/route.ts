import { NextResponse } from "next/server";
import { getStepById } from "@/curriculum";
import { markStepCompleted, saveStepCode } from "@/lib/db/sqlite";
import { evaluateSqlStep } from "@/lib/evaluators/sql";
import type { FileMap } from "@/types/curriculum";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { stepId?: string; files?: FileMap };
    const stepId = body.stepId;
    const files = body.files ?? {};

    if (!stepId) {
      return NextResponse.json({ error: "stepId is required" }, { status: 400 });
    }

    const step = getStepById(stepId);
    if (!step || !step.sqlTests) {
      return NextResponse.json(
        { error: `SQL step '${stepId}' not found` },
        { status: 404 }
      );
    }

    await saveStepCode(stepId, files);

    const entryFile = step.entryFile ?? "query.sql";
    const sql = files[entryFile] ?? "";

    const result = await evaluateSqlStep(sql, step.sqlTests, step.seedSql);
    let progress = null;

    if (result.passed) {
      const unlockId =
        step.stepNumber === 4 && step.projectId < 6
          ? step.projectId + 1
          : undefined;
      progress = await markStepCompleted(step.id, step.projectId, unlockId);
    }

    return NextResponse.json({ result, progress });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "SQL evaluation failed" },
      { status: 500 }
    );
  }
}
