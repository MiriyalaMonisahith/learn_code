import { createMemoryDatabase } from "@/lib/db/sqlite";
import { createJsdomEnvironment } from "@/lib/evaluators/dom";
import { compileSandboxModule } from "@/lib/evaluators/js";
import type {
  AssertionResult,
  FileMap,
  LogEntry,
  PrimerTaskCheck,
  SqlResultTable,
} from "@/types/curriculum";

export interface PrimerEvalResult {
  passed: boolean;
  assertions: AssertionResult[];
  logs: LogEntry[];
  sqlResult?: SqlResultTable;
  runtimeError?: string;
}

export async function evaluatePrimerTask(
  mode: "dom" | "js" | "sql",
  files: FileMap,
  checks: PrimerTaskCheck[] = []
): Promise<PrimerEvalResult> {
  if (mode === "dom") {
    const { dom, ctx, logs, runtimeError } = await createJsdomEnvironment(files);
    try {
      if (runtimeError) {
        return {
          passed: false,
          assertions: checks.map((c, idx) => ({
            id: `c-${idx}`,
            label: c.label,
            passed: false,
            expected: "No runtime errors",
            actual: runtimeError,
          })),
          logs,
          runtimeError,
        };
      }

      const assertions: AssertionResult[] = checks.map((c, idx) => {
        if (c.kind === "dom-exists") {
          const count = ctx.count(c.selector);
          const min = c.minCount ?? 1;
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: count >= min,
            expected: `>= ${min} match(es) for ${c.selector}`,
            actual: `${count} match(es)`,
          };
        }
        if (c.kind === "dom-text") {
          const txt = ctx.text(c.selector);
          const ok = txt.toLowerCase().includes(c.includes.toLowerCase());
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: ok,
            expected: `${c.selector} includes "${c.includes}"`,
            actual: txt || "(empty)",
          };
        }
        if (c.kind === "dom-attr") {
          const el = ctx.query(c.selector);
          const val = el ? el.getAttribute(c.attr) : null;
          const ok =
            c.equals !== undefined ? val === c.equals : val !== null;
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: ok,
            expected:
              c.equals !== undefined
                ? `${c.attr}="${c.equals}"`
                : `attribute "${c.attr}" present`,
            actual: val === null ? "(missing)" : `${c.attr}="${val}"`,
          };
        }
        if (c.kind === "css-match") {
          ctx.setViewport(c.viewportWidth ?? 1024);
          const val = ctx.style(c.selector, c.prop);
          const re = new RegExp(c.regex, "i");
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: re.test(val),
            expected: `${c.selector} ${c.prop} matches /${c.regex}/`,
            actual: val || "(unset)",
          };
        }
        return {
          id: `c-${idx}`,
          label: c.label,
          passed: false,
          expected: "Supported DOM check",
          actual: c.kind,
        };
      });

      return {
        passed: checks.length === 0 || assertions.every((a) => a.passed),
        assertions,
        logs,
      };
    } finally {
      dom.window.close();
    }
  }

  if (mode === "sql") {
    const db = await createMemoryDatabase();
    try {
      db.run("PRAGMA foreign_keys = ON;");
      const entry = Object.keys(files)[0] ?? "query.sql";
      const sql = files[entry] ?? "";
      const results = db.exec(sql);
      const last = results[results.length - 1];
      const sqlResult: SqlResultTable = last
        ? {
            columns: last.columns,
            rows: last.values as (string | number | null)[][],
            rowCount: last.values.length,
          }
        : { columns: [], rows: [], rowCount: 0 };

      const tablesRes = db.exec(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%';"
      );
      const tableNames = (tablesRes[0]?.values ?? []).map((r) => String(r[0]));

      const assertions: AssertionResult[] = checks.map((c, idx) => {
        if (c.kind === "sql-table-exists") {
          const ok = tableNames.includes(c.table);
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: ok,
            expected: `Table "${c.table}" exists`,
            actual: tableNames.join(", ") || "(none)",
          };
        }
        if (c.kind === "sql-columns") {
          const ok =
            sqlResult.columns.length === c.columns.length &&
            sqlResult.columns.every((col, i) => col === c.columns[i]);
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: ok,
            expected: JSON.stringify(c.columns),
            actual: JSON.stringify(sqlResult.columns),
          };
        }
        if (c.kind === "sql-min-rows") {
          const ok =
            sqlResult.rowCount >= c.minRows &&
            (c.maxRows === undefined || sqlResult.rowCount <= c.maxRows);
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: ok,
            expected:
              c.maxRows !== undefined
                ? `${c.minRows}..${c.maxRows} row(s)`
                : `>= ${c.minRows} row(s)`,
            actual: `${sqlResult.rowCount} row(s)`,
          };
        }
        if (c.kind === "sql-row-includes") {
          const serialized = JSON.stringify(sqlResult.rows).toLowerCase();
          const ok = serialized.includes(c.value.toLowerCase());
          return {
            id: `c-${idx}`,
            label: c.label,
            passed: ok,
            expected: `Result includes "${c.value}"`,
            actual: JSON.stringify(sqlResult.rows),
          };
        }
        return {
          id: `c-${idx}`,
          label: c.label,
          passed: false,
          expected: "Supported SQL check",
          actual: c.kind,
        };
      });

      return {
        passed: checks.length === 0 || assertions.every((a) => a.passed),
        assertions,
        logs: [
          {
            level: "log",
            message: last
              ? `Returned ${last.values.length} row(s).`
              : "SQL executed successfully.",
          },
        ],
        sqlResult,
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        passed: false,
        assertions: checks.map((c, idx) => ({
          id: `c-${idx}`,
          label: c.label,
          passed: false,
          expected: "Valid SQL executes cleanly",
          actual: msg,
        })),
        logs: [{ level: "error", message: msg }],
        runtimeError: msg,
      };
    } finally {
      db.close();
    }
  }

  // JS / TS mode
  const entry = Object.keys(files)[0] ?? "app.js";
  const isTs = entry.endsWith(".ts") || entry.endsWith(".tsx");
  const compiled = compileSandboxModule(files[entry] ?? "", { isTs });

  if (!compiled.runtimeError) {
    // Allow top-level async IIFEs / app.handle().then(...) microtasks to flush
    await new Promise((resolve) => setTimeout(resolve, 25));
  }

  if (compiled.runtimeError) {
    return {
      passed: false,
      assertions: checks.map((c, idx) => ({
        id: `c-${idx}`,
        label: c.label,
        passed: false,
        expected: "Code executes cleanly",
        actual: compiled.runtimeError!,
      })),
      logs: compiled.logs,
      runtimeError: compiled.runtimeError,
    };
  }

  const allLogsText = compiled.logs.map((l) => l.message).join("\n");
  const assertions: AssertionResult[] = checks.map((c, idx) => {
    if (c.kind === "js-log-includes") {
      const ok = allLogsText.toLowerCase().includes(c.includes.toLowerCase());
      return {
        id: `c-${idx}`,
        label: c.label,
        passed: ok,
        expected: `console.log includes "${c.includes}"`,
        actual: allLogsText || "(no console output)",
      };
    }
    if (c.kind === "js-log-regex") {
      const re = new RegExp(c.regex, "i");
      return {
        id: `c-${idx}`,
        label: c.label,
        passed: re.test(allLogsText),
        expected: `console.log matches /${c.regex}/`,
        actual: allLogsText || "(no console output)",
      };
    }
    if (c.kind === "js-export-exists") {
      const val = compiled.exports[c.exportName];
      const ok =
        c.typeOf !== undefined ? typeof val === c.typeOf : val !== undefined;
      return {
        id: `c-${idx}`,
        label: c.label,
        passed: ok,
        expected: `${c.exportName} (${c.typeOf ?? "defined"})`,
        actual: val === undefined ? "undefined" : typeof val,
      };
    }
    return {
      id: `c-${idx}`,
      label: c.label,
      passed: false,
      expected: "Supported JS check",
      actual: c.kind,
    };
  });

  return {
    passed: checks.length === 0 || assertions.every((a) => a.passed),
    assertions,
    logs: compiled.logs,
  };
}
