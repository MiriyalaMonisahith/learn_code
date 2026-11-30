import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import type { FileMap, SavedProgressState } from "@/types/curriculum";

let sqlJsPromise: Promise<SqlJsStatic> | null = null;
let progressDbPromise: Promise<Database> | null = null;
let persistWarned = false;

const IS_SERVERLESS = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), "fullstack-lab-data")
  : path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "fullstack-lab.sqlite");

export async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = (async () => {
      const wasmPath = path.join(
        process.cwd(),
        "node_modules",
        "sql.js",
        "dist",
        "sql-wasm.wasm"
      );
      const wasmBinary = fs.readFileSync(wasmPath);
      return initSqlJs({
        wasmBinary: wasmBinary.buffer.slice(
          wasmBinary.byteOffset,
          wasmBinary.byteOffset + wasmBinary.byteLength
        ),
      });
    })();
  }
  return sqlJsPromise;
}

export async function createMemoryDatabase(): Promise<Database> {
  const SQL = await getSqlJs();
  return new SQL.Database();
}

function persistDatabase(db: Database): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const exported = db.export();
    fs.writeFileSync(DB_FILE, Buffer.from(exported));
  } catch (err) {
    if (!persistWarned) {
      persistWarned = true;
      console.warn(
        "SQLite disk persistence unavailable; continuing in memory:",
        err instanceof Error ? err.message : err
      );
    }
  }
}

function ensureProgressSchema(db: Database): void {
  db.run(`
    CREATE TABLE IF NOT EXISTS step_code (
      step_id TEXT PRIMARY KEY,
      files_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS completed_steps (
      step_id TEXT PRIMARY KEY,
      project_id INTEGER NOT NULL,
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS unlocked_projects (
      project_id INTEGER PRIMARY KEY,
      unlocked_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS completed_primers (
      project_id INTEGER PRIMARY KEY,
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS completed_primer_chapters (
      chapter_id TEXT PRIMARY KEY,
      project_id INTEGER NOT NULL,
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS completed_primer_tasks (
      task_id TEXT PRIMARY KEY,
      project_id INTEGER NOT NULL,
      completed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS primer_playground_code (
      project_id INTEGER PRIMARY KEY,
      files_json TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS workspace_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    INSERT OR IGNORE INTO unlocked_projects (project_id) VALUES (1);
    INSERT OR IGNORE INTO workspace_meta (key, value) VALUES ('activeProjectId', '1');
    INSERT OR IGNORE INTO workspace_meta (key, value) VALUES ('activeStepId', 'p1-s1');
    INSERT OR IGNORE INTO workspace_meta (key, value) VALUES ('activeView', 'primer');
  `);
}

async function getProgressDb(): Promise<Database> {
  if (!progressDbPromise) {
    progressDbPromise = (async () => {
      const SQL = await getSqlJs();
      let db: Database;
      if (fs.existsSync(DB_FILE)) {
        const fileBuffer = fs.readFileSync(DB_FILE);
        db = new SQL.Database(fileBuffer);
      } else {
        db = new SQL.Database();
      }
      ensureProgressSchema(db);
      persistDatabase(db);
      return db;
    })();
  }
  return progressDbPromise;
}

export async function getProgressState(): Promise<SavedProgressState> {
  const db = await getProgressDb();

  const completedRows =
    db.exec("SELECT step_id FROM completed_steps ORDER BY completed_at ASC")[0]
      ?.values ?? [];
  const completedStepIds = completedRows.map((r) => String(r[0]));

  const unlockedRows =
    db.exec(
      "SELECT project_id FROM unlocked_projects ORDER BY project_id ASC"
    )[0]?.values ?? [];
  const unlockedProjectIds = unlockedRows.map((r) => Number(r[0]));
  if (!unlockedProjectIds.includes(1)) {
    unlockedProjectIds.unshift(1);
  }

  const primerRows =
    db.exec(
      "SELECT project_id FROM completed_primers ORDER BY project_id ASC"
    )[0]?.values ?? [];
  const completedPrimerProjectIds = primerRows.map((r) => Number(r[0]));

  const chapterRows =
    db.exec(
      "SELECT chapter_id FROM completed_primer_chapters ORDER BY completed_at ASC"
    )[0]?.values ?? [];
  const completedPrimerChapters = chapterRows.map((r) => String(r[0]));

  const taskRows =
    db.exec(
      "SELECT task_id FROM completed_primer_tasks ORDER BY completed_at ASC"
    )[0]?.values ?? [];
  const completedPrimerTasks = taskRows.map((r) => String(r[0]));

  const pgRows =
    db.exec("SELECT project_id, files_json FROM primer_playground_code")[0]
      ?.values ?? [];
  const savedPlaygroundByProject: Record<number, FileMap> = {};
  for (const row of pgRows) {
    try {
      savedPlaygroundByProject[Number(row[0])] = JSON.parse(
        String(row[1])
      ) as FileMap;
    } catch {
      // ignore malformed record
    }
  }

  const codeRows =
    db.exec("SELECT step_id, files_json FROM step_code")[0]?.values ?? [];
  const savedCodeByStep: Record<string, FileMap> = {};
  for (const row of codeRows) {
    try {
      savedCodeByStep[String(row[0])] = JSON.parse(String(row[1])) as FileMap;
    } catch {
      // ignore malformed record
    }
  }

  const metaRows =
    db.exec("SELECT key, value FROM workspace_meta")[0]?.values ?? [];
  const metaMap = new Map<string, string>();
  for (const row of metaRows) {
    metaMap.set(String(row[0]), String(row[1]));
  }

  const activeViewRaw = metaMap.get("activeView");
  const activeView =
    activeViewRaw === "workspace" ? "workspace" : "primer";

  return {
    completedStepIds,
    completedPrimerProjectIds,
    completedPrimerChapters,
    completedPrimerTasks,
    unlockedProjectIds,
    savedCodeByStep,
    savedPlaygroundByProject,
    activeProjectId: Number(metaMap.get("activeProjectId") ?? "1") || 1,
    activeStepId: metaMap.get("activeStepId") ?? "p1-s1",
    activeView,
  };
}

export async function saveStepCode(
  stepId: string,
  files: FileMap
): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(`
    INSERT INTO step_code (step_id, files_json, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(step_id) DO UPDATE SET
      files_json = excluded.files_json,
      updated_at = CURRENT_TIMESTAMP
  `);
  stmt.run([stepId, JSON.stringify(files)]);
  stmt.free();
  persistDatabase(db);
}

export async function deleteStepCode(stepId: string): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare("DELETE FROM step_code WHERE step_id = ?");
  stmt.run([stepId]);
  stmt.free();
  persistDatabase(db);
}

export async function markStepCompleted(
  stepId: string,
  projectId: number,
  unlockProjectId?: number
): Promise<SavedProgressState> {
  const db = await getProgressDb();
  const insertStep = db.prepare(`
    INSERT OR IGNORE INTO completed_steps (step_id, project_id, completed_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
  `);
  insertStep.run([stepId, projectId]);
  insertStep.free();

  if (unlockProjectId) {
    const unlockStmt = db.prepare(
      "INSERT OR IGNORE INTO unlocked_projects (project_id) VALUES (?)"
    );
    unlockStmt.run([unlockProjectId]);
    unlockStmt.free();
  }

  persistDatabase(db);
  return getProgressState();
}

export async function setActiveSelection(
  activeProjectId: number,
  activeStepId: string
): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(`
    INSERT INTO workspace_meta (key, value) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  stmt.run(["activeProjectId", String(activeProjectId)]);
  stmt.run(["activeStepId", activeStepId]);
  stmt.free();
  persistDatabase(db);
}

export async function unlockProject(projectId: number): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(
    "INSERT OR IGNORE INTO unlocked_projects (project_id) VALUES (?)"
  );
  stmt.run([projectId]);
  stmt.free();
  persistDatabase(db);
}

export async function markPrimerCompleted(projectId: number): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(
    "INSERT OR IGNORE INTO completed_primers (project_id) VALUES (?)"
  );
  stmt.run([projectId]);
  stmt.free();
  persistDatabase(db);
}

export async function markPrimerChapterCompleted(
  chapterId: string,
  projectId: number
): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(
    "INSERT OR IGNORE INTO completed_primer_chapters (chapter_id, project_id) VALUES (?, ?)"
  );
  stmt.run([chapterId, projectId]);
  stmt.free();
  persistDatabase(db);
}

export async function markPrimerTaskCompleted(
  taskId: string,
  projectId: number
): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(
    "INSERT OR IGNORE INTO completed_primer_tasks (task_id, project_id) VALUES (?, ?)"
  );
  stmt.run([taskId, projectId]);
  stmt.free();
  persistDatabase(db);
}

export async function savePrimerPlaygroundCode(
  projectId: number,
  files: FileMap
): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(`
    INSERT INTO primer_playground_code (project_id, files_json, updated_at)
    VALUES (?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(project_id) DO UPDATE SET
      files_json = excluded.files_json,
      updated_at = CURRENT_TIMESTAMP
  `);
  stmt.run([projectId, JSON.stringify(files)]);
  stmt.free();
  persistDatabase(db);
}

export async function setActiveView(
  view: "primer" | "workspace"
): Promise<void> {
  const db = await getProgressDb();
  const stmt = db.prepare(`
    INSERT INTO workspace_meta (key, value) VALUES ('activeView', ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value
  `);
  stmt.run([view]);
  stmt.free();
  persistDatabase(db);
}
