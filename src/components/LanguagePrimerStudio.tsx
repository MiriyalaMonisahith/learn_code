"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Code2,
  Cpu,
  Eye,
  FlaskConical,
  GraduationCap,
  HelpCircle,
  Lightbulb,
  Lock,
  Play,
  RotateCcw,
  Save,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import { buildPreviewHtml } from "@/lib/evaluators/dom-runtime";
import type {
  AssertionResult,
  ClientProjectMeta,
  FileMap,
  LogEntry,
  PrimerModule,
  SavedProgressState,
  SqlResultTable,
} from "@/types/curriculum";

interface LanguagePrimerStudioProps {
  project: ClientProjectMeta;
  isPrimerCompleted: boolean;
  completedChapterIds: string[];
  completedTaskIds: string[];
  savedPlaygroundFiles?: FileMap;
  onCompleteChapter: (chapterId: string) => void;
  onTaskProgressUpdate: (updated: SavedProgressState) => void;
  onSavePlaygroundFiles: (files: FileMap) => void;
  onCompletePrimerAndStart: () => void;
}

const TIER_STYLE: Record<PrimerModule["tier"], string> = {
  Fundamentals: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Intermediate: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Mastery: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

const DIFFICULTY_STYLE = {
  Guided: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  Practice: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  Apply: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
  Challenge: "bg-purple-500/15 text-purple-300 border-purple-500/30",
};

const TIERS: PrimerModule["tier"][] = ["Fundamentals", "Intermediate", "Mastery"];

export function LanguagePrimerStudio({
  project,
  isPrimerCompleted,
  completedChapterIds,
  completedTaskIds,
  savedPlaygroundFiles,
  onCompleteChapter,
  onTaskProgressUpdate,
  onSavePlaygroundFiles,
  onCompletePrimerAndStart,
}: LanguagePrimerStudioProps) {
  const primer = project.primer;
  const completedChapterSet = new Set(completedChapterIds);
  const completedTaskSet = new Set(completedTaskIds);

  const initialChapter =
    primer.modules.find((m) => !completedChapterSet.has(m.id)) ??
    primer.modules[0];
  const initialTask =
    initialChapter?.tasks.find((t) => !completedTaskSet.has(t.id)) ??
    initialChapter?.tasks[0];

  const [selectedView, setSelectedView] = useState<string>(
    initialChapter?.id ?? "quiz"
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    initialTask?.id ?? ""
  );
  const [playgroundFiles, setPlaygroundFiles] = useState<FileMap>(() => ({
    ...(initialTask?.starterFiles ?? primer.playground.starterFiles),
    ...(savedPlaygroundFiles ?? {}),
  }));
  const [activeTab, setActiveTab] = useState<string>(
    Object.keys(initialTask?.starterFiles ?? primer.playground.starterFiles)[0] ??
      "index.html"
  );
  const [showExerciseHint, setShowExerciseHint] = useState(false);
  const [showTaskSolution, setShowTaskSolution] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [pgLogs, setPgLogs] = useState<LogEntry[]>([]);
  const [pgError, setPgError] = useState<string | null>(null);
  const [pgSql, setPgSql] = useState<SqlResultTable | null>(null);
  const [taskAssertions, setTaskAssertions] = useState<AssertionResult[] | null>(
    null
  );
  const [taskPassed, setTaskPassed] = useState<boolean | null>(null);
  const [pgRunning, setPgRunning] = useState(false);
  const [pgSavedLabel, setPgSavedLabel] = useState(true);

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [lastProjectId, setLastProjectId] = useState(project.id);
  if (lastProjectId !== project.id) {
    setLastProjectId(project.id);
    const firstMod =
      primer.modules.find((m) => !completedChapterSet.has(m.id)) ??
      primer.modules[0];
    const firstTask =
      firstMod?.tasks.find((t) => !completedTaskSet.has(t.id)) ??
      firstMod?.tasks[0];
    setSelectedView(firstMod?.id ?? "quiz");
    setSelectedTaskId(firstTask?.id ?? "");
    const files = {
      ...(firstTask?.starterFiles ?? primer.playground.starterFiles),
      ...(savedPlaygroundFiles ?? {}),
    };
    setPlaygroundFiles(files);
    setActiveTab(Object.keys(files)[0] ?? "index.html");
    setShowExerciseHint(false);
    setShowTaskSolution(false);
    setQuizAnswers({});
    setPgLogs([]);
    setPgError(null);
    setPgSql(null);
    setTaskAssertions(null);
    setTaskPassed(null);
  }

  const activeModuleIndex = primer.modules.findIndex(
    (m) => m.id === selectedView
  );
  const activeModule =
    activeModuleIndex >= 0 ? primer.modules[activeModuleIndex] : null;
  const activeTaskIndex =
    activeModule?.tasks.findIndex((t) => t.id === selectedTaskId) ?? -1;
  const activeTask =
    activeTaskIndex >= 0 && activeModule
      ? activeModule.tasks[activeTaskIndex]
      : activeModule?.tasks[0] ?? null;

  const previewDoc = useMemo(() => {
    if (primer.playground.mode !== "dom") return "";
    return buildPreviewHtml(playgroundFiles);
  }, [playgroundFiles, primer.playground.mode]);

  function updatePlaygroundFiles(next: FileMap) {
    setPlaygroundFiles(next);
    setPgSavedLabel(false);
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onSavePlaygroundFiles(next);
      setPgSavedLabel(true);
    }, 350);
  }

  function loadFilesIntoPlayground(files: FileMap) {
    const merged = { ...files };
    updatePlaygroundFiles(merged);
    const firstKey = Object.keys(merged)[0];
    if (firstKey) setActiveTab(firstKey);
    setPgLogs([]);
    setPgError(null);
    setPgSql(null);
    setTaskAssertions(null);
    setTaskPassed(null);
  }

  function selectChapter(mod: PrimerModule) {
    setSelectedView(mod.id);
    const nextTask =
      mod.tasks.find((t) => !completedTaskSet.has(t.id)) ?? mod.tasks[0];
    if (nextTask) {
      setSelectedTaskId(nextTask.id);
      loadFilesIntoPlayground(nextTask.starterFiles);
    }
    setShowExerciseHint(false);
    setShowTaskSolution(false);
  }

  function selectTask(task: PrimerModule["tasks"][number]) {
    setSelectedTaskId(task.id);
    setShowExerciseHint(false);
    setShowTaskSolution(false);
    loadFilesIntoPlayground(task.starterFiles);
  }

  async function runAndVerifyTask() {
    setPgRunning(true);
    setPgError(null);
    try {
      const res = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: primer.playground.mode,
          files: playgroundFiles,
          projectId: project.id,
          taskId: activeTask?.id,
        }),
      });
      const data = (await res.json()) as {
        passed?: boolean;
        assertions?: AssertionResult[];
        logs?: LogEntry[];
        runtimeError?: string;
        sqlResult?: SqlResultTable;
        progress?: SavedProgressState | null;
      };
      setPgLogs(data.logs ?? []);
      setPgError(data.runtimeError ?? null);
      setPgSql(data.sqlResult ?? null);
      setTaskAssertions(data.assertions ?? null);
      setTaskPassed(data.passed ?? null);
      if (data.progress) {
        onTaskProgressUpdate(data.progress);
      }
    } finally {
      setPgRunning(false);
    }
  }

  const runRef = useRef(runAndVerifyTask);
  useEffect(() => {
    runRef.current = runAndVerifyTask;
  });

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runRef.current();
    });
  };

  const masteredCount = primer.modules.filter((m) =>
    completedChapterSet.has(m.id)
  ).length;
  const totalChapters = primer.modules.length;
  const allChaptersMastered = masteredCount === totalChapters;

  const totalTasks = primer.modules.reduce((s, m) => s + m.tasks.length, 0);
  const completedTasksCount = primer.modules.reduce(
    (s, m) => s + m.tasks.filter((t) => completedTaskSet.has(t.id)).length,
    0
  );
  const allQuizCorrect = primer.quiz.every(
    (q) => quizAnswers[q.id] === q.correctIndex
  );

  const activeModuleTasksDone = activeModule
    ? activeModule.tasks.every((t) => completedTaskSet.has(t.id))
    : false;
  const nextTaskInModule =
    activeModule &&
    activeTaskIndex >= 0 &&
    activeTaskIndex + 1 < activeModule.tasks.length
      ? activeModule.tasks[activeTaskIndex + 1]
      : null;

  const fileNames = Object.keys(playgroundFiles);
  const currentCode = playgroundFiles[activeTab] ?? "";
  const monacoLang = activeTab.endsWith(".css")
    ? "css"
    : activeTab.endsWith(".html")
    ? "html"
    : activeTab.endsWith(".sql")
    ? "sql"
    : activeTab.endsWith(".ts") || activeTab.endsWith(".tsx")
    ? "typescript"
    : "javascript";

  return (
    <div
      className="flex flex-1 flex-col min-h-0 bg-[#0b111e] overflow-hidden"
      data-testid="language-primer-studio"
    >
      {/* Top Course Banner */}
      <div className="shrink-0 border-b border-white/[0.09] bg-[#101829] px-5 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/35 bg-sky-500/15 px-3 py-1 text-xs font-semibold text-sky-200 shrink-0">
              <GraduationCap className="h-4 w-4" />
              Language Academy • Track {project.id}
            </span>
            <h1 className="truncate text-base font-bold text-[#f1f5f9] sm:text-lg">
              {primer.headline}
            </h1>
            <span className="hidden xl:inline-flex items-center gap-1.5 text-sm text-slate-300 shrink-0">
              <Clock className="h-4 w-4 text-slate-400" />~
              {primer.estimatedMinutes} min
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2.5 text-sm font-mono text-slate-200">
              <span className="rounded-lg bg-white/[0.06] border border-white/10 px-2.5 py-1 text-emerald-300 font-semibold">
                {completedTasksCount}/{totalTasks} tasks
              </span>
              <span className="text-slate-500">•</span>
              <span>
                {masteredCount}/{totalChapters} chapters
              </span>
            </div>

            <button
              type="button"
              disabled={!isPrimerCompleted && (!allChaptersMastered || !allQuizCorrect)}
              onClick={onCompletePrimerAndStart}
              data-testid="start-milestones-btn"
              title={
                isPrimerCompleted || (allChaptersMastered && allQuizCorrect)
                  ? "Launch Project Milestones"
                  : "Master all chapters & pass the Final Concept Check first"
              }
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-sky-400 to-emerald-400 px-4 py-2 text-sm font-bold text-slate-950 shadow-sm hover:brightness-110 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              {!isPrimerCompleted && (!allChaptersMastered || !allQuizCorrect) ? (
                <Lock className="h-4 w-4" />
              ) : null}
              <span>
                {isPrimerCompleted
                  ? "Open Project Milestones"
                  : "Start Project Milestones"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 3-Pane Course Studio */}
      <div className="flex flex-1 min-h-0 overflow-hidden">
        {/* Left Syllabus Navigation */}
        <aside className="w-80 shrink-0 border-r border-white/[0.09] bg-[#0e1626] flex flex-col overflow-hidden">
          <div className="border-b border-white/[0.08] px-4 py-3.5">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Sequential Syllabus
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {primer.languages.map((lang) => (
                <span
                  key={lang.name}
                  className={`rounded-md border px-2.5 py-0.5 text-xs font-semibold ${lang.badgeClass}`}
                >
                  {lang.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-5">
            {TIERS.map((tier) => {
              const tierMods = primer.modules.filter((m) => m.tier === tier);
              if (tierMods.length === 0) return null;
              return (
                <div key={tier}>
                  <div className="mb-2 flex items-center justify-between px-1">
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider ${TIER_STYLE[tier]}`}
                    >
                      {tier}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {tierMods.filter((m) => completedChapterSet.has(m.id)).length}/
                      {tierMods.length}
                    </span>
                  </div>

                  <div className="space-y-1.5">
                    {tierMods.map((mod) => {
                      const idx = primer.modules.findIndex(
                        (x) => x.id === mod.id
                      );
                      const isDone = completedChapterSet.has(mod.id);
                      const isUnlocked =
                        idx === 0 ||
                        completedChapterSet.has(primer.modules[idx - 1].id);
                      const isCurrent = selectedView === mod.id;
                      const modTasksDone = mod.tasks.filter((t) =>
                        completedTaskSet.has(t.id)
                      ).length;

                      return (
                        <button
                          key={mod.id}
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => selectChapter(mod)}
                          title={
                            isUnlocked
                              ? mod.title
                              : "Complete all tasks in the previous chapter to unlock"
                          }
                          data-testid={`syllabus-chapter-${mod.id}`}
                          className={`w-full flex items-start gap-2.5 rounded-xl border px-3 py-3 text-left transition-all ${
                            !isUnlocked
                              ? "border-transparent bg-white/[0.015] text-slate-500 opacity-55 cursor-not-allowed"
                              : isCurrent
                              ? "border-sky-400/50 bg-sky-500/15 text-white shadow-sm"
                              : "border-white/[0.06] bg-white/[0.02] hover:border-white/20 text-slate-200"
                          }`}
                        >
                          {!isUnlocked ? (
                            <Lock className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                          ) : isDone ? (
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-sky-400 mt-0.5 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="text-[13px] font-semibold leading-snug">
                              {idx + 1}. {mod.title}
                            </div>
                            <div className="mt-1 flex items-center justify-between text-xs text-slate-400 font-mono">
                              <span>
                                {mod.languageTag} • {mod.durationMinutes}m
                              </span>
                              <span
                                className={
                                  modTasksDone === mod.tasks.length
                                    ? "text-emerald-400 font-semibold"
                                    : "text-sky-300"
                                }
                              >
                                {modTasksDone}/{mod.tasks.length}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {/* Final Knowledge Check Node */}
            <div className="border-t border-white/[0.08] pt-3">
              <button
                type="button"
                disabled={!allChaptersMastered && !isPrimerCompleted}
                onClick={() => setSelectedView("quiz")}
                title={
                  allChaptersMastered || isPrimerCompleted
                    ? "Take the Final Concept Check"
                    : "Master all chapters first to unlock the Final Check"
                }
                data-testid="syllabus-quiz-btn"
                className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-3 text-sm font-semibold transition-all ${
                  !allChaptersMastered && !isPrimerCompleted
                    ? "border-white/5 bg-white/[0.015] text-slate-500 opacity-55 cursor-not-allowed"
                    : selectedView === "quiz"
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                    : "border-white/10 bg-white/[0.03] text-slate-100 hover:border-emerald-500/40"
                }`}
              >
                <span className="flex items-center gap-2">
                  {!allChaptersMastered && !isPrimerCompleted ? (
                    <Lock className="h-4 w-4 text-slate-500" />
                  ) : (
                    <HelpCircle className="h-4 w-4 text-emerald-400" />
                  )}
                  <span>Final Concept Check</span>
                </span>
                {allQuizCorrect && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
              </button>
            </div>
          </div>
        </aside>

        {/* Center Focused Lesson Reader */}
        <main className="flex-1 min-w-0 overflow-y-auto bg-[#0b111e] bg-grid-pattern p-6 lg:p-8">
          {activeModule ? (
            <div className="mx-auto max-w-3xl space-y-6">
              {/* Chapter Header */}
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`rounded-full border px-3 py-0.5 text-xs font-bold ${TIER_STYLE[activeModule.tier]}`}
                  >
                    {activeModule.tier}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-0.5 font-mono text-xs text-slate-200">
                    {activeModule.languageTag}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm text-slate-300">
                    <Clock className="h-4 w-4 text-slate-400" />
                    {activeModule.durationMinutes} min lesson
                  </span>
                  {completedChapterSet.has(activeModule.id) && (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-400">
                      <CheckCircle2 className="h-4 w-4" />
                      Mastered
                    </span>
                  )}
                </div>

                <h2 className="mt-3 text-2xl font-bold tracking-tight text-white">
                  Chapter {activeModuleIndex + 1}: {activeModule.title}
                </h2>
                <p className="mt-2.5 text-[15px] leading-[1.7] text-[#dce5f0]">
                  {activeModule.summary}
                </p>
              </div>

              {/* From-Scratch Deep Dive */}
              <section className="rounded-2xl border border-white/[0.09] bg-[#101829] p-6 space-y-3.5">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                  <BookOpen className="h-4 w-4" />
                  <span>From-Scratch Deep Dive</span>
                </div>
                <div className="space-y-3 text-[15px] leading-[1.7] text-[#d3deec]">
                  {activeModule.deepDive.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="mt-4 rounded-xl border border-sky-400/30 bg-sky-500/[0.08] px-4 py-3.5">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-300">
                    <Cpu className="h-4 w-4" />
                    Mental Model
                  </div>
                  <div className="mt-1.5 font-mono text-[13px] text-sky-100 leading-relaxed">
                    {activeModule.mentalModel}
                  </div>
                </div>
              </section>

              {/* Syntax Anatomy Breakdown */}
              <section className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#101829]">
                <div className="border-b border-white/[0.08] bg-[#141f35] px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-200">
                  Syntax Anatomy Breakdown
                </div>
                <div className="divide-y divide-white/[0.07]">
                  {activeModule.syntaxBreakdown.map((item, idx) => (
                    <div
                      key={idx}
                      className="grid gap-2 px-5 py-3 sm:grid-cols-12 sm:items-center"
                    >
                      <code className="sm:col-span-5 font-mono text-[13px] font-semibold text-sky-300 break-all">
                        {item.token}
                      </code>
                      <span className="sm:col-span-7 text-sm text-slate-200 leading-relaxed">
                        {item.meaning}
                      </span>
                    </div>
                  ))}
                </div>
              </section>

              {/* Annotated Code Example */}
              <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1422]">
                <div className="flex items-center justify-between border-b border-white/10 bg-[#141f35] px-5 py-3 text-sm">
                  <span className="flex items-center gap-2 font-semibold text-slate-100">
                    <Code2 className="h-4 w-4 text-sky-400" />
                    {activeModule.codeExample.title}
                  </span>
                </div>
                <pre className="overflow-x-auto p-5 font-mono text-[13.5px] leading-relaxed text-slate-100">
                  <code>{activeModule.codeExample.code}</code>
                </pre>
              </section>

              {/* Multi-Task Sequential Practice Lab */}
              <section
                className="rounded-2xl border border-sky-400/35 bg-[#101829] p-6 space-y-4"
                data-testid="chapter-tasks-section"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
                    <FlaskConical className="h-4 w-4" />
                    <span>
                      Practice Tasks (
                      {
                        activeModule.tasks.filter((t) =>
                          completedTaskSet.has(t.id)
                        ).length
                      }
                      /{activeModule.tasks.length} Completed)
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">
                    Complete each task to unlock the next
                  </span>
                </div>

                {/* Sequential Task Pills */}
                <div className="grid gap-2 sm:grid-cols-2">
                  {activeModule.tasks.map((task, tIdx) => {
                    const isSelected = activeTask?.id === task.id;
                    const isTaskDone = completedTaskSet.has(task.id);
                    const isTaskUnlocked =
                      tIdx === 0 ||
                      completedTaskSet.has(activeModule.tasks[tIdx - 1].id);

                    return (
                      <button
                        key={task.id}
                        type="button"
                        disabled={!isTaskUnlocked}
                        onClick={() => selectTask(task)}
                        title={
                          isTaskUnlocked
                            ? task.title
                            : "Verify the previous task first to unlock"
                        }
                        data-testid={`primer-task-tab-${task.id}`}
                        className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[13px] font-semibold transition-all ${
                          !isTaskUnlocked
                            ? "border-white/5 bg-white/[0.015] text-slate-500 opacity-55 cursor-not-allowed"
                            : isSelected
                            ? "border-sky-400 bg-sky-500/20 text-white shadow-sm"
                            : isTaskDone
                            ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15"
                            : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-white/25"
                        }`}
                      >
                        {!isTaskUnlocked ? (
                          <Lock className="h-4 w-4 text-slate-500 shrink-0" />
                        ) : isTaskDone ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Circle className="h-4 w-4 text-sky-400 shrink-0" />
                        )}
                        <span className="truncate">{task.title}</span>
                      </button>
                    );
                  })}
                </div>

                {activeTask && (
                  <div className="rounded-xl border border-white/10 bg-[#0b111e] p-5 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${DIFFICULTY_STYLE[activeTask.difficulty]}`}
                      >
                        {activeTask.difficulty}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            loadFilesIntoPlayground(activeTask.starterFiles)
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/10"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Load Starter
                        </button>
                        <button
                          type="button"
                          onClick={runAndVerifyTask}
                          disabled={pgRunning}
                          data-testid="verify-primer-task-btn"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          Run & Verify Task
                        </button>
                      </div>
                    </div>

                    <p className="text-[15px] text-slate-100 leading-[1.65]">
                      {activeTask.prompt}
                    </p>

                    <div className="flex flex-wrap items-center gap-5 text-sm">
                      <button
                        type="button"
                        onClick={() => setShowExerciseHint((v) => !v)}
                        className="inline-flex items-center gap-1.5 font-medium text-amber-300 hover:text-amber-200"
                      >
                        <Lightbulb className="h-4 w-4" />
                        {showExerciseHint ? "Hide Hint" : "Show Hint"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowTaskSolution((v) => !v)}
                        className="inline-flex items-center gap-1.5 font-medium text-sky-300 hover:text-sky-200"
                      >
                        <Eye className="h-4 w-4" />
                        {showTaskSolution ? "Hide Solution" : "View Solution"}
                      </button>
                    </div>

                    {showExerciseHint && (
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-100 leading-relaxed">
                        {activeTask.hint}
                      </div>
                    )}

                    {showTaskSolution && (
                      <div className="rounded-xl border border-sky-500/30 bg-[#080d17] overflow-hidden">
                        <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-sky-300 font-semibold">
                          <span>Task Reference Solution</span>
                          <button
                            type="button"
                            onClick={() =>
                              loadFilesIntoPlayground(activeTask.solutionFiles)
                            }
                            className="rounded-md bg-sky-500/20 px-2.5 py-1 font-semibold hover:bg-sky-500/30"
                          >
                            Apply to Sandbox
                          </button>
                        </div>
                        <pre className="p-4 font-mono text-[13px] text-slate-200 overflow-x-auto leading-relaxed">
                          {Object.entries(activeTask.solutionFiles)
                            .map(([k, v]) => `// ${k}\n${v}`)
                            .join("\n\n")}
                        </pre>
                      </div>
                    )}

                    {/* Task Checks Display */}
                    <div className="space-y-2 border-t border-white/10 pt-3.5">
                      {(taskAssertions ??
                        activeTask.checks.map((c, idx) => ({
                          id: `c-${idx}`,
                          label: c.label,
                          passed: false,
                          expected: "",
                          actual: "",
                          pending: true,
                        }))
                      ).map((chk) => {
                        const isPending = "pending" in chk && chk.pending;
                        return (
                          <div
                            key={chk.id}
                            className={`rounded-xl border px-3.5 py-2.5 text-sm ${
                              isPending
                                ? "border-white/10 bg-white/[0.02] text-slate-300"
                                : chk.passed
                                ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200"
                                : "border-rose-500/40 bg-rose-500/10 text-rose-200"
                            }`}
                          >
                            <div className="flex items-center gap-2.5 font-medium">
                              {isPending ? (
                                <Circle className="h-4 w-4 text-slate-500 shrink-0" />
                              ) : chk.passed ? (
                                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                              )}
                              <span>{chk.label}</span>
                            </div>
                            {!isPending && !chk.passed && (
                              <div className="mt-1.5 ml-6 font-mono text-xs text-rose-200/90">
                                Expected: {chk.expected} • Actual: {chk.actual}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {completedTaskSet.has(activeTask.id) && nextTaskInModule && (
                      <button
                        type="button"
                        onClick={() => selectTask(nextTaskInModule)}
                        data-testid="next-primer-task-btn"
                        className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
                      >
                        <span>Continue to {nextTaskInModule.title}</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )}
              </section>

              {/* Common Mistake vs Production Pattern */}
              <section className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.06] p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-300">
                      <AlertTriangle className="h-4 w-4" />
                      Beginner Mistake
                    </div>
                    <pre className="mt-2 font-mono text-[13px] text-rose-100 whitespace-pre-wrap leading-relaxed">
                      {activeModule.pitfall.wrong}
                    </pre>
                  </div>
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      Production Pattern
                    </div>
                    <pre className="mt-2 font-mono text-[13px] text-emerald-100 whitespace-pre-wrap leading-relaxed">
                      {activeModule.pitfall.right}
                    </pre>
                  </div>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">
                  <strong className="text-slate-100">Why it matters:</strong>{" "}
                  {activeModule.pitfall.reason}
                </p>
              </section>

              {/* Key Takeaways */}
              <section className="rounded-2xl border border-white/[0.09] bg-[#101829] p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2.5">
                  Key Takeaways
                </div>
                <ul className="space-y-2 text-sm text-slate-200 leading-relaxed">
                  {activeModule.keyTakeaways.map((tip, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Sparkles className="h-4 w-4 text-amber-400 mt-0.5 shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* Chapter Navigation Footer (Gated by All Chapter Tasks Completed) */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 pb-8">
                <button
                  type="button"
                  disabled={activeModuleIndex <= 0}
                  onClick={() => {
                    if (activeModuleIndex > 0) {
                      selectChapter(primer.modules[activeModuleIndex - 1]);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10 disabled:opacity-40"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Previous Chapter
                </button>

                <button
                  type="button"
                  disabled={!activeModuleTasksDone}
                  onClick={() => {
                    onCompleteChapter(activeModule.id);
                    if (activeModuleIndex + 1 < primer.modules.length) {
                      selectChapter(primer.modules[activeModuleIndex + 1]);
                    } else {
                      setSelectedView("quiz");
                    }
                  }}
                  data-testid="complete-chapter-btn"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  {!activeModuleTasksDone && <Lock className="h-4 w-4" />}
                  <span>
                    {!activeModuleTasksDone
                      ? `Complete all ${activeModule.tasks.length} tasks to unlock next chapter`
                      : activeModuleIndex + 1 < primer.modules.length
                      ? "Mark Chapter Mastered & Next"
                      : "Mark Mastered & Take Final Check"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            /* Final Concept Check View */
            <div
              className="mx-auto max-w-2xl space-y-5 pb-10"
              data-testid="primer-quiz-section"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/15 px-3 py-0.5 text-xs font-bold text-emerald-300">
                  <HelpCircle className="h-4 w-4" />
                  Final Readiness Check
                </span>
                <h2 className="mt-2.5 text-2xl font-bold text-white">
                  Verify Your {project.stackLabel} Mastery
                </h2>
                <p className="mt-1.5 text-[15px] text-slate-300 leading-relaxed">
                  Answer all concept questions accurately to unlock Project{" "}
                  {project.id}&apos;s 4 hands-on build milestones.
                </p>
              </div>

              <div className="space-y-4">
                {primer.quiz.map((q, qIdx) => {
                  const chosen = quizAnswers[q.id];
                  const isAnswered = chosen !== undefined;
                  const isRight = chosen === q.correctIndex;

                  return (
                    <div
                      key={q.id}
                      className="rounded-2xl border border-white/10 bg-[#101829] p-5"
                    >
                      <div className="text-[15px] font-semibold text-slate-100 leading-snug">
                        {qIdx + 1}. {q.question}
                      </div>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          const correctOpt = optIdx === q.correctIndex;
                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setQuizAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`w-full flex items-center justify-between gap-2 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                                !isAnswered
                                  ? "border-white/10 bg-white/[0.02] text-slate-200 hover:border-sky-500/40 hover:bg-sky-500/10"
                                  : selected && correctOpt
                                  ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                                  : selected && !correctOpt
                                  ? "border-rose-500/50 bg-rose-500/15 text-rose-200"
                                  : correctOpt
                                  ? "border-emerald-500/30 bg-emerald-500/5 text-emerald-300"
                                  : "border-white/5 bg-transparent text-slate-500"
                              }`}
                            >
                              <span className="font-mono text-[13px]">{opt}</span>
                              {isAnswered &&
                                selected &&
                                (correctOpt ? (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-rose-400 shrink-0" />
                                ))}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <div
                          className={`mt-3 rounded-xl px-4 py-3 text-sm ${
                            isRight
                              ? "bg-emerald-500/10 text-emerald-200"
                              : "bg-amber-500/10 text-amber-200"
                          }`}
                        >
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.08] p-5">
                <div>
                  <div className="text-base font-bold text-white">
                    Ready to Build {project.title}?
                  </div>
                  <div className="text-sm text-slate-200 mt-0.5">
                    {completedTasksCount}/{totalTasks} tasks • {masteredCount}/
                    {totalChapters} chapters mastered
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!allChaptersMastered || !allQuizCorrect}
                  onClick={onCompletePrimerAndStart}
                  data-testid="complete-primer-btn"
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-slate-950 hover:bg-emerald-400 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                >
                  {(!allChaptersMastered || !allQuizCorrect) && (
                    <Lock className="h-4 w-4" />
                  )}
                  <span>
                    {!allQuizCorrect
                      ? "Answer all quiz questions correctly to unlock"
                      : "Complete Language Track & Start Milestone 1"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Right Sticky Practice Sandbox */}
        <aside className="hidden lg:flex w-[38%] shrink-0 flex-col border-l border-white/[0.09] bg-[#0e1626] overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#131d31] px-4 py-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-100 truncate">
                <Terminal className="h-4 w-4 text-sky-400 shrink-0" />
                <span className="truncate">
                  {activeTask ? activeTask.title : primer.playground.title}
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate">
                {primer.playground.prompt}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-300 shrink-0">
              <Save className="h-3.5 w-3.5 text-emerald-400" />
              {pgSavedLabel ? "Saved" : "Saving..."}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#0b111e] px-3 py-2">
            <div className="flex items-center gap-1.5">
              {fileNames.map((fn) => (
                <button
                  key={fn}
                  type="button"
                  onClick={() => setActiveTab(fn)}
                  className={`rounded-md px-3 py-1 font-mono text-xs font-medium transition-colors ${
                    activeTab === fn
                      ? "bg-white/10 text-sky-300"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {fn}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  loadFilesIntoPlayground(
                    activeTask
                      ? activeTask.starterFiles
                      : primer.playground.starterFiles
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-white/5"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={runAndVerifyTask}
                disabled={pgRunning}
                data-testid="run-playground-btn"
                className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1 text-xs font-bold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Verify (Ctrl+↵)
              </button>
            </div>
          </div>

          {/* Editor */}
          <div className="flex-1 min-h-0 border-b border-white/[0.08]">
            <Editor
              height="100%"
              theme="vs-dark"
              path={`primer-${project.id}-${activeTask?.id ?? "pg"}/${activeTab}`}
              language={monacoLang}
              value={currentCode}
              onChange={(val) => {
                if (val !== undefined) {
                  updatePlaygroundFiles({
                    ...playgroundFiles,
                    [activeTab]: val,
                  });
                }
              }}
              onMount={handleMount}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                fontFamily: "var(--font-mono), Consolas, monospace",
                lineHeight: 22,
                lineNumbersMinChars: 3,
                scrollBeyondLastLine: false,
                automaticLayout: true,
                padding: { top: 12, bottom: 12 },
                wordWrap: "on",
              }}
            />
          </div>

          {/* Live Output & Task Status */}
          <div className="h-64 shrink-0 overflow-auto bg-[#0b111e] p-3.5 space-y-2.5">
            {taskPassed !== null && (
              <div
                className={`rounded-lg border px-3 py-2 text-xs font-semibold flex items-center justify-between ${
                  taskPassed
                    ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                    : "border-rose-500/40 bg-rose-500/15 text-rose-300"
                }`}
              >
                <span>
                  {taskPassed
                    ? "Task Verified & Saved ✓"
                    : "Task Checks Not Passing Yet"}
                </span>
                {taskAssertions && (
                  <span className="font-mono">
                    {taskAssertions.filter((a) => a.passed).length}/
                    {taskAssertions.length}
                  </span>
                )}
              </div>
            )}

            {primer.playground.mode === "dom" ? (
              <iframe
                title="Language Playground Preview"
                srcDoc={previewDoc}
                sandbox="allow-scripts allow-same-origin"
                className="h-44 w-full rounded-lg border border-white/10 bg-[#0f172a]"
              />
            ) : (
              <div className="space-y-2 font-mono text-[13px]">
                {pgError && (
                  <div className="rounded border border-rose-500/30 bg-rose-500/10 p-2.5 text-rose-300">
                    {pgError}
                  </div>
                )}
                {pgSql && pgSql.columns.length > 0 && (
                  <div className="overflow-x-auto rounded border border-white/10">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-900 text-sky-300">
                        <tr>
                          {pgSql.columns.map((c) => (
                            <th
                              key={c}
                              className="px-2.5 py-2 border-b border-white/10"
                            >
                              {c}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {pgSql.rows.map((r, ri) => (
                          <tr key={ri} className="border-b border-white/5">
                            {r.map((cell, ci) => (
                              <td
                                key={ci}
                                className="px-2.5 py-1.5 text-slate-200"
                              >
                                {cell === null ? "NULL" : String(cell)}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {pgLogs.length === 0 && !pgError && !pgSql ? (
                  <div className="text-slate-400 italic text-xs">
                    Click &ldquo;Verify (Ctrl+Enter)&rdquo; to run your practice task.
                  </div>
                ) : (
                  pgLogs.map((l, i) => (
                    <div
                      key={i}
                      className="rounded bg-white/[0.05] px-3 py-1.5 text-slate-100"
                    >
                      {l.message}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
