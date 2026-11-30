export type SandboxKind = "dom" | "js" | "sql" | "fullstack";

export type FileLanguage = "html" | "css" | "javascript" | "typescript" | "sql";

export interface ProjectFile {
  name: string;
  language: FileLanguage;
  readOnly?: boolean;
}

export type FileMap = Record<string, string>;

export interface AssertionResult {
  id: string;
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface LogEntry {
  level: "log" | "warn" | "error";
  message: string;
}

export interface HttpExchange {
  method: string;
  path: string;
  requestBody?: unknown;
  status: number;
  responseBody: unknown;
  durationMs: number;
}

export interface SqlResultTable {
  columns: string[];
  rows: (string | number | null)[][];
  rowCount: number;
  statementType?: string;
}

export interface EvaluationResult {
  passed: boolean;
  assertions: AssertionResult[];
  logs: LogEntry[];
  httpExchanges?: HttpExchange[];
  sqlResult?: SqlResultTable;
  runtimeError?: string;
  durationMs: number;
}

export interface DomTestContext {
  document: Document;
  window: Window;
  query: (selector: string) => Element | null;
  queryAll: (selector: string) => Element[];
  text: (selector: string) => string;
  exists: (selector: string) => boolean;
  count: (selector: string) => number;
  style: (selector: string, prop: string) => string;
  setViewport: (width: number, height?: number) => void;
  type: (selector: string, value: string) => void;
  select: (selector: string, value: string) => void;
  click: (selector: string) => void;
  submit: (selector: string) => void;
  wait: (ms: number) => Promise<void>;
  localStorage: Storage;
  setFetchRoutes: (
    routes: Record<
      string,
      { status?: number; ok?: boolean; body: unknown; delayMs?: number }
    >
  ) => void;
  expect: (
    passed: boolean,
    expected: string,
    actual: string
  ) => { passed: boolean; expected: string; actual: string };
}

export interface DomTestSpec {
  id: string;
  label: string;
  fn: (
    ctx: DomTestContext
  ) =>
    | Promise<{ passed: boolean; expected: string; actual: string }>
    | { passed: boolean; expected: string; actual: string };
}

export interface JsTestContext {
  exports: Record<string, unknown>;
  app: {
    handle: (
      method: string,
      url: string,
      options?: {
        headers?: Record<string, string>;
        body?: unknown;
      }
    ) => Promise<HttpExchange>;
  } | null;
  request: (
    method: string,
    url: string,
    options?: {
      headers?: Record<string, string>;
      body?: unknown;
    }
  ) => Promise<HttpExchange>;
  setFetchQueue: (
    responses: Array<{
      status?: number;
      ok?: boolean;
      body?: unknown;
      throwError?: string;
    }>
  ) => void;
  logs: LogEntry[];
  deepEqual: (a: unknown, b: unknown) => boolean;
  expect: (
    passed: boolean,
    expected: string,
    actual: string
  ) => { passed: boolean; expected: string; actual: string };
}

export interface JsTestSpec {
  id: string;
  label: string;
  fn: (
    ctx: JsTestContext
  ) =>
    | Promise<{ passed: boolean; expected: string; actual: string }>
    | { passed: boolean; expected: string; actual: string };
}

export interface SqlDbHelper {
  exec: (sql: string) => Array<{ columns: string[]; values: (string | number | null)[][] }>;
  query: (sql: string) => { columns: string[]; rows: (string | number | null)[][] };
  tables: () => string[];
  tableInfo: (
    tableName: string
  ) => Array<{
    cid: number;
    name: string;
    type: string;
    notnull: number;
    dflt_value: string | null;
    pk: number;
  }>;
  foreignKeys: (
    tableName: string
  ) => Array<{ id: number; seq: number; table: string; from: string; to: string }>;
  throwsSql: (sql: string) => { threw: boolean; message: string };
}

export interface SqlTestContext {
  db: SqlDbHelper;
  userResult: SqlResultTable;
  userSql: string;
  deepEqual: (a: unknown, b: unknown) => boolean;
  formatRows: (rows: unknown[]) => string;
  expect: (
    passed: boolean,
    expected: string,
    actual: string
  ) => { passed: boolean; expected: string; actual: string };
}

export interface SqlTestSpec {
  id: string;
  label: string;
  fn: (
    ctx: SqlTestContext
  ) => { passed: boolean; expected: string; actual: string };
}

export interface FullstackTestContext {
  dom: DomTestContext;
  request: (
    method: string,
    url: string,
    options?: {
      headers?: Record<string, string>;
      body?: unknown;
    }
  ) => Promise<HttpExchange>;
  httpExchanges: HttpExchange[];
  expect: (
    passed: boolean,
    expected: string,
    actual: string
  ) => { passed: boolean; expected: string; actual: string };
}

export interface FullstackTestSpec {
  id: string;
  label: string;
  fn: (
    ctx: FullstackTestContext
  ) =>
    | Promise<{ passed: boolean; expected: string; actual: string }>
    | { passed: boolean; expected: string; actual: string };
}

export interface StepDefinition {
  id: string;
  projectId: number;
  stepNumber: 1 | 2 | 3 | 4;
  title: string;
  summary: string;
  sandbox: SandboxKind;
  conceptGuide: {
    why: string;
    how: string[];
    syntaxSnippet: string;
    syntaxLanguage: FileLanguage;
  };
  hints: string[];
  files: ProjectFile[];
  starterCode: FileMap;
  referenceSolution: FileMap;
  entryFile?: string;
  seedSql?: string;
  defaultPreviewTab?: "preview" | "console" | "inspector";
  domTests?: DomTestSpec[];
  jsTests?: JsTestSpec[];
  sqlTests?: SqlTestSpec[];
  fullstackTests?: FullstackTestSpec[];
}

export type PrimerTaskCheck =
  | {
      kind: "dom-exists";
      label: string;
      selector: string;
      minCount?: number;
    }
  | {
      kind: "dom-text";
      label: string;
      selector: string;
      includes: string;
    }
  | {
      kind: "dom-attr";
      label: string;
      selector: string;
      attr: string;
      equals?: string;
    }
  | {
      kind: "css-match";
      label: string;
      selector: string;
      prop: string;
      regex: string;
      viewportWidth?: number;
    }
  | {
      kind: "js-log-includes";
      label: string;
      includes: string;
    }
  | {
      kind: "js-log-regex";
      label: string;
      regex: string;
    }
  | {
      kind: "js-export-exists";
      label: string;
      exportName: string;
      typeOf?: "function" | "object" | "number" | "string";
    }
  | {
      kind: "sql-table-exists";
      label: string;
      table: string;
    }
  | {
      kind: "sql-columns";
      label: string;
      columns: string[];
    }
  | {
      kind: "sql-min-rows";
      label: string;
      minRows: number;
      maxRows?: number;
    }
  | {
      kind: "sql-row-includes";
      label: string;
      value: string;
    };

export interface PrimerTask {
  id: string;
  title: string;
  difficulty: "Guided" | "Practice" | "Apply" | "Challenge";
  prompt: string;
  hint: string;
  starterFiles: FileMap;
  solutionFiles: FileMap;
  checks: PrimerTaskCheck[];
}

export interface PrimerModule {
  id: string;
  title: string;
  languageTag: string;
  tier: "Fundamentals" | "Intermediate" | "Mastery";
  durationMinutes: number;
  summary: string;
  deepDive: string[];
  mentalModel: string;
  syntaxBreakdown: Array<{ token: string; meaning: string }>;
  codeExample: {
    title: string;
    language: FileLanguage;
    code: string;
  };
  tasks: PrimerTask[];
  pitfall: {
    wrong: string;
    right: string;
    reason: string;
  };
  keyTakeaways: string[];
}

export interface PrimerQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface LanguagePrimer {
  projectId: number;
  languages: Array<{ name: string; badgeClass: string; role: string }>;
  headline: string;
  tagline: string;
  estimatedMinutes: number;
  modules: PrimerModule[];
  quiz: PrimerQuizQuestion[];
  playground: {
    title: string;
    prompt: string;
    language: FileLanguage;
    mode: "dom" | "js" | "sql";
    starterFiles: FileMap;
  };
}

export interface ProjectDefinition {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  stackLabel: string;
  description: string;
  concepts: string[];
  primer?: LanguagePrimer;
  steps: StepDefinition[];
}

export interface ClientStepMeta {
  id: string;
  projectId: number;
  stepNumber: 1 | 2 | 3 | 4;
  title: string;
  summary: string;
  sandbox: SandboxKind;
  conceptGuide: StepDefinition["conceptGuide"];
  hints: string[];
  files: ProjectFile[];
  starterCode: FileMap;
  referenceSolution: FileMap;
  entryFile?: string;
  seedSql?: string;
  defaultPreviewTab?: "preview" | "console" | "inspector";
  assertionLabels: Array<{ id: string; label: string }>;
  serializedDomTests?: Array<{ id: string; label: string; fnSource: string }>;
}

export interface ClientProjectMeta {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  stackLabel: string;
  description: string;
  concepts: string[];
  primer: LanguagePrimer;
  steps: ClientStepMeta[];
}

export interface SavedProgressState {
  completedStepIds: string[];
  completedPrimerProjectIds: number[];
  completedPrimerChapters: string[];
  completedPrimerTasks: string[];
  unlockedProjectIds: number[];
  savedCodeByStep: Record<string, FileMap>;
  savedPlaygroundByProject: Record<number, FileMap>;
  activeProjectId: number;
  activeStepId: string;
  activeView: "primer" | "workspace";
}
