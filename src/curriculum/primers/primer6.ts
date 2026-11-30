import type { LanguagePrimer } from "@/types/curriculum";

export const primer6: LanguagePrimer = {
  projectId: 6,
  languages: [
    {
      name: "Full-Stack HTTP",
      badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
      role: "Frontend fetch() ↔ Express CRUD Lifecycle",
    },
    {
      name: "Web Security",
      badgeClass: "bg-rose-500/15 text-rose-300 border-rose-500/30",
      role: "Role Authorization & XSS Input Sanitization",
    },
  ],
  headline: "Full-Stack Integration & Security: From Zero to Mastery",
  tagline:
    "Tie everything together: connect browser fetch() requests to Express CRUD routes, enforce role-based backend authorization, sanitize user input against XSS, and verify end-to-end flows.",
  estimatedMinutes: 40,
  modules: [
    {
      id: "p6-m1",
      title: "Client-Server CRUD Architecture (POST & GET)",
      languageTag: "Full-Stack",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "In a full-stack architecture, the browser owns events & presentation while the backend owns validation & persistence. Every form submission crosses HTTP via `fetch()` and JSON.",
      deepDive: [
        "Include `headers: { 'Content-Type': 'application/json' }` and `body: JSON.stringify(...)` on JSON POST/PATCH requests.",
      ],
      mentalModel:
        "Browser Form → fetch(POST + Content-Type: application/json) → Express 201 → Re-fetch GET",
      syntaxBreakdown: [
        { token: "'Content-Type': 'application/json'", meaning: "Required so Express parses `req.body`" },
        { token: "JSON.stringify({ title })", meaning: "Serializes JS object for HTTP transport" },
      ],
      codeExample: {
        title: "Frontend POST Request",
        language: "javascript",
        code: `const options = {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title: "Fix auth" }),
};`,
      },
      tasks: [
        {
          id: "p6-m1-t1",
          title: "Task 1: Build a Valid JSON Request Payload",
          difficulty: "Guided",
          prompt:
            "Write `buildPostInit(title)` returning `{ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) }` and log it.",
          hint: "Include both `headers['Content-Type']` and `JSON.stringify({ title })`.",
          starterFiles: {
            "app.js": `function buildPostInit(title) {\n  // TODO: Return fetch init object with POST, JSON header, and stringified body\n  return {};\n}\nconsole.log(JSON.stringify(buildPostInit("Fix bug")));`,
          },
          solutionFiles: {
            "app.js": `function buildPostInit(title) {\n  return {\n    method: "POST",\n    headers: { "Content-Type": "application/json" },\n    body: JSON.stringify({ title }),\n  };\n}\nconsole.log(JSON.stringify(buildPostInit("Fix bug")));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Includes POST method", includes: "\"method\":\"POST\"" },
            { kind: "js-log-includes", label: "Includes application/json header", includes: "application/json" },
          ],
        },
        {
          id: "p6-m1-t2",
          title: "Task 2: End-to-End POST -> GET Simulation",
          difficulty: "Practice",
          prompt:
            "Mount `GET /api/issues` and `POST /api/issues` (`201`) in Express, POST `'Dark mode'`, then GET and log the updated count.",
          hint: "Push the created issue inside `app.post('/api/issues', ...)` and return `201`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Seed", status: "open" }];\napp.get("/api/issues", (_req, res) => res.json({ issues }));\n// TODO: Add POST /api/issues returning 201 { issue }\n(async () => {\n  await app.handle("POST", "/api/issues", { body: { title: "Dark mode" } });\n  const res = await app.handle("GET", "/api/issues");\n  console.log("Total issues:", res.responseBody.issues.length);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Seed", status: "open" }];\napp.get("/api/issues", (_req, res) => res.json({ issues }));\napp.post("/api/issues", (req, res) => {\n  const issue = { id: issues.length + 1, title: req.body.title, status: "open" };\n  issues.push(issue);\n  res.status(201).json({ issue });\n});\n(async () => {\n  await app.handle("POST", "/api/issues", { body: { title: "Dark mode" } });\n  const res = await app.handle("GET", "/api/issues");\n  console.log("Total issues:", res.responseBody.issues.length);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Total issues becomes 2", includes: "Total issues: 2" },
          ],
        },
        {
          id: "p6-m1-t3",
          title: "Task 3: Reject Empty Titles with 400",
          difficulty: "Apply",
          prompt:
            "In `POST /api/issues`, return `400 { error: 'Title required' }` when `title` is blank, and `201` when valid. Log both statuses.",
          hint: "Check `if (!title || title.trim().length < 2) return res.status(400).json({ error: 'Title required' });`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.post("/api/issues", (req, res) => {\n  // TODO: Return 400 on blank title, 201 on valid\n  res.status(201).json({ ok: true });\n});\n(async () => {\n  const r1 = await app.handle("POST", "/api/issues", { body: { title: "   " } });\n  const r2 = await app.handle("POST", "/api/issues", { body: { title: "Login" } });\n  console.log("Create:", r1.status, r2.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\napp.post("/api/issues", (req, res) => {\n  const { title } = req.body || {};\n  if (typeof title !== "string" || title.trim().length < 2) return res.status(400).json({ error: "Title required" });\n  return res.status(201).json({ issue: { title: title.trim() } });\n});\n(async () => {\n  const r1 = await app.handle("POST", "/api/issues", { body: { title: "   " } });\n  const r2 = await app.handle("POST", "/api/issues", { body: { title: "Login" } });\n  console.log("Create:", r1.status, r2.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Create: 400 201", includes: "Create: 400 201" },
          ],
        },
        {
          id: "p6-m1-t4",
          title: "Task 4: Client Error Parsing Helper",
          difficulty: "Challenge",
          prompt:
            "Write `async function readApiResult(res)` returning `{ ok: true, data }` if `res.ok`, or `{ ok: false, message: body.error }` if `!res.ok`. Test with a mock 400 response.",
          hint: "Call `const body = await res.json();` once and branch on `res.ok`.",
          starterFiles: {
            "app.js": `async function readApiResult(res) {\n  // TODO: Return { ok: true, data } or { ok: false, message }\n  return { ok: true };\n}\n(async () => {\n  const out = await readApiResult({ ok: false, json: async () => ({ error: "Bad input" }) });\n  console.log("Parsed:", JSON.stringify(out));\n})();`,
          },
          solutionFiles: {
            "app.js": `async function readApiResult(res) {\n  const body = await res.json();\n  if (!res.ok) return { ok: false, message: body.error || "Failed" };\n  return { ok: true, data: body };\n}\n(async () => {\n  const out = await readApiResult({ ok: false, json: async () => ({ error: "Bad input" }) });\n  console.log("Parsed:", JSON.stringify(out));\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Extracts Bad input message", includes: "\"message\":\"Bad input\"" },
          ],
        },
      ],
      pitfall: {
        wrong: `fetch("/api/issues", { method: "POST", body: { title } });`,
        right: `headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title })`,
        reason: "Plain objects serialize to `\"[object Object]\"` instead of JSON.",
      },
      keyTakeaways: [
        "Always include `Content-Type: application/json` and `JSON.stringify`.",
      ],
    },
    {
      id: "p6-m2",
      title: "Partial State Updates with PATCH",
      languageTag: "REST PATCH",
      tier: "Intermediate",
      durationMinutes: 10,
      summary:
        "`PATCH /api/issues/:id` updates specific fields like `status` while returning `404` for unknown IDs and `400` for invalid statuses.",
      deepDive: [
        "Never blindly copy `req.body` onto records with `Object.assign`—whitelist allowed fields explicitly.",
      ],
      mentalModel:
        "PATCH /api/issues/:id → 404 if missing → 400 if bad status → 200 { issue }",
      syntaxBreakdown: [
        { token: "app.patch('/api/issues/:id', ...)", meaning: "Updates specific issue fields" },
        { token: "status !== 'open' && status !== 'resolved'", meaning: "Whitelists allowed status values" },
      ],
      codeExample: {
        title: "Whitelist PATCH Validation",
        language: "javascript",
        code: `if (status !== "open" && status !== "resolved") {
  return res.status(400).json({ error: "Invalid status" });
}`,
      },
      tasks: [
        {
          id: "p6-m2-t1",
          title: "Task 1: Implement PATCH Status Toggle",
          difficulty: "Guided",
          prompt:
            "Implement `PATCH /api/issues/:id` updating `issue.status` to `'resolved'` and returning `200 { issue }`, then log the updated status.",
          hint: "Find the issue by `Number(req.params.id)`, update `issue.status = req.body.status`, and return `res.json({ issue })`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Webhook", status: "open" }];\n// TODO: Implement PATCH /api/issues/:id\napp.handle("PATCH", "/api/issues/1", { body: { status: "resolved" } }).then((r) => console.log("Patched:", r.status, JSON.stringify(r.responseBody)));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Webhook", status: "open" }];\napp.patch("/api/issues/:id", (req, res) => {\n  const issue = issues.find((i) => i.id === Number(req.params.id));\n  if (!issue) return res.status(404).json({ error: "Not found" });\n  issue.status = req.body.status;\n  return res.status(200).json({ issue });\n});\napp.handle("PATCH", "/api/issues/1", { body: { status: "resolved" } }).then((r) => console.log("Patched:", r.status, JSON.stringify(r.responseBody)));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns status 200", includes: "Patched: 200" },
            { kind: "js-log-includes", label: "Issue status updated to resolved", includes: "\"status\":\"resolved\"" },
          ],
        },
        {
          id: "p6-m2-t2",
          title: "Task 2: Guard Unknown IDs (404) & Invalid Status (400)",
          difficulty: "Challenge",
          prompt:
            "Return `404` when `:id` does not exist and `400` when `status` is not `'open'` or `'resolved'`. Log both HTTP status codes.",
          hint: "Check `if (!issue) return res.status(404)...` first, then validate `status`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Webhook", status: "open" }];\napp.patch("/api/issues/:id", (req, res) => {\n  // TODO: Return 404 if missing, 400 if status invalid\n  res.json({});\n});\n(async () => {\n  const r404 = await app.handle("PATCH", "/api/issues/99", { body: { status: "resolved" } });\n  const r400 = await app.handle("PATCH", "/api/issues/1", { body: { status: "hacked" } });\n  console.log("Guards:", r404.status, r400.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Webhook", status: "open" }];\napp.patch("/api/issues/:id", (req, res) => {\n  const issue = issues.find((i) => i.id === Number(req.params.id));\n  if (!issue) return res.status(404).json({ error: "Not found" });\n  const { status } = req.body || {};\n  if (status !== "open" && status !== "resolved") return res.status(400).json({ error: "Invalid status" });\n  issue.status = status;\n  return res.json({ issue });\n});\n(async () => {\n  const r404 = await app.handle("PATCH", "/api/issues/99", { body: { status: "resolved" } });\n  const r400 = await app.handle("PATCH", "/api/issues/1", { body: { status: "hacked" } });\n  console.log("Guards:", r404.status, r400.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Guards: 404 400", includes: "Guards: 404 400" },
          ],
        },
        {
          id: "p6-m2-t3",
          title: "Task 3: Toggle Helper Function",
          difficulty: "Apply",
          prompt:
            "Write `nextStatus(curr)` returning `'resolved'` for `'open'` and `'open'` for `'resolved'`, then log `nextStatus('open')` and `nextStatus('resolved')`.",
          hint: "`return curr === 'open' ? 'resolved' : 'open';`",
          starterFiles: {
            "app.js": `function nextStatus(curr) {\n  // TODO: Toggle open <-> resolved\n  return curr;\n}\nconsole.log("Toggle:", nextStatus("open"), nextStatus("resolved"));`,
          },
          solutionFiles: {
            "app.js": `function nextStatus(curr) {\n  return curr === "open" ? "resolved" : "open";\n}\nconsole.log("Toggle:", nextStatus("open"), nextStatus("resolved"));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Toggle: resolved open", includes: "Toggle: resolved open" },
          ],
        },
        {
          id: "p6-m2-t4",
          title: "Task 4: Verify Persisted State After PATCH",
          difficulty: "Challenge",
          prompt:
            "PATCH issue `1` to `'resolved'`, then call `GET /api/issues` and confirm `issues[0].status === 'resolved'` in the response.",
          hint: "Await `PATCH` then `GET` and log `getRes.responseBody.issues[0].status`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Bug", status: "open" }];\napp.get("/api/issues", (_req, res) => res.json({ issues }));\n// TODO: Add PATCH /api/issues/:id updating status\n(async () => {\n  await app.handle("PATCH", "/api/issues/1", { body: { status: "resolved" } });\n  const g = await app.handle("GET", "/api/issues");\n  console.log("After:", g.responseBody.issues[0].status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nconst issues = [{ id: 1, title: "Bug", status: "open" }];\napp.get("/api/issues", (_req, res) => res.json({ issues }));\napp.patch("/api/issues/:id", (req, res) => {\n  const item = issues.find((i) => i.id === Number(req.params.id));\n  if (!item) return res.status(404).json({ error: "Not found" });\n  item.status = req.body.status;\n  return res.json({ issue: item });\n});\n(async () => {\n  await app.handle("PATCH", "/api/issues/1", { body: { status: "resolved" } });\n  const g = await app.handle("GET", "/api/issues");\n  console.log("After:", g.responseBody.issues[0].status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Persists resolved status", includes: "After: resolved" },
          ],
        },
      ],
      pitfall: {
        wrong: `Object.assign(issue, req.body);`,
        right: `if (status === "open" || status === "resolved") issue.status = status;`,
        reason: "Mass assignment allows overwriting sensitive fields like `id`.",
      },
      keyTakeaways: [
        "Whitelist allowed fields and return `404`/`400` explicitly.",
      ],
    },
    {
      id: "p6-m3",
      title: "Role-Based Access Control (RBAC) on DELETE",
      languageTag: "Authorization",
      tier: "Intermediate",
      durationMinutes: 10,
      summary:
        "Enforce role checks on the server (`req.headers['x-user-role'] === 'admin'`), returning `403 Forbidden` to non-admins.",
      deepDive: [
        "Never rely only on hiding UI buttons—attackers can send `DELETE` requests directly.",
      ],
      mentalModel:
        "DELETE /api/issues/:id → Server checks role === 'admin' → 403 (member) | 200 (admin)",
      syntaxBreakdown: [
        { token: "req.headers['x-user-role']", meaning: "Reads lowercased custom role header" },
        { token: "res.status(403).json({ error })", meaning: "Denies non-admin deletion" },
      ],
      codeExample: {
        title: "Admin-Only Delete Route",
        language: "javascript",
        code: `if (req.headers["x-user-role"] !== "admin") {
  return res.status(403).json({ error: "Admin role required" });
}`,
      },
      tasks: [
        {
          id: "p6-m3-t1",
          title: "Task 1: Block Non-Admin DELETE (403)",
          difficulty: "Guided",
          prompt:
            "Implement `DELETE /api/issues/:id` returning `403` when `x-user-role !== 'admin'` and `200` when `'admin'`. Log both status codes.",
          hint: "Check `req.headers['x-user-role'] !== 'admin'` inside `app.delete(...)`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nlet issues = [{ id: 1, title: "Rotate keys" }];\napp.delete("/api/issues/:id", (req, res) => {\n  // TODO: Enforce x-user-role === "admin"\n  res.json({ deleted: true });\n});\n(async () => {\n  const m = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "member" } });\n  const a = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "admin" } });\n  console.log("RBAC:", m.status, a.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nlet issues = [{ id: 1, title: "Rotate keys" }];\napp.delete("/api/issues/:id", (req, res) => {\n  if (req.headers["x-user-role"] !== "admin") {\n    return res.status(403).json({ error: "Admin role required" });\n  }\n  issues = issues.filter((i) => i.id !== Number(req.params.id));\n  return res.status(200).json({ deleted: true });\n});\n(async () => {\n  const m = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "member" } });\n  const a = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "admin" } });\n  console.log("RBAC:", m.status, a.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs RBAC: 403 200", includes: "RBAC: 403 200" },
          ],
        },
        {
          id: "p6-m3-t2",
          title: "Task 2: Return 404 When Deleting Missing ID",
          difficulty: "Practice",
          prompt:
            "After checking `'admin'`, return `404` if the issue ID doesn't exist, and log `DELETE 999 -> 404`.",
          hint: "Check `const idx = issues.findIndex(...); if (idx === -1) return res.status(404)...`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nlet issues = [{ id: 1, title: "Rotate keys" }];\napp.delete("/api/issues/:id", (req, res) => {\n  if (req.headers["x-user-role"] !== "admin") return res.status(403).json({ error: "Forbidden" });\n  // TODO: Return 404 if id not found\n  res.json({ deleted: true });\n});\napp.handle("DELETE", "/api/issues/999", { headers: { "x-user-role": "admin" } }).then((r) => console.log("Missing:", r.status));`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nlet issues = [{ id: 1, title: "Rotate keys" }];\napp.delete("/api/issues/:id", (req, res) => {\n  if (req.headers["x-user-role"] !== "admin") return res.status(403).json({ error: "Forbidden" });\n  const idx = issues.findIndex((i) => i.id === Number(req.params.id));\n  if (idx === -1) return res.status(404).json({ error: "Not found" });\n  issues.splice(idx, 1);\n  return res.json({ deleted: true });\n});\napp.handle("DELETE", "/api/issues/999", { headers: { "x-user-role": "admin" } }).then((r) => console.log("Missing:", r.status));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Missing: 404", includes: "Missing: 404" },
          ],
        },
        {
          id: "p6-m3-t3",
          title: "Task 3: Reusable requireRole('admin') Middleware",
          difficulty: "Apply",
          prompt:
            "Build `requireRole(role)` returning Express middleware checking `req.headers['x-user-role'] === role`, returning `403` otherwise.",
          hint: "`function requireRole(role) { return (req, res, next) => ... }`",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireRole(role) {\n  // TODO: Return middleware enforcing x-user-role === role\n  return (_req, _res, next) => next();\n}\napp.delete("/items/1", requireRole("admin"), (_req, res) => res.json({ ok: true }));\n(async () => {\n  const r1 = await app.handle("DELETE", "/items/1", { headers: { "x-user-role": "guest" } });\n  const r2 = await app.handle("DELETE", "/items/1", { headers: { "x-user-role": "admin" } });\n  console.log("RoleFn:", r1.status, r2.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nfunction requireRole(role) {\n  return (req, res, next) => {\n    if (req.headers["x-user-role"] !== role) return res.status(403).json({ error: "Forbidden" });\n    return next();\n  };\n}\napp.delete("/items/1", requireRole("admin"), (_req, res) => res.json({ ok: true }));\n(async () => {\n  const r1 = await app.handle("DELETE", "/items/1", { headers: { "x-user-role": "guest" } });\n  const r2 = await app.handle("DELETE", "/items/1", { headers: { "x-user-role": "admin" } });\n  console.log("RoleFn:", r1.status, r2.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs RoleFn: 403 200", includes: "RoleFn: 403 200" },
          ],
        },
        {
          id: "p6-m3-t4",
          title: "Task 4: Verify Item Removed After Admin Delete",
          difficulty: "Challenge",
          prompt:
            "After `DELETE /api/issues/1` as `admin`, call `GET /api/issues` and log `Remaining: 0`.",
          hint: "Filter out the deleted ID from `issues` before returning `200`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nlet issues = [{ id: 1, title: "Old" }];\napp.get("/api/issues", (_req, res) => res.json({ issues }));\napp.delete("/api/issues/:id", (req, res) => {\n  if (req.headers["x-user-role"] !== "admin") return res.status(403).json({ error: "403" });\n  // TODO: Remove issue by id\n  return res.json({ deleted: true });\n});\n(async () => {\n  await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "admin" } });\n  const g = await app.handle("GET", "/api/issues");\n  console.log("Remaining:", g.responseBody.issues.length);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\nlet issues = [{ id: 1, title: "Old" }];\napp.get("/api/issues", (_req, res) => res.json({ issues }));\napp.delete("/api/issues/:id", (req, res) => {\n  if (req.headers["x-user-role"] !== "admin") return res.status(403).json({ error: "403" });\n  issues = issues.filter((i) => i.id !== Number(req.params.id));\n  return res.json({ deleted: true });\n});\n(async () => {\n  await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "admin" } });\n  const g = await app.handle("GET", "/api/issues");\n  console.log("Remaining:", g.responseBody.issues.length);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Remaining count is 0", includes: "Remaining: 0" },
          ],
        },
      ],
      pitfall: {
        wrong: `Hiding Delete button in UI without checking role in server.js`,
        right: `Enforce 403 Forbidden in server.js AND display error in UI`,
        reason: "Client UI can be bypassed; server checks cannot.",
      },
      keyTakeaways: [
        "Authorize sensitive mutations on the server first.",
      ],
    },
    {
      id: "p6-m4",
      title: "XSS Sanitization & End-to-End Integration",
      languageTag: "Security + QA",
      tier: "Mastery",
      durationMinutes: 10,
      summary:
        "Stop Cross-Site Scripting (XSS) on BOTH sides: strip `<` and `>` on the server AND render text with `el.textContent` on the client.",
      deepDive: [
        "Defense-in-depth ensures that even if malicious HTML is submitted, neither server storage nor browser DOM executes it.",
      ],
      mentalModel:
        "Server `replace(/[<>]/g, '')` + Client `el.textContent` + Full CRUD Verification.",
      syntaxBreakdown: [
        { token: "str.replace(/[<>]/g, '').trim()", meaning: "Strips HTML tag delimiters" },
        { token: "el.textContent = title", meaning: "Renders literal text safely" },
      ],
      codeExample: {
        title: "XSS Sanitizer",
        language: "javascript",
        code: `function sanitize(s) { return String(s || "").replace(/[<>]/g, "").trim(); }`,
      },
      tasks: [
        {
          id: "p6-m4-t1",
          title: "Task 1: Strip Angle Brackets with sanitize()",
          difficulty: "Guided",
          prompt:
            "Implement `sanitize(raw)` removing `<` and `>`, then log `sanitize('<script>alert(1)</script>Fix auth')`.",
          hint: "`return String(raw || '').replace(/[<>]/g, '').trim();`",
          starterFiles: {
            "app.js": `function sanitize(raw) {\n  // TODO: Strip < and > and trim\n  return raw;\n}\nconsole.log("Clean:", sanitize("<script>alert(1)</script>Fix auth"));`,
          },
          solutionFiles: {
            "app.js": `function sanitize(raw) {\n  return String(raw || "").replace(/[<>]/g, "").trim();\n}\nconsole.log("Clean:", sanitize("<script>alert(1)</script>Fix auth"));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Removes < and > brackets", includes: "Clean: scriptalert(1)/scriptFix auth" },
          ],
        },
        {
          id: "p6-m4-t2",
          title: "Task 2: Reject Sanitized Strings Too Short (< 2 chars)",
          difficulty: "Challenge",
          prompt:
            "In `POST /api/issues`, sanitize `req.body?.title` first, return `400` if `clean.length < 2`, and `201` if valid. Test `'<>'` and `'Fix CSS'`. ",
          hint: "Sanitize BEFORE checking `.length < 2` so `'<>'` gets rejected with `400`!",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nfunction sanitize(s) { return String(s || "").replace(/[<>]/g, "").trim(); }\napp.post("/api/issues", (req, res) => {\n  // TODO: Sanitize first, return 400 if clean.length < 2, else 201\n  res.status(501).json({});\n});\n(async () => {\n  const r1 = await app.handle("POST", "/api/issues", { body: { title: "<>" } });\n  const r2 = await app.handle("POST", "/api/issues", { body: { title: "Fix CSS" } });\n  console.log("Post:", r1.status, r2.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nfunction sanitize(s) { return String(s || "").replace(/[<>]/g, "").trim(); }\napp.post("/api/issues", (req, res) => {\n  const clean = sanitize(req.body?.title);\n  if (clean.length < 2) return res.status(400).json({ error: "Too short" });\n  return res.status(201).json({ issue: { title: clean } });\n});\n(async () => {\n  const r1 = await app.handle("POST", "/api/issues", { body: { title: "<>" } });\n  const r2 = await app.handle("POST", "/api/issues", { body: { title: "Fix CSS" } });\n  console.log("Post:", r1.status, r2.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Post: 400 201", includes: "Post: 400 201" },
          ],
        },
        {
          id: "p6-m4-t3",
          title: "Task 3: Escape Ampersands & Quotes Too",
          difficulty: "Apply",
          prompt:
            "Write `escapeHtml(str)` replacing `&`, `<`, `>`, and `\"` with safe HTML entities (`&amp;`, `&lt;`, `&gt;`, `&quot;`) and log `escapeHtml('\"a\" & <b>')`.",
          hint: "Chain `.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\"/g, '&quot;')`.",
          starterFiles: {
            "app.js": `function escapeHtml(str) {\n  // TODO: Escape &, <, >, and "\n  return str;\n}\nconsole.log("Escaped:", escapeHtml('"a" & <b>'));`,
          },
          solutionFiles: {
            "app.js": `function escapeHtml(str) {\n  return String(str)\n    .replace(/&/g, "&amp;")\n    .replace(/</g, "&lt;")\n    .replace(/>/g, "&gt;")\n    .replace(/"/g, "&quot;");\n}\nconsole.log("Escaped:", escapeHtml('"a" & <b>'));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Escapes entities cleanly", includes: "&quot;a&quot; &amp; &lt;b&gt;" },
          ],
        },
        {
          id: "p6-m4-t4",
          title: "Task 4: Complete End-to-End CRUD Smoke Flow",
          difficulty: "Challenge",
          prompt:
            "Chain a full `POST` (201) → `PATCH` (200) → `member DELETE` (403) → `admin DELETE` (200) flow in Express and log `E2E: 201 200 403 200`.",
          hint: "Implement `POST`, `PATCH`, and `DELETE` on `/api/issues`.",
          starterFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nlet issues = [];\n// TODO: Implement POST, PATCH /api/issues/:id, and admin-only DELETE /api/issues/:id\n(async () => {\n  const c = await app.handle("POST", "/api/issues", { body: { title: "Ship" } });\n  const u = await app.handle("PATCH", "/api/issues/1", { body: { status: "resolved" } });\n  const d1 = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "member" } });\n  const d2 = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "admin" } });\n  console.log("E2E:", c.status, u.status, d1.status, d2.status);\n})();`,
          },
          solutionFiles: {
            "server.js": `const express = require("express");\nconst app = express();\napp.use(express.json());\nlet nextId = 1;\nlet issues = [];\napp.post("/api/issues", (req, res) => {\n  const item = { id: nextId++, title: req.body.title, status: "open" };\n  issues.push(item);\n  res.status(201).json({ issue: item });\n});\napp.patch("/api/issues/:id", (req, res) => {\n  const item = issues.find((i) => i.id === Number(req.params.id));\n  if (!item) return res.status(404).json({ error: "404" });\n  item.status = req.body.status;\n  return res.json({ issue: item });\n});\napp.delete("/api/issues/:id", (req, res) => {\n  if (req.headers["x-user-role"] !== "admin") return res.status(403).json({ error: "403" });\n  issues = issues.filter((i) => i.id !== Number(req.params.id));\n  return res.json({ deleted: true });\n});\n(async () => {\n  const c = await app.handle("POST", "/api/issues", { body: { title: "Ship" } });\n  const u = await app.handle("PATCH", "/api/issues/1", { body: { status: "resolved" } });\n  const d1 = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "member" } });\n  const d2 = await app.handle("DELETE", "/api/issues/1", { headers: { "x-user-role": "admin" } });\n  console.log("E2E:", c.status, u.status, d1.status, d2.status);\n})();`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs E2E: 201 200 403 200", includes: "E2E: 201 200 403 200" },
          ],
        },
      ],
      pitfall: {
        wrong: `li.innerHTML = \`<span>\${issue.title}</span>\`;`,
        right: `span.textContent = issue.title;`,
        reason: "`innerHTML` executes injected HTML tags; `textContent` renders plain text.",
      },
      keyTakeaways: [
        "Sanitize BEFORE length validation on the server and render with `textContent`.",
      ],
    },
  ],
  quiz: [
    {
      id: "p6-q1",
      question: "Why is hiding a Delete button in the browser UI NOT sufficient authorization?",
      options: [
        "Because anyone can send a direct HTTP `DELETE` request to your API endpoint",
        "Because CSS `display: none` slows down React",
        "Because browsers block `DELETE` requests by default",
      ],
      correctIndex: 0,
      explanation:
        "Attackers can bypass the UI using DevTools or scripts; the server must always enforce `403 Forbidden`.",
    },
    {
      id: "p6-q2",
      question: "Which DOM property safely displays user-entered text without executing injected HTML?",
      options: ["element.innerHTML", "element.textContent", "element.outerHTML"],
      correctIndex: 1,
      explanation:
        "`textContent` inserts literal text and never parses HTML tags or scripts.",
    },
    {
      id: "p6-q3",
      question: "What header is required when sending `JSON.stringify(body)` in a `fetch` POST request?",
      options: [
        "`Accept: text/plain`",
        "`Content-Type: application/json`",
        "`X-Method-Override: POST`",
      ],
      correctIndex: 1,
      explanation:
        "`express.json()` only parses request bodies when `Content-Type` is `application/json`.",
    },
  ],
  playground: {
    title: "Full-Stack & Security Sandbox",
    prompt: "Practice JSON serialization, RBAC, and XSS sanitization tasks.",
    language: "javascript",
    mode: "js",
    starterFiles: {
      "app.js": `function sanitizeTitle(raw) {\n  return String(raw || "").replace(/[<>]/g, "").trim();\n}\nconsole.log("Sanitized:", sanitizeTitle("<b>Hi</b>"));`,
    },
  },
};
