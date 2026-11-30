"use client";

import React, { useEffect, useRef, useState } from "react";
import Editor, { type OnMount } from "@monaco-editor/react";
import {
  Check,
  Eye,
  FileCode2,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Save,
  X,
} from "lucide-react";
import type { ClientStepMeta, FileMap } from "@/types/curriculum";

interface CenterEditorPaneProps {
  step: ClientStepMeta;
  files: FileMap;
  activeFileName: string;
  isRunning: boolean;
  isCompleted: boolean;
  saveStatus: "saved" | "saving";
  onSelectFile: (fileName: string) => void;
  onChangeFile: (fileName: string, content: string) => void;
  onRunTests: () => void;
  onResetStep: () => void;
  onApplySolution: (solution: FileMap) => void;
}

const LANG_DOT: Record<string, string> = {
  html: "bg-orange-400",
  css: "bg-sky-400",
  javascript: "bg-amber-400",
  typescript: "bg-blue-400",
  sql: "bg-emerald-400",
};

export function CenterEditorPane({
  step,
  files,
  activeFileName,
  isRunning,
  isCompleted,
  saveStatus,
  onSelectFile,
  onChangeFile,
  onRunTests,
  onResetStep,
  onApplySolution,
}: CenterEditorPaneProps) {
  const [solutionDrawerOpen, setSolutionDrawerOpen] = useState(false);
  const [solutionUnlocked, setSolutionUnlocked] = useState(false);
  const [confirmReveal, setConfirmReveal] = useState(false);
  const [solutionTab, setSolutionTab] = useState<string>(
    step.files[0]?.name ?? "index.html"
  );

  const runTestsRef = useRef(onRunTests);
  useEffect(() => {
    runTestsRef.current = onRunTests;
  }, [onRunTests]);

  const [lastStepId, setLastStepId] = useState(step.id);
  if (lastStepId !== step.id) {
    setLastStepId(step.id);
    setSolutionDrawerOpen(false);
    setConfirmReveal(false);
    setSolutionUnlocked(false);
    setSolutionTab(step.files[0]?.name ?? "index.html");
  }

  const activeFileMeta =
    step.files.find((f) => f.name === activeFileName) ?? step.files[0];
  const currentCode = files[activeFileMeta?.name ?? ""] ?? "";

  const handleMount: OnMount = (editor, monaco) => {
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => {
      runTestsRef.current();
    });
  };

  const canViewSolution = isCompleted || solutionUnlocked;

  return (
    <section className="relative flex h-full flex-col bg-[#0a0e16] overflow-hidden">
      {/* File Tabs Bar */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 bg-[#0f1521] px-2 pt-1.5">
        <div className="flex items-center gap-1 overflow-x-auto">
          {step.files.map((file) => {
            const active = file.name === activeFileMeta?.name;
            return (
              <button
                key={file.name}
                type="button"
                onClick={() => onSelectFile(file.name)}
                data-testid={`file-tab-${file.name}`}
                className={`flex items-center gap-2 rounded-t-md px-3 py-1.5 text-xs font-mono border-t border-x transition-colors shrink-0 ${
                  active
                    ? "bg-[#0a0e16] border-slate-700/80 text-slate-100"
                    : "bg-transparent border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    LANG_DOT[file.language] ?? "bg-slate-400"
                  }`}
                />
                <span>{file.name}</span>
                {file.readOnly && (
                  <span className="rounded bg-slate-800 px-1 text-[10px] text-slate-400">
                    RO
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 pb-1.5 shrink-0">
          <span className="hidden xl:inline-flex items-center gap-1 text-[11px] text-slate-500 mr-1">
            {saveStatus === "saving" ? (
              <>
                <Loader2 className="h-3 w-3 animate-spin text-sky-400" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-3 w-3 text-emerald-500/80" />
                Saved
              </>
            )}
          </span>

          <button
            type="button"
            onClick={onResetStep}
            title="Reset Step Code"
            data-testid="reset-code-btn"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Step Code</span>
          </button>

          <button
            type="button"
            onClick={() => setSolutionDrawerOpen(true)}
            data-testid="view-solution-btn"
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
          >
            {canViewSolution ? (
              <Eye className="h-3.5 w-3.5 text-sky-400" />
            ) : (
              <Lock className="h-3.5 w-3.5 text-amber-400" />
            )}
            <span className="hidden md:inline">View Reference Solution</span>
          </button>

          <button
            type="button"
            onClick={onRunTests}
            disabled={isRunning}
            data-testid="run-tests-btn"
            className="inline-flex items-center gap-1.5 rounded-md bg-sky-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60 transition-colors shadow-sm shadow-sky-500/20"
          >
            {isRunning ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Play className="h-3.5 w-3.5 fill-current" />
            )}
            <span>Run Tests</span>
            <kbd className="hidden lg:inline rounded bg-sky-600/40 px-1 text-[10px] font-mono text-slate-950">
              Ctrl+↵
            </kbd>
          </button>
        </div>
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 min-h-0">
        <Editor
          height="100%"
          theme="vs-dark"
          path={`${step.id}/${activeFileMeta?.name ?? "index.html"}`}
          language={activeFileMeta?.language ?? "javascript"}
          value={currentCode}
          onChange={(val) => {
            if (!activeFileMeta?.readOnly && val !== undefined) {
              onChangeFile(activeFileMeta.name, val);
            }
          }}
          onMount={handleMount}
          options={{
            readOnly: Boolean(activeFileMeta?.readOnly),
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "var(--font-mono), Consolas, monospace",
            lineHeight: 22,
            tabSize: 2,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 14, bottom: 14 },
            wordWrap: "on",
          }}
        />
      </div>

      {/* Reference Solution Drawer */}
      {solutionDrawerOpen && (
        <div
          className="absolute inset-0 z-30 flex flex-col bg-[#090d14]/95 backdrop-blur-sm border-t border-slate-800"
          data-testid="solution-drawer"
        >
          <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2.5 bg-[#0f1521]">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-100">
              <FileCode2 className="h-4 w-4 text-sky-400" />
              <span>Reference Solution — {step.title}</span>
            </div>
            <button
              type="button"
              onClick={() => setSolutionDrawerOpen(false)}
              className="rounded p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {!canViewSolution ? (
            <div className="flex-1 flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
              <div className="rounded-full bg-amber-500/10 border border-amber-500/30 p-3 mb-3">
                <Lock className="h-6 w-6 text-amber-400" />
              </div>
              <h3 className="text-sm font-semibold text-slate-100">
                Reference Solution Locked
              </h3>
              <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">
                Pass all milestone assertions to unlock automatically, or confirm
                below if you want to inspect the reference implementation early.
              </p>
              {!confirmReveal ? (
                <button
                  type="button"
                  onClick={() => setConfirmReveal(true)}
                  data-testid="confirm-unlock-solution-btn"
                  className="mt-4 rounded-md border border-amber-500/40 bg-amber-500/10 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 transition-colors"
                >
                  Unlock Reference Solution
                </button>
              ) : (
                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSolutionUnlocked(true)}
                    data-testid="final-confirm-solution-btn"
                    className="rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                  >
                    Yes, Reveal Solution
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReveal(false)}
                    className="rounded-md border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
                  >
                    Keep Trying
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 bg-[#0d121c]">
                <div className="flex items-center gap-1">
                  {step.files
                    .filter((f) => !f.readOnly)
                    .map((f) => (
                      <button
                        key={f.name}
                        type="button"
                        onClick={() => setSolutionTab(f.name)}
                        className={`rounded px-2.5 py-1 text-xs font-mono ${
                          solutionTab === f.name
                            ? "bg-slate-800 text-sky-300"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {f.name}
                      </button>
                    ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onApplySolution(step.referenceSolution);
                    setSolutionDrawerOpen(false);
                  }}
                  data-testid="apply-solution-btn"
                  className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/30"
                >
                  <Check className="h-3.5 w-3.5" />
                  Apply to Editor
                </button>
              </div>
              <pre className="flex-1 overflow-auto p-4 font-mono text-xs text-slate-200 leading-relaxed bg-[#070a10]">
                <code>{step.referenceSolution[solutionTab] ?? ""}</code>
              </pre>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
