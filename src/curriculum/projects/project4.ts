import type { ProjectDefinition } from "@/types/curriculum";

export const project4: ProjectDefinition = {
  id: 4,
  slug: "task-manager-rest-api",
  title: "Task Manager REST API & Auth Service",
  shortTitle: "Task Manager REST API",
  stackLabel: "Node.js & Express",
  description:
    "Design production-style Express REST endpoints with query parameter filtering, JSON body validation, Bearer token auth middleware, and centralized error handling.",
  concepts: [
    "RESTful Routing & Query Parameters",
    "POST JSON Validation & 201 Created Responses",
    "Authentication Middleware (401 Unauthorized / 403 Forbidden)",
    "Centralized Express Error-Handling Middleware",
  ],
  steps: [
    {
      id: "p4-s1",
      projectId: 4,
      stepNumber: 1,
      title: "GET /tasks with Status Filtering",
      summary:
        "Implement a GET /tasks route that reads req.query.status and returns matching tasks as JSON.",
      sandbox: "js",
      entryFile: "server.js",
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "REST APIs expose resources at clean URLs like `/tasks` and use query parameters (`?status=open`) to filter collections without inventing extra endpoints.",
        how: [
          "Create an Express app with `const app = express(); app.use(express.json());`.",
          "Inspect `req.query.status`. If provided (e.g. `'open'` or `'done'`), filter the `tasks` array to matching items.",
          "Return `res.status(200).json({ tasks: result })`.",
          "Export the app via `module.exports = app;`.",
        ],
        syntaxSnippet: `app.get("/tasks", (req, res) => {
  const { status } = req.query;
  const filtered = status
    ? tasks.filter((t) => t.status === status)
    : tasks;
  res.status(200).json({ tasks: filtered });
});`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Make sure the response JSON shape is `{ tasks: [...] }`.",
        "When no `?status=` query parameter is sent, return all tasks.",
      ],
      files: [{ name: "server.js", language: "javascript" }],
      starterCode: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

const tasks = [
  { id: 1, title: "Set up Express server", status: "done" },
  { id: 2, title: "Add query filtering", status: "open" },
  { id: 3, title: "Write API tests", status: "open" },
];

// TODO: Implement GET /tasks supporting optional ?status=open|done filter
app.get("/tasks", (req, res) => {
  res.status(200).json({ tasks: [] });
});

module.exports = app;`,
      },
      referenceSolution: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

const tasks = [
  { id: 1, title: "Set up Express server", status: "done" },
  { id: 2, title: "Add query filtering", status: "open" },
  { id: 3, title: "Write API tests", status: "open" },
];

app.get("/tasks", (req, res) => {
  const { status } = req.query;
  const filtered = status
    ? tasks.filter((t) => t.status === status)
    : tasks;
  res.status(200).json({ tasks: filtered });
});

module.exports = app;`,
      },
      jsTests: [
        {
          id: "p4-s1-t1",
          label: "GET /tasks returns all 3 tasks with HTTP 200",
          fn: async (ctx) => {
            const res = await ctx.request("GET", "/tasks");
            const body = res.responseBody as { tasks?: unknown[] };
            const ok = res.status === 200 && Array.isArray(body?.tasks) && body.tasks.length === 3;
            return ctx.expect(
              ok,
              "200 { tasks: [3 items] }",
              `status:${res.status}, count:${body?.tasks?.length ?? 0}`
            );
          },
        },
        {
          id: "p4-s1-t2",
          label: "GET /tasks?status=open filters to only open tasks",
          fn: async (ctx) => {
            const res = await ctx.request("GET", "/tasks?status=open");
            const body = res.responseBody as { tasks?: Array<{ status: string }> };
            const ok =
              res.status === 200 &&
              Array.isArray(body?.tasks) &&
              body.tasks.length === 2 &&
              body.tasks.every((t) => t.status === "open");
            return ctx.expect(
              ok,
              "200 with 2 tasks where status === 'open'",
              `status:${res.status}, tasks:${JSON.stringify(body?.tasks)}`
            );
          },
        },
      ],
    },
    {
      id: "p4-s2",
      projectId: 4,
      stepNumber: 2,
      title: "POST /tasks with Validation & 201 Responses",
      summary:
        "Validate incoming JSON payloads, return 400 Bad Request on invalid input, and respond with 201 Created.",
      sandbox: "js",
      entryFile: "server.js",
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "Never trust client input. Returning `400 Bad Request` for missing fields protects your database, while `201 Created` signals a new resource was successfully persisted.",
        how: [
          "Read `{ title, status }` from `req.body` inside `app.post('/tasks', ...)`.",
          "If `!title || typeof title !== 'string' || title.trim().length < 2`, return `res.status(400).json({ error: 'Title must be at least 2 characters' })`.",
          "Create a new task `{ id: nextId++, title: title.trim(), status: status || 'open' }`, push to `tasks`, and return `res.status(201).json({ task: newTask })`.",
        ],
        syntaxSnippet: `app.post("/tasks", (req, res) => {
  const { title } = req.body || {};
  if (!title || title.trim().length < 2) {
    return res.status(400).json({ error: "Valid title required" });
  }
  const task = { id: nextId++, title: title.trim(), status: "open" };
  tasks.push(task);
  res.status(201).json({ task });
});`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Remember to return early after `res.status(400).json(...)` so the handler doesn't continue.",
        "Return `{ task: newTask }` with HTTP status `201`.",
      ],
      files: [{ name: "server.js", language: "javascript" }],
      starterCode: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let nextId = 2;
const tasks = [{ id: 1, title: "Initial task", status: "open" }];

app.get("/tasks", (_req, res) => {
  res.json({ tasks });
});

// TODO: Implement POST /tasks with validation (400) and creation (201)
app.post("/tasks", (req, res) => {
  res.status(501).json({ error: "Not implemented" });
});

module.exports = app;`,
      },
      referenceSolution: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let nextId = 2;
const tasks = [{ id: 1, title: "Initial task", status: "open" }];

app.get("/tasks", (_req, res) => {
  res.json({ tasks });
});

app.post("/tasks", (req, res) => {
  const { title, status } = req.body || {};
  if (typeof title !== "string" || title.trim().length < 2) {
    return res.status(400).json({ error: "Title must be at least 2 characters" });
  }

  const validStatus = status === "done" ? "done" : "open";
  const task = {
    id: nextId++,
    title: title.trim(),
    status: validStatus,
  };
  tasks.push(task);
  return res.status(201).json({ task });
});

module.exports = app;`,
      },
      jsTests: [
        {
          id: "p4-s2-t1",
          label: "POST /tasks with empty/short title returns 400 with error message",
          fn: async (ctx) => {
            const res = await ctx.request("POST", "/tasks", {
              body: { title: " " },
            });
            const body = res.responseBody as { error?: string };
            const ok = res.status === 400 && Boolean(body?.error);
            return ctx.expect(
              ok,
              "400 { error: '...' }",
              `status:${res.status}, body:${JSON.stringify(body)}`
            );
          },
        },
        {
          id: "p4-s2-t2",
          label: "POST /tasks with valid body returns 201 and persists the task",
          fn: async (ctx) => {
            const created = await ctx.request("POST", "/tasks", {
              body: { title: "  Deploy API  " },
            });
            const cBody = created.responseBody as {
              task?: { id?: number; title?: string; status?: string };
            };
            const list = await ctx.request("GET", "/tasks");
            const lBody = list.responseBody as { tasks?: unknown[] };
            const ok =
              created.status === 201 &&
              cBody?.task?.title === "Deploy API" &&
              cBody?.task?.status === "open" &&
              (lBody?.tasks?.length ?? 0) === 2;
            return ctx.expect(
              ok,
              "201 { task: { title: 'Deploy API', status: 'open' } } and GET /tasks count === 2",
              `status:${created.status}, task:${JSON.stringify(cBody?.task)}, listCount:${lBody?.tasks?.length}`
            );
          },
        },
      ],
    },
    {
      id: "p4-s3",
      projectId: 4,
      stepNumber: 3,
      title: "Auth Header Verification Middleware (401 / 403)",
      summary:
        "Protect private routes with Bearer token authentication middleware distinguishing 401 vs 403.",
      sandbox: "js",
      entryFile: "server.js",
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "HTTP distinguishes **401 Unauthorized** (you didn't prove who you are—missing/malformed token) from **403 Forbidden** (we know your token, but it isn't valid or lacks permission).",
        how: [
          "Write `requireAuth(req, res, next)` middleware.",
          "Check `req.headers.authorization`. If missing or not starting with `'Bearer '`, return `401`.",
          "Extract the token after `'Bearer '`. If it does not equal `'secret-admin-token'`, return `403`.",
          "Otherwise set `req.user = { role: 'admin' }` and call `next()`.",
        ],
        syntaxSnippet: `function requireAuth(req, res, next) {
  const auth = req.headers.authorization || "";
  if (!auth.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing Bearer token" });
  }
  const token = auth.slice(7);
  if (token !== "secret-admin-token") {
    return res.status(403).json({ error: "Invalid token" });
  }
  next();
}`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Apply `requireAuth` as route middleware on `DELETE /tasks/:id`: `app.delete('/tasks/:id', requireAuth, (req, res) => ...)`.",
        "Keep `GET /tasks` public so unauthenticated clients can still read tasks.",
      ],
      files: [{ name: "server.js", language: "javascript" }],
      starterCode: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let tasks = [
  { id: 1, title: "Public task", status: "open" },
  { id: 2, title: "Protected task", status: "open" },
];

// TODO: Implement requireAuth middleware checking Authorization: Bearer secret-admin-token
function requireAuth(req, res, next) {
  next();
}

app.get("/tasks", (_req, res) => {
  res.json({ tasks });
});

app.delete("/tasks/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  tasks = tasks.filter((t) => t.id !== id);
  res.status(200).json({ deletedId: id });
});

module.exports = app;`,
      },
      referenceSolution: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let tasks = [
  { id: 1, title: "Public task", status: "open" },
  { id: 2, title: "Protected task", status: "open" },
];

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Missing Bearer token" });
  }
  const token = authHeader.slice(7).trim();
  if (token !== "secret-admin-token") {
    return res.status(403).json({ error: "Invalid or forbidden token" });
  }
  req.user = { role: "admin" };
  return next();
}

app.get("/tasks", (_req, res) => {
  res.json({ tasks });
});

app.delete("/tasks/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  tasks = tasks.filter((t) => t.id !== id);
  res.status(200).json({ deletedId: id });
});

module.exports = app;`,
      },
      jsTests: [
        {
          id: "p4-s3-t1",
          label: "DELETE /tasks/1 without Authorization header returns 401",
          fn: async (ctx) => {
            const res = await ctx.request("DELETE", "/tasks/1");
            return ctx.expect(
              res.status === 401,
              "401 Unauthorized",
              `status:${res.status}`
            );
          },
        },
        {
          id: "p4-s3-t2",
          label: "DELETE /tasks/1 with wrong Bearer token returns 403",
          fn: async (ctx) => {
            const res = await ctx.request("DELETE", "/tasks/1", {
              headers: { Authorization: "Bearer wrong-token" },
            });
            return ctx.expect(
              res.status === 403,
              "403 Forbidden",
              `status:${res.status}`
            );
          },
        },
        {
          id: "p4-s3-t3",
          label: "DELETE /tasks/1 with valid Bearer token succeeds with 200",
          fn: async (ctx) => {
            const del = await ctx.request("DELETE", "/tasks/1", {
              headers: { Authorization: "Bearer secret-admin-token" },
            });
            const list = await ctx.request("GET", "/tasks");
            const body = list.responseBody as { tasks?: unknown[] };
            const ok = del.status === 200 && (body?.tasks?.length ?? 0) === 1;
            return ctx.expect(
              ok,
              "200 deleted and 1 task remaining",
              `status:${del.status}, remaining:${body?.tasks?.length}`
            );
          },
        },
      ],
    },
    {
      id: "p4-s4",
      projectId: 4,
      stepNumber: 4,
      title: "Centralized Error-Handling Middleware",
      summary:
        "Implement a 4-parameter Express error handler (err, req, res, next) to return consistent JSON errors.",
      sandbox: "js",
      entryFile: "server.js",
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "Instead of duplicating `try/catch` + `res.status(500).json(...)` in every route, Express lets routes pass errors to `next(err)` (or throw inside handlers) and catch them all in one 4-argument `(err, req, res, next)` middleware.",
        how: [
          "In `GET /tasks/:id`, if no task matches `id`, create `const err = new Error('Task not found'); err.status = 404; return next(err);`.",
          "Register `app.use((err, req, res, _next) => { ... })` AFTER all routes.",
          "Respond with `res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' })`.",
        ],
        syntaxSnippet: `app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error",
  });
});`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Express recognizes error middleware ONLY when the function declares all 4 parameters: `(err, req, res, next)`.",
        "Register `app.use((err, req, res, next) => ...)` at the bottom of `server.js`, after all routes.",
      ],
      files: [{ name: "server.js", language: "javascript" }],
      starterCode: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

const tasks = [{ id: 1, title: "Learn Express errors", status: "open" }];

app.get("/tasks/:id", (req, res, next) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    return next(err);
  }
  return res.json({ task });
});

app.get("/crash", (_req, _res, next) => {
  next(new Error("Database connection lost"));
});

// TODO: Add 4-argument Express error-handling middleware (err, req, res, next)

module.exports = app;`,
      },
      referenceSolution: {
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

const tasks = [{ id: 1, title: "Learn Express errors", status: "open" }];

app.get("/tasks/:id", (req, res, next) => {
  const id = Number(req.params.id);
  const task = tasks.find((t) => t.id === id);
  if (!task) {
    const err = new Error("Task not found");
    err.status = 404;
    return next(err);
  }
  return res.json({ task });
});

app.get("/crash", (_req, _res, next) => {
  next(new Error("Database connection lost"));
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error",
  });
});

module.exports = app;`,
      },
      jsTests: [
        {
          id: "p4-s4-t1",
          label: "Missing task triggers 404 JSON error via centralized handler",
          fn: async (ctx) => {
            const res = await ctx.request("GET", "/tasks/999");
            const body = res.responseBody as { error?: string };
            const ok = res.status === 404 && body?.error === "Task not found";
            return ctx.expect(
              ok,
              "404 { error: 'Task not found' }",
              `status:${res.status}, body:${JSON.stringify(body)}`
            );
          },
        },
        {
          id: "p4-s4-t2",
          label: "Unhandled error without .status defaults to 500 JSON error",
          fn: async (ctx) => {
            const res = await ctx.request("GET", "/crash");
            const body = res.responseBody as { error?: string };
            const ok =
              res.status === 500 && body?.error === "Database connection lost";
            return ctx.expect(
              ok,
              "500 { error: 'Database connection lost' }",
              `status:${res.status}, body:${JSON.stringify(body)}`
            );
          },
        },
      ],
    },
  ],
};
