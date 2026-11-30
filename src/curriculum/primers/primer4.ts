import type { LanguagePrimer } from "@/types/curriculum";

export const primer4: LanguagePrimer = {
  projectId: 4,
  languages: [
    {
      name: "Node.js",
      badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      role: "Backend Runtime & CommonJS Modules",
    },
    {
      name: "Express.js",
      badgeClass: "bg-slate-500/20 text-slate-200 border-slate-500/40",
      role: "REST Routing, Auth Middleware & Error Handling",
    },
  ],
  headline: "Node.js & Express REST APIs: From Zero to Mastery",
  tagline:
    "Understand HTTP servers, REST routing, JSON body parsing, Bearer token auth middleware, and centralized error handling from first principles.",
  estimatedMinutes: 45,
  modules: [
    {
      id: "p4-m1",
      title: "HTTP Request-Response Cycle & Express Setup",
      languageTag: "Node + Express",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "A backend server listens for HTTP requests (`GET`, `POST`, `PATCH`, `DELETE`), processes business logic, and responds with a status code + JSON payload.",
      deepDive: [
        "Register `app.use(express.json())` before routes so `req.body` parses incoming JSON.",
        "Export `module.exports = app;` so tests and server runners can import your Express app cleanly.",
      ],
      mentalModel:
        "HTTP Request (Method + Path + Headers + Body) → express.json() → Route Handler(req, res) → Status + JSON",
      syntaxBreakdown: [
        { token: "const express = require('express')", meaning: "Imports Express" },
        { token: "app.use(express.json())", meaning: "Parses JSON request bodies" },
        { token: "res.status(200).json(data)", meaning: "Sends HTTP status + JSON" },
        { token: "module.exports = app;", meaning: "Exports the Express app" },
      ],
      codeExample: {
        title: "Minimal Express Server",
        language: "javascript",
        code: `const express = require("express");
const app = express();
app.use(express.json());
app.get("/health", (_req, res) => res.status(200).json({ ok: true }));
module.exports = app;`,
      },
      tasks: [
        {
          id: "p4-m1-t1",
          title: "Task 1: Create & Export Express App",
          difficulty: "Guided",
          prompt:
            "Initialize `const app = express()`, mount `app.use(express.json())`, log `'App ready'`, and export `module.exports = app`.",
          hint: "Uncomment/add `app.use(express.json())` and `module.exports = app;`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\n// TODO: Mount express.json(), log "App ready", and export app\n`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconsole.log("App ready");\nmodule.exports = app;`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs App ready", includes: "App ready" },
            { kind: "js-export-exists", label: "Exports Express app with handle()", exportName: "handle", typeOf: "function" },
          ],
        },
        {
          id: "p4-m1-t2",
          title: "Task 2: Test a Route Handler Directly",
          difficulty: "Practice",
          prompt:
            "Register `GET /health` returning `{ ok: true }`, call `app.handle('GET', '/health')`, and log the returned JSON status.",
          hint: "Use `(async () => { const r = await app.handle('GET', '/health'); console.log(r.status, r.responseBody); })();`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\n// TODO: Add GET /health and invoke app.handle("GET", "/health")\nmodule.exports = app;`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.get("/health", (_req, res) => res.status(200).json({ ok: true }));\napp.handle("GET", "/health").then((r) => console.log("Health:", r.status, JSON.stringify(r.responseBody)));\nmodule.exports = app;`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs 200 and ok:true", includes: "200" },
            { kind: "js-log-includes", label: "Response includes ok:true", includes: "\"ok\":true" },
          ],
        },
        {
          id: "p4-m1-t3",
          title: "Task 3: Dynamic Route Parameter (:id)",
          difficulty: "Apply",
          prompt:
            "Add `GET /users/:id` returning `{ userId: Number(req.params.id) }` and test `app.handle('GET', '/users/42')`.",
          hint: "Read `req.params.id` and convert with `Number(...)`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\n// TODO: Add GET /users/:id returning { userId: Number(req.params.id) }\napp.handle("GET", "/users/42").then((r) => console.log("User:", JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/users/:id", (req, res) => {\n  res.status(200).json({ userId: Number(req.params.id) });\n});\napp.handle("GET", "/users/42").then((r) => console.log("User:", JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns userId: 42", includes: "\"userId\":42" },
          ],
        },
        {
          id: "p4-m1-t4",
          title: "Task 4: 404 Fallback for Unknown Routes",
          difficulty: "Challenge",
          prompt:
            "Add a catch-all middleware `app.use((_req, res) => res.status(404).json({ error: 'Route not found' }))` and test `GET /unknown`.",
          hint: "Place `app.use(...)` after all routes.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/health", (_req, res) => res.json({ ok: true }));\n// TODO: Add 404 fallback returning { error: "Route not found" }\napp.handle("GET", "/unknown").then((r) => console.log("Miss:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/health", (_req, res) => res.json({ ok: true }));\napp.use((_req, res) => res.status(404).json({ error: "Route not found" }));\napp.handle("GET", "/unknown").then((r) => console.log("Miss:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 404 status", includes: "Miss: 404" },
            { kind: "js-log-includes", label: "Returns Route not found error", includes: "Route not found" },
          ],
        },
      ],
      pitfall: {
        wrong: `app.post("/tasks", (req, res) => { const { title } = req.body; }); // forgot express.json()!`,
        right: `app.use(express.json());`,
        reason: "Without `express.json()`, `req.body` is undefined.",
      },
      keyTakeaways: [
        "Always place `app.use(express.json())` before routes.",
      ],
    },
    {
      id: "p4-m2",
      title: "Query Filtering (GET) & JSON Validation (POST 201)",
      languageTag: "REST API",
      tier: "Intermediate",
      durationMinutes: 12,
      summary:
        "Use `req.query` for optional filtering, validate `req.body` returning `400` on bad input, and return `201` on creation.",
      deepDive: [
        "Always `return` early after `res.status(400).json(...)` so execution doesn't continue into creation logic.",
      ],
      mentalModel:
        "GET /tasks?status=open → req.query | POST /tasks → validate req.body (400 or 201)",
      syntaxBreakdown: [
        { token: "const { status } = req.query;", meaning: "Reads URL query parameter" },
        { token: "return res.status(400).json(...)", meaning: "Early return on validation failure" },
        { token: "res.status(201).json({ task })", meaning: "201 Created response" },
      ],
      codeExample: {
        title: "Validated POST Route",
        language: "javascript",
        code: `if (!title || title.trim().length < 2) {
  return res.status(400).json({ error: "Invalid title" });
}`,
      },
      tasks: [
        {
          id: "p4-m2-t1",
          title: "Task 1: Filter Collection by req.query.status",
          difficulty: "Guided",
          prompt:
            "Implement `GET /tasks` filtering by `req.query.status` and log the result of `app.handle('GET', '/tasks?status=open')`.",
          hint: "`const list = status ? tasks.filter(t => t.status === status) : tasks;`",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nconst tasks = [\n  { id: 1, title: "A", status: "done" },\n  { id: 2, title: "B", status: "open" }\n];\napp.get("/tasks", (req, res) => {\n  // TODO: Filter by req.query.status\n  res.json({ tasks: [] });\n});\napp.handle("GET", "/tasks?status=open").then((r) => console.log("Open count:", r.responseBody.tasks.length));\nmodule.exports = app;`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nconst tasks = [\n  { id: 1, title: "A", status: "done" },\n  { id: 2, title: "B", status: "open" }\n];\napp.get("/tasks", (req, res) => {\n  const { status } = req.query;\n  const filtered = status ? tasks.filter((t) => t.status === status) : tasks;\n  res.json({ tasks: filtered });\n});\napp.handle("GET", "/tasks?status=open").then((r) => console.log("Open count:", r.responseBody.tasks.length));\nmodule.exports = app;`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 1 open task", includes: "Open count: 1" },
          ],
        },
        {
          id: "p4-m2-t2",
          title: "Task 2: Validate POST Body (400 vs 201)",
          difficulty: "Challenge",
          prompt:
            "Implement `POST /tasks` returning `400` if `title` is blank and `201` if valid, then test both cases with `app.handle()`.",
          hint: "Check `if (!title || title.trim().length < 2) return res.status(400).json({ error: 'Invalid' });`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.post("/tasks", (req, res) => {\n  // TODO: Return 400 on blank title, 201 on valid title\n  res.status(501).json({ error: "todo" });\n});\n(async () => {\n  const bad = await app.handle("POST", "/tasks", { body: { title: " " } });\n  const good = await app.handle("POST", "/tasks", { body: { title: "Ship" } });\n  console.log("Statuses:", bad.status, good.status);\n})();\nmodule.exports = app;`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.post("/tasks", (req, res) => {\n  const { title } = req.body || {};\n  if (typeof title !== "string" || title.trim().length < 2) {\n    return res.status(400).json({ error: "Invalid title" });\n  }\n  return res.status(201).json({ task: { title: title.trim() } });\n});\n(async () => {\n  const bad = await app.handle("POST", "/tasks", { body: { title: " " } });\n  const good = await app.handle("POST", "/tasks", { body: { title: "Ship" } });\n  console.log("Statuses:", bad.status, good.status);\n})();\nmodule.exports = app;`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Statuses: 400 201", includes: "Statuses: 400 201" },
          ],
        },
        {
          id: "p4-m2-t3",
          title: "Task 3: Multi-Parameter Query Filtering",
          difficulty: "Apply",
          prompt:
            "Filter `tasks` by BOTH optional `req.query.status` AND optional `req.query.priority`, then test `/tasks?status=open&priority=high`.",
          hint: "Check `(!status || t.status === status) && (!priority || t.priority === priority)`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nconst tasks = [\n  { id: 1, status: "open", priority: "low" },\n  { id: 2, status: "open", priority: "high" },\n  { id: 3, status: "done", priority: "high" }\n];\napp.get("/tasks", (req, res) => {\n  // TODO: Filter by status AND priority\n  res.json({ tasks: [] });\n});\napp.handle("GET", "/tasks?status=open&priority=high").then((r) => console.log("Match:", r.responseBody.tasks.length, r.responseBody.tasks[0]?.id));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nconst tasks = [\n  { id: 1, status: "open", priority: "low" },\n  { id: 2, status: "open", priority: "high" },\n  { id: 3, status: "done", priority: "high" }\n];\napp.get("/tasks", (req, res) => {\n  const { status, priority } = req.query;\n  const filtered = tasks.filter((t) => (!status || t.status === status) && (!priority || t.priority === priority));\n  res.json({ tasks: filtered });\n});\napp.handle("GET", "/tasks?status=open&priority=high").then((r) => console.log("Match:", r.responseBody.tasks.length, r.responseBody.tasks[0]?.id));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Matches 1 task (id 2)", includes: "Match: 1 2" },
          ],
        },
        {
          id: "p4-m2-t4",
          title: "Task 4: Validate Priority Enum on POST",
          difficulty: "Challenge",
          prompt:
            "On `POST /tasks`, reject invalid `priority` (must be `'low'` or `'high'` if provided) with `400`, else return `201`.",
          hint: "Default `priority` to `'low'` if omitted, and reject anything else.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.post("/tasks", (req, res) => {\n  const { title, priority = "low" } = req.body || {};\n  if (!title) return res.status(400).json({ error: "Title required" });\n  // TODO: Reject priority !== 'low' && priority !== 'high' with 400\n  return res.status(201).json({ task: { title, priority } });\n});\n(async () => {\n  const r1 = await app.handle("POST", "/tasks", { body: { title: "Test", priority: "urgent" } });\n  const r2 = await app.handle("POST", "/tasks", { body: { title: "Test", priority: "high" } });\n  console.log("Enum:", r1.status, r2.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.post("/tasks", (req, res) => {\n  const { title, priority = "low" } = req.body || {};\n  if (!title) return res.status(400).json({ error: "Title required" });\n  if (priority !== "low" && priority !== "high") return res.status(400).json({ error: "Bad priority" });\n  return res.status(201).json({ task: { title, priority } });\n});\n(async () => {\n  const r1 = await app.handle("POST", "/tasks", { body: { title: "Test", priority: "urgent" } });\n  const r2 = await app.handle("POST", "/tasks", { body: { title: "Test", priority: "high" } });\n  console.log("Enum:", r1.status, r2.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Enum: 400 201", includes: "Enum: 400 201" },
          ],
        },
      ],
      pitfall: {
        wrong: `if (!title) { res.status(400).json({ error: "Bad" }); } res.status(201).json(...)`,
        right: `if (!title) { return res.status(400).json({ error: "Bad" }); }`,
        reason: "Forgetting `return` attempts to send headers twice.",
      },
      keyTakeaways: [
        "Return `400` on validation errors and `201` on creation.",
      ],
    },
    {
      id: "p4-m3",
      title: "Authentication Middleware (401 vs 403)",
      languageTag: "Middleware",
      tier: "Intermediate",
      durationMinutes: 11,
      summary:
        "Middleware `(req, res, next)` intercepts requests before handlers: `401` when missing Bearer header, `403` when invalid token, or `next()` when authorized.",
      deepDive: [
        "Extract the token from `req.headers.authorization` after `'Bearer '`.",
      ],
      mentalModel:
        "No 'Bearer ' → 401 | Wrong token → 403 | Valid token → next()",
      syntaxBreakdown: [
        { token: "auth.startsWith('Bearer ')", meaning: "Checks Bearer scheme" },
        { token: "auth.slice(7).trim()", meaning: "Extracts token value" },
      ],
      codeExample: {
        title: "requireAuth Middleware",
        language: "javascript",
        code: `function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) return res.status(401).json({ error: "401" });
  if (auth.slice(7).trim() !== "secret") return res.status(403).json({ error: "403" });
  next();
}`,
      },
      tasks: [
        {
          id: "p4-m3-t1",
          title: "Task 1: Reject Missing vs Wrong Bearer Token",
          difficulty: "Guided",
          prompt:
            "Implement `requireAuth` checking `Bearer secret-admin-token` so missing header returns `401` and wrong token returns `403`.",
          hint: "Test missing header and wrong Bearer header against `DELETE /secret`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireAuth(req, res, next) {\n  // TODO: Return 401 if missing Bearer, 403 if wrong token, else next()\n  next();\n}\napp.delete("/secret", requireAuth, (_req, res) => res.json({ deleted: true }));\n(async () => {\n  const r1 = await app.handle("DELETE", "/secret");\n  const r2 = await app.handle("DELETE", "/secret", { headers: { authorization: "Bearer bad" } });\n  console.log("Codes:", r1.status, r2.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireAuth(req, res, next) {\n  const auth = req.headers.authorization || "";\n  if (!auth.startsWith("Bearer ")) return res.status(401).json({ error: "Missing" });\n  if (auth.slice(7).trim() !== "secret-admin-token") return res.status(403).json({ error: "Forbidden" });\n  return next();\n}\napp.delete("/secret", requireAuth, (_req, res) => res.json({ deleted: true }));\n(async () => {\n  const r1 = await app.handle("DELETE", "/secret");\n  const r2 = await app.handle("DELETE", "/secret", { headers: { authorization: "Bearer bad" } });\n  console.log("Codes:", r1.status, r2.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Codes: 401 403", includes: "Codes: 401 403" },
          ],
        },
        {
          id: "p4-m3-t2",
          title: "Task 2: Attach req.user & Pass Through",
          difficulty: "Practice",
          prompt:
            "When `Bearer secret-admin-token` matches, set `req.user = { role: 'admin' }`, call `next()`, and return `200 { role: req.user.role }`.",
          hint: "Assign `req.user = { role: 'admin' }` right before `next()`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireAuth(req, res, next) {\n  const auth = req.headers.authorization || "";\n  if (auth !== "Bearer secret-admin-token") return res.status(403).json({ error: "Denied" });\n  // TODO: Set req.user = { role: "admin" } and call next()\n}\napp.get("/me", requireAuth, (req, res) => res.json({ role: req.user?.role }));\napp.handle("GET", "/me", { headers: { authorization: "Bearer secret-admin-token" } }).then((r) => console.log("Me:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireAuth(req, res, next) {\n  const auth = req.headers.authorization || "";\n  if (auth !== "Bearer secret-admin-token") return res.status(403).json({ error: "Denied" });\n  req.user = { role: "admin" };\n  return next();\n}\napp.get("/me", requireAuth, (req, res) => res.json({ role: req.user?.role }));\napp.handle("GET", "/me", { headers: { authorization: "Bearer secret-admin-token" } }).then((r) => console.log("Me:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 200 with admin role", includes: "\"role\":\"admin\"" },
          ],
        },
        {
          id: "p4-m3-t3",
          title: "Task 3: Role-Gated Admin Middleware",
          difficulty: "Apply",
          prompt:
            "Chain `requireAuth` and `requireAdmin` (checks `req.user?.role === 'admin'`, else `403`) on `GET /admin`, testing `'viewer'` vs `'admin'`.",
          hint: "`app.get('/admin', attachUser, requireAdmin, handler)`",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction attachUser(req, _res, next) {\n  req.user = { role: req.headers["x-role"] || "viewer" };\n  next();\n}\nfunction requireAdmin(req, res, next) {\n  // TODO: Return 403 unless req.user?.role === "admin"\n  next();\n}\napp.get("/admin", attachUser, requireAdmin, (_req, res) => res.json({ ok: true }));\n(async () => {\n  const v = await app.handle("GET", "/admin", { headers: { "x-role": "viewer" } });\n  const a = await app.handle("GET", "/admin", { headers: { "x-role": "admin" } });\n  console.log("AdminGate:", v.status, a.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction attachUser(req, _res, next) {\n  req.user = { role: req.headers["x-role"] || "viewer" };\n  next();\n}\nfunction requireAdmin(req, res, next) {\n  if (req.user?.role !== "admin") return res.status(403).json({ error: "Admin only" });\n  return next();\n}\napp.get("/admin", attachUser, requireAdmin, (_req, res) => res.json({ ok: true }));\n(async () => {\n  const v = await app.handle("GET", "/admin", { headers: { "x-role": "viewer" } });\n  const a = await app.handle("GET", "/admin", { headers: { "x-role": "admin" } });\n  console.log("AdminGate:", v.status, a.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs AdminGate: 403 200", includes: "AdminGate: 403 200" },
          ],
        },
        {
          id: "p4-m3-t4",
          title: "Task 4: Public vs Protected Routes Split",
          difficulty: "Challenge",
          prompt:
            "Keep `GET /tasks` public (`200` without auth) while protecting `DELETE /tasks/:id` with `requireAuth` (`401` without auth).",
          hint: "Pass `requireAuth` only to `app.delete(...)`, not `app.use(requireAuth)`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireAuth(req, res, next) {\n  if (!req.headers.authorization) return res.status(401).json({ error: "401" });\n  next();\n}\n// TODO: Keep GET /tasks public and protect DELETE /tasks/:id with requireAuth\napp.use(requireAuth);\napp.get("/tasks", (_req, res) => res.json({ tasks: [] }));\napp.delete("/tasks/:id", (_req, res) => res.json({ deleted: true }));\n(async () => {\n  const g = await app.handle("GET", "/tasks");\n  const d = await app.handle("DELETE", "/tasks/1");\n  console.log("Split:", g.status, d.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireAuth(req, res, next) {\n  if (!req.headers.authorization) return res.status(401).json({ error: "401" });\n  next();\n}\napp.get("/tasks", (_req, res) => res.json({ tasks: [] }));\napp.delete("/tasks/:id", requireAuth, (_req, res) => res.json({ deleted: true }));\n(async () => {\n  const g = await app.handle("GET", "/tasks");\n  const d = await app.handle("DELETE", "/tasks/1");\n  console.log("Split:", g.status, d.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Split: 200 401", includes: "Split: 200 401" },
          ],
        },
      ],
      pitfall: {
        wrong: `if (token !== valid) next();`,
        right: `if (token !== valid) return res.status(403).json({ error: "Forbidden" });`,
        reason: "Never call `next()` after rejecting credentials.",
      },
      keyTakeaways: [
        "401 = unauthenticated; 403 = forbidden.",
      ],
    },
    {
      id: "p4-m4",
      title: "Centralized 4-Argument Error Middleware",
      languageTag: "Architecture",
      tier: "Mastery",
      durationMinutes: 10,
      summary:
        "Forward route errors via `next(err)` and catch them all in a single 4-argument `(err, req, res, next)` middleware at the bottom of `server.js`.",
      deepDive: [
        "Express ONLY treats a function as error middleware when it has all 4 parameters: `(err, req, res, next)`.",
      ],
      mentalModel:
        "Route calls `next(err)` → skips routes → lands in `app.use((err, req, res, next) => ...)`",
      syntaxBreakdown: [
        { token: "next(err)", meaning: "Forwards an Error to Express error middleware" },
        { token: "app.use((err, req, res, next) => ...)", meaning: "4-arg signature required by Express" },
      ],
      codeExample: {
        title: "4-Argument Error Handler",
        language: "javascript",
        code: `app.use((err, _req, res, _next) => {
  res.status(err.status || 500).json({ error: err.message });
});`,
      },
      tasks: [
        {
          id: "p4-m4-t1",
          title: "Task 1: Catch Custom 404 Error via next(err)",
          difficulty: "Guided",
          prompt:
            "Add the 4-argument error handler `(err, req, res, _next)` returning `res.status(err.status || 500).json({ error: err.message })`, and verify `/missing` returns `404`.",
          hint: "Register `app.use((err, _req, res, _next) => ...)` AFTER `app.get('/missing', ...)`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/missing", (_req, _res, next) => {\n  const err = new Error("Not found");\n  err.status = 404;\n  next(err);\n});\n// TODO: Add 4-arg error middleware\napp.handle("GET", "/missing").then((r) => console.log("Res:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/missing", (_req, _res, next) => {\n  const err = new Error("Not found");\n  err.status = 404;\n  next(err);\n});\napp.use((err, _req, res, _next) => {\n  res.status(err.status || 500).json({ error: err.message });\n});\napp.handle("GET", "/missing").then((r) => console.log("Res:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 404 JSON error", includes: "404" },
            { kind: "js-log-includes", label: "JSON contains Not found", includes: "\"error\":\"Not found\"" },
          ],
        },
        {
          id: "p4-m4-t2",
          title: "Task 2: Default Unhandled Errors to 500",
          difficulty: "Challenge",
          prompt:
            "Verify that an error without `.status` falls back to `500` JSON `{ error: 'Crash' }` in your centralized middleware.",
          hint: "Use `err.status || 500` in `res.status(...)`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/boom", (_req, _res, next) => next(new Error("Crash")));\n// TODO: Add 4-arg error middleware defaulting status to 500\napp.handle("GET", "/boom").then((r) => console.log("Boom:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.get("/boom", (_req, _res, next) => next(new Error("Crash")));\napp.use((err, _req, res, _next) => {\n  res.status(err.status || 500).json({ error: err.message || "Internal Server Error" });\n});\napp.handle("GET", "/boom").then((r) => console.log("Boom:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 500 JSON error", includes: "500" },
            { kind: "js-log-includes", label: "JSON contains Crash", includes: "\"error\":\"Crash\"" },
          ],
        },
        {
          id: "p4-m4-t3",
          title: "Task 3: Async Route Error Forwarding",
          difficulty: "Apply",
          prompt:
            "Inside an `async` route handler, catch a rejected helper and forward it via `next(err)` to your 4-arg error handler.",
          hint: "`try { await failAsync(); } catch (err) { next(err); }`",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nasync function failAsync() { const e = new Error("Async failure"); e.status = 502; throw e; }\napp.get("/async", async (_req, _res, next) => {\n  // TODO: Call failAsync() inside try/catch and pass err to next(err)\n});\napp.use((err, _req, res, _next) => res.status(err.status || 500).json({ error: err.message }));\napp.handle("GET", "/async").then((r) => console.log("AsyncErr:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nasync function failAsync() { const e = new Error("Async failure"); e.status = 502; throw e; }\napp.get("/async", async (_req, _res, next) => {\n  try {\n    await failAsync();\n  } catch (err) {\n    next(err);\n  }\n});\napp.use((err, _req, res, _next) => res.status(err.status || 500).json({ error: err.message }));\napp.handle("GET", "/async").then((r) => console.log("AsyncErr:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 502 Async failure", includes: "AsyncErr: 502" },
            { kind: "js-log-includes", label: "Body includes Async failure", includes: "Async failure" },
          ],
        },
        {
          id: "p4-m4-t4",
          title: "Task 4: Custom AppError Factory Class",
          difficulty: "Challenge",
          prompt:
            "Create `class AppError extends Error` accepting `(message, status)` and use `next(new AppError('Forbidden action', 403))`.",
          hint: "`super(message); this.status = status;`",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\n// TODO: Define AppError(message, status) extending Error\napp.get("/secret", (_req, _res, next) => next(new Error("Forbidden action")));\napp.use((err, _req, res, _next) => res.status(err.status || 500).json({ error: err.message }));\napp.handle("GET", "/secret").then((r) => console.log("AppErr:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nclass AppError extends Error {\n  constructor(message, status) {\n    super(message);\n    this.status = status;\n  }\n}\napp.get("/secret", (_req, _res, next) => next(new AppError("Forbidden action", 403)));\napp.use((err, _req, res, _next) => res.status(err.status || 500).json({ error: err.message }));\napp.handle("GET", "/secret").then((r) => console.log("AppErr:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns 403 Forbidden action", includes: "AppErr: 403" },
          ],
        },
      ],
      pitfall: {
        wrong: `app.use((err, req, res) => { ... }); // only 3 parameters!`,
        right: `app.use((err, req, res, _next) => { ... });`,
        reason: "Without 4 parameters, Express treats it as normal middleware.",
      },
      keyTakeaways: [
        "Register 4-argument error middleware LAST after all routes.",
      ],
    },
  ],
  quiz: [
    {
      id: "p4-q1",
      question: "How does Express identify a centralized error-handling middleware?",
      options: [
        "By naming the function `handleError`",
        "By defining all 4 parameters `(err, req, res, next)`",
        "By registering it before `express.json()`",
      ],
      correctIndex: 1,
      explanation:
        "Express inspects `fn.length === 4` and routes `next(err)` calls to it.",
    },
    {
      id: "p4-q2",
      question: "Which HTTP status code is appropriate when a Bearer token is missing completely?",
      options: ["401 Unauthorized", "404 Not Found", "201 Created"],
      correctIndex: 0,
      explanation:
        "401 indicates missing or unauthenticated credentials, while 403 indicates presented credentials are invalid or forbidden.",
    },
    {
      id: "p4-q3",
      question: "Why must you `return` after calling `res.status(400).json(...)` inside a route?",
      options: [
        "Otherwise Express keeps running the rest of the route and fails trying to send headers twice",
        "Otherwise `req.body` is deleted",
        "Because `res.json()` is asynchronous",
      ],
      correctIndex: 0,
      explanation:
        "`res.json()` sends the HTTP response but does not stop JavaScript function execution on its own.",
    },
  ],
  playground: {
    title: "Node & Express Sandbox",
    prompt: "Practice Express routing and middleware tasks live.",
    language: "javascript",
    mode: "js",
    starterFiles: {
      "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconsole.log("Express app ready");\nmodule.exports = app;`,
    },
  },
};
