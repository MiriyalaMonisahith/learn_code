import type { LanguagePrimer } from "@/types/curriculum";

export const primer3: LanguagePrimer = {
  projectId: 3,
  languages: [
    {
      name: "TypeScript",
      badgeClass: "bg-blue-500/15 text-blue-300 border-blue-500/30",
      role: "Interfaces, Union Types & Compile-Time Safety",
    },
    {
      name: "Async JS & React",
      badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
      role: "Promises, async/await, useState & Components",
    },
  ],
  headline: "TypeScript, Async/Await & React: From Zero to Mastery",
  tagline:
    "Master TypeScript type contracts, Promise & fetch() error handling, React state machines for loading/error UIs, and reusable typed components.",
  estimatedMinutes: 50,
  modules: [
    {
      id: "p3-m1",
      title: "TypeScript Interfaces, Unions & Function Signatures",
      languageTag: "TypeScript",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "TypeScript adds static types on top of JavaScript. `interface` definitions describe object shapes so typos and wrong types are caught immediately.",
      deepDive: [
        "Add `: string`, `: number`, or `: boolean` to parameters and return types.",
        "Use union types like `language: string | null` or `order: 'asc' | 'desc'` instead of `any`.",
      ],
      mentalModel:
        "JavaScript = runtime | TypeScript = static blueprint checked BEFORE code executes.",
      syntaxBreakdown: [
        { token: "interface User { id: number; }", meaning: "Reusable object contract" },
        { token: "language: string | null;", meaning: "Allows string or null" },
        { token: "): Promise<Repo[]>", meaning: "Async function returning Repo[]" },
      ],
      codeExample: {
        title: "Typed Repo Formatter",
        language: "typescript",
        code: `interface Repo { name: string; stars: number; language: string | null; }
function formatRepo(r: Repo): string {
  return \`\${r.name} [\${r.language ?? "Other"}] ★\${r.stars}\`;
}`,
      },
      tasks: [
        {
          id: "p3-m1-t1",
          title: "Task 1: Define & Format an Interface",
          difficulty: "Guided",
          prompt:
            "Define `interface WeatherReport { city: string; tempC: number; }` and log `'Tokyo: 22C'` using a typed `formatWeather(w: WeatherReport)` function.",
          hint: "Write `function formatWeather(w: WeatherReport): string { return `${w.city}: ${w.tempC}C`; }`.",
          starterFiles: {
            "app.ts": `// TODO: Define interface WeatherReport and formatWeather()\nconst report = { city: "Tokyo", tempC: 22 };\nconsole.log(report.city);\n`,
          },
          solutionFiles: {
            "app.ts": `interface WeatherReport {\n  city: string;\n  tempC: number;\n}\nfunction formatWeather(w: WeatherReport): string {\n  return \`\${w.city}: \${w.tempC}C\`;\n}\nconst report: WeatherReport = { city: "Tokyo", tempC: 22 };\nconsole.log(formatWeather(report));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Tokyo: 22C", includes: "Tokyo: 22C" },
          ],
        },
        {
          id: "p3-m1-t2",
          title: "Task 2: Nullish Fallback with Union Types",
          difficulty: "Practice",
          prompt:
            "Use `language: string | null` with nullish coalescing (`?? 'Unknown'`) so `{ name: 'notes', language: null }` logs `'notes (Unknown)'`.",
          hint: "`repo.language ?? 'Unknown'`",
          starterFiles: {
            "app.ts": `interface Repo { name: string; language: string | null; }\nconst r: Repo = { name: "notes", language: null };\n// TODO: Log "notes (Unknown)" using ??\n`,
          },
          solutionFiles: {
            "app.ts": `interface Repo { name: string; language: string | null; }\nconst r: Repo = { name: "notes", language: null };\nconsole.log(\`\${r.name} (\${r.language ?? "Unknown"})\`);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs notes (Unknown)", includes: "notes (Unknown)" },
          ],
        },
        {
          id: "p3-m1-t3",
          title: "Task 3: Literal Union Type Parameter",
          difficulty: "Apply",
          prompt:
            "Write `getBadgeColor(status: 'ok' | 'warn' | 'err'): string` returning `'green'`, `'amber'`, or `'red'`, and log `getBadgeColor('warn')`.",
          hint: "Use `if (status === 'warn') return 'amber';`.",
          starterFiles: {
            "app.ts": `function getBadgeColor(status: "ok" | "warn" | "err"): string {\n  // TODO: Return green, amber, or red\n  return "";\n}\nconsole.log("Badge:", getBadgeColor("warn"));`,
          },
          solutionFiles: {
            "app.ts": `function getBadgeColor(status: "ok" | "warn" | "err"): string {\n  if (status === "ok") return "green";\n  if (status === "warn") return "amber";\n  return "red";\n}\nconsole.log("Badge:", getBadgeColor("warn"));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Badge: amber", includes: "Badge: amber" },
          ],
        },
        {
          id: "p3-m1-t4",
          title: "Task 4: Generic Wrapper Interface",
          difficulty: "Challenge",
          prompt:
            "Create `interface ApiResponse<T> { data: T; status: number; }` and log a typed `ApiResponse<string[]>` containing `['repo-1', 'repo-2']`.",
          hint: "`const res: ApiResponse<string[]> = { data: ['repo-1', 'repo-2'], status: 200 };`",
          starterFiles: {
            "app.ts": `// TODO: Define generic ApiResponse<T> and log res.status + res.data.length\n`,
          },
          solutionFiles: {
            "app.ts": `interface ApiResponse<T> {\n  data: T;\n  status: number;\n}\nconst res: ApiResponse<string[]> = { data: ["repo-1", "repo-2"], status: 200 };\nconsole.log("API:", res.status, res.data.length);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs API: 200 2", includes: "API: 200 2" },
          ],
        },
      ],
      pitfall: {
        wrong: `function load(data: any) { return data.naem; }`,
        right: `function load(data: Repo) { return data.name; }`,
        reason: "Using `any` turns TypeScript safety completely off.",
      },
      keyTakeaways: [
        "Use `interface` and union types (`string | null`) instead of `any`.",
      ],
    },
    {
      id: "p3-m2",
      title: "Promises, async/await & Safe fetch() Handling",
      languageTag: "Async JS",
      tier: "Intermediate",
      durationMinutes: 12,
      summary:
        "Network requests take time. `async`/`await` lets you write asynchronous code linearly while `try/catch` and `if (!res.ok)` handle errors reliably.",
      deepDive: [
        "CRITICAL GOTCHA: `fetch()` resolves normally with `res.ok === false` on HTTP 404 or 500! Always check `if (!res.ok) throw new Error(...)`.",
      ],
      mentalModel:
        "try { await fetch() → check res.ok → await res.json() } catch (err) { handle } finally { stopLoading }",
      syntaxBreakdown: [
        { token: "async function fn(): Promise<T>", meaning: "Returns a Promise resolving to T" },
        { token: "if (!res.ok) throw ...", meaning: "Rejects HTTP 4xx/5xx error statuses" },
      ],
      codeExample: {
        title: "Resilient Typed Fetch",
        language: "typescript",
        code: `async function checkOk(ok: boolean, status: number) {
  if (!ok) throw new Error(\`HTTP \${status}\`);
  return "Success";
}`,
      },
      tasks: [
        {
          id: "p3-m2-t1",
          title: "Task 1: Async Helper & Await",
          difficulty: "Guided",
          prompt:
            "Implement `async function loadGreeting(name: string): Promise<string>` returning `'Hello, ' + name`, await it, and log `'Hello, Ada'`.",
          hint: "Call `(async () => { console.log(await loadGreeting('Ada')); })();`",
          starterFiles: {
            "app.ts": `async function loadGreeting(name: string): Promise<string> {\n  // TODO: Return greeting\n  return "";\n}\n\n(async () => {\n  console.log(await loadGreeting("Ada"));\n})();`,
          },
          solutionFiles: {
            "app.ts": `async function loadGreeting(name: string): Promise<string> {\n  return "Hello, " + name;\n}\n\n(async () => {\n  console.log(await loadGreeting("Ada"));\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Awaits and logs Hello, Ada", includes: "Hello, Ada" },
          ],
        },
        {
          id: "p3-m2-t2",
          title: "Task 2: Guarding !res.ok Inside try/catch",
          difficulty: "Challenge",
          prompt:
            "Write `handleResponse(res: { ok: boolean; status: number })` that throws `new Error('HTTP ' + res.status)` when `!res.ok`, and log the caught error for `{ ok: false, status: 404 }`.",
          hint: "Wrap `handleResponse({ ok: false, status: 404 })` in `try/catch`.",
          starterFiles: {
            "app.ts": `function handleResponse(res: { ok: boolean; status: number }): string {\n  // TODO: Throw Error("HTTP 404") when !res.ok\n  return "OK";\n}\n\ntry {\n  handleResponse({ ok: false, status: 404 });\n} catch (err) {\n  console.log("Handled:", err instanceof Error ? err.message : err);\n}`,
          },
          solutionFiles: {
            "app.ts": `function handleResponse(res: { ok: boolean; status: number }): string {\n  if (!res.ok) {\n    throw new Error(\`HTTP \${res.status}\`);\n  }\n  return "OK";\n}\n\ntry {\n  handleResponse({ ok: false, status: 404 });\n} catch (err) {\n  console.log("Handled:", err instanceof Error ? err.message : err);\n}`,
          },
          checks: [
            { kind: "js-log-includes", label: "Catches and logs Handled: HTTP 404", includes: "Handled: HTTP 404" },
          ],
        },
        {
          id: "p3-m2-t3",
          title: "Task 3: Parallel Requests with Promise.all",
          difficulty: "Apply",
          prompt:
            "Use `await Promise.all([fetchTemp('NYC'), fetchTemp('LA')])` to await two promises concurrently and log `'NYC:18 LA:24'`.",
          hint: "`const [t1, t2] = await Promise.all([...]);`",
          starterFiles: {
            "app.ts": `const fetchTemp = async (c: string) => (c === "NYC" ? 18 : 24);\n(async () => {\n  // TODO: Await both in parallel with Promise.all\n  console.log("pending");\n})();`,
          },
          solutionFiles: {
            "app.ts": `const fetchTemp = async (c: string) => (c === "NYC" ? 18 : 24);\n(async () => {\n  const [nyc, la] = await Promise.all([fetchTemp("NYC"), fetchTemp("LA")]);\n  console.log(\`NYC:\${nyc} LA:\${la}\`);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs NYC:18 LA:24", includes: "NYC:18 LA:24" },
          ],
        },
        {
          id: "p3-m2-t4",
          title: "Task 4: Encode Query Params Safely",
          difficulty: "Challenge",
          prompt:
            "Build `buildWeatherUrl(city: string)` trimming input and encoding spaces with `encodeURIComponent`, logging `'/weather?city=New%20York'`.",
          hint: "`return '/weather?city=' + encodeURIComponent(city.trim());`",
          starterFiles: {
            "app.ts": `function buildWeatherUrl(city: string): string {\n  // TODO: Trim and encodeURIComponent\n  return "";\n}\nconsole.log(buildWeatherUrl("  New York "));`,
          },
          solutionFiles: {
            "app.ts": `function buildWeatherUrl(city: string): string {\n  return "/weather?city=" + encodeURIComponent(city.trim());\n}\nconsole.log(buildWeatherUrl("  New York "));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs /weather?city=New%20York", includes: "/weather?city=New%20York" },
          ],
        },
      ],
      pitfall: {
        wrong: `const data = await (await fetch(url)).json(); // ignores 404!`,
        right: `const res = await fetch(url); if (!res.ok) throw new Error(\`HTTP \${res.status}\`);`,
        reason: "404/500 responses resolve `fetch()`; checking `res.ok` catches them cleanly.",
      },
      keyTakeaways: [
        "Always check `res.ok` before parsing `res.json()`.",
      ],
    },
    {
      id: "p3-m3",
      title: "React JSX & Async UI State Machines",
      languageTag: "React",
      tier: "Intermediate",
      durationMinutes: 12,
      summary:
        "React UIs model async states explicitly: `loading`, `error`, and `data`. Use `finally { setLoading(false); }` so spinners never get stuck.",
      deepDive: [
        "Conditional rendering (`{loading && <p>...</p>}`) ensures only the active UI state renders.",
      ],
      mentalModel:
        "State (query, loading, error, data) → Render JSX → Event → setState() → Re-render.",
      syntaxBreakdown: [
        { token: "const [loading, setLoading] = useState(false);", meaning: "Reactive loading flag" },
        { token: "finally { setLoading(false); }", meaning: "Always stops loading after try/catch" },
      ],
      codeExample: {
        title: "try/catch/finally Pattern",
        language: "typescript",
        code: `let loading = true;
try { throw new Error("Oops"); } catch (e) { console.log("Error"); } finally { loading = false; }`,
      },
      tasks: [
        {
          id: "p3-m3-t1",
          title: "Task 1: Filter by Language & Minimum Stars",
          difficulty: "Guided",
          prompt:
            "Filter `repos` to `lang === 'TS'` with `stars >= 100` and log the matching repo names.",
          hint: "`repos.filter(r => r.lang === 'TS' && r.stars >= 100)`",
          starterFiles: {
            "app.ts": `interface Repo { name: string; stars: number; lang: string; }\nconst repos: Repo[] = [\n  { name: "ui-kit", stars: 180, lang: "TS" },\n  { name: "cli", stars: 40, lang: "TS" },\n  { name: "db", stars: 300, lang: "SQL" }\n];\n// TODO: Filter TS repos with >= 100 stars and log matching names\n`,
          },
          solutionFiles: {
            "app.ts": `interface Repo { name: string; stars: number; lang: string; }\nconst repos: Repo[] = [\n  { name: "ui-kit", stars: 180, lang: "TS" },\n  { name: "cli", stars: 40, lang: "TS" },\n  { name: "db", stars: 300, lang: "SQL" }\n];\nconst matches = repos.filter((r) => r.lang === "TS" && r.stars >= 100).map((r) => r.name);\nconsole.log("Matches:", matches.join(", "));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Matches ui-kit only", includes: "Matches: ui-kit" },
          ],
        },
        {
          id: "p3-m3-t2",
          title: "Task 2: Guaranteed Loading Cleanup with finally",
          difficulty: "Practice",
          prompt:
            "Simulate a failing fetch inside `try/catch/finally` that sets `loading = false` in `finally` and logs `loading:false`.",
          hint: "Put `loading = false;` inside `finally { ... }`.",
          starterFiles: {
            "app.ts": `let loading = true;\ntry {\n  throw new Error("Network down");\n} catch (e) {\n  console.log("error:", (e as Error).message);\n}\n// TODO: Reset loading = false in finally\nconsole.log("loading:" + loading);`,
          },
          solutionFiles: {
            "app.ts": `let loading = true;\ntry {\n  throw new Error("Network down");\n} catch (e) {\n  console.log("error:", (e as Error).message);\n} finally {\n  loading = false;\n}\nconsole.log("loading:" + loading);`,
          },
          checks: [
            { kind: "js-log-includes", label: "loading becomes false in finally", includes: "loading:false" },
          ],
        },
        {
          id: "p3-m3-t3",
          title: "Task 3: Case-Insensitive Search Filter",
          difficulty: "Apply",
          prompt:
            "Write `searchCities(list: string[], query: string)` matching case-insensitively with `.toLowerCase().includes(...)`, and log matches for `'tok'` on `['Tokyo', 'Toronto', 'Paris']`.",
          hint: "`list.filter(c => c.toLowerCase().includes(query.trim().toLowerCase()))`",
          starterFiles: {
            "app.ts": `function searchCities(list: string[], query: string): string[] {\n  // TODO: Case-insensitive filter\n  return [];\n}\nconsole.log(searchCities(["Tokyo", "Toronto", "Paris"], "tok").join(", "));`,
          },
          solutionFiles: {
            "app.ts": `function searchCities(list: string[], query: string): string[] {\n  const q = query.trim().toLowerCase();\n  return list.filter((c) => c.toLowerCase().includes(q));\n}\nconsole.log(searchCities(["Tokyo", "Toronto", "Paris"], "tok").join(", "));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Matches Tokyo", includes: "Tokyo" },
          ],
        },
        {
          id: "p3-m3-t4",
          title: "Task 4: Deriving Empty State Message",
          difficulty: "Challenge",
          prompt:
            "Write `getUiState({ loading, error, count })` returning `'loading'`, `'error'`, `'empty'`, or `'ready'`, and log `getUiState({ loading: false, error: '', count: 0 })`.",
          hint: "Check `loading` first, then `error`, then `count === 0`.",
          starterFiles: {
            "app.ts": `function getUiState(s: { loading: boolean; error: string; count: number }): string {\n  // TODO: Return 'loading' | 'error' | 'empty' | 'ready'\n  return "";\n}\nconsole.log("State:", getUiState({ loading: false, error: "", count: 0 }));`,
          },
          solutionFiles: {
            "app.ts": `function getUiState(s: { loading: boolean; error: string; count: number }): string {\n  if (s.loading) return "loading";\n  if (s.error) return "error";\n  if (s.count === 0) return "empty";\n  return "ready";\n}\nconsole.log("State:", getUiState({ loading: false, error: "", count: 0 }));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs State: empty", includes: "State: empty" },
          ],
        },
      ],
      pitfall: {
        wrong: `setLoading(true); await fetch(...); setLoading(false); // skipped if fetch throws!`,
        right: `try { setLoading(true); await fetch(...); } finally { setLoading(false); }`,
        reason: "Putting cleanup in `finally` guarantees UI never freezes on loading.",
      },
      keyTakeaways: [
        "Always reset loading inside `finally`.",
      ],
    },
    {
      id: "p3-m4",
      title: "Immutable Sorting & Reusable Props",
      languageTag: "React + TS",
      tier: "Mastery",
      durationMinutes: 10,
      summary:
        "Break UIs into typed reusable components (`<RepoCard />`) and keep sorting pure by cloning with `[...repos].sort(...)`.",
      deepDive: [
        "`Array.prototype.sort()` mutates in place! Cloning with `[...repos]` protects React state.",
      ],
      mentalModel:
        "Parent owns State & Cloned/Sorted Array → Maps with `key={item.id}` → Passes Props to <RepoCard />.",
      syntaxBreakdown: [
        { token: "[...repos].sort((a, b) => b.stars - a.stars)", meaning: "Immutable descending sort" },
        { token: "key={repo.id}", meaning: "Stable key for React reconciliation" },
      ],
      codeExample: {
        title: "Immutable Sort",
        language: "typescript",
        code: `const sorted = [...repos].sort((a, b) => b.stars - a.stars);`,
      },
      tasks: [
        {
          id: "p3-m4-t1",
          title: "Task 1: Non-Mutating Descending Sort",
          difficulty: "Guided",
          prompt:
            "Sort `repos` by `stars` descending without mutating `repos`, logging `orig:low sorted:high`.",
          hint: "`const sorted = [...repos].sort((a, b) => b.stars - a.stars);`",
          starterFiles: {
            "app.ts": `const repos = [{ name: "low", stars: 10 }, { name: "high", stars: 500 }];\n// TODO: Create sorted copy without mutating repos\nconst sorted = repos;\nconsole.log("orig:" + repos[0].name + " sorted:" + sorted[0].name);`,
          },
          solutionFiles: {
            "app.ts": `const repos = [{ name: "low", stars: 10 }, { name: "high", stars: 500 }];\nconst sorted = [...repos].sort((a, b) => b.stars - a.stars);\nconsole.log("orig:" + repos[0].name + " sorted:" + sorted[0].name);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Original stays low while sorted is high", includes: "orig:low sorted:high" },
          ],
        },
        {
          id: "p3-m4-t2",
          title: "Task 2: Toggle Asc/Desc Sort Helper",
          difficulty: "Challenge",
          prompt:
            "Write `sortByStars(list, order: 'asc' | 'desc')` and log both `desc[0].name` and `asc[0].name`.",
          hint: "`order === 'desc' ? b.stars - a.stars : a.stars - b.stars`",
          starterFiles: {
            "app.ts": `interface Item { name: string; stars: number; }\nfunction sortByStars(list: Item[], order: "asc" | "desc"): Item[] {\n  // TODO: Return sorted copy\n  return list;\n}\nconst sample = [{ name: "mid", stars: 50 }, { name: "top", stars: 300 }, { name: "min", stars: 5 }];\nconsole.log("desc:" + sortByStars(sample, "desc")[0].name + " asc:" + sortByStars(sample, "asc")[0].name);`,
          },
          solutionFiles: {
            "app.ts": `interface Item { name: string; stars: number; }\nfunction sortByStars(list: Item[], order: "asc" | "desc"): Item[] {\n  return [...list].sort((a, b) => (order === "desc" ? b.stars - a.stars : a.stars - b.stars));\n}\nconst sample = [{ name: "mid", stars: 50 }, { name: "top", stars: 300 }, { name: "min", stars: 5 }];\nconsole.log("desc:" + sortByStars(sample, "desc")[0].name + " asc:" + sortByStars(sample, "asc")[0].name);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs desc:top asc:min", includes: "desc:top asc:min" },
          ],
        },
        {
          id: "p3-m4-t3",
          title: "Task 3: Combine Filter + Sort Pipeline",
          difficulty: "Apply",
          prompt:
            "Filter `repos` to `lang === 'TS'` (or `'All'`) and sort descending by `stars`, logging the top TS repo name.",
          hint: "Chain `.filter(...)` then `[...filtered].sort(...)`.",
          starterFiles: {
            "app.ts": `const repos = [\n  { name: "py-ml", stars: 900, lang: "Python" },\n  { name: "ts-ui", stars: 250, lang: "TS" },\n  { name: "ts-core", stars: 600, lang: "TS" }\n];\n// TODO: Filter TS and sort descending, log top repo name\n`,
          },
          solutionFiles: {
            "app.ts": `const repos = [\n  { name: "py-ml", stars: 900, lang: "Python" },\n  { name: "ts-ui", stars: 250, lang: "TS" },\n  { name: "ts-core", stars: 600, lang: "TS" }\n];\nconst topTs = [...repos.filter((r) => r.lang === "TS")].sort((a, b) => b.stars - a.stars)[0];\nconsole.log("Top TS:", topTs.name);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Top TS repo is ts-core", includes: "Top TS: ts-core" },
          ],
        },
        {
          id: "p3-m4-t4",
          title: "Task 4: Typed Card Props Formatter",
          difficulty: "Challenge",
          prompt:
            "Define `interface CardProps { name: string; stars: number; language: string; }` and write `renderSummary(p: CardProps)` returning `'api-kit | Node | ★420'`. Log it.",
          hint: "Use template literal `` `${p.name} | ${p.language} | ★${p.stars}` ``.",
          starterFiles: {
            "app.ts": `interface CardProps { name: string; stars: number; language: string; }\nfunction renderSummary(p: CardProps): string {\n  // TODO: Return "name | language | ★stars"\n  return "";\n}\nconsole.log(renderSummary({ name: "api-kit", language: "Node", stars: 420 }));`,
          },
          solutionFiles: {
            "app.ts": `interface CardProps { name: string; stars: number; language: string; }\nfunction renderSummary(p: CardProps): string {\n  return \`\${p.name} | \${p.language} | ★\${p.stars}\`;\n}\nconsole.log(renderSummary({ name: "api-kit", language: "Node", stars: 420 }));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs api-kit | Node | ★420", includes: "api-kit | Node | ★420" },
          ],
        },
      ],
      pitfall: {
        wrong: `{repos.map((r, i) => <RepoCard key={i} ... />)}`,
        right: `{repos.map((r) => <RepoCard key={r.id} ... />)}`,
        reason: "Index keys break React state when items are sorted or deleted.",
      },
      keyTakeaways: [
        "Clone with `[...arr]` before calling `.sort()`.",
      ],
    },
  ],
  quiz: [
    {
      id: "p3-q1",
      question: "What does `fetch(url)` do when a server responds with HTTP 404 Not Found?",
      options: [
        "It automatically throws an Error into your catch block",
        "It resolves normally with `response.ok === false` and `response.status === 404`",
        "It retries 3 times automatically",
      ],
      correctIndex: 1,
      explanation:
        "fetch() only rejects on network failures; HTTP 4xx/5xx responses resolve with `res.ok === false`.",
    },
    {
      id: "p3-q2",
      question: "Why should `setLoading(false)` go inside a `finally` block?",
      options: [
        "So loading stops whether the fetch succeeded OR threw an error",
        "Because React requires `finally` on every function",
        "To make TypeScript compile faster",
      ],
      correctIndex: 0,
      explanation:
        "`finally` always runs after `try`/`catch`, guaranteeing the loading indicator never gets stuck.",
    },
    {
      id: "p3-q3",
      question: "Why do we write `[...repos].sort(...)` instead of `repos.sort(...)`?",
      options: [
        "Because `.sort()` mutates the original array in place",
        "Because `[...repos]` converts objects into strings",
        "Because `.sort()` only works on tuples",
      ],
      correctIndex: 0,
      explanation:
        "Cloning with spread prevents accidental mutation of React state or caller inputs.",
    },
  ],
  playground: {
    title: "TypeScript & Async Sandbox",
    prompt: "Practice TypeScript tasks and run them with Ctrl+Enter.",
    language: "typescript",
    mode: "js",
    starterFiles: {
      "app.ts": `interface Repo { name: string; stars: number; }\nconst repos: Repo[] = [{ name: "next-api", stars: 420 }];\nconsole.log("Ready:", repos[0].name);`,
    },
  },
};
