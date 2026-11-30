import { NextResponse } from "next/server";
import { connection } from "next/server";
import {
  deleteStepCode,
  getProgressState,
  markPrimerChapterCompleted,
  markPrimerCompleted,
  markPrimerTaskCompleted,
  markStepCompleted,
  savePrimerPlaygroundCode,
  saveStepCode,
  setActiveSelection,
  setActiveView,
  unlockProject,
} from "@/lib/db/sqlite";
import type { FileMap } from "@/types/curriculum";

export async function GET() {
  await connection();
  const state = await getProgressState();
  return NextResponse.json(state);
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      action:
        | "saveCode"
        | "resetStep"
        | "completeStep"
        | "selectStep"
        | "unlockProject"
        | "completePrimer"
        | "completePrimerChapter"
        | "completePrimerTask"
        | "savePrimerPlayground"
        | "setView";
      stepId?: string;
      chapterId?: string;
      taskId?: string;
      projectId?: number;
      files?: FileMap;
      view?: "primer" | "workspace";
    };

    if (body.action === "saveCode" && body.stepId && body.files) {
      await saveStepCode(body.stepId, body.files);
    } else if (body.action === "resetStep" && body.stepId) {
      await deleteStepCode(body.stepId);
    } else if (
      body.action === "completeStep" &&
      body.stepId &&
      body.projectId
    ) {
      const stepNum = Number(body.stepId.split("-s")[1] || "0");
      const unlockId =
        stepNum === 4 && body.projectId < 6 ? body.projectId + 1 : undefined;
      const updated = await markStepCompleted(
        body.stepId,
        body.projectId,
        unlockId
      );
      return NextResponse.json(updated);
    } else if (
      body.action === "selectStep" &&
      body.projectId &&
      body.stepId
    ) {
      await setActiveSelection(body.projectId, body.stepId);
    } else if (body.action === "unlockProject" && body.projectId) {
      await unlockProject(body.projectId);
    } else if (body.action === "completePrimer" && body.projectId) {
      await markPrimerCompleted(body.projectId);
      await setActiveView("workspace");
    } else if (
      body.action === "completePrimerChapter" &&
      body.chapterId &&
      body.projectId
    ) {
      await markPrimerChapterCompleted(body.chapterId, body.projectId);
    } else if (
      body.action === "completePrimerTask" &&
      body.taskId &&
      body.projectId
    ) {
      await markPrimerTaskCompleted(body.taskId, body.projectId);
    } else if (
      body.action === "savePrimerPlayground" &&
      body.projectId &&
      body.files
    ) {
      await savePrimerPlaygroundCode(body.projectId, body.files);
    } else if (body.action === "setView" && body.view) {
      await setActiveView(body.view);
    } else {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const state = await getProgressState();
    return NextResponse.json(state);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Progress update failed" },
      { status: 500 }
    );
  }
}
