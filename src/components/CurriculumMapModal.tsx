"use client";

import React from "react";
import {
  BookOpen,
  CheckCircle2,
  Code2,
  Lock,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import type { ClientProjectMeta } from "@/types/curriculum";

interface CurriculumMapModalProps {
  open: boolean;
  projects: ClientProjectMeta[];
  activeProjectId: number;
  completedStepIds: string[];
  completedPrimerProjectIds: number[];
  completedPrimerChapters: string[];
  unlockedProjectIds: number[];
  onClose: () => void;
  onOpenPrimer: (projectId: number) => void;
  onOpenMilestone: (projectId: number, stepId: string) => void;
}

export function CurriculumMapModal({
  open,
  projects,
  activeProjectId,
  completedStepIds,
  completedPrimerProjectIds,
  completedPrimerChapters,
  unlockedProjectIds,
  onClose,
  onOpenPrimer,
  onOpenMilestone,
}: CurriculumMapModalProps) {
  if (!open) return null;

  const completedSteps = new Set(completedStepIds);
  const completedPrimers = new Set(completedPrimerProjectIds);
  const completedChapters = new Set(completedPrimerChapters);
  const unlockedProjects = new Set(unlockedProjectIds);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4"
      data-testid="curriculum-map-modal"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1422] shadow-2xl shadow-black/70">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 bg-[#121c30] px-6 py-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-sky-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Zero-to-Mastery Learning Path</span>
            </div>
            <h2 className="mt-0.5 text-lg font-bold text-white">
              6 Languages & Stacks → 6 Real-World Projects
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Grid */}
        <div className="grid gap-4 overflow-y-auto p-6 md:grid-cols-2">
          {projects.map((p) => {
            const primerDone = completedPrimers.has(p.id);
            const chaptersDone = p.primer.modules.filter((m) =>
              completedChapters.has(m.id)
            ).length;
            const totalChapters = p.primer.modules.length;
            const stepsDone = p.steps.filter((s) =>
              completedSteps.has(s.id)
            ).length;
            const unlocked = unlockedProjects.has(p.id);
            const isActive = p.id === activeProjectId;

            return (
              <div
                key={p.id}
                className={`group flex flex-col justify-between rounded-xl border p-4 transition-all ${
                  !unlocked
                    ? "border-white/[0.05] bg-[#0b111e] opacity-60"
                    : isActive
                    ? "border-sky-500/50 bg-gradient-to-br from-sky-500/10 via-[#101829] to-[#0e1626]"
                    : "border-white/[0.08] bg-[#101829] hover:border-white/20"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <span className="text-sky-400">Project {p.id}</span>
                        <span>•</span>
                        <span>{p.stackLabel}</span>
                      </div>
                      <h3 className="mt-1 text-base font-bold text-slate-100">
                        {p.title}
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 font-mono text-xs text-slate-200 shrink-0">
                      {stepsDone === 4 ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : unlocked ? (
                        <Unlock className="h-3.5 w-3.5 text-sky-400" />
                      ) : (
                        <Lock className="h-3.5 w-3.5 text-slate-500" />
                      )}
                      {stepsDone}/4
                    </span>
                  </div>

                  {/* Language Badges */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {p.primer.languages.map((lang) => (
                      <span
                        key={lang.name}
                        className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${lang.badgeClass}`}
                      >
                        {lang.name}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Two-Stage Action Row */}
                <div className="mt-4 space-y-2 border-t border-white/[0.07] pt-3">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => {
                      onOpenPrimer(p.id);
                      onClose();
                    }}
                    className={`w-full flex items-center justify-between rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
                      !unlocked
                        ? "border-white/5 bg-white/[0.02] text-slate-500 cursor-not-allowed"
                        : primerDone
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/15"
                        : "border-sky-500/30 bg-sky-500/10 text-sky-200 hover:bg-sky-500/20"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      {!unlocked ? (
                        <Lock className="h-3.5 w-3.5" />
                      ) : (
                        <BookOpen className="h-3.5 w-3.5" />
                      )}
                      <span>Phase 1: Learn {p.stackLabel}</span>
                    </span>
                    <span className="font-mono">
                      {!unlocked
                        ? "Locked"
                        : primerDone
                        ? "Completed ✓"
                        : `${chaptersDone}/${totalChapters} chapters`}
                    </span>
                  </button>

                  {/* Stage 2: 4 Milestones */}
                  <div className="grid grid-cols-4 gap-1.5">
                    {p.steps.map((s, sIdx) => {
                      const done = completedSteps.has(s.id);
                      const msUnlocked =
                        unlocked &&
                        primerDone &&
                        (sIdx === 0 ||
                          completedSteps.has(p.steps[sIdx - 1].id));
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={!msUnlocked}
                          onClick={() => {
                            onOpenMilestone(p.id, s.id);
                            onClose();
                          }}
                          title={
                            msUnlocked
                              ? s.title
                              : "Complete Language Track & previous milestone first"
                          }
                          className={`flex items-center justify-center gap-1 rounded-md border py-1.5 text-xs font-medium transition-colors ${
                            !msUnlocked
                              ? "border-white/5 bg-white/[0.015] text-slate-500 cursor-not-allowed"
                              : done
                              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                              : "border-white/10 bg-white/[0.03] text-slate-200 hover:border-sky-500/40 hover:text-sky-200"
                          }`}
                        >
                          {!msUnlocked ? (
                            <Lock className="h-3 w-3" />
                          ) : (
                            <Code2 className="h-3 w-3" />
                          )}
                          <span>M{s.stepNumber}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
