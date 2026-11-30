"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  FlaskConical,
  Lightbulb,
  Lock,
  Unlock,
  XCircle,
} from "lucide-react";
import type {
  AssertionResult,
  ClientProjectMeta,
  ClientStepMeta,
  EvaluationResult,
} from "@/types/curriculum";

interface LeftRoadmapPaneProps {
  projects: ClientProjectMeta[];
  activeProject: ClientProjectMeta;
  activeStep: ClientStepMeta;
  completedStepIds: string[];
  completedPrimerProjectIds: number[];
  unlockedProjectIds: number[];
  evaluationResult: EvaluationResult | null;
  hasNextStep: boolean;
  onSelectProject: (projectId: number) => void;
  onSelectStep: (stepId: string) => void;
  onNextStep: () => void;
  onOpenLanguagePrimer: () => void;
}

export function LeftRoadmapPane({
  projects,
  activeProject,
  activeStep,
  completedStepIds,
  completedPrimerProjectIds,
  unlockedProjectIds,
  evaluationResult,
  hasNextStep,
  onSelectProject,
  onSelectStep,
  onNextStep,
  onOpenLanguagePrimer,
}: LeftRoadmapPaneProps) {
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [revealedHints, setRevealedHints] = useState<number>(0);
  const [guideOpen, setGuideOpen] = useState(true);

  const completedSet = new Set(completedStepIds);
  const unlockedSet = new Set(unlockedProjectIds);

  const [lastStepId, setLastStepId] = useState(activeStep.id);
  if (lastStepId !== activeStep.id) {
    setLastStepId(activeStep.id);
    setRevealedHints(0);
  }

  const assertionMap = new Map<string, AssertionResult>();
  if (evaluationResult) {
    for (const a of evaluationResult.assertions) {
      assertionMap.set(a.id, a);
    }
  }

  const projectDoneCount = activeProject.steps.filter((s) =>
    completedSet.has(s.id)
  ).length;

  return (
    <aside className="flex h-full flex-col bg-[#0e1626] border-r border-white/[0.09] overflow-hidden">
      {/* Project Selector Header */}
      <div className="border-b border-white/[0.08] p-3.5 bg-[#121c30]">
        <button
          type="button"
          onClick={() => setProjectsOpen((o) => !o)}
          className="w-full flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0b111e] px-3.5 py-2.5 text-left hover:border-sky-500/50 transition-colors"
          data-testid="project-selector-btn"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400">
              <span>Project {activeProject.id} of 6</span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-300 truncate">
                {activeProject.stackLabel}
              </span>
            </div>
            <div className="truncate text-sm font-bold text-slate-100 mt-0.5">
              {activeProject.title}
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <span className="rounded-md bg-white/[0.06] px-2 py-0.5 text-xs font-mono text-slate-200">
              {projectDoneCount}/4
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${
                projectsOpen ? "rotate-180" : ""
              }`}
            />
          </div>
        </button>

        {projectsOpen && (
          <div className="mt-2 space-y-1.5 rounded-xl border border-white/10 bg-[#0b111e] p-2 max-h-72 overflow-y-auto">
            {projects.map((p) => {
              const isUnlocked = unlockedSet.has(p.id);
              const done = p.steps.filter((s) => completedSet.has(s.id)).length;
              const isActive = p.id === activeProject.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => {
                    onSelectProject(p.id);
                    setProjectsOpen(false);
                  }}
                  title={
                    isUnlocked
                      ? p.title
                      : "Complete all 4 milestones of the previous project to unlock"
                  }
                  data-testid={`select-project-${p.id}`}
                  className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                    !isUnlocked
                      ? "opacity-50 cursor-not-allowed text-slate-500"
                      : isActive
                      ? "bg-sky-500/15 border border-sky-500/40 text-sky-100"
                      : "hover:bg-white/[0.05] border border-transparent text-slate-200"
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 font-semibold truncate">
                      {done === 4 ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />
                      ) : isUnlocked ? (
                        <Unlock className="h-4 w-4 text-sky-400 shrink-0" />
                      ) : (
                        <Lock className="h-4 w-4 text-slate-500 shrink-0" />
                      )}
                      <span className="truncate">
                        {p.id}. {p.shortTitle}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400 pl-6 truncate">
                      {p.stackLabel}
                    </div>
                  </div>
                  <span className="font-mono text-xs text-slate-400 shrink-0">
                    {isUnlocked ? `${done}/4` : "Locked"}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Language Primer Shortcut + Sequential 4 Milestone Steps Strip */}
      <div className="border-b border-white/[0.08] px-3.5 py-3 bg-[#0b111e] space-y-3">
        <button
          type="button"
          onClick={onOpenLanguagePrimer}
          data-testid="review-language-primer-btn"
          className="w-full flex items-center justify-between rounded-lg border border-sky-500/30 bg-sky-500/[0.08] px-3 py-2 text-xs font-semibold text-sky-200 hover:bg-sky-500/15 transition-colors"
        >
          <span className="flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-sky-400" />
            <span>Language Academy: {activeProject.stackLabel}</span>
          </span>
          <span className="font-mono text-sky-300">
            {completedPrimerProjectIds.includes(activeProject.id)
              ? "Learned ✓"
              : "Study →"}
          </span>
        </button>

        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
            Project Milestones (Sequential)
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {activeProject.steps.map((step, sIdx) => {
              const isDone = completedSet.has(step.id);
              const isUnlocked =
                sIdx === 0 ||
                completedSet.has(activeProject.steps[sIdx - 1].id);
              const isCurrent = step.id === activeStep.id;
              return (
                <button
                  key={step.id}
                  type="button"
                  disabled={!isUnlocked}
                  onClick={() => onSelectStep(step.id)}
                  title={
                    isUnlocked
                      ? step.title
                      : "Pass the previous milestone first to unlock"
                  }
                  data-testid={`step-tab-${step.id}`}
                  className={`flex items-center justify-center gap-1 rounded-lg px-2 py-2 text-xs font-semibold border transition-colors ${
                    !isUnlocked
                      ? "border-white/5 bg-white/[0.015] text-slate-500 opacity-55 cursor-not-allowed"
                      : isCurrent
                      ? "border-sky-400 bg-sky-500/20 text-sky-200"
                      : isDone
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                      : "border-white/10 bg-white/[0.03] text-slate-300 hover:text-white hover:border-white/25"
                  }`}
                >
                  {!isUnlocked ? (
                    <Lock className="h-3.5 w-3.5 shrink-0" />
                  ) : isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 shrink-0" />
                  )}
                  <span>M{step.stepNumber}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Scrollable Guide, Hints & Test Assertions */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {/* Step Header */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center rounded-full bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
              Milestone {activeStep.stepNumber} of 4
            </span>
            {completedSet.has(activeStep.id) && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Completed
              </span>
            )}
          </div>
          <h2 className="mt-2.5 text-lg font-bold text-slate-100 leading-snug">
            {activeStep.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
            {activeStep.summary}
          </p>
        </div>

        {/* Concept & Syntax Guide */}
        <section className="rounded-xl border border-white/[0.09] bg-[#101829] overflow-hidden">
          <button
            type="button"
            onClick={() => setGuideOpen((o) => !o)}
            className="w-full flex items-center justify-between px-4 py-3 text-sm font-semibold text-slate-100 bg-[#141f35] hover:bg-[#18253f] transition-colors"
          >
            <span className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-sky-400" />
              Concept & Syntax Guide
            </span>
            {guideOpen ? (
              <ChevronDown className="h-4 w-4 text-slate-400" />
            ) : (
              <ChevronRight className="h-4 w-4 text-slate-400" />
            )}
          </button>

          {guideOpen && (
            <div className="p-4 space-y-3.5 text-sm leading-relaxed">
              <div>
                <div className="font-bold text-sky-300 mb-1">Why it matters</div>
                <p className="text-slate-200">{activeStep.conceptGuide.why}</p>
              </div>

              <div>
                <div className="font-bold text-sky-300 mb-1">How to build it</div>
                <ol className="list-decimal pl-5 space-y-1.5 text-slate-200">
                  {activeStep.conceptGuide.how.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ol>
              </div>

              <div>
                <div className="font-semibold text-slate-400 text-xs uppercase tracking-wider mb-1.5">
                  Syntax Reference
                </div>
                <pre className="rounded-lg bg-[#080d17] border border-white/10 p-3 overflow-x-auto font-mono text-xs text-slate-100 leading-relaxed">
                  <code>{activeStep.conceptGuide.syntaxSnippet}</code>
                </pre>
              </div>
            </div>
          )}
        </section>

        {/* Collapsible Hints */}
        <section className="rounded-xl border border-white/[0.09] bg-[#101829] p-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-semibold text-amber-300">
              <Lightbulb className="h-4 w-4" />
              Hints ({revealedHints}/{activeStep.hints.length})
            </span>
            {revealedHints < activeStep.hints.length && (
              <button
                type="button"
                onClick={() => setRevealedHints((n) => n + 1)}
                className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Reveal next hint
              </button>
            )}
          </div>
          {revealedHints > 0 && (
            <ul className="mt-3 space-y-2 text-sm text-slate-200 list-disc pl-5 leading-relaxed">
              {activeStep.hints.slice(0, revealedHints).map((hint, i) => (
                <li key={i}>{hint}</li>
              ))}
            </ul>
          )}
        </section>

        {/* Automated Test Assertions */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <FlaskConical className="h-4 w-4 text-emerald-400" />
              Verification Checks
            </span>
            {evaluationResult && (
              <span
                className={`text-xs font-mono font-bold ${
                  evaluationResult.passed ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {evaluationResult.assertions.filter((a) => a.passed).length}/
                {evaluationResult.assertions.length} passed
              </span>
            )}
          </div>

          <div className="space-y-2">
            {activeStep.assertionLabels.map((spec) => {
              const res = assertionMap.get(spec.id);
              return (
                <div
                  key={spec.id}
                  data-testid={`assertion-${spec.id}`}
                  className={`rounded-xl border p-3 text-sm transition-colors ${
                    !res
                      ? "border-white/10 bg-white/[0.02]"
                      : res.passed
                      ? "border-emerald-500/40 bg-emerald-500/10"
                      : "border-rose-500/40 bg-rose-500/10"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {!res ? (
                      <Circle className="h-4 w-4 text-slate-500 mt-0.5 shrink-0" />
                    ) : res.passed ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-400 mt-0.5 shrink-0" />
                    ) : (
                      <XCircle className="h-4 w-4 text-rose-400 mt-0.5 shrink-0" />
                    )}
                    <span className="font-medium text-slate-100 leading-snug">
                      {spec.label}
                    </span>
                  </div>

                  {res && (
                    <div className="mt-2.5 ml-6 space-y-1 font-mono text-xs border-t border-white/10 pt-2">
                      <div className="text-slate-300 break-all">
                        <span className="text-slate-400">Expected: </span>
                        <span className="text-emerald-300">{res.expected}</span>
                      </div>
                      <div className="text-slate-300 break-all">
                        <span className="text-slate-400">Actual:   </span>
                        <span
                          className={
                            res.passed ? "text-emerald-300" : "text-rose-300"
                          }
                        >
                          {res.actual}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {evaluationResult?.passed && hasNextStep && (
            <button
              type="button"
              onClick={onNextStep}
              data-testid="next-milestone-btn"
              className="w-full mt-3 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 hover:bg-emerald-400 transition-colors"
            >
              <span>Continue to Next Milestone</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </section>
      </div>
    </aside>
  );
}
