import type { ProjectDefinition } from "@/types/curriculum";

export const project2: ProjectDefinition = {
  id: 2,
  slug: "expense-budget-tracker",
  title: "Interactive Expense & Budget Tracker",
  shortTitle: "Expense & Budget Tracker",
  stackLabel: "JavaScript ES6+ & DOM",
  description:
    "Master JavaScript variables, validation functions, array transformations (filter, map, reduce), DOM event listeners, and persistent browser storage with localStorage.",
  concepts: [
    "let/const, Functions & Conditionals",
    "Objects, Arrays, filter() & reduce()",
    "Dynamic DOM Rendering & Event Delegation",
    "JSON Serialization & localStorage Persistence",
  ],
  steps: [
    {
      id: "p2-s1",
      projectId: 2,
      stepNumber: 1,
      title: "Transaction Data Model & Validation",
      summary:
        "Write pure JS functions to validate inputs and create structured transaction objects.",
      sandbox: "js",
      defaultPreviewTab: "console",
      conceptGuide: {
        why: "Clean apps separate data logic from the UI. By validating inputs first, you prevent NaN balances and empty labels from corrupting your application state.",
        how: [
          "Write createTransaction({ title, amount, category, type }) that validates title is a non-empty string, amount is a positive number > 0, and type is either 'income' or 'expense'.",
          "Throw an Error with a helpful message if validation fails.",
          "Return a transaction object with { id, title: title.trim(), amount: Number(amount), category, type }.",
          "Write addTransaction(list, input) that returns a NEW array with the created transaction appended (without mutating list).",
        ],
        syntaxSnippet: `function createTransaction({ title, amount, category, type }) {
  if (!title || title.trim().length === 0) {
    throw new Error("Title is required");
  }
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) {
    throw new Error("Amount must be greater than 0");
  }
  // ...
}`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Check `type !== 'income' && type !== 'expense'` and throw an Error.",
        "Use spread `[...list, tx]` inside `addTransaction` so the original array is not mutated.",
        "Export both functions with `module.exports = { createTransaction, addTransaction }`.",
      ],
      files: [{ name: "app.js", language: "javascript" }],
      starterCode: {
        "app.js": `let nextId = 1;

function createTransaction(input) {
  // TODO: Validate title (non-empty), amount (> 0), and type ('income' | 'expense')
  // Return { id: nextId++, title, amount, category, type }
  return null;
}

function addTransaction(list, input) {
  // TODO: Create transaction and return a new array without mutating list
  return list;
}

module.exports = { createTransaction, addTransaction };`,
      },
      referenceSolution: {
        "app.js": `let nextId = 1;

function createTransaction({ title, amount, category = "General", type }) {
  if (typeof title !== "string" || title.trim().length === 0) {
    throw new Error("Title is required");
  }
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
    throw new Error("Amount must be a positive number");
  }
  if (type !== "income" && type !== "expense") {
    throw new Error("Type must be 'income' or 'expense'");
  }

  return {
    id: nextId++,
    title: title.trim(),
    amount: numericAmount,
    category: category.trim() || "General",
    type,
  };
}

function addTransaction(list, input) {
  const tx = createTransaction(input);
  return [...list, tx];
}

module.exports = { createTransaction, addTransaction };`,
      },
      jsTests: [
        {
          id: "p2-s1-t1",
          label: "createTransaction builds a valid trimmed transaction object",
          fn: (ctx) => {
            const createTx = ctx.exports.createTransaction as
              | ((i: Record<string, unknown>) => Record<string, unknown>)
              | undefined;
            if (typeof createTx !== "function") {
              return ctx.expect(false, "createTransaction function", "missing");
            }
            const tx = createTx({
              title: "  Groceries ",
              amount: "45.5",
              category: "Food",
              type: "expense",
            });
            const ok =
              Boolean(tx) &&
              tx.title === "Groceries" &&
              tx.amount === 45.5 &&
              tx.type === "expense" &&
              tx.id !== undefined;
            return ctx.expect(
              ok,
              "{ id, title: 'Groceries', amount: 45.5, category: 'Food', type: 'expense' }",
              JSON.stringify(tx)
            );
          },
        },
        {
          id: "p2-s1-t2",
          label: "createTransaction rejects empty titles, negative amounts, and bad types",
          fn: (ctx) => {
            const createTx = ctx.exports.createTransaction as (
              i: Record<string, unknown>
            ) => unknown;
            let caughtEmpty = false;
            let caughtNeg = false;
            let caughtType = false;
            try {
              createTx({ title: "  ", amount: 10, category: "Food", type: "expense" });
            } catch {
              caughtEmpty = true;
            }
            try {
              createTx({ title: "Coffee", amount: -5, category: "Food", type: "expense" });
            } catch {
              caughtNeg = true;
            }
            try {
              createTx({ title: "Coffee", amount: 5, category: "Food", type: "other" });
            } catch {
              caughtType = true;
            }
            const ok = caughtEmpty && caughtNeg && caughtType;
            return ctx.expect(
              ok,
              "All 3 invalid inputs throw Errors",
              `emptyThrew:${caughtEmpty}, negativeThrew:${caughtNeg}, badTypeThrew:${caughtType}`
            );
          },
        },
        {
          id: "p2-s1-t3",
          label: "addTransaction returns a new array without mutating the original",
          fn: (ctx) => {
            const addTx = ctx.exports.addTransaction as (
              l: unknown[],
              i: Record<string, unknown>
            ) => unknown[];
            const original: unknown[] = [];
            const updated = addTx(original, {
              title: "Salary",
              amount: 2500,
              category: "Work",
              type: "income",
            });
            const ok = original.length === 0 && updated.length === 1;
            return ctx.expect(
              ok,
              "original.length === 0 and updated.length === 1",
              `original:${original.length}, updated:${updated.length}`
            );
          },
        },
      ],
    },
    {
      id: "p2-s2",
      projectId: 2,
      stepNumber: 2,
      title: "Category Filtering & Balance Calculation",
      summary:
        "Use ES6+ array methods filter() and reduce() to compute summaries and filter expenses.",
      sandbox: "js",
      defaultPreviewTab: "console",
      conceptGuide: {
        why: "Instead of manual `for` loops and mutable counters, ES6+ `filter()` and `reduce()` let you express data transformations declaratively and safely.",
        how: [
          "Write filterByCategory(transactions, category): if category is 'all' (or empty), return all transactions; otherwise return only items matching item.category.",
          "Write calculateSummary(transactions) using reduce() to return { income, expense, balance } where balance = income - expense.",
        ],
        syntaxSnippet: `const total = transactions.reduce((sum, tx) => {
  return tx.type === "income" ? sum + tx.amount : sum - tx.amount;
}, 0);`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "In calculateSummary, start reduce with `{ income: 0, expense: 0, balance: 0 }`.",
        "Make sure filterByCategory handles `'all'` case-insensitively or exact `'all'` match.",
      ],
      files: [{ name: "app.js", language: "javascript" }],
      starterCode: {
        "app.js": `function filterByCategory(transactions, category) {
  // TODO: Return all items if category is 'all' or falsy; otherwise filter by category
  return [];
}

function calculateSummary(transactions) {
  // TODO: Use reduce() to compute { income, expense, balance }
  return { income: 0, expense: 0, balance: 0 };
}

module.exports = { filterByCategory, calculateSummary };`,
      },
      referenceSolution: {
        "app.js": `function filterByCategory(transactions, category) {
  if (!category || category === "all") {
    return [...transactions];
  }
  return transactions.filter((tx) => tx.category === category);
}

function calculateSummary(transactions) {
  return transactions.reduce(
    (acc, tx) => {
      if (tx.type === "income") {
        acc.income += tx.amount;
      } else if (tx.type === "expense") {
        acc.expense += tx.amount;
      }
      acc.balance = acc.income - acc.expense;
      return acc;
    },
    { income: 0, expense: 0, balance: 0 }
  );
}

module.exports = { filterByCategory, calculateSummary };`,
      },
      jsTests: [
        {
          id: "p2-s2-t1",
          label: "filterByCategory returns matching category or all items",
          fn: (ctx) => {
            const filterFn = ctx.exports.filterByCategory as (
              t: unknown[],
              c: string
            ) => Array<{ category: string }>;
            const sample = [
              { id: 1, title: "Paycheck", amount: 3000, category: "Work", type: "income" },
              { id: 2, title: "Rent", amount: 1200, category: "Housing", type: "expense" },
              { id: 3, title: "Lunch", amount: 18, category: "Food", type: "expense" },
            ];
            const food = filterFn(sample, "Food");
            const all = filterFn(sample, "all");
            const ok = food.length === 1 && food[0].category === "Food" && all.length === 3;
            return ctx.expect(
              ok,
              "Food -> 1 item, all -> 3 items",
              `Food -> ${food.length}, all -> ${all.length}`
            );
          },
        },
        {
          id: "p2-s2-t2",
          label: "calculateSummary computes income, expense, and net balance",
          fn: (ctx) => {
            const calcFn = ctx.exports.calculateSummary as (
              t: unknown[]
            ) => { income: number; expense: number; balance: number };
            const sample = [
              { id: 1, title: "Paycheck", amount: 3000, category: "Work", type: "income" },
              { id: 2, title: "Rent", amount: 1200, category: "Housing", type: "expense" },
              { id: 3, title: "Lunch", amount: 50, category: "Food", type: "expense" },
            ];
            const res = calcFn(sample);
            const ok = res.income === 3000 && res.expense === 1250 && res.balance === 1750;
            return ctx.expect(
              ok,
              "{ income: 3000, expense: 1250, balance: 1750 }",
              JSON.stringify(res)
            );
          },
        },
      ],
    },
    {
      id: "p2-s3",
      projectId: 2,
      stepNumber: 3,
      title: "Dynamic DOM List Rendering & Delete Events",
      summary:
        "Connect form submission, dynamic list rendering, balance updates, and delete buttons to the DOM.",
      sandbox: "dom",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Real web apps react to user events (`submit`, `click`) by updating state and re-rendering the DOM from that single source of truth.",
        how: [
          "Listen to `submit` on `#tx-form`, call `e.preventDefault()`, read `#tx-title`, `#tx-amount`, and `#tx-type`, and push a new item into `transactions`.",
          "Write `render()` to update `#balance` (`$<number>`) and rebuild `#tx-list` with `<li class='tx-item'>` elements.",
          "Include a `<button class='delete-btn'>` inside each `<li>` that removes that transaction by `id` and re-renders.",
        ],
        syntaxSnippet: `form.addEventListener("submit", (e) => {
  e.preventDefault();
  transactions.push({ id: Date.now(), title, amount, type });
  render();
});`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Format `#balance` text as `$100.00` or `$100` (tests check the numeric amount).",
        "Attach a click handler on each `.delete-btn` (or use event delegation on `#tx-list`) to filter out the deleted ID and call `render()`.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.js", language: "javascript" },
      ],
      starterCode: {
        "index.html": `<div class="tracker">
  <h1>Budget Tracker</h1>
  <div class="balance-card">
    Balance: <strong id="balance">$0.00</strong>
  </div>
  <form id="tx-form">
    <input id="tx-title" type="text" placeholder="Description" required />
    <input id="tx-amount" type="number" step="0.01" placeholder="Amount" required />
    <select id="tx-type">
      <option value="income">Income</option>
      <option value="expense">Expense</option>
    </select>
    <button type="submit">Add</button>
  </form>
  <ul id="tx-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.tracker { max-width: 480px; margin: 0 auto; }
.balance-card { background: #1e293b; padding: 14px; border-radius: 8px; margin-bottom: 16px; font-size: 18px; }
form { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
button[type="submit"] { background: #38bdf8; color: #0f172a; font-weight: 600; border: none; cursor: pointer; }
#tx-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.tx-item { display: flex; justify-content: space-between; align-items: center; background: #1e293b; padding: 10px 12px; border-radius: 6px; }
.delete-btn { background: #ef4444; border: none; color: white; padding: 4px 10px; cursor: pointer; }`,
        "app.js": `let transactions = [];

function render() {
  // TODO: Update #balance and render .tx-item elements inside #tx-list with .delete-btn buttons
}

// TODO: Handle #tx-form submit event to add transaction and call render()

render();`,
      },
      referenceSolution: {
        "index.html": `<div class="tracker">
  <h1>Budget Tracker</h1>
  <div class="balance-card">
    Balance: <strong id="balance">$0.00</strong>
  </div>
  <form id="tx-form">
    <input id="tx-title" type="text" placeholder="Description" required />
    <input id="tx-amount" type="number" step="0.01" placeholder="Amount" required />
    <select id="tx-type">
      <option value="income">Income</option>
      <option value="expense">Expense</option>
    </select>
    <button type="submit">Add</button>
  </form>
  <ul id="tx-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.tracker { max-width: 480px; margin: 0 auto; }
.balance-card { background: #1e293b; padding: 14px; border-radius: 8px; margin-bottom: 16px; font-size: 18px; }
form { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
button[type="submit"] { background: #38bdf8; color: #0f172a; font-weight: 600; border: none; cursor: pointer; }
#tx-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.tx-item { display: flex; justify-content: space-between; align-items: center; background: #1e293b; padding: 10px 12px; border-radius: 6px; }
.delete-btn { background: #ef4444; border: none; color: white; padding: 4px 10px; cursor: pointer; }`,
        "app.js": `let transactions = [];
let seq = 1;

const form = document.getElementById("tx-form");
const titleInput = document.getElementById("tx-title");
const amountInput = document.getElementById("tx-amount");
const typeSelect = document.getElementById("tx-type");
const listEl = document.getElementById("tx-list");
const balanceEl = document.getElementById("balance");

function render() {
  const balance = transactions.reduce((sum, tx) => {
    return tx.type === "income" ? sum + tx.amount : sum - tx.amount;
  }, 0);
  balanceEl.textContent = "$" + balance.toFixed(2);

  listEl.innerHTML = "";
  transactions.forEach((tx) => {
    const li = document.createElement("li");
    li.className = "tx-item";

    const label = document.createElement("span");
    label.textContent = tx.title + " (" + (tx.type === "income" ? "+" : "-") + "$" + tx.amount.toFixed(2) + ")";

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => {
      transactions = transactions.filter((item) => item.id !== tx.id);
      render();
    });

    li.appendChild(label);
    li.appendChild(delBtn);
    listEl.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeSelect.value;
  if (!title || !Number.isFinite(amount) || amount <= 0) return;

  transactions.push({ id: seq++, title, amount, type });
  titleInput.value = "";
  amountInput.value = "";
  render();
});

render();`,
      },
      domTests: [
        {
          id: "p2-s3-t1",
          label: "Submitting income and expense updates #tx-list and #balance",
          fn: (ctx) => {
            ctx.type("#tx-title", "Freelance");
            ctx.type("#tx-amount", "500");
            ctx.select("#tx-type", "income");
            ctx.submit("#tx-form");

            ctx.type("#tx-title", "Hosting");
            ctx.type("#tx-amount", "40");
            ctx.select("#tx-type", "expense");
            ctx.submit("#tx-form");

            const itemCount = ctx.count("#tx-list .tx-item");
            const bal = ctx.text("#balance");
            const ok = itemCount === 2 && /460/.test(bal);
            return ctx.expect(
              ok,
              "2 items in #tx-list and balance containing 460",
              `items:${itemCount}, balance:${bal}`
            );
          },
        },
        {
          id: "p2-s3-t2",
          label: "Clicking .delete-btn removes the item and recalculates #balance",
          fn: (ctx) => {
            const del = ctx.query("#tx-list .tx-item .delete-btn");
            if (!del) {
              return ctx.expect(false, ".delete-btn present inside .tx-item", "missing");
            }
            ctx.click("#tx-list .tx-item .delete-btn");
            const itemCount = ctx.count("#tx-list .tx-item");
            const bal = ctx.text("#balance");
            const ok = itemCount === 1 && /-?40/.test(bal);
            return ctx.expect(
              ok,
              "1 item remaining and balance updated to -$40.00",
              `items:${itemCount}, balance:${bal}`
            );
          },
        },
      ],
    },
    {
      id: "p2-s4",
      projectId: 2,
      stepNumber: 4,
      title: "Persistent State Saving with localStorage",
      summary:
        "Save and hydrate transactions using JSON.stringify and localStorage so data survives reloads.",
      sandbox: "dom",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "In-memory JavaScript arrays vanish when the user refreshes the page. `localStorage` stores string key-value pairs in the browser across reloads.",
        how: [
          "Define `const STORAGE_KEY = 'budget_transactions';`.",
          "On startup, load `localStorage.getItem(STORAGE_KEY)` and parse it with `JSON.parse(...)` inside a `try/catch`.",
          "Whenever a transaction is added or deleted, save `localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions))`.",
        ],
        syntaxSnippet: `const STORAGE_KEY = "budget_transactions";

function loadTransactions() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}`,
        syntaxLanguage: "javascript",
      },
      hints: [
        "Use the exact key `'budget_transactions'` so automated tests can verify persistence.",
        "Call `saveTransactions()` after both adding and deleting items.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
        { name: "app.js", language: "javascript" },
      ],
      starterCode: {
        "index.html": `<div class="tracker">
  <h1>Budget Tracker</h1>
  <div class="balance-card">Balance: <strong id="balance">$0.00</strong></div>
  <form id="tx-form">
    <input id="tx-title" type="text" placeholder="Description" required />
    <input id="tx-amount" type="number" step="0.01" placeholder="Amount" required />
    <select id="tx-type">
      <option value="income">Income</option>
      <option value="expense">Expense</option>
    </select>
    <button type="submit">Add</button>
  </form>
  <ul id="tx-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.tracker { max-width: 480px; margin: 0 auto; }
.balance-card { background: #1e293b; padding: 14px; border-radius: 8px; margin-bottom: 16px; }
form { display: flex; gap: 8px; margin-bottom: 16px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
#tx-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.tx-item { display: flex; justify-content: space-between; background: #1e293b; padding: 10px; border-radius: 6px; }`,
        "app.js": `const STORAGE_KEY = "budget_transactions";

// TODO: Load initial transactions from localStorage
let transactions = [];

function saveTransactions() {
  // TODO: Persist transactions to localStorage as JSON
}

const form = document.getElementById("tx-form");
const titleInput = document.getElementById("tx-title");
const amountInput = document.getElementById("tx-amount");
const typeSelect = document.getElementById("tx-type");
const listEl = document.getElementById("tx-list");
const balanceEl = document.getElementById("balance");

function render() {
  const balance = transactions.reduce((s, t) => (t.type === "income" ? s + t.amount : s - t.amount), 0);
  balanceEl.textContent = "$" + balance.toFixed(2);
  listEl.innerHTML = "";
  transactions.forEach((tx) => {
    const li = document.createElement("li");
    li.className = "tx-item";
    li.textContent = tx.title + " $" + tx.amount.toFixed(2);
    const btn = document.createElement("button");
    btn.className = "delete-btn";
    btn.textContent = "Delete";
    btn.onclick = () => {
      transactions = transactions.filter((x) => x.id !== tx.id);
      saveTransactions();
      render();
    };
    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (!title || amount <= 0) return;
  transactions.push({ id: Date.now(), title, amount, type: typeSelect.value });
  saveTransactions();
  render();
});

render();`,
      },
      referenceSolution: {
        "index.html": `<div class="tracker">
  <h1>Budget Tracker</h1>
  <div class="balance-card">Balance: <strong id="balance">$0.00</strong></div>
  <form id="tx-form">
    <input id="tx-title" type="text" placeholder="Description" required />
    <input id="tx-amount" type="number" step="0.01" placeholder="Amount" required />
    <select id="tx-type">
      <option value="income">Income</option>
      <option value="expense">Expense</option>
    </select>
    <button type="submit">Add</button>
  </form>
  <ul id="tx-list"></ul>
</div>`,
        "styles.css": `body { font-family: system-ui, sans-serif; background: #0f172a; color: #f8fafc; padding: 20px; }
.tracker { max-width: 480px; margin: 0 auto; }
.balance-card { background: #1e293b; padding: 14px; border-radius: 8px; margin-bottom: 16px; }
form { display: flex; gap: 8px; margin-bottom: 16px; }
input, select, button { padding: 8px 10px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #f8fafc; }
#tx-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.tx-item { display: flex; justify-content: space-between; background: #1e293b; padding: 10px; border-radius: 6px; }`,
        "app.js": `const STORAGE_KEY = "budget_transactions";

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

let transactions = loadTransactions();

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

const form = document.getElementById("tx-form");
const titleInput = document.getElementById("tx-title");
const amountInput = document.getElementById("tx-amount");
const typeSelect = document.getElementById("tx-type");
const listEl = document.getElementById("tx-list");
const balanceEl = document.getElementById("balance");

function render() {
  const balance = transactions.reduce((s, t) => (t.type === "income" ? s + t.amount : s - t.amount), 0);
  balanceEl.textContent = "$" + balance.toFixed(2);
  listEl.innerHTML = "";
  transactions.forEach((tx) => {
    const li = document.createElement("li");
    li.className = "tx-item";
    li.textContent = tx.title + " $" + tx.amount.toFixed(2);
    const btn = document.createElement("button");
    btn.className = "delete-btn";
    btn.textContent = "Delete";
    btn.onclick = () => {
      transactions = transactions.filter((x) => x.id !== tx.id);
      saveTransactions();
      render();
    };
    li.appendChild(btn);
    listEl.appendChild(li);
  });
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = titleInput.value.trim();
  const amount = Number(amountInput.value);
  if (!title || amount <= 0) return;
  transactions.push({ id: Date.now() + Math.random(), title, amount, type: typeSelect.value });
  saveTransactions();
  titleInput.value = "";
  amountInput.value = "";
  render();
});

render();`,
      },
      domTests: [
        {
          id: "p2-s4-t1",
          label: "Adding a transaction saves JSON array under localStorage['budget_transactions']",
          fn: (ctx) => {
            ctx.localStorage.removeItem("budget_transactions");
            ctx.type("#tx-title", "Bonus");
            ctx.type("#tx-amount", "250");
            ctx.select("#tx-type", "income");
            ctx.submit("#tx-form");

            const raw = ctx.localStorage.getItem("budget_transactions");
            let parsed = [];
            try {
              parsed = raw ? JSON.parse(raw) : [];
            } catch {
              parsed = [];
            }
            const ok = Array.isArray(parsed) && parsed.some((x) => x.title === "Bonus");
            return ctx.expect(
              ok,
              "localStorage['budget_transactions'] contains saved 'Bonus' item",
              raw || "(null)"
            );
          },
        },
        {
          id: "p2-s4-t2",
          label: "Deleting a transaction updates localStorage['budget_transactions']",
          fn: (ctx) => {
            ctx.click("#tx-list .tx-item .delete-btn");
            const raw = ctx.localStorage.getItem("budget_transactions");
            const parsed = raw ? JSON.parse(raw) : null;
            const ok = Array.isArray(parsed) && parsed.length === 0;
            return ctx.expect(ok, "[] in localStorage after deletion", raw || "(null)");
          },
        },
      ],
    },
  ],
};
