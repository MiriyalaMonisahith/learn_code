import { NextResponse } from "next/server";
import { getStepById } from "@/curriculum";
import { markStepCompleted, saveStepCode } from "@/lib/db/sqlite";
import { evaluateJsStep } from "@/lib/evaluators/js";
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
    if (!step || !step.jsTests) {
      return NextResponse.json(
        { error: `JS step '${stepId}' not found` },
        { status: 404 }
      );
    }

    await saveStepCode(stepId, files);

    const entryFile = step.entryFile ?? step.files[0]?.name ?? "app.js";
    const code = files[entryFile] ?? "";
    const isTs = entryFile.endsWith(".ts") || entryFile.endsWith(".tsx");

    const result = await evaluateJsStep(code, step.jsTests, { isTs });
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
      { error: err instanceof Error ? err.message : "Evaluation failed" },
      { status: 500 }
    );
  }
}
