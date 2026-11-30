"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Code2,
  Lock,
  Map as MapIcon,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { signOutAction } from "@/app/dashboard/actions";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { CenterEditorPane } from "@/components/CenterEditorPane";
import { CurriculumMapModal } from "@/components/CurriculumMapModal";
import { LanguagePrimerStudio } from "@/components/LanguagePrimerStudio";
import { LeftRoadmapPane } from "@/components/LeftRoadmapPane";
import {
  RightOutputPane,
  type OutputTab,
  type RightOutputPaneHandle,
} from "@/components/RightOutputPane";
import type { UserProfileSummary } from "@/lib/supabase/profile";
import type {
  ClientProjectMeta,
  ClientStepMeta,
  EvaluationResult,
  FileMap,
  SavedProgressState,
} from "@/types/curriculum";

interface LabWorkspaceProps {
  projects: ClientProjectMeta[];
  initialProgress: SavedProgressState;
  currentUser?: UserProfileSummary;
}

export function LabWorkspace({
  projects,
  initialProgress,
  currentUser,
}: LabWorkspaceProps) {
  const [progress, setProgress] = useState<SavedProgressState>(initialProgress);
  const [activeProjectId, setActiveProjectId] = useState<number>(
    initialProgress.activeProjectId || 1
  );
  const [activeStepId, setActiveStepId] = useState<string>(
    initialProgress.activeStepId || "p1-s1"
  );
  const [activeView, setActiveView] = useState<"primer" | "workspace">(
    initialProgress.activeView ?? "primer"
  );
  const [mapOpen, setMapOpen] = useState(false);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeProjectId) ?? projects[0],
    [projects, activeProjectId]
  );

  const activeStep: ClientStepMeta = useMemo(
    () =>
      activeProject.steps.find((s) => s.id === activeStepId) ??
      activeProject.steps[0],
    [activeProject, activeStepId]
  );

  const [filesByStep, setFilesByStep] = useState<Record<string, FileMap>>(() => {
    const initial: Record<string, FileMap> = {};
    for (const p of projects) {
      for (const s of p.steps) {
        initial[s.id] = {
          ...s.starterCode,
          ...(initialProgress.savedCodeByStep[s.id] ?? {}),
        };
      }
    }
    return initial;
  });

  const [activeFileName, setActiveFileName] = useState<string>(
    activeStep.entryFile ?? activeStep.files[0]?.name ?? "index.html"
  );
  const [rightTab, setRightTab] = useState<OutputTab>(
    activeStep.defaultPreviewTab ?? "preview"
  );
  const [isRunning, setIsRunning] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving">("saved");
  const [evalByStep, setEvalByStep] = useState<
    Record<string, EvaluationResult | null>
  >({});

  const [leftPct, setLeftPct] = useState(28);
  const [rightPct, setRightPct] = useState(33);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const rightPaneRef = useRef<RightOutputPaneHandle | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const allSteps = useMemo(() => projects.flatMap((p) => p.steps), [projects]);
  const currentStepIndex = allSteps.findIndex((s) => s.id === activeStep.id);
  const nextStep =
    currentStepIndex >= 0 && currentStepIndex + 1 < allSteps.length
      ? allSteps[currentStepIndex + 1]
      : null;

  const currentFiles = filesByStep[activeStep.id] ?? activeStep.starterCode;

  const persistSelection = useCallback(async (projectId: number, stepId: string) => {
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "selectStep", projectId, stepId }),
      });
    } catch {
      // non-fatal
    }
  }, []);

  const persistView = useCallback(async (view: "primer" | "workspace") => {
    setActiveView(view);
    try {
      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setView", view }),
      });
    } catch {
      // non-fatal
    }
  }, []);

  const switchToStep = useCallback(
    (
      project: ClientProjectMeta,
      step: ClientStepMeta,
      forcedView?: "primer" | "workspace"
    ) => {
      setActiveProjectId(project.id);
      setActiveStepId(step.id);
      setActiveFileName(step.entryFile ?? step.files[0]?.name ?? "index.html");
      setRightTab(step.defaultPreviewTab ?? "preview");
      persistSelection(project.id, step.id);

      const nextView =
        forcedView ??
        (progress.completedPrimerProjectIds.includes(project.id)
          ? "workspace"
          : "primer");
      persistView(nextView);
    },
    [persistSelection, persistView, progress.completedPrimerProjectIds]
  );

  const handleSelectProject = useCallback(
    (projectId: number) => {
      const targetProject = projects.find((p) => p.id === projectId);
      if (!targetProject) return;
      const firstIncomplete =
        targetProject.steps.find(
          (s) => !progress.completedStepIds.includes(s.id)
        ) ?? targetProject.steps[0];
      switchToStep(targetProject, firstIncomplete);
    },
    [projects, progress.completedStepIds, switchToStep]
  );

  const handleUnlockProject = useCallback(async (projectId: number) => {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "unlockProject", projectId }),
      });
      if (res.ok) {
        const updated = (await res.json()) as SavedProgressState;
        setProgress(updated);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleCompletePrimerAndStart = useCallback(async () => {
    try {
      const res = await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "completePrimer",
          projectId: activeProject.id,
        }),
      });
      if (res.ok) {
        const updated = (await res.json()) as SavedProgressState;
        setProgress(updated);
      }
    } finally {
      setActiveView("workspace");
    }
  }, [activeProject.id]);

  const handleCompleteChapter = useCallback(
    async (chapterId: string) => {
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "completePrimerChapter",
            chapterId,
            projectId: activeProject.id,
          }),
        });
        if (res.ok) {
          const updated = (await res.json()) as SavedProgressState;
          setProgress(updated);
        }
      } catch {
        // non-fatal
      }
    },
    [activeProject.id]
  );

  const handleSavePlaygroundFiles = useCallback(
    async (files: FileMap) => {
      try {
        const res = await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "savePrimerPlayground",
            projectId: activeProject.id,
            files,
          }),
        });
        if (res.ok) {
          const updated = (await res.json()) as SavedProgressState;
          setProgress(updated);
        }
      } catch {
        // non-fatal
      }
    },
    [activeProject.id]
  );

  const handleSelectStep = useCallback(
    (stepId: string) => {
      const targetStep = activeProject.steps.find((s) => s.id === stepId);
      if (targetStep) {
        switchToStep(activeProject, targetStep, "workspace");
      }
    },
    [activeProject, switchToStep]
  );

  const handleNextStep = useCallback(() => {
    if (!nextStep) return;
    const targetProject = projects.find((p) => p.id === nextStep.projectId);
    if (targetProject) {
      if (!progress.unlockedProjectIds.includes(targetProject.id)) {
        handleUnlockProject(targetProject.id);
      }
      // When moving into a brand new project, show its Language Primer first!
      const isNewProject = targetProject.id !== activeProject.id;
      switchToStep(
        targetProject,
        nextStep,
        isNewProject ? "primer" : "workspace"
      );
    }
  }, [
    nextStep,
    projects,
    progress.unlockedProjectIds,
    activeProject.id,
    handleUnlockProject,
    switchToStep,
  ]);

  const scheduleAutoSave = useCallback((stepId: string, updatedFiles: FileMap) => {
    setSaveStatus("saving");
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await fetch("/api/progress", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "saveCode",
            stepId,
            files: updatedFiles,
          }),
        });
      } finally {
        setSaveStatus("saved");
      }
    }, 350);
  }, []);

  const handleChangeFile = useCallback(
    (fileName: string, content: string) => {
      const stepId = activeStep.id;
      setFilesByStep((prev) => {
        const nextStepFiles = {
          ...(prev[stepId] ?? activeStep.starterCode),
          [fileName]: content,
        };
        scheduleAutoSave(stepId, nextStepFiles);
        return { ...prev, [stepId]: nextStepFiles };
      });
    },
    [activeStep, scheduleAutoSave]
  );

  const handleResetStep = useCallback(async () => {
    const stepId = activeStep.id;
    const resetFiles = { ...activeStep.starterCode };
    setFilesByStep((prev) => ({ ...prev, [stepId]: resetFiles }));
    setEvalByStep((prev) => ({ ...prev, [stepId]: null }));
    rightPaneRef.current?.reloadPreview();
    await fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "resetStep", stepId }),
    });
  }, [activeStep]);

  const handleApplySolution = useCallback(
    (solution: FileMap) => {
      const stepId = activeStep.id;
      const nextFiles = { ...solution };
      setFilesByStep((prev) => ({ ...prev, [stepId]: nextFiles }));
      scheduleAutoSave(stepId, nextFiles);
    },
    [activeStep.id, scheduleAutoSave]
  );

  const handleRunTests = useCallback(async () => {
    if (isRunning || activeView !== "workspace") return;
    setIsRunning(true);
    const step = activeStep;
    const files = filesByStep[step.id] ?? step.starterCode;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    setSaveStatus("saving");
    fetch("/api/progress", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "saveCode", stepId: step.id, files }),
    })
      .then(() => setSaveStatus("saved"))
      .catch(() => setSaveStatus("saved"));

    try {
      let result: EvaluationResult;

      if (step.sandbox === "dom") {
        if (!rightPaneRef.current) return;
        result = await rightPaneRef.current.runDomTests(step, files);
        if (result.passed) {
          const pRes = await fetch("/api/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              action: "completeStep",
              stepId: step.id,
              projectId: step.projectId,
            }),
          });
          if (pRes.ok) {
            setProgress((await pRes.json()) as SavedProgressState);
          }
        }
        setRightTab(result.runtimeError ? "console" : "preview");
      } else if (step.sandbox === "js") {
        const res = await fetch("/api/evaluate/js", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepId: step.id, files }),
        });
        const data = (await res.json()) as {
          result: EvaluationResult;
          progress?: SavedProgressState | null;
        };
        result = data.result;
        if (data.progress) setProgress(data.progress);
        setRightTab(
          result.httpExchanges && result.httpExchanges.length > 0
            ? "inspector"
            : "console"
        );
      } else if (step.sandbox === "sql") {
        const res = await fetch("/api/evaluate/sql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepId: step.id, files }),
        });
        const data = (await res.json()) as {
          result: EvaluationResult;
          progress?: SavedProgressState | null;
        };
        result = data.result;
        if (data.progress) setProgress(data.progress);
        setRightTab(result.runtimeError ? "console" : "inspector");
      } else {
        const res = await fetch("/api/evaluate/fullstack", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stepId: step.id, files }),
        });
        const data = (await res.json()) as {
          result: EvaluationResult;
          progress?: SavedProgressState | null;
        };
        result = data.result;
        if (data.progress) setProgress(data.progress);
        setRightTab(
          result.runtimeError
            ? "console"
            : result.httpExchanges && result.httpExchanges.length > 0
            ? "inspector"
            : "preview"
        );
      }

      setEvalByStep((prev) => ({ ...prev, [step.id]: result }));
    } finally {
      setIsRunning(false);
    }
  }, [activeStep, activeView, filesByStep, isRunning]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        if (activeView === "workspace") {
          e.preventDefault();
          handleRunTests();
        }
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeView, handleRunTests]);

  const startDrag = (side: "left" | "right") => (e: React.MouseEvent) => {
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const onMove = (ev: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const relX = ((ev.clientX - rect.left) / rect.width) * 100;
      if (side === "left") {
        const nextLeft = Math.max(20, Math.min(45, relX));
        if (100 - nextLeft - rightPct >= 24) {
          setLeftPct(nextLeft);
        }
      } else {
        const nextRight = Math.max(22, Math.min(48, 100 - relX));
        if (100 - leftPct - nextRight >= 24) {
          setRightPct(nextRight);
        }
      }
    };

    const onUp = () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  };

  const completedTotal = progress.completedStepIds.length;
  const completedPrimersTotal = progress.completedPrimerProjectIds.length;
  const isPrimerDone = progress.completedPrimerProjectIds.includes(
    activeProject.id
  );
  const projectStepsDone = activeProject.steps.filter((s) =>
    progress.completedStepIds.includes(s.id)
  ).length;
  const centerPct = Math.max(24, 100 - leftPct - rightPct);

  return (
    <div className="flex h-screen flex-col bg-[#06090f] text-slate-100 overflow-hidden">
      {/* Flagship Top Navigation Bar */}
      <header className="relative flex h-13 shrink-0 items-center justify-between border-b border-white/[0.08] bg-[#0a0f1a]/95 backdrop-blur-md px-4">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/25 to-emerald-500/20 border border-sky-400/40 text-sky-300 shadow-inner">
            <Code2 className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-tight text-white">
                FullStack Builder Lab
              </span>
              <span className="hidden xl:inline-flex items-center gap-1 rounded-full bg-white/[0.05] px-2 py-0.5 text-[10px] font-medium text-sky-300 border border-white/10">
                <Sparkles className="h-2.5 w-2.5" />
                Zero to Mastery
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMapOpen(true)}
            data-testid="curriculum-map-btn"
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-sky-500/40 hover:bg-sky-500/10 transition-colors"
          >
            <MapIcon className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">Curriculum Map</span>
          </button>
        </div>

        {/* 2-Phase Stepper: Phase 1 (Learn Language) -> Phase 2 (Build Milestones) */}
        <div
          className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#06090f] p-1"
          data-testid="phase-switcher"
        >
          <button
            type="button"
            onClick={() => persistView("primer")}
            data-testid="phase-primer-btn"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
              activeView === "primer"
                ? "bg-sky-500/20 text-sky-200 border border-sky-500/40 shadow-sm"
                : "text-slate-400 hover:text-slate-200 border border-transparent"
            }`}
          >
            {isPrimerDone ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <BookOpen className="h-3.5 w-3.5" />
            )}
            <span>1. Learn {activeProject.stackLabel}</span>
          </button>

          <ChevronRight className="h-3.5 w-3.5 text-slate-600" />

          <button
            type="button"
            disabled={!isPrimerDone}
            onClick={() => persistView("workspace")}
            title={
              isPrimerDone
                ? "Open 3-Pane Project Builder"
                : "Complete all chapters & Final Check in Phase 1 first"
            }
            data-testid="phase-milestones-btn"
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
              !isPrimerDone
                ? "text-slate-500 opacity-55 cursor-not-allowed border border-transparent"
                : activeView === "workspace"
                ? "bg-emerald-500/15 text-emerald-200 border border-emerald-500/40 shadow-sm"
                : "text-slate-300 hover:text-white border border-transparent"
            }`}
          >
            {!isPrimerDone ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Code2 className="h-3.5 w-3.5" />
            )}
            <span>2. Build Milestones ({projectStepsDone}/4)</span>
          </button>
        </div>

        {/* Overall Mastery Progress & Account */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <span className="rounded bg-white/[0.04] border border-white/[0.07] px-2 py-0.5 text-sky-300">
              {completedPrimersTotal}/6 Languages
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:block w-24 h-2 rounded-full bg-slate-800/90 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-sky-400 to-emerald-400 transition-all duration-300"
                style={{ width: `${(completedTotal / 24) * 100}%` }}
              />
            </div>
            <span
              className="text-xs font-mono font-semibold text-slate-200"
              data-testid="overall-progress"
            >
              {completedTotal}/24
            </span>
          </div>

          {currentUser && (
            <div className="flex items-center gap-2 border-l border-white/10 pl-3">
              <Link
                href="/dashboard"
                title={`Signed in as ${currentUser.email} — Open Account Dashboard`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/40 hover:bg-sky-500/10"
              >
                {currentUser.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={currentUser.avatarUrl}
                    alt={currentUser.fullName}
                    referrerPolicy="no-referrer"
                    className="h-4 w-4 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="h-3.5 w-3.5 text-sky-400" />
                )}
                <span className="hidden xl:inline max-w-[120px] truncate">
                  {currentUser.fullName}
                </span>
                <span className="xl:hidden">Account</span>
              </Link>
              <form action={signOutAction}>
                <SignOutButton compact />
              </form>
            </div>
          )}
        </div>
      </header>

      {/* Main Content: Phase 1 Language Studio OR Phase 2 Resizable 3-Pane IDE */}
      {activeView === "primer" ? (
        <LanguagePrimerStudio
          project={activeProject}
          isPrimerCompleted={isPrimerDone}
          completedChapterIds={progress.completedPrimerChapters}
          completedTaskIds={progress.completedPrimerTasks}
          savedPlaygroundFiles={progress.savedPlaygroundByProject[activeProject.id]}
          onCompleteChapter={handleCompleteChapter}
          onTaskProgressUpdate={setProgress}
          onSavePlaygroundFiles={handleSavePlaygroundFiles}
          onCompletePrimerAndStart={handleCompletePrimerAndStart}
        />
      ) : (
        <main
          ref={containerRef}
          className="flex flex-1 min-h-0 w-full overflow-hidden"
        >
          <div style={{ width: `${leftPct}%` }} className="h-full min-w-0">
            <LeftRoadmapPane
              projects={projects}
              activeProject={activeProject}
              activeStep={activeStep}
              completedStepIds={progress.completedStepIds}
              completedPrimerProjectIds={progress.completedPrimerProjectIds}
              unlockedProjectIds={progress.unlockedProjectIds}
              evaluationResult={evalByStep[activeStep.id] ?? null}
              hasNextStep={Boolean(nextStep)}
              onSelectProject={handleSelectProject}
              onSelectStep={handleSelectStep}
              onNextStep={handleNextStep}
              onOpenLanguagePrimer={() => persistView("primer")}
            />
          </div>

          <div
            onMouseDown={startDrag("left")}
            title="Drag to resize roadmap pane"
            className="w-1 shrink-0 cursor-col-resize bg-white/[0.04] hover:bg-sky-500/70 transition-colors"
          />

          <div style={{ width: `${centerPct}%` }} className="h-full min-w-0">
            <CenterEditorPane
              step={activeStep}
              files={currentFiles}
              activeFileName={activeFileName}
              isRunning={isRunning}
              isCompleted={progress.completedStepIds.includes(activeStep.id)}
              saveStatus={saveStatus}
              onSelectFile={setActiveFileName}
              onChangeFile={handleChangeFile}
              onRunTests={handleRunTests}
              onResetStep={handleResetStep}
              onApplySolution={handleApplySolution}
            />
          </div>

          <div
            onMouseDown={startDrag("right")}
            title="Drag to resize output pane"
            className="w-1 shrink-0 cursor-col-resize bg-white/[0.04] hover:bg-sky-500/70 transition-colors"
          />

          <div style={{ width: `${rightPct}%` }} className="h-full min-w-0">
            <RightOutputPane
              ref={rightPaneRef}
              step={activeStep}
              files={currentFiles}
              activeTab={rightTab}
              onSelectTab={setRightTab}
              evaluationResult={evalByStep[activeStep.id] ?? null}
            />
          </div>
        </main>
      )}

      {/* 6-Project Visual Curriculum Map Modal */}
      <CurriculumMapModal
        open={mapOpen}
        projects={projects}
        activeProjectId={activeProject.id}
        completedStepIds={progress.completedStepIds}
        completedPrimerProjectIds={progress.completedPrimerProjectIds}
        completedPrimerChapters={progress.completedPrimerChapters}
        unlockedProjectIds={progress.unlockedProjectIds}
        onClose={() => setMapOpen(false)}
        onOpenPrimer={(projectId) => {
          const p = projects.find((x) => x.id === projectId);
          if (!p || !progress.unlockedProjectIds.includes(p.id)) return;
          switchToStep(p, p.steps[0], "primer");
        }}
        onOpenMilestone={(projectId, stepId) => {
          const p = projects.find((x) => x.id === projectId);
          const s = p?.steps.find((x) => x.id === stepId);
          if (!p || !s || !progress.unlockedProjectIds.includes(p.id)) return;
          switchToStep(p, s, "workspace");
        }}
      />
    </div>
  );
}
