import { createMemoryDatabase } from "@/lib/db/sqlite";
import type {
  AssertionResult,
  EvaluationResult,
  LogEntry,
  SqlDbHelper,
  SqlResultTable,
  SqlTestContext,
  SqlTestSpec,
} from "@/types/curriculum";

function deepEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== typeof b || a === null || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, idx) => deepEqual(v, b[idx]));
  }
  if (typeof a === "object" && typeof b === "object") {
    const keysA = Object.keys(a as Record<string, unknown>);
    const keysB = Object.keys(b as Record<string, unknown>);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      deepEqual(
        (a as Record<string, unknown>)[k],
        (b as Record<string, unknown>)[k]
      )
    );
  }
  return false;
}

export async function evaluateSqlStep(
  userSql: string,
  tests: SqlTestSpec[],
  seedSql?: string
): Promise<EvaluationResult> {
  const started = Date.now();
  const logs: LogEntry[] = [];
  const db = await createMemoryDatabase();

  try {
    db.run("PRAGMA foreign_keys = ON;");

    if (seedSql && seedSql.trim().length > 0) {
      db.run(seedSql);
    }

    let userResult: SqlResultTable = {
      columns: [],
      rows: [],
      rowCount: 0,
      statementType: "NONE",
    };

    const trimmed = userSql.trim();
    if (trimmed.length > 0) {
      const results = db.exec(trimmed);
      if (results.length > 0) {
        const last = results[results.length - 1];
        userResult = {
          columns: last.columns,
          rows: last.values as (string | number | null)[][],
          rowCount: last.values.length,
          statementType: "SELECT",
        };
        logs.push({
          level: "log",
          message: `Query returned ${last.values.length} row(s) across ${last.columns.length} column(s).`,
        });
      } else {
        const tableCheck = db.exec(
          "SELECT name AS table_name, sql FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
        );
        if (tableCheck.length > 0) {
          userResult = {
            columns: tableCheck[0].columns,
            rows: tableCheck[0].values as (string | number | null)[][],
            rowCount: tableCheck[0].values.length,
            statementType: "DDL",
          };
          logs.push({
            level: "log",
            message: `DDL executed. Tables present: ${tableCheck[0].values
              .map((v) => String(v[0]))
              .join(", ")}.`,
          });
        } else {
          logs.push({
            level: "log",
            message: "SQL executed with 0 rows returned.",
          });
        }
      }
    }

    const helper: SqlDbHelper = {
      exec(sql: string) {
        return db.exec(sql).map((r) => ({
          columns: r.columns,
          values: r.values as (string | number | null)[][],
        }));
      },
      query(sql: string) {
        const res = db.exec(sql);
        if (res.length === 0) return { columns: [], rows: [] };
        const last = res[res.length - 1];
        return {
          columns: last.columns,
          rows: last.values as (string | number | null)[][],
        };
      },
      tables() {
        const res = db.exec(
          "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
        );
        return (res[0]?.values ?? []).map((r) => String(r[0]));
      },
      tableInfo(tableName: string) {
        const res = db.exec(`PRAGMA table_info("${tableName}");`);
        return (res[0]?.values ?? []).map((r) => ({
          cid: Number(r[0]),
          name: String(r[1]),
          type: String(r[2]),
          notnull: Number(r[3]),
          dflt_value: r[4] === null ? null : String(r[4]),
          pk: Number(r[5]),
        }));
      },
      foreignKeys(tableName: string) {
        const res = db.exec(`PRAGMA foreign_key_list("${tableName}");`);
        return (res[0]?.values ?? []).map((r) => ({
          id: Number(r[0]),
          seq: Number(r[1]),
          table: String(r[2]),
          from: String(r[3]),
          to: String(r[4]),
        }));
      },
      throwsSql(sql: string) {
        try {
          db.run(sql);
          return { threw: false, message: "" };
        } catch (err) {
          return {
            threw: true,
            message: err instanceof Error ? err.message : String(err),
          };
        }
      },
    };

    const ctx: SqlTestContext = {
      db: helper,
      userResult,
      userSql: trimmed,
      deepEqual,
      formatRows: (rows) => JSON.stringify(rows),
      expect(passed, expected, actual) {
        return { passed, expected, actual };
      },
    };

    const assertions: AssertionResult[] = tests.map((test) => {
      try {
        const outcome = test.fn(ctx);
        return {
          id: test.id,
          label: test.label,
          passed: outcome.passed,
          expected: outcome.expected,
          actual: outcome.actual,
        };
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        return {
          id: test.id,
          label: test.label,
          passed: false,
          expected: "SQL assertion completes without error",
          actual: msg,
          error: msg,
        };
      }
    });

    return {
      passed: assertions.length > 0 && assertions.every((a) => a.passed),
      assertions,
      logs,
      sqlResult: userResult,
      durationMs: Date.now() - started,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logs.push({ level: "error", message: msg });
    return {
      passed: false,
      assertions: tests.map((t) => ({
        id: t.id,
        label: t.label,
        passed: false,
        expected: "Valid SQL executes without syntax/runtime error",
        actual: msg,
        error: msg,
      })),
      logs,
      sqlResult: { columns: [], rows: [], rowCount: 0 },
      runtimeError: msg,
      durationMs: Date.now() - started,
    };
  } finally {
    db.close();
  }
}
