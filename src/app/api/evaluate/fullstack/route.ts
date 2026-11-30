import { NextResponse } from "next/server";
import { getStepById } from "@/curriculum";
import { markStepCompleted, saveStepCode } from "@/lib/db/sqlite";
import { evaluateFullstackStep } from "@/lib/evaluators/fullstack";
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
    if (!step || !step.fullstackTests) {
      return NextResponse.json(
        { error: `Full-stack step '${stepId}' not found` },
        { status: 404 }
      );
    }

    await saveStepCode(stepId, files);
    const result = await evaluateFullstackStep(files, step.fullstackTests);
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
      { error: err instanceof Error ? err.message : "Full-stack evaluation failed" },
      { status: 500 }
    );
  }
}
