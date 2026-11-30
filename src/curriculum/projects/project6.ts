import type { ProjectDefinition } from "@/types/curriculum";

export const project6: ProjectDefinition = {
  id: 6,
  slug: "fullstack-issue-tracker",
  title: "Full-Stack SaaS Issue Tracker",
  shortTitle: "Full-Stack Issue Tracker",
  stackLabel: "End-to-End Integration Capstone",
  description:
    "Connect frontend fetch calls to your Express REST backend for a complete CRUD lifecycle: creating issues, updating statuses, role-restricted deletion, XSS sanitization, and end-to-end integration tests.",
  concepts: [
    "Frontend fetch() -> Express POST / GET Integration",
    "Live Status Mutations with PATCH /api/issues/:id",
    "Role-Based Authorization on DELETE /api/issues/:id",
    "Input Sanitization & Full CRUD Integration Testing",
  ],
  steps: [
    {
      id: "p6-s1",
      projectId: 6,
      stepNumber: 1,
      title: "Connecting UI Form Submission to POST API",
      summary:
        "Wire the frontend issue form to POST /api/issues on your Express backend and render the created issue.",
      sandbox: "fullstack",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "In a real full-stack app, the browser never writes directly to backend memory or SQL—it sends an HTTP `POST` request with JSON headers and renders the server's authoritative response.",
        how: [
          "In `server.js`, implement `GET /api/issues` and `POST /api/issues` returning `201 { issue }` (or `400` if title is missing).",
          "In `app.js`, send `await fetch('/api/issues', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title, priority }) })` on `#issue-form` submit.",
          "Re-fetch or append the returned issue and render `.issue-item` rows inside `#issue-list`.",
        ],
        syntaxSnippet: `const res = await fetch("/api/issues", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ title, priority }),
});
if (res.ok) {
  await loadIssues();
}`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Make sure `server.js` exports `module.exports = app;`.",
        "Call `loadIssues()` on page load and after `POST /api/issues` succeeds.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.js", language: "javascript" },
        { name: "server.js", language: "javascript" },
      ],
      starterCode: {
        "index.html": `<div class="app">
  <h1>SaaS Issue Tracker</h1>
  <form id="issue-form">
    <input id="issue-title" type="text" placeholder="Issue title..." required />
    <select id="issue-priority">
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </select>
    <button type="submit">Create Issue</button>
  </form>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 540px; margin: 0 auto; }
form { display: flex; gap: 8px; margin-bottom: 16px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
button[type="submit"] { background: #38bdf8; color: #0f172a; border: none; font-weight: 600; cursor: pointer; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; }`,
        "app.js": `const form = document.getElementById("issue-form");
const titleInput = document.getElementById("issue-title");
const prioritySelect = document.getElementById("issue-priority");
const listEl = document.getElementById("issue-list");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";
    li.textContent = issue.title + " [" + issue.status + "]";
    listEl.appendChild(li);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  // TODO: Send POST /api/issues with { title, priority } and refresh list
});

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let nextId = 2;
const issues = [
  { id: 1, title: "Fix OAuth redirect", priority: "high", status: "open" },
];

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

// TODO: Implement POST /api/issues
app.post("/api/issues", (req, res) => {
  res.status(501).json({ error: "Not implemented" });
});

module.exports = app;`,
      },
      referenceSolution: {
        "index.html": `<div class="app">
  <h1>SaaS Issue Tracker</h1>
  <form id="issue-form">
    <input id="issue-title" type="text" placeholder="Issue title..." required />
    <select id="issue-priority">
      <option value="medium">Medium</option>
      <option value="high">High</option>
    </select>
    <button type="submit">Create Issue</button>
  </form>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 540px; margin: 0 auto; }
form { display: flex; gap: 8px; margin-bottom: 16px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
button[type="submit"] { background: #38bdf8; color: #0f172a; border: none; font-weight: 600; cursor: pointer; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; }`,
        "app.js": `const form = document.getElementById("issue-form");
const titleInput = document.getElementById("issue-title");
const prioritySelect = document.getElementById("issue-priority");
const listEl = document.getElementById("issue-list");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";
    li.textContent = issue.title + " (" + issue.priority + ") [" + issue.status + "]";
    listEl.appendChild(li);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;
  const res = await fetch("/api/issues", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, priority: prioritySelect.value }),
  });
  if (res.ok) {
    titleInput.value = "";
    await loadIssues();
  }
});

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let nextId = 2;
const issues = [
  { id: 1, title: "Fix OAuth redirect", priority: "high", status: "open" },
];

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

app.post("/api/issues", (req, res) => {
  const { title, priority } = req.body || {};
  if (typeof title !== "string" || title.trim().length < 2) {
    return res.status(400).json({ error: "Title must be at least 2 characters" });
  }
  const issue = {
    id: nextId++,
    title: title.trim(),
    priority: priority === "high" ? "high" : "medium",
    status: "open",
  };
  issues.push(issue);
  return res.status(201).json({ issue });
});

module.exports = app;`,
      },
      fullstackTests: [
        {
          id: "p6-s1-t1",
          label: "Initial page load fetches GET /api/issues and renders seeded issue",
          fn: async (ctx) => {
            await ctx.dom.wait(30);
            const count = ctx.dom.count("#issue-list .issue-item");
            const txt = ctx.dom.text("#issue-list");
            return ctx.expect(
              count >= 1 && /Fix OAuth redirect/.test(txt),
              "Renders seeded issue from GET /api/issues",
              `count:${count}, text:${txt}`
            );
          },
        },
        {
          id: "p6-s1-t2",
          label: "Submitting #issue-form sends POST /api/issues (201) and updates the UI list",
          fn: async (ctx) => {
            ctx.dom.type("#issue-title", "Add dark mode");
            ctx.dom.select("#issue-priority", "high");
            ctx.dom.submit("#issue-form");
            await ctx.dom.wait(40);
            const count = ctx.dom.count("#issue-list .issue-item");
            const txt = ctx.dom.text("#issue-list");
            const sawPost = ctx.httpExchanges.some(
              (ex) => ex.method === "POST" && ex.path === "/api/issues" && ex.status === 201
            );
            return ctx.expect(
              sawPost && count === 2 && /Add dark mode/.test(txt),
              "POST /api/issues -> 201 and 2 items rendered including 'Add dark mode'",
              `sawPost:${sawPost}, count:${count}, text:${txt}`
            );
          },
        },
      ],
    },
    {
      id: "p6-s2",
      projectId: 6,
      stepNumber: 2,
      title: "Live Records with Status Updates (PATCH)",
      summary:
        "Implement PATCH /api/issues/:id on the backend and wire a status toggle button in the UI.",
      sandbox: "fullstack",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "`PATCH` performs partial updates on an existing resource without replacing the whole record. Clicking a status button in the UI sends `PATCH /api/issues/:id` and re-renders the updated state.",
        how: [
          "In `server.js`, add `app.patch('/api/issues/:id', ...)` to find the issue by `req.params.id` (return `404` if missing) and update `issue.status`.",
          "In `app.js`, render a `<button class='toggle-btn'>` inside each `.issue-item` that sends `PATCH /api/issues/${issue.id}` toggling `'open'` <-> `'resolved'`.",
        ],
        syntaxSnippet: `app.patch("/api/issues/:id", (req, res) => {
  const issue = issues.find((i) => i.id === Number(req.params.id));
  if (!issue) return res.status(404).json({ error: "Not found" });
  issue.status = req.body.status || issue.status;
  res.json({ issue });
});`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Set `className='toggle-btn'` on the status button inside each `.issue-item`.",
        "Return `404` when `PATCH /api/issues/:id` receives a non-existent ID.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.js", language: "javascript" },
        { name: "server.js", language: "javascript" },
      ],
      starterCode: {
        "index.html": `<div class="app">
  <h1>SaaS Issue Tracker</h1>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 540px; margin: 0 auto; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
.toggle-btn { background: #0284c7; color: white; border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; }`,
        "app.js": `const listEl = document.getElementById("issue-list");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";
    li.textContent = issue.title + " [" + issue.status + "]";
    // TODO: Add .toggle-btn button that calls PATCH /api/issues/:id
    listEl.appendChild(li);
  });
}

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: "Fix billing webhook", status: "open" },
];

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

// TODO: Implement PATCH /api/issues/:id

module.exports = app;`,
      },
      referenceSolution: {
        "index.html": `<div class="app">
  <h1>SaaS Issue Tracker</h1>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 540px; margin: 0 auto; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
.toggle-btn { background: #0284c7; color: white; border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; }`,
        "app.js": `const listEl = document.getElementById("issue-list");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";

    const span = document.createElement("span");
    span.textContent = issue.title + " [" + issue.status + "]";

    const btn = document.createElement("button");
    btn.className = "toggle-btn";
    btn.textContent = issue.status === "open" ? "Resolve" : "Reopen";
    btn.addEventListener("click", async () => {
      const nextStatus = issue.status === "open" ? "resolved" : "open";
      await fetch("/api/issues/" + issue.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadIssues();
    });

    li.appendChild(span);
    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

const issues = [
  { id: 1, title: "Fix billing webhook", status: "open" },
];

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

app.patch("/api/issues/:id", (req, res) => {
  const id = Number(req.params.id);
  const issue = issues.find((i) => i.id === id);
  if (!issue) {
    return res.status(404).json({ error: "Issue not found" });
  }
  const { status } = req.body || {};
  if (status !== "open" && status !== "resolved") {
    return res.status(400).json({ error: "Status must be 'open' or 'resolved'" });
  }
  issue.status = status;
  return res.status(200).json({ issue });
});

module.exports = app;`,
      },
      fullstackTests: [
        {
          id: "p6-s2-t1",
          label: "Clicking .toggle-btn sends PATCH /api/issues/1 and updates DOM to [resolved]",
          fn: async (ctx) => {
            await ctx.dom.wait(30);
            if (!ctx.dom.exists(".toggle-btn")) {
              return ctx.expect(false, ".toggle-btn inside .issue-item", "missing");
            }
            ctx.dom.click(".toggle-btn");
            await ctx.dom.wait(40);
            const txt = ctx.dom.text("#issue-list");
            const sawPatch = ctx.httpExchanges.some(
              (ex) => ex.method === "PATCH" && ex.path === "/api/issues/1" && ex.status === 200
            );
            return ctx.expect(
              sawPatch && /resolved/.test(txt),
              "PATCH /api/issues/1 -> 200 and UI text includes 'resolved'",
              `sawPatch:${sawPatch}, text:${txt}`
            );
          },
        },
        {
          id: "p6-s2-t2",
          label: "PATCH /api/issues/999 returns 404",
          fn: async (ctx) => {
            const res = await ctx.request("PATCH", "/api/issues/999", {
              body: { status: "resolved" },
            });
            return ctx.expect(res.status === 404, "404 Not Found", `status:${res.status}`);
          },
        },
      ],
    },
    {
      id: "p6-s3",
      projectId: 6,
      stepNumber: 3,
      title: "Role-Restricted Deletion (DELETE)",
      summary:
        "Enforce x-user-role: admin on DELETE /api/issues/:id and wire role-aware deletion in the UI.",
      sandbox: "fullstack",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Destructive actions like deleting records must enforce authorization on the backend—hiding a button in the UI alone is never enough.",
        how: [
          "In `server.js`, check `req.headers['x-user-role']` inside `DELETE /api/issues/:id`.",
          "If not `'admin'`, return `403 { error: 'Admin role required' }`.",
          "Otherwise remove the issue (or return `404` if missing) and return `200 { deletedId: id }`.",
          "In `app.js`, include a `<select id='role-select'>` (`member` / `admin`) and send `{ 'x-user-role': roleSelect.value }` when clicking `.delete-btn`.",
        ],
        syntaxSnippet: `app.delete("/api/issues/:id", (req, res) => {
  if (req.headers["x-user-role"] !== "admin") {
    return res.status(403).json({ error: "Admin role required" });
  }
  // delete record...
});`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Show an error banner in `#error-banner` when the server returns `403`.",
        "When `roleSelect.value === 'admin'`, clicking `.delete-btn` should remove the item from the DOM.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.js", language: "javascript" },
        { name: "server.js", language: "javascript" },
      ],
      starterCode: {
        "index.html": `<div class="app">
  <header>
    <h1>Issue Tracker</h1>
    <select id="role-select">
      <option value="member">Member</option>
      <option value="admin">Admin</option>
    </select>
  </header>
  <p id="error-banner"></p>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 540px; margin: 0 auto; }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
select { padding: 6px 10px; border-radius: 6px; background: #1e293b; color: #f8fafc; border: 1px solid #334155; }
#error-banner { color: #f87171; min-height: 20px; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
.delete-btn { background: #ef4444; color: white; border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; }`,
        "app.js": `const listEl = document.getElementById("issue-list");
const roleSelect = document.getElementById("role-select");
const errorBanner = document.getElementById("error-banner");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";
    li.textContent = issue.title;
    // TODO: Add .delete-btn sending DELETE /api/issues/:id with x-user-role header
    listEl.appendChild(li);
  });
}

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let issues = [
  { id: 1, title: "Rotate API keys", status: "open" },
];

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

// TODO: Implement DELETE /api/issues/:id requiring x-user-role: admin
app.delete("/api/issues/:id", (req, res) => {
  res.status(501).json({ error: "Not implemented" });
});

module.exports = app;`,
      },
      referenceSolution: {
        "index.html": `<div class="app">
  <header>
    <h1>Issue Tracker</h1>
    <select id="role-select">
      <option value="member">Member</option>
      <option value="admin">Admin</option>
    </select>
  </header>
  <p id="error-banner"></p>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 540px; margin: 0 auto; }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
select { padding: 6px 10px; border-radius: 6px; background: #1e293b; color: #f8fafc; border: 1px solid #334155; }
#error-banner { color: #f87171; min-height: 20px; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; }
.delete-btn { background: #ef4444; color: white; border: none; padding: 6px 10px; border-radius: 6px; cursor: pointer; }`,
        "app.js": `const listEl = document.getElementById("issue-list");
const roleSelect = document.getElementById("role-select");
const errorBanner = document.getElementById("error-banner");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";

    const span = document.createElement("span");
    span.textContent = issue.title;

    const btn = document.createElement("button");
    btn.className = "delete-btn";
    btn.textContent = "Delete";
    btn.addEventListener("click", async () => {
      errorBanner.textContent = "";
      const res = await fetch("/api/issues/" + issue.id, {
        method: "DELETE",
        headers: { "x-user-role": roleSelect.value },
      });
      if (!res.ok) {
        const err = await res.json();
        errorBanner.textContent = err.error || "Forbidden";
        return;
      }
      await loadIssues();
    });

    li.appendChild(span);
    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let issues = [
  { id: 1, title: "Rotate API keys", status: "open" },
];

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

app.delete("/api/issues/:id", (req, res) => {
  if (req.headers["x-user-role"] !== "admin") {
    return res.status(403).json({ error: "Admin role required" });
  }
  const id = Number(req.params.id);
  const exists = issues.some((i) => i.id === id);
  if (!exists) {
    return res.status(404).json({ error: "Issue not found" });
  }
  issues = issues.filter((i) => i.id !== id);
  return res.status(200).json({ deletedId: id });
});

module.exports = app;`,
      },
      fullstackTests: [
        {
          id: "p6-s3-t1",
          label: "Deleting as 'member' returns 403 Forbidden and keeps the issue",
          fn: async (ctx) => {
            await ctx.dom.wait(30);
            if (!ctx.dom.exists(".delete-btn")) {
              return ctx.expect(false, ".delete-btn present", "missing");
            }
            ctx.dom.select("#role-select", "member");
            ctx.dom.click(".delete-btn");
            await ctx.dom.wait(40);
            const count = ctx.dom.count("#issue-list .issue-item");
            const errTxt = ctx.dom.text("#error-banner");
            const saw403 = ctx.httpExchanges.some(
              (ex) => ex.method === "DELETE" && ex.status === 403
            );
            return ctx.expect(
              saw403 && count === 1 && errTxt.length > 0,
              "403 Forbidden, #error-banner shown, 1 issue remaining",
              `saw403:${saw403}, count:${count}, error:${errTxt}`
            );
          },
        },
        {
          id: "p6-s3-t2",
          label: "Deleting as 'admin' returns 200 and removes the issue from UI",
          fn: async (ctx) => {
            ctx.dom.select("#role-select", "admin");
            ctx.dom.click(".delete-btn");
            await ctx.dom.wait(40);
            const count = ctx.dom.count("#issue-list .issue-item");
            const saw200 = ctx.httpExchanges.some(
              (ex) => ex.method === "DELETE" && ex.status === 200
            );
            return ctx.expect(
              saw200 && count === 0,
              "200 OK and 0 issues remaining",
              `saw200:${saw200}, count:${count}`
            );
          },
        },
      ],
    },
    {
      id: "p6-s4",
      projectId: 6,
      stepNumber: 4,
      title: "Full End-to-End CRUD & Sanitization Capstone",
      summary:
        "Combine Create, Read, Update, Role-Restricted Delete, and XSS input sanitization in one production-ready capstone.",
      sandbox: "fullstack",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Production full-stack apps validate and sanitize user input on the server AND render safely with `textContent` on the client so `<script>` or `<img>` payloads can never execute XSS.",
        how: [
          "In `server.js`: support `GET /api/issues`, `POST /api/issues` (strip `<` and `>` from title, return `201`), `PATCH /api/issues/:id` (`200` / `404`), and `DELETE /api/issues/:id` (`403` unless `x-user-role: admin`).",
          "In `app.js`: wire `#issue-form`, `.toggle-btn`, `.delete-btn`, `#role-select`, and always use `textContent` (never `innerHTML`) when inserting user titles.",
        ],
        syntaxSnippet: `function sanitize(str) {
  return String(str).replace(/[<>]/g, "").trim();
}`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Never use `el.innerHTML = userTitle`—use `el.textContent = ...` AND strip `<`/`>` on the server.",
        "Test the complete lifecycle: Create -> Toggle Status -> Member Delete Blocked -> Admin Delete Succeeds.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.js", language: "javascript" },
        { name: "server.js", language: "javascript" },
      ],
      starterCode: {
        "index.html": `<div class="app">
  <header>
    <h1>SaaS Issue Tracker</h1>
    <select id="role-select">
      <option value="member">Member</option>
      <option value="admin">Admin</option>
    </select>
  </header>
  <form id="issue-form">
    <input id="issue-title" type="text" placeholder="Describe an issue..." required />
    <button type="submit">Create</button>
  </form>
  <p id="error-banner"></p>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 560px; margin: 0 auto; }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
form { display: flex; gap: 8px; margin-bottom: 12px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
button[type="submit"] { background: #38bdf8; color: #0f172a; border: none; font-weight: 600; cursor: pointer; }
#error-banner { color: #f87171; min-height: 20px; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.actions { display: flex; gap: 6px; }
.toggle-btn { background: #0284c7; border: none; cursor: pointer; }
.delete-btn { background: #ef4444; border: none; cursor: pointer; }`,
        "app.js": `// TODO: Wire full CRUD UI (Create, List, Toggle Status, Role-Based Delete) safely`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

// TODO: Implement sanitized GET, POST, PATCH, and admin-only DELETE /api/issues

module.exports = app;`,
      },
      referenceSolution: {
        "index.html": `<div class="app">
  <header>
    <h1>SaaS Issue Tracker</h1>
    <select id="role-select">
      <option value="member">Member</option>
      <option value="admin">Admin</option>
    </select>
  </header>
  <form id="issue-form">
    <input id="issue-title" type="text" placeholder="Describe an issue..." required />
    <button type="submit">Create</button>
  </form>
  <p id="error-banner"></p>
  <ul id="issue-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.app { max-width: 560px; margin: 0 auto; }
header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
form { display: flex; gap: 8px; margin-bottom: 12px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
button[type="submit"] { background: #38bdf8; color: #0f172a; border: none; font-weight: 600; cursor: pointer; }
#error-banner { color: #f87171; min-height: 20px; }
#issue-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.issue-item { background: #1e293b; padding: 10px 14px; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.actions { display: flex; gap: 6px; }
.toggle-btn { background: #0284c7; border: none; cursor: pointer; }
.delete-btn { background: #ef4444; border: none; cursor: pointer; }`,
        "app.js": `const form = document.getElementById("issue-form");
const titleInput = document.getElementById("issue-title");
const roleSelect = document.getElementById("role-select");
const errorBanner = document.getElementById("error-banner");
const listEl = document.getElementById("issue-list");

async function loadIssues() {
  const res = await fetch("/api/issues");
  const data = await res.json();
  listEl.innerHTML = "";
  (data.issues || []).forEach((issue) => {
    const li = document.createElement("li");
    li.className = "issue-item";

    const label = document.createElement("span");
    label.textContent = issue.title + " [" + issue.status + "]";

    const actions = document.createElement("div");
    actions.className = "actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "toggle-btn";
    toggleBtn.textContent = issue.status === "open" ? "Resolve" : "Reopen";
    toggleBtn.addEventListener("click", async () => {
      await fetch("/api/issues/" + issue.id, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: issue.status === "open" ? "resolved" : "open",
        }),
      });
      await loadIssues();
    });

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", async () => {
      errorBanner.textContent = "";
      const res = await fetch("/api/issues/" + issue.id, {
        method: "DELETE",
        headers: { "x-user-role": roleSelect.value },
      });
      if (!res.ok) {
        const body = await res.json();
        errorBanner.textContent = body.error || "Forbidden";
        return;
      }
      await loadIssues();
    });

    actions.appendChild(toggleBtn);
    actions.appendChild(delBtn);
    li.appendChild(label);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBanner.textContent = "";
  const title = titleInput.value.trim();
  if (!title) return;
  const res = await fetch("/api/issues", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!res.ok) {
    const err = await res.json();
    errorBanner.textContent = err.error || "Failed to create issue";
    return;
  }
  titleInput.value = "";
  await loadIssues();
});

loadIssues();`,
        "server.js": `const express = require("express");
const app = express();
app.use(express.json());

let nextId = 1;
let issues = [];

function sanitize(input) {
  return String(input || "").replace(/[<>]/g, "").trim();
}

app.get("/api/issues", (_req, res) => {
  res.json({ issues });
});

app.post("/api/issues", (req, res) => {
  const cleanTitle = sanitize(req.body?.title);
  if (cleanTitle.length < 2) {
    return res.status(400).json({ error: "Title must be at least 2 characters" });
  }
  const issue = { id: nextId++, title: cleanTitle, status: "open" };
  issues.push(issue);
  return res.status(201).json({ issue });
});

app.patch("/api/issues/:id", (req, res) => {
  const id = Number(req.params.id);
  const issue = issues.find((i) => i.id === id);
  if (!issue) {
    return res.status(404).json({ error: "Issue not found" });
  }
  const status = req.body?.status;
  if (status !== "open" && status !== "resolved") {
    return res.status(400).json({ error: "Invalid status" });
  }
  issue.status = status;
  return res.json({ issue });
});

app.delete("/api/issues/:id", (req, res) => {
  if (req.headers["x-user-role"] !== "admin") {
    return res.status(403).json({ error: "Admin role required" });
  }
  const id = Number(req.params.id);
  const idx = issues.findIndex((i) => i.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Issue not found" });
  }
  issues.splice(idx, 1);
  return res.json({ deletedId: id });
});

module.exports = app;`,
      },
      fullstackTests: [
        {
          id: "p6-s4-t1",
          label: "Sanitizes HTML/script tags on POST /api/issues and renders safely",
          fn: async (ctx) => {
            await ctx.dom.wait(25);
            ctx.dom.type("#issue-title", "<script>alert(1)</script>Fix login");
            ctx.dom.submit("#issue-form");
            await ctx.dom.wait(40);
            const hasScriptTag = ctx.dom.exists("#issue-list script");
            const txt = ctx.dom.text("#issue-list");
            return ctx.expect(
              !hasScriptTag && /Fix login/.test(txt) && ctx.dom.count(".issue-item") === 1,
              "No injected <script> tag and issue rendered cleanly",
              `hasScript:${hasScriptTag}, text:${txt}`
            );
          },
        },
        {
          id: "p6-s4-t2",
          label: "Full CRUD cycle: PATCH toggles status, member DELETE is 403, admin DELETE succeeds",
          fn: async (ctx) => {
            ctx.dom.click(".toggle-btn");
            await ctx.dom.wait(40);
            const afterPatch = ctx.dom.text("#issue-list");

            ctx.dom.select("#role-select", "member");
            ctx.dom.click(".delete-btn");
            await ctx.dom.wait(40);
            const countAfterMember = ctx.dom.count(".issue-item");

            ctx.dom.select("#role-select", "admin");
            ctx.dom.click(".delete-btn");
            await ctx.dom.wait(40);
            const countAfterAdmin = ctx.dom.count(".issue-item");

            const ok =
              /resolved/.test(afterPatch) &&
              countAfterMember === 1 &&
              countAfterAdmin === 0;
            return ctx.expect(
              ok,
              "PATCH -> resolved, member DELETE -> 1 left, admin DELETE -> 0 left",
              `afterPatch:${afterPatch}, afterMember:${countAfterMember}, afterAdmin:${countAfterAdmin}`
            );
          },
        },
      ],
    },
  ],
};
