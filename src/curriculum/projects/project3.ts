import type { ProjectDefinition } from "@/types/curriculum";

export const project3: ProjectDefinition = {
  id: 3,
  slug: "weather-github-explorer",
  title: "Live Weather & GitHub Explorer App",
  shortTitle: "Weather & GitHub Explorer",
  stackLabel: "Async JS, TypeScript & React",
  description:
    "Work with Promises, async/await, resilient fetch error handling, TypeScript interfaces, React state/effects, and reusable UI components.",
  concepts: [
    "Promises & async/await with try/catch",
    "TypeScript Interfaces & Typed API Clients",
    "React useState, Loading & Error UI States",
    "Sorting, Filtering & Reusable Prop Components",
  ],
  steps: [
    {
      id: "p3-s1",
      projectId: 3,
      stepNumber: 1,
      title: "Typed API Client with try/catch Error Handling",
      summary:
        "Build a TypeScript async fetch client that validates HTTP status codes and handles network failures.",
      sandbox: "js",
      entryFile: "app.ts",
      defaultPreviewTab: "console",
      conceptGuide: {
        why: "`fetch()` only rejects on network failures—not HTTP 404 or 500 errors! Always inspect `response.ok` before parsing JSON, and type the returned data with a TypeScript `interface`.",
        how: [
          "Define `export interface RepoSummary { id: number; name: string; stargazers_count: number; language: string | null; }`.",
          "Implement `export async function fetchGitHubRepos(username: string): Promise<RepoSummary[]>`.",
          "If `!username.trim()`, throw an `Error('Username is required')`.",
          "Call `await fetch(...)`, check `if (!res.ok) throw new Error(\`HTTP \${res.status}\`)`, parse `await res.json()`, and return the mapped array.",
        ],
        syntaxSnippet: `export async function fetchGitHubRepos(username: string): Promise<RepoSummary[]> {
  try {
    const res = await fetch(\`https://api.github.com/users/\${username}/repos\`);
    if (!res.ok) {
      throw new Error(\`Request failed: \${res.status}\`);
    }
    return await res.json();
  } catch (err) {
    throw err;
  }
}`,
        syntaxLanguage: "typescript",
      },
      hints: [
        "Export `fetchGitHubRepos` using `export async function fetchGitHubRepos(...)`.",
        "Check `if (!res.ok)` and throw an Error containing the status code.",
      ],
      files: [{ name: "app.ts", language: "typescript" }],
      starterCode: {
        "app.ts": `export interface RepoSummary {
  id: number;
  name: string;
  stargazers_count: number;
  language: string | null;
}

export async function fetchGitHubRepos(username: string): Promise<RepoSummary[]> {
  // TODO: Validate username, fetch GitHub API, check res.ok, and return JSON inside try/catch
  return [];
}`,
      },
      referenceSolution: {
        "app.ts": `export interface RepoSummary {
  id: number;
  name: string;
  stargazers_count: number;
  language: string | null;
}

export async function fetchGitHubRepos(username: string): Promise<RepoSummary[]> {
  const clean = username.trim();
  if (!clean) {
    throw new Error("Username is required");
  }

  try {
    const res = await fetch(\`https://api.github.com/users/\${clean}/repos\`);
    if (!res.ok) {
      throw new Error(\`GitHub API error: \${res.status}\`);
    }
    const data = (await res.json()) as RepoSummary[];
    return Array.isArray(data) ? data : [];
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown fetch error";
    throw new Error(msg);
  }
}`,
      },
      jsTests: [
        {
          id: "p3-s1-t1",
          label: "fetchGitHubRepos resolves typed repo array on 200 OK",
          fn: async (ctx) => {
            const fn = ctx.exports.fetchGitHubRepos as (
              u: string
            ) => Promise<Array<{ name: string }>>;
            ctx.setFetchQueue([
              {
                status: 200,
                ok: true,
                body: [
                  { id: 1, name: "next-lab", stargazers_count: 120, language: "TypeScript" },
                ],
              },
            ]);
            const repos = await fn("octocat");
            const ok = Array.isArray(repos) && repos.length === 1 && repos[0].name === "next-lab";
            return ctx.expect(ok, "Array containing 'next-lab'", JSON.stringify(repos));
          },
        },
        {
          id: "p3-s1-t2",
          label: "fetchGitHubRepos throws an Error when response.ok is false (404)",
          fn: async (ctx) => {
            const fn = ctx.exports.fetchGitHubRepos as (u: string) => Promise<unknown>;
            ctx.setFetchQueue([{ status: 404, ok: false, body: { message: "Not Found" } }]);
            let threw = false;
            let message = "";
            try {
              await fn("missing-user");
            } catch (e) {
              threw = true;
              message = e instanceof Error ? e.message : String(e);
            }
            return ctx.expect(
              threw && /404/.test(message),
              "Rejects with error mentioning 404",
              threw ? message : "Resolved instead of rejecting"
            );
          },
        },
        {
          id: "p3-s1-t3",
          label: "fetchGitHubRepos catches network errors cleanly",
          fn: async (ctx) => {
            const fn = ctx.exports.fetchGitHubRepos as (u: string) => Promise<unknown>;
            ctx.setFetchQueue([{ throwError: "Network offline" }]);
            let threw = false;
            let message = "";
            try {
              await fn("octocat");
            } catch (e) {
              threw = true;
              message = e instanceof Error ? e.message : String(e);
            }
            return ctx.expect(
              threw && /Network offline/.test(message),
              "Rejects with 'Network offline'",
              threw ? message : "Did not reject"
            );
          },
        },
      ],
    },
    {
      id: "p3-s2",
      projectId: 3,
      stepNumber: 2,
      title: "Search Input & Loading / Error UI States",
      summary:
        "Build a React/TypeScript search interface managing query, loading, error, and weather results with useState.",
      sandbox: "dom",
      entryFile: "app.tsx",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Async UIs must communicate three states clearly: loading (while awaiting fetch), error (if the request fails), and data (when results arrive).",
        how: [
          "Track `city`, `loading`, `error`, and `weather` using `React.useState`.",
          "On form submit, set `loading = true` and `error = ''`, then fetch `/weather?city=<city>`.",
          "Render `#loading-state` while `loading` is true, `#error-state` when `error` is non-empty, and `#weather-result` when data loads.",
        ],
        syntaxSnippet: `const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
// On submit:
setLoading(true);
setError("");
try {
  const res = await fetch(\`/weather?city=\${encodeURIComponent(city)}\`);
  if (!res.ok) throw new Error("City not found");
  setWeather(await res.json());
} catch (err) {
  setError(err instanceof Error ? err.message : "Failed");
} finally {
  setLoading(false);
}`,
        syntaxLanguage: "typescript",
      },
      hints: [
        "Mount your component into `document.getElementById('root')` using `createRoot(...).render(<WeatherExplorer />)`.",
        "Make sure the input has `id='city-input'` and the form has `id='search-form'`.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.tsx", language: "typescript" },
      ],
      starterCode: {
        "index.html": `<div id="root"></div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.panel { max-width: 460px; margin: 0 auto; background: #1e293b; padding: 20px; border-radius: 10px; }
form { display: flex; gap: 8px; margin-bottom: 14px; }
input, button { padding: 8px 12px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #f8fafc; }
button { background: #38bdf8; color: #0f172a; font-weight: 600; border: none; cursor: pointer; }
#error-state { color: #f87171; }`,
        "app.tsx": `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

interface WeatherData {
  city: string;
  tempC: number;
  condition: string;
}

function WeatherExplorer() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    // TODO: Set loading, fetch /weather?city=..., handle !res.ok and errors
  }

  return (
    <div className="panel">
      <h2>Weather Explorer</h2>
      <form id="search-form" onSubmit={handleSearch}>
        <input
          id="city-input"
          value={city}
          onChange={(e: any) => setCity(e.target.value)}
          placeholder="Enter city..."
        />
        <button type="submit">Search</button>
      </form>
      {/* TODO: Conditionally render #loading-state, #error-state, and #weather-result */}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<WeatherExplorer />);`,
      },
      referenceSolution: {
        "index.html": `<div id="root"></div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.panel { max-width: 460px; margin: 0 auto; background: #1e293b; padding: 20px; border-radius: 10px; }
form { display: flex; gap: 8px; margin-bottom: 14px; }
input, button { padding: 8px 12px; border-radius: 6px; border: 1px solid #334155; background: #0f172a; color: #f8fafc; }
button { background: #38bdf8; color: #0f172a; font-weight: 600; border: none; cursor: pointer; }
#error-state { color: #f87171; }`,
        "app.tsx": `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

interface WeatherData {
  city: string;
  tempC: number;
  condition: string;
}

function WeatherExplorer() {
  const [city, setCity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [weather, setWeather] = useState<WeatherData | null>(null);

  async function handleSearch(e: any) {
    e.preventDefault();
    const target = city.trim();
    if (!target) return;

    setLoading(true);
    setError("");
    try {
      const res = await fetch(\`/weather?city=\${encodeURIComponent(target)}\`);
      if (!res.ok) {
        throw new Error(\`Could not load weather (\${res.status})\`);
      }
      const data = (await res.json()) as WeatherData;
      setWeather(data);
    } catch (err) {
      setWeather(null);
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel">
      <h2>Weather Explorer</h2>
      <form id="search-form" onSubmit={handleSearch}>
        <input
          id="city-input"
          value={city}
          onChange={(e: any) => setCity(e.target.value)}
          placeholder="Enter city..."
        />
        <button type="submit">Search</button>
      </form>
      {loading && <p id="loading-state">Loading weather...</p>}
      {error && <p id="error-state">{error}</p>}
      {weather && !loading && (
        <div id="weather-result">
          <strong>{weather.city}</strong>: {weather.tempC}°C ({weather.condition})
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<WeatherExplorer />);`,
      },
      domTests: [
        {
          id: "p3-s2-t1",
          label: "Submitting search shows #loading-state then renders #weather-result",
          fn: async (ctx) => {
            ctx.setFetchRoutes({
              "/weather?city=Tokyo": {
                status: 200,
                body: { city: "Tokyo", tempC: 22, condition: "Clear" },
                delayMs: 35,
              },
            });
            ctx.type("#city-input", "Tokyo");
            ctx.submit("#search-form");
            await ctx.wait(10);
            const sawLoading = ctx.exists("#loading-state");
            await ctx.wait(50);
            const resultText = ctx.text("#weather-result");
            const ok = sawLoading && /Tokyo/.test(resultText) && /22/.test(resultText);
            return ctx.expect(
              ok,
              "#loading-state while fetching, then #weather-result with Tokyo & 22",
              `sawLoading:${sawLoading}, result:${resultText || "(missing)"}`
            );
          },
        },
        {
          id: "p3-s2-t2",
          label: "Failed API response renders #error-state",
          fn: async (ctx) => {
            ctx.setFetchRoutes({
              "/weather?city=Atlantis": {
                status: 404,
                ok: false,
                body: { error: "Not found" },
              },
            });
            ctx.type("#city-input", "Atlantis");
            ctx.submit("#search-form");
            await ctx.wait(30);
            const errText = ctx.text("#error-state");
            return ctx.expect(
              errText.length > 0,
              "Non-empty #error-state message",
              errText || "(missing)"
            );
          },
        },
      ],
    },
    {
      id: "p3-s3",
      projectId: 3,
      stepNumber: 3,
      title: "Sorting & Filtering Fetched Results",
      summary:
        "Implement pure TypeScript sorting and language-filtering functions for fetched repository data.",
      sandbox: "js",
      entryFile: "app.ts",
      defaultPreviewTab: "console",
      conceptGuide: {
        why: "`Array.prototype.sort()` mutates the array in place! In React/TypeScript, always copy with `[...repos].sort(...)` before sorting so you never mutate state directly.",
        how: [
          "Write `filterRepos(repos, language, minStars = 0)` to filter by language (when not `'All'`) and minimum `stargazers_count`.",
          "Write `sortRepos(repos, order: 'desc' | 'asc')` returning a new sorted copy by `stargazers_count`.",
        ],
        syntaxSnippet: `export function sortRepos(repos: Repo[], order: "desc" | "asc" = "desc"): Repo[] {
  return [...repos].sort((a, b) =>
    order === "desc" ? b.stargazers_count - a.stargazers_count : a.stargazers_count - b.stargazers_count
  );
}`,
        syntaxLanguage: "typescript",
      },
      hints: [
        "Copy the array first with `[...repos]` before calling `.sort()`.",
        "If `language` is `'All'` or empty, don't filter by language—only check `minStars`.",
      ],
      files: [{ name: "app.ts", language: "typescript" }],
      starterCode: {
        "app.ts": `export interface Repo {
  id: number;
  name: string;
  stargazers_count: number;
  language: string | null;
}

export function filterRepos(
  repos: Repo[],
  language: string,
  minStars = 0
): Repo[] {
  // TODO: Filter by language (unless 'All') and minStars
  return repos;
}

export function sortRepos(repos: Repo[], order: "desc" | "asc" = "desc"): Repo[] {
  // TODO: Return a new array sorted by stargazers_count
  return repos;
}`,
      },
      referenceSolution: {
        "app.ts": `export interface Repo {
  id: number;
  name: string;
  stargazers_count: number;
  language: string | null;
}

export function filterRepos(
  repos: Repo[],
  language: string,
  minStars = 0
): Repo[] {
  return repos.filter((repo) => {
    const langOk = !language || language === "All" || repo.language === language;
    const starsOk = repo.stargazers_count >= minStars;
    return langOk && starsOk;
  });
}

export function sortRepos(repos: Repo[], order: "desc" | "asc" = "desc"): Repo[] {
  return [...repos].sort((a, b) =>
    order === "desc"
      ? b.stargazers_count - a.stargazers_count
      : a.stargazers_count - b.stargazers_count
  );
}`,
      },
      jsTests: [
        {
          id: "p3-s3-t1",
          label: "filterRepos filters by language and minimum star count",
          fn: (ctx) => {
            const filterFn = ctx.exports.filterRepos as (
              r: unknown[],
              l: string,
              m?: number
            ) => Array<{ name: string }>;
            const sample = [
              { id: 1, name: "alpha", stargazers_count: 10, language: "TypeScript" },
              { id: 2, name: "beta", stargazers_count: 200, language: "TypeScript" },
              { id: 3, name: "gamma", stargazers_count: 350, language: "Python" },
            ];
            const tsHigh = filterFn(sample, "TypeScript", 50);
            const allHigh = filterFn(sample, "All", 100);
            const ok =
              tsHigh.length === 1 &&
              tsHigh[0].name === "beta" &&
              allHigh.length === 2;
            return ctx.expect(
              ok,
              "TypeScript >=50 -> [beta]; All >=100 -> 2 items",
              `tsHigh:${tsHigh.length}, allHigh:${allHigh.length}`
            );
          },
        },
        {
          id: "p3-s3-t2",
          label: "sortRepos returns a new sorted array without mutating input",
          fn: (ctx) => {
            const sortFn = ctx.exports.sortRepos as (
              r: unknown[],
              o?: "desc" | "asc"
            ) => Array<{ name: string }>;
            const sample = [
              { id: 1, name: "low", stargazers_count: 5, language: "JS" },
              { id: 2, name: "high", stargazers_count: 900, language: "TS" },
              { id: 3, name: "mid", stargazers_count: 120, language: "TS" },
            ];
            const desc = sortFn(sample, "desc");
            const asc = sortFn(sample, "asc");
            const ok =
              sample[0].name === "low" &&
              desc[0].name === "high" &&
              asc[0].name === "low" &&
              desc !== sample;
            return ctx.expect(
              ok,
              "desc[0] === 'high', asc[0] === 'low', original array untouched",
              `desc[0]:${desc[0]?.name}, asc[0]:${asc[0]?.name}, orig[0]:${sample[0].name}`
            );
          },
        },
      ],
    },
    {
      id: "p3-s4",
      projectId: 3,
      stepNumber: 4,
      title: "Reusable Detail Card Component",
      summary:
        "Extract a typed reusable <RepoCard /> component and compose a list of cards inside <App />.",
      sandbox: "dom",
      entryFile: "app.tsx",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Component composition lets you build complex UIs from small, typed building blocks. Each `<RepoCard />` receives its own props (`name`, `stars`, `language`, `description`) and stays easy to reuse.",
        how: [
          "Define `interface RepoCardProps { name: string; stars: number; language: string; description: string; }`.",
          "Create `function RepoCard({ name, stars, language, description }: RepoCardProps)` rendering `<article className='repo-card'>`.",
          "Render at least 3 `<RepoCard />` items inside `<App />` and attach a toggle/sort button or side effect to update state cleanly.",
        ],
        syntaxSnippet: `function RepoCard({ name, stars, language, description }: RepoCardProps) {
  return (
    <article className="repo-card">
      <h3>{name}</h3>
      <span className="badge">{language}</span>
      <span className="stars">★ {stars}</span>
      <p>{description}</p>
    </article>
  );
}`,
        syntaxLanguage: "typescript",
      },
      hints: [
        "Pass `key={repo.id}` when mapping an array of repos to `<RepoCard />`.",
        "Include `className='repo-card'` on each card and display the repo name, stars, and language.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.tsx", language: "typescript" },
      ],
      starterCode: {
        "index.html": `<div id="root"></div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.cards { display: grid; gap: 12px; }
.repo-card { background: #1e293b; border: 1px solid #334155; padding: 14px; border-radius: 8px; }
.badge { background: #0284c7; padding: 2px 8px; border-radius: 999px; font-size: 12px; margin-right: 8px; }`,
        "app.tsx": `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

interface RepoCardProps {
  name: string;
  stars: number;
  language: string;
  description: string;
}

const SAMPLE_REPOS = [
  { id: 1, name: "ui-kit", stars: 180, language: "TypeScript", description: "Accessible primitives" },
  { id: 2, name: "api-engine", stars: 420, language: "Node.js", description: "Fast REST framework" },
  { id: 3, name: "sql-studio", stars: 95, language: "SQL", description: "Browser query runner" },
];

// TODO: Implement reusable RepoCard component rendering <article className="repo-card">
function RepoCard(props: RepoCardProps) {
  return <div />;
}

function App() {
  const [sortDesc, setSortDesc] = useState(true);
  const sorted = [...SAMPLE_REPOS].sort((a, b) =>
    sortDesc ? b.stars - a.stars : a.stars - b.stars
  );

  return (
    <div>
      <button id="toggle-sort" onClick={() => setSortDesc((s: boolean) => !s)}>
        Sort: {sortDesc ? "Top Stars" : "Lowest Stars"}
      </button>
      <div className="cards">
        {sorted.map((r) => (
          <RepoCard
            key={r.id}
            name={r.name}
            stars={r.stars}
            language={r.language}
            description={r.description}
          />
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);`,
      },
      referenceSolution: {
        "index.html": `<div id="root"></div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.cards { display: grid; gap: 12px; margin-top: 12px; }
.repo-card { background: #1e293b; border: 1px solid #334155; padding: 14px; border-radius: 8px; }
.badge { background: #0284c7; padding: 2px 8px; border-radius: 999px; font-size: 12px; margin-right: 8px; }
button { background: #38bdf8; color: #0f172a; border: none; padding: 8px 12px; border-radius: 6px; font-weight: 600; cursor: pointer; }`,
        "app.tsx": `import React, { useState } from "react";
import { createRoot } from "react-dom/client";

interface RepoCardProps {
  name: string;
  stars: number;
  language: string;
  description: string;
}

const SAMPLE_REPOS = [
  { id: 1, name: "ui-kit", stars: 180, language: "TypeScript", description: "Accessible primitives" },
  { id: 2, name: "api-engine", stars: 420, language: "Node.js", description: "Fast REST framework" },
  { id: 3, name: "sql-studio", stars: 95, language: "SQL", description: "Browser query runner" },
];

function RepoCard({ name, stars, language, description }: RepoCardProps) {
  return (
    <article className="repo-card">
      <h3>{name}</h3>
      <div>
        <span className="badge">{language}</span>
        <span className="stars">★ {stars}</span>
      </div>
      <p>{description}</p>
    </article>
  );
}

function App() {
  const [sortDesc, setSortDesc] = useState(true);
  const sorted = [...SAMPLE_REPOS].sort((a, b) =>
    sortDesc ? b.stars - a.stars : a.stars - b.stars
  );

  return (
    <div>
      <button id="toggle-sort" onClick={() => setSortDesc((s: boolean) => !s)}>
        Sort: {sortDesc ? "Top Stars" : "Lowest Stars"}
      </button>
      <div className="cards">
        {sorted.map((r) => (
          <RepoCard
            key={r.id}
            name={r.name}
            stars={r.stars}
            language={r.language}
            description={r.description}
          />
        ))}
      </div>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);`,
      },
      domTests: [
        {
          id: "p3-s4-t1",
          label: "Renders 3 .repo-card components with name, language, and stars",
          fn: (ctx) => {
            const cards = ctx.queryAll(".repo-card");
            const firstText = cards[0] ? (cards[0].textContent || "") : "";
            const ok =
              cards.length === 3 &&
              /api-engine/.test(firstText) &&
              /420/.test(firstText) &&
              /Node\.js/.test(firstText);
            return ctx.expect(
              ok,
              "3 .repo-card items with top-starred 'api-engine' first",
              `count:${cards.length}, first:${firstText}`
            );
          },
        },
        {
          id: "p3-s4-t2",
          label: "Clicking #toggle-sort reorders cards from lowest to highest stars",
          fn: (ctx) => {
            ctx.click("#toggle-sort");
            const cards = ctx.queryAll(".repo-card");
            const firstText = cards[0] ? (cards[0].textContent || "") : "";
            const ok = /sql-studio/.test(firstText) && /95/.test(firstText);
            return ctx.expect(
              ok,
              "First card becomes 'sql-studio' (95 stars)",
              firstText || "(missing)"
            );
          },
        },
      ],
    },
  ],
};
