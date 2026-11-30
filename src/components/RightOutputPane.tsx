"use client";

import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import {
  Database,
  Globe,
  Monitor,
  RefreshCw,
  Smartphone,
  Terminal,
} from "lucide-react";
import { buildPreviewHtml } from "@/lib/evaluators/dom-runtime";
import type {
  AssertionResult,
  ClientStepMeta,
  EvaluationResult,
  FileMap,
  HttpExchange,
  LogEntry,
} from "@/types/curriculum";

export type OutputTab = "preview" | "console" | "inspector";

export interface RightOutputPaneHandle {
  runDomTests: (
    step: ClientStepMeta,
    files: FileMap
  ) => Promise<EvaluationResult>;
  reloadPreview: () => void;
}

interface RightOutputPaneProps {
  step: ClientStepMeta;
  files: FileMap;
  activeTab: OutputTab;
  onSelectTab: (tab: OutputTab) => void;
  evaluationResult: EvaluationResult | null;
}

const STATUS_BADGE: Record<number, string> = {
  200: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  201: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  400: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  401: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  403: "bg-rose-500/15 text-rose-300 border-rose-500/30",
  404: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  500: "bg-rose-500/15 text-rose-300 border-rose-500/30",
};

export const RightOutputPane = forwardRef<
  RightOutputPaneHandle,
  RightOutputPaneProps
>(function RightOutputPane(
  { step, files, activeTab, onSelectTab, evaluationResult },
  ref
) {
  const [viewport, setViewport] = useState<"fit" | "desktop" | "mobile">("fit");
  const [previewSrcDoc, setPreviewSrcDoc] = useState<string>("");
  const [previewKey, setPreviewKey] = useState<number>(0);
  const [liveLogs, setLiveLogs] = useState<LogEntry[]>([]);
  const [liveExchanges, setLiveExchanges] = useState<HttpExchange[]>([]);

  const previewIframeRef = useRef<HTMLIFrameElement | null>(null);
  const testIframeRef = useRef<HTMLIFrameElement | null>(null);
  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const bridgeIdRef = useRef<string>(`bridge-${step.id}`);
  useEffect(() => {
    bridgeIdRef.current = `bridge-${step.id}-${Date.now()}`;
    setLiveLogs([]);
    setLiveExchanges([]);
  }, [step.id]);

  // Helper to transpile TS/TSX if step uses app.ts / app.tsx
  async function resolveTranspiledJs(targetFiles: FileMap): Promise<string> {
    const tsCode = targetFiles["app.tsx"] ?? targetFiles["app.ts"];
    if (tsCode !== undefined) {
      const res = await fetch("/api/transpile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: tsCode, isTs: true }),
      });
      if (res.ok) {
        const data = (await res.json()) as { js?: string };
        return data.js ?? "";
      }
    }
    return targetFiles["app.js"] ?? "";
  }

  // Update Live Browser Preview (debounced) when files change
  useEffect(() => {
    if (step.sandbox !== "dom" && step.sandbox !== "fullstack") {
      setPreviewSrcDoc("");
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const transpiledJs = await resolveTranspiledJs(files);
        if (cancelled) return;
        const html = buildPreviewHtml(files, {
          transpiledJs,
          fullstackBridgeId:
            step.sandbox === "fullstack" ? bridgeIdRef.current : undefined,
        });
        setPreviewSrcDoc(html);
      } catch {
        // ignore transient transpile issues while typing
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [files, step.id, step.sandbox, previewKey]);

  // Listen for sandbox console logs & Project 6 fullstack-fetch bridge
  useEffect(() => {
    async function onMessage(ev: MessageEvent) {
      const data = ev.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "sandbox-console") {
        setLiveLogs((prev) => [
          ...prev.slice(-99),
          {
            level: data.level === "error" || data.level === "warn" ? data.level : "log",
            message: String(data.message ?? ""),
          },
        ]);
      }

      if (data.type === "fullstack-fetch") {
        try {
          const res = await fetch("/api/evaluate/fullstack-proxy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              bridgeId: data.bridgeId,
              serverCode: filesRef.current["server.js"] ?? "",
              method: data.method,
              url: data.url,
              headers: data.headers,
              body: data.body,
            }),
          });
          const payload = (await res.json()) as {
            status: number;
            body: unknown;
            exchange?: HttpExchange;
          };
          if (payload.exchange) {
            setLiveExchanges((prev) => [...prev.slice(-29), payload.exchange!]);
          }
          previewIframeRef.current?.contentWindow?.postMessage(
            {
              type: "fullstack-fetch-response",
              reqId: data.reqId,
              status: payload.status,
              body: payload.body,
            },
            "*"
          );
        } catch (err) {
          previewIframeRef.current?.contentWindow?.postMessage(
            {
              type: "fullstack-fetch-response",
              reqId: data.reqId,
              error: err instanceof Error ? err.message : "Proxy failed",
            },
            "*"
          );
        }
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useImperativeHandle(ref, () => ({
    reloadPreview() {
      setLiveLogs([]);
      setPreviewKey((k) => k + 1);
    },
    async runDomTests(targetStep, targetFiles): Promise<EvaluationResult> {
      const started = Date.now();
      const transpiledJs = await resolveTranspiledJs(targetFiles);
      const html = buildPreviewHtml(targetFiles, {
        transpiledJs,
        runTests: targetStep.serializedDomTests ?? [],
      });

      return new Promise<EvaluationResult>((resolve) => {
        const iframe = testIframeRef.current;
        if (!iframe) {
          resolve({
            passed: false,
            assertions: [],
            logs: [{ level: "error", message: "Test sandbox iframe unavailable" }],
            runtimeError: "Test sandbox iframe unavailable",
            durationMs: Date.now() - started,
          });
          return;
        }

        const runId = `run_${Date.now()}_${Math.random().toString(36).slice(2)}`;
        iframe.style.width = "1024px";
        iframe.style.height = "720px";

        const timeout = setTimeout(() => {
          window.removeEventListener("message", handleMsg);
          resolve({
            passed: false,
            assertions: (targetStep.assertionLabels ?? []).map((a) => ({
              id: a.id,
              label: a.label,
              passed: false,
              expected: "Tests complete within timeout",
              actual: "Timed out after 4s",
              error: "Timed out",
            })),
            logs: [{ level: "error", message: "DOM test run timed out" }],
            runtimeError: "DOM test run timed out",
            durationMs: Date.now() - started,
          });
        }, 4000);

        function handleMsg(ev: MessageEvent) {
          const d = ev.data;
          if (!d || d.runId !== runId) return;

          if (d.type === "set-test-viewport" && iframe) {
            iframe.style.width = `${Number(d.width) || 1024}px`;
            iframe.style.height = `${Number(d.height) || 720}px`;
            return;
          }

          if (d.type === "dom-test-results") {
            clearTimeout(timeout);
            window.removeEventListener("message", handleMsg);
            const assertions = (d.assertions ?? []) as AssertionResult[];
            const logs = (d.logs ?? []) as LogEntry[];
            setLiveLogs(logs);
            resolve({
              passed: assertions.length > 0 && assertions.every((a) => a.passed),
              assertions,
              logs,
              durationMs: Date.now() - started,
            });
          }
        }

        window.addEventListener("message", handleMsg);

        iframe.onload = () => {
          iframe.contentWindow?.postMessage(
            { type: "run-dom-tests", runId },
            "*"
          );
        };
        iframe.srcdoc = html;
      });
    },
  }));

  const combinedLogs =
    evaluationResult && evaluationResult.logs.length > 0
      ? evaluationResult.logs
      : liveLogs;

  const exchanges =
    evaluationResult?.httpExchanges && evaluationResult.httpExchanges.length > 0
      ? evaluationResult.httpExchanges
      : liveExchanges;

  const sqlResult = evaluationResult?.sqlResult;

  return (
    <aside className="flex h-full flex-col bg-[#0d121c] border-l border-slate-800/80 overflow-hidden">
      {/* Offscreen Test Iframe for Real Browser DOM & Computed CSS Assertions */}
      <iframe
        ref={testIframeRef}
        title="Automated DOM Test Runner"
        sandbox="allow-scripts allow-same-origin"
        className="fixed -left-[9999px] top-0 pointer-events-none opacity-0"
        style={{ width: "1024px", height: "720px" }}
      />

      {/* Right Pane Header Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0f1521] px-2 pt-1.5">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onSelectTab("preview")}
            data-testid="tab-preview"
            className={`flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-xs font-medium border-t border-x transition-colors ${
              activeTab === "preview"
                ? "bg-[#0d121c] border-slate-700/80 text-sky-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Globe className="h-3.5 w-3.5" />
            <span>Live Browser Preview</span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("console")}
            data-testid="tab-console"
            className={`flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-xs font-medium border-t border-x transition-colors ${
              activeTab === "console"
                ? "bg-[#0d121c] border-slate-700/80 text-sky-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>Console & Test Logs</span>
            {combinedLogs.length > 0 && (
              <span className="rounded-full bg-slate-800 px-1.5 text-[10px] font-mono text-slate-300">
                {combinedLogs.length}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectTab("inspector")}
            data-testid="tab-inspector"
            className={`flex items-center gap-1.5 rounded-t-md px-3 py-1.5 text-xs font-medium border-t border-x transition-colors ${
              activeTab === "inspector"
                ? "bg-[#0d121c] border-slate-700/80 text-sky-300"
                : "border-transparent text-slate-400 hover:text-slate-200"
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>HTTP / SQL Result Table</span>
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        {activeTab === "preview" && (
          <div className="flex-1 flex flex-col min-h-0">
            {step.sandbox === "dom" || step.sandbox === "fullstack" ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800/80 bg-[#0b1019] px-3 py-1.5">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setViewport("fit")}
                      className={`rounded px-2 py-1 text-[11px] font-medium ${
                        viewport === "fit"
                          ? "bg-sky-500/20 text-sky-300"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      Fit
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewport("desktop")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                        viewport === "desktop"
                          ? "bg-sky-500/20 text-sky-300"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Monitor className="h-3 w-3" />
                      1024px
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewport("mobile")}
                      className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium ${
                        viewport === "mobile"
                          ? "bg-sky-500/20 text-sky-300"
                          : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <Smartphone className="h-3 w-3" />
                      375px
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPreviewKey((k) => k + 1)}
                    title="Reload Preview"
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Reload
                  </button>
                </div>

                <div className="flex-1 overflow-auto bg-[#070a10] p-2 flex justify-center">
                  <iframe
                    key={previewKey}
                    ref={previewIframeRef}
                    title="Live Browser Preview"
                    srcDoc={previewSrcDoc}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                    data-testid="live-preview-iframe"
                    className="bg-[#0f172a] border border-slate-800 rounded-md h-full transition-all"
                    style={{
                      width:
                        viewport === "mobile"
                          ? "375px"
                          : viewport === "desktop"
                          ? "1024px"
                          : "100%",
                      minHeight: "100%",
                    }}
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-400">
                <Terminal className="h-8 w-8 text-slate-600 mb-3" />
                <div className="text-sm font-semibold text-slate-200">
                  {step.sandbox === "sql"
                    ? "SQL Sandbox Step"
                    : "Node / JavaScript Sandbox Step"}
                </div>
                <p className="mt-1.5 text-xs max-w-xs leading-relaxed">
                  Click <strong className="text-sky-400">Run Tests</strong> (or{" "}
                  <kbd className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px]">
                    Ctrl+Enter
                  </kbd>
                  ) to execute your code and inspect output in{" "}
                  <strong>Console & Test Logs</strong> or{" "}
                  <strong>HTTP / SQL Result Table</strong>.
                </p>
              </div>
            )}
          </div>
        )}

        {activeTab === "console" && (
          <div
            className="flex-1 overflow-y-auto p-3 space-y-3 font-mono text-xs bg-[#070a10]"
            data-testid="console-output"
          >
            {evaluationResult && (
              <div
                className={`rounded-md border px-3 py-2 flex items-center justify-between ${
                  evaluationResult.passed
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-300"
                }`}
              >
                <span className="font-semibold">
                  {evaluationResult.passed
                    ? "ALL ASSERTIONS PASSED"
                    : "SOME ASSERTIONS FAILED"}
                </span>
                <span className="text-[11px] opacity-80">
                  {evaluationResult.assertions.filter((a) => a.passed).length}/
                  {evaluationResult.assertions.length} •{" "}
                  {evaluationResult.durationMs}ms
                </span>
              </div>
            )}

            {evaluationResult?.runtimeError && (
              <div className="rounded-md border border-rose-500/40 bg-rose-950/40 p-2.5 text-rose-300 whitespace-pre-wrap">
                Runtime Error: {evaluationResult.runtimeError}
              </div>
            )}

            <div>
              <div className="text-[11px] uppercase tracking-wider text-slate-500 mb-1.5">
                Console Stream
              </div>
              {combinedLogs.length === 0 ? (
                <div className="text-slate-600 italic">
                  No console output yet. Use console.log(...) or run tests.
                </div>
              ) : (
                <div className="space-y-1">
                  {combinedLogs.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`rounded px-2 py-1 whitespace-pre-wrap break-all ${
                        entry.level === "error"
                          ? "bg-rose-500/10 text-rose-300"
                          : entry.level === "warn"
                          ? "bg-amber-500/10 text-amber-300"
                          : "bg-slate-900/80 text-slate-200"
                      }`}
                    >
                      <span className="text-slate-500 mr-2">
                        [{entry.level}]
                      </span>
                      {entry.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "inspector" && (
          <div
            className="flex-1 overflow-auto p-3 space-y-4 bg-[#070a10]"
            data-testid="inspector-output"
          >
            {/* SQL Result Table */}
            {step.sandbox === "sql" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    SQLite Query Result
                  </span>
                  {sqlResult && (
                    <span className="font-mono text-[11px] text-slate-400">
                      {sqlResult.rowCount} row(s) •{" "}
                      {sqlResult.statementType ?? "SQL"}
                    </span>
                  )}
                </div>

                {!sqlResult ? (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-500">
                    Run tests to execute your SQL against the isolated SQLite
                    database and view the result table here.
                  </div>
                ) : sqlResult.columns.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-400">
                    Query executed with 0 columns returned.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-lg border border-slate-800">
                    <table
                      className="w-full text-left border-collapse font-mono text-xs"
                      data-testid="sql-result-table"
                    >
                      <thead className="bg-slate-900 text-sky-300">
                        <tr>
                          {sqlResult.columns.map((col) => (
                            <th
                              key={col}
                              className="border-b border-slate-800 px-3 py-2 font-semibold whitespace-nowrap"
                            >
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {sqlResult.rows.length === 0 ? (
                          <tr>
                            <td
                              colSpan={sqlResult.columns.length}
                              className="px-3 py-3 text-slate-500 italic"
                            >
                              0 rows returned
                            </td>
                          </tr>
                        ) : (
                          sqlResult.rows.map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-900/50">
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="px-3 py-1.5 text-slate-200 whitespace-nowrap"
                                >
                                  {cell === null ? (
                                    <span className="text-slate-500 italic">
                                      NULL
                                    </span>
                                  ) : (
                                    String(cell)
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* HTTP Request/Response Inspector */}
            {step.sandbox !== "sql" && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    Simulated HTTP Traffic
                  </span>
                  <span className="font-mono text-[11px] text-slate-400">
                    {exchanges.length} request(s)
                  </span>
                </div>

                {exchanges.length === 0 ? (
                  <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-4 text-xs text-slate-500">
                    Run Express or Full-Stack tests to inspect HTTP requests,
                    status codes, and JSON payloads.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {exchanges.map((ex, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-800 bg-slate-900/60 p-2.5 font-mono text-xs space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="rounded bg-sky-500/15 border border-sky-500/30 px-1.5 py-0.5 text-[11px] font-semibold text-sky-300">
                              {ex.method}
                            </span>
                            <span className="truncate text-slate-200">
                              {ex.path}
                            </span>
                          </div>
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[11px] font-semibold ${
                              STATUS_BADGE[ex.status] ??
                              "bg-slate-800 text-slate-300 border-slate-700"
                            }`}
                          >
                            {ex.status}
                          </span>
                        </div>
                        {ex.requestBody !== undefined &&
                          Object.keys(
                            typeof ex.requestBody === "object" &&
                              ex.requestBody !== null
                              ? ex.requestBody
                              : {}
                          ).length > 0 && (
                            <div className="text-[11px] text-slate-400">
                              <span className="text-slate-500">Req: </span>
                              {JSON.stringify(ex.requestBody)}
                            </div>
                          )}
                        <div className="text-[11px] text-slate-300 bg-[#070a10] rounded p-2 overflow-x-auto">
                          {JSON.stringify(ex.responseBody, null, 2)}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
});
