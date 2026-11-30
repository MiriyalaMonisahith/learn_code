import type { LanguagePrimer } from "@/types/curriculum";

export const primer2: LanguagePrimer = {
  projectId: 2,
  languages: [
    {
      name: "JavaScript ES6+",
      badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      role: "Types, Functions, Array Methods & Immutability",
    },
    {
      name: "Web DOM & Storage",
      badgeClass: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
      role: "Event Listeners, DOM Creation & localStorage",
    },
  ],
  headline: "JavaScript ES6+ & Browser DOM: From Zero to Mastery",
  tagline:
    "Learn JavaScript from your very first variable and function all the way through higher-order array transforms (.filter, .reduce), DOM events, and browser persistence.",
  estimatedMinutes: 65,
  modules: [
    {
      id: "p2-m1",
      title: "Variables (const / let), Types & Strict Equality",
      languageTag: "JS Basics",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "JavaScript stores data in variables declared with `const` (cannot be reassigned) or `let` (can be reassigned). Always compare values with strict equality `===`.",
      deepDive: [
        "Primitive types include `string`, `number`, `boolean`, `null`, and `undefined`.",
        "Always start with `const`. Only switch to `let` when a variable genuinely needs reassignment.",
        "Strict equality `===` checks both value AND type, avoiding sneaky coercion bugs like `0 == \"\"`.",
      ],
      mentalModel:
        "`const` = locked variable binding | `===` = exact value + exact type | `Number(str)` converts strings safely.",
      syntaxBreakdown: [
        { token: "const rate = 0.08;", meaning: "Block-scoped constant" },
        { token: "let total = 0;", meaning: "Block-scoped reassignable variable" },
        { token: "Number.isFinite(n)", meaning: "Returns true only for real finite numbers" },
      ],
      codeExample: {
        title: "Safe Number Conversion & Formatting",
        language: "javascript",
        code: `const taxRate = 0.1;
const subtotal = Number("45.50");
if (Number.isFinite(subtotal) && subtotal > 0) {
  console.log("Total:", (subtotal * (1 + taxRate)).toFixed(2));
}`,
      },
      tasks: [
        {
          id: "p2-m1-t1",
          title: "Task 1: Parse & Compute Tax Total",
          difficulty: "Guided",
          prompt:
            "Convert `rawPrice` (`\"50\"`) to a Number, add 10% tax, and log `Total: 55.00` via `console.log`.",
          hint: "Use `const price = Number(rawPrice);` and `(price * 1.1).toFixed(2)`.",
          starterFiles: {
            "app.js": `const rawPrice = "50";\n// TODO: Convert to Number, add 10% tax, and console.log "Total: 55.00"\n`,
          },
          solutionFiles: {
            "app.js": `const rawPrice = "50";\nconst price = Number(rawPrice);\nconst total = (price * 1.1).toFixed(2);\nconsole.log("Total: " + total);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Console outputs Total: 55.00", includes: "55.00" },
          ],
        },
        {
          id: "p2-m1-t2",
          title: "Task 2: Strict Type Guard Check",
          difficulty: "Practice",
          prompt:
            "Write an `isValidAmount(val)` function that returns `true` ONLY when `typeof val === 'number' && Number.isFinite(val) && val > 0`, then export and log `isValidAmount('50')` and `isValidAmount(50)`.",
          hint: "Export with `module.exports = { isValidAmount }` and log both test results.",
          starterFiles: {
            "app.js": `function isValidAmount(val) {\n  // TODO: Return true only for positive finite numbers\n  return false;\n}\n\nconsole.log("str:", isValidAmount("50"));\nconsole.log("num:", isValidAmount(50));\nmodule.exports = { isValidAmount };`,
          },
          solutionFiles: {
            "app.js": `function isValidAmount(val) {\n  return typeof val === "number" && Number.isFinite(val) && val > 0;\n}\n\nconsole.log("str:", isValidAmount("50"));\nconsole.log("num:", isValidAmount(50));\nmodule.exports = { isValidAmount };`,
          },
          checks: [
            { kind: "js-export-exists", label: "Exports isValidAmount function", exportName: "isValidAmount", typeOf: "function" },
            { kind: "js-log-includes", label: "Rejects string '50' -> false", includes: "str: false" },
            { kind: "js-log-includes", label: "Accepts number 50 -> true", includes: "num: true" },
          ],
        },
        {
          id: "p2-m1-t3",
          title: "Task 3: Nullish Coalescing Default Label",
          difficulty: "Apply",
          prompt:
            "Write `getCategory(input)` returning `input ?? 'General'` (using `??` so empty string `''` is NOT treated like `null`), and log both `null` and `'Food'`.",
          hint: "`return input ?? 'General';`",
          starterFiles: {
            "app.js": `function getCategory(input) {\n  // TODO: Use ?? to default null/undefined to "General"\n  return "";\n}\nconsole.log("null:", getCategory(null), "food:", getCategory("Food"));`,
          },
          solutionFiles: {
            "app.js": `function getCategory(input) {\n  return input ?? "General";\n}\nconsole.log("null:", getCategory(null), "food:", getCategory("Food"));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Defaults null to General and keeps Food", includes: "null: General food: Food" },
          ],
        },
        {
          id: "p2-m1-t4",
          title: "Task 4: Strict Equality Discount Calculator",
          difficulty: "Challenge",
          prompt:
            "Write `applyDiscount(price, tier)` where `tier === 'pro'` gives 20% off, `tier === 'vip'` gives 30% off, otherwise 0% off. Log results for `'pro'` and `'free'` on `100`.",
          hint: "Use `if (tier === 'pro') return price * 0.8;`.",
          starterFiles: {
            "app.js": `function applyDiscount(price, tier) {\n  // TODO: Return discounted price for 'pro' (20% off) and 'vip' (30% off)\n  return price;\n}\nconsole.log("pro:", applyDiscount(100, "pro"), "free:", applyDiscount(100, "free"));`,
          },
          solutionFiles: {
            "app.js": `function applyDiscount(price, tier) {\n  if (tier === "pro") return price * 0.8;\n  if (tier === "vip") return price * 0.7;\n  return price;\n}\nconsole.log("pro:", applyDiscount(100, "pro"), "free:", applyDiscount(100, "free"));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs pro: 80 free: 100", includes: "pro: 80 free: 100" },
          ],
        },
      ],
      pitfall: {
        wrong: `if (amount == false) // true for 0, "", and false!`,
        right: `if (typeof amount !== "number" || !Number.isFinite(amount))`,
        reason: "Loose `==` coercion causes bugs when valid values like `0` evaluate as falsy.",
      },
      keyTakeaways: [
        "Default to `const`; use `===` and `Number.isFinite(...)`.",
      ],
    },
    {
      id: "p2-m2",
      title: "Functions, Guard Clauses & Error Throwing",
      languageTag: "Functions",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "Functions bundle reusable logic. Professional functions validate inputs at the top with guard clauses and throw explicit `Error` objects when rules fail.",
      deepDive: [
        "Destructuring parameters (`function createTx({ title, amount })`) lets callers pass named options cleanly.",
        "Guard clauses abort early with `throw new Error(...)` so your main logic stays clean and unnested.",
      ],
      mentalModel:
        "Guard Clauses (reject bad inputs early) → Clean Happy Path → Return Structured Object.",
      syntaxBreakdown: [
        { token: "function fn({ title, amount })", meaning: "Destructures properties from an object parameter" },
        { token: "throw new Error('msg')", meaning: "Signals validation failure to callers" },
        { token: "title.trim()", meaning: "Strips outer whitespace" },
      ],
      codeExample: {
        title: "Validated Factory Function",
        language: "javascript",
        code: `function createExpense({ title, amount }) {
  if (!title || title.trim() === "") throw new Error("Title required");
  const num = Number(amount);
  if (!Number.isFinite(num) || num <= 0) throw new Error("Amount must be > 0");
  return { title: title.trim(), amount: num };
}`,
      },
      tasks: [
        {
          id: "p2-m2-t1",
          title: "Task 1: Build a Guard-Claused Validator",
          difficulty: "Guided",
          prompt:
            "Implement `validateTitle(raw)` so it throws `new Error('Title required')` if blank, or returns `raw.trim()`. Log `validateTitle('  Rent ')`.",
          hint: "Check `if (typeof raw !== 'string' || raw.trim().length === 0) throw new Error('Title required');`.",
          starterFiles: {
            "app.js": `function validateTitle(raw) {\n  // TODO: Throw on blank input, otherwise return trimmed string\n  return "";\n}\n\nconsole.log("Clean:", validateTitle("  Rent  "));\nmodule.exports = { validateTitle };`,
          },
          solutionFiles: {
            "app.js": `function validateTitle(raw) {\n  if (typeof raw !== "string" || raw.trim().length === 0) {\n    throw new Error("Title required");\n  }\n  return raw.trim();\n}\n\nconsole.log("Clean:", validateTitle("  Rent  "));\nmodule.exports = { validateTitle };`,
          },
          checks: [
            { kind: "js-export-exists", label: "Exports validateTitle", exportName: "validateTitle", typeOf: "function" },
            { kind: "js-log-includes", label: "Logs trimmed 'Clean: Rent'", includes: "Clean: Rent" },
          ],
        },
        {
          id: "p2-m2-t2",
          title: "Task 2: Catch & Handle Validation Errors",
          difficulty: "Challenge",
          prompt:
            "Write `parsePositive(n)` throwing an Error when `n <= 0`, then call `parsePositive(-5)` inside a `try/catch` and log the caught error message.",
          hint: "In `catch (err)`, call `console.log('Caught:', err.message)`.",
          starterFiles: {
            "app.js": `function parsePositive(n) {\n  // TODO: Throw Error("Must be positive") if n <= 0\n  return n;\n}\n\n// TODO: Call parsePositive(-5) inside try/catch and log err.message\n`,
          },
          solutionFiles: {
            "app.js": `function parsePositive(n) {\n  if (!Number.isFinite(Number(n)) || Number(n) <= 0) {\n    throw new Error("Must be positive");\n  }\n  return Number(n);\n}\n\ntry {\n  parsePositive(-5);\n} catch (err) {\n  console.log("Caught:", err.message);\n}`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs caught error message", includes: "Caught: Must be positive" },
          ],
        },
        {
          id: "p2-m2-t3",
          title: "Task 3: Validate Allowed Enum Values",
          difficulty: "Apply",
          prompt:
            "Write `validateType(t)` throwing an Error unless `t === 'income' || t === 'expense'`, returning `t` when valid. Log `validateType('income')`.",
          hint: "Check `if (t !== 'income' && t !== 'expense') throw new Error('Invalid type');`.",
          starterFiles: {
            "app.js": `function validateType(t) {\n  // TODO: Allow only 'income' or 'expense'\n  return "";\n}\nconsole.log("Valid:", validateType("income"));`,
          },
          solutionFiles: {
            "app.js": `function validateType(t) {\n  if (t !== "income" && t !== "expense") throw new Error("Invalid type");\n  return t;\n}\nconsole.log("Valid:", validateType("income"));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Valid: income", includes: "Valid: income" },
          ],
        },
        {
          id: "p2-m2-t4",
          title: "Task 4: Full Transaction Factory",
          difficulty: "Challenge",
          prompt:
            "Build `makeTx({ title, amount, type })` validating all 3 fields and returning `{ title: title.trim(), amount: Number(amount), type }`. Log the result for `{ title: ' Coffee ', amount: '4.5', type: 'expense' }`.",
          hint: "Validate `title`, `Number(amount) > 0`, and `type` before returning the object.",
          starterFiles: {
            "app.js": `function makeTx({ title, amount, type }) {\n  // TODO: Validate and return { title, amount, type }\n  return null;\n}\nconsole.log(JSON.stringify(makeTx({ title: " Coffee ", amount: "4.5", type: "expense" })));`,
          },
          solutionFiles: {
            "app.js": `function makeTx({ title, amount, type }) {\n  if (!title || !title.trim()) throw new Error("Title required");\n  const num = Number(amount);\n  if (!Number.isFinite(num) || num <= 0) throw new Error("Amount > 0 required");\n  if (type !== "income" && type !== "expense") throw new Error("Bad type");\n  return { title: title.trim(), amount: num, type };\n}\nconsole.log(JSON.stringify(makeTx({ title: " Coffee ", amount: "4.5", type: "expense" })));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Returns trimmed title Coffee", includes: "\"title\":\"Coffee\"" },
            { kind: "js-log-includes", label: "Converts amount to number 4.5", includes: "\"amount\":4.5" },
          ],
        },
      ],
      pitfall: {
        wrong: `function add(tx) { if (tx) { if (tx.title) { ... } } }`,
        right: `if (!tx?.title) throw new Error("Missing title");`,
        reason: "Guard clauses eliminate nested `if/else` pyramids.",
      },
      keyTakeaways: [
        "Validate inputs at function boundaries with early throws.",
      ],
    },
    {
      id: "p2-m3",
      title: "Objects, Arrays & Immutability (Spread `...`)",
      languageTag: "ES6+ Data",
      tier: "Intermediate",
      durationMinutes: 10,
      summary:
        "Objects store key-value records and Arrays store ordered lists. Using spread (`[...list, newItem]`) adds items without mutating the original array.",
      deepDive: [
        "When two references share an array and one calls `.push()`, BOTH see the mutation.",
        "`const next = [...list, newItem]` creates a fresh copy leaving `list` untouched.",
      ],
      mentalModel:
        "`[...oldArray, item]` = New array copy | `{ ...oldObj, key: val }` = New object copy.",
      syntaxBreakdown: [
        { token: "[...list, item]", meaning: "Shallow copy of `list` with `item` appended" },
        { token: "{ ...obj, status: 'done' }", meaning: "Clones `obj` while overriding `status`" },
      ],
      codeExample: {
        title: "Immutable List Append",
        language: "javascript",
        code: `const original = [{ id: 1, title: "Rent" }];
const updated = [...original, { id: 2, title: "Internet" }];
console.log(original.length, updated.length);`,
      },
      tasks: [
        {
          id: "p2-m3-t1",
          title: "Task 1: Immutable Array Append",
          difficulty: "Guided",
          prompt:
            "Use spread syntax to create `updated` with `'Hosting'` added after `incomes`, keeping `original.length === 1` and logging `original:1 updated:2`.",
          hint: "`const updated = [...original, 'Hosting'];`",
          starterFiles: {
            "app.js": `const original = ["Rent"];\n// TODO: Create updated without mutating original\nconst updated = original;\nconsole.log("original:" + original.length + " updated:" + updated.length);`,
          },
          solutionFiles: {
            "app.js": `const original = ["Rent"];\nconst updated = [...original, "Hosting"];\nconsole.log("original:" + original.length + " updated:" + updated.length);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Original untouched (1) and updated has 2", includes: "original:1 updated:2" },
          ],
        },
        {
          id: "p2-m3-t2",
          title: "Task 2: Clone & Update Object Property",
          difficulty: "Practice",
          prompt:
            "Clone `tx` into `paidTx` with `status: 'paid'` using object spread, keeping `tx.status === 'pending'`.",
          hint: "`const paidTx = { ...tx, status: 'paid' };`",
          starterFiles: {
            "app.js": `const tx = { id: 1, title: "Cloud", status: "pending" };\n// TODO: Create paidTx with status: "paid" without mutating tx\nconst paidTx = tx;\nconsole.log("old:" + tx.status + " new:" + paidTx.status);`,
          },
          solutionFiles: {
            "app.js": `const tx = { id: 1, title: "Cloud", status: "pending" };\nconst paidTx = { ...tx, status: "paid" };\nconsole.log("old:" + tx.status + " new:" + paidTx.status);`,
          },
          checks: [
            { kind: "js-log-includes", label: "tx stays pending while paidTx is paid", includes: "old:pending new:paid" },
          ],
        },
        {
          id: "p2-m3-t3",
          title: "Task 3: Object Destructuring with Defaults",
          difficulty: "Apply",
          prompt:
            "Destructure `{ title, category = 'General' }` from `{ title: 'Taxi' }` and log `'Taxi -> General'`.",
          hint: "`const { title, category = 'General' } = item;`",
          starterFiles: {
            "app.js": `const item = { title: "Taxi" };\n// TODO: Destructure title and category (default "General")\nconsole.log("");`,
          },
          solutionFiles: {
            "app.js": `const item = { title: "Taxi" };\nconst { title, category = "General" } = item;\nconsole.log(title + " -> " + category);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Taxi -> General", includes: "Taxi -> General" },
          ],
        },
        {
          id: "p2-m3-t4",
          title: "Task 4: Immutable Update by ID in Array",
          difficulty: "Challenge",
          prompt:
            "Use `.map()` with object spread to update item `id === 2` to `done: true` without mutating `list`, logging `orig:false next:true`.",
          hint: "`list.map(x => x.id === 2 ? { ...x, done: true } : x)`",
          starterFiles: {
            "app.js": `const list = [{ id: 1, done: false }, { id: 2, done: false }];\n// TODO: Update id 2 immutably\nconst next = list;\nconsole.log("orig:" + list[1].done + " next:" + next[1].done);`,
          },
          solutionFiles: {
            "app.js": `const list = [{ id: 1, done: false }, { id: 2, done: false }];\nconst next = list.map((x) => (x.id === 2 ? { ...x, done: true } : x));\nconsole.log("orig:" + list[1].done + " next:" + next[1].done);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Original false and next true", includes: "orig:false next:true" },
          ],
        },
      ],
      pitfall: {
        wrong: `function append(arr, item) { arr.push(item); return arr; }`,
        right: `function append(arr, item) { return [...arr, item]; }`,
        reason: "Mutating arguments causes unexpected side effects elsewhere in the app.",
      },
      keyTakeaways: [
        "Prefer `[...arr, x]` and `{ ...obj, k: v }` over in-place mutation.",
      ],
    },
    {
      id: "p2-m4",
      title: "Higher-Order Arrays: .map(), .filter() & .reduce()",
      languageTag: "ES6+ Arrays",
      tier: "Intermediate",
      durationMinutes: 12,
      summary:
        "`.map()` transforms every item, `.filter()` selects matching items, and `.reduce()` folds an entire array into a single total or summary object.",
      deepDive: [
        "`arr.filter(x => x.id !== id)` is the standard immutable way to delete an item.",
        "`arr.reduce((acc, item) => nextAcc, initialAcc)` always needs an initial accumulator and a `return` inside multi-line callbacks.",
      ],
      mentalModel:
        "map = N → N transformed | filter = N → ≤N matching | reduce = N → 1 aggregated value.",
      syntaxBreakdown: [
        { token: "items.filter(x => x.type === 'expense')", meaning: "Keeps only expense items" },
        { token: "items.map(x => x.title)", meaning: "Extracts an array of titles" },
        { token: "items.reduce((acc, x) => acc + x.amount, 0)", meaning: "Sums amounts starting from 0" },
      ],
      codeExample: {
        title: "Balance Summary with reduce()",
        language: "javascript",
        code: `const total = txs.reduce((sum, tx) => sum + tx.amount, 0);`,
      },
      tasks: [
        {
          id: "p2-m4-t1",
          title: "Task 1: Filter & Map Titles",
          difficulty: "Guided",
          prompt:
            "Filter `txs` to only `type === 'expense'` items, map to their `title`, and log them joined by `, `.",
          hint: "`txs.filter(t => t.type === 'expense').map(t => t.title).join(', ')`",
          starterFiles: {
            "app.js": `const txs = [\n  { title: "Salary", amount: 3000, type: "income" },\n  { title: "Rent", amount: 1200, type: "expense" },\n  { title: "Coffee", amount: 5, type: "expense" }\n];\n// TODO: Filter expenses, map titles, and log "Expenses: Rent, Coffee"\n`,
          },
          solutionFiles: {
            "app.js": `const txs = [\n  { title: "Salary", amount: 3000, type: "income" },\n  { title: "Rent", amount: 1200, type: "expense" },\n  { title: "Coffee", amount: 5, type: "expense" }\n];\nconst names = txs.filter((t) => t.type === "expense").map((t) => t.title).join(", ");\nconsole.log("Expenses:", names);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs filtered expense titles", includes: "Rent, Coffee" },
          ],
        },
        {
          id: "p2-m4-t2",
          title: "Task 2: Net Balance Reducer",
          difficulty: "Challenge",
          prompt:
            "Use `.reduce()` to calculate net balance (`income - expense`) across `txs` and log `Balance: 1795`.",
          hint: "`txs.reduce((bal, t) => t.type === 'income' ? bal + t.amount : bal - t.amount, 0)`",
          starterFiles: {
            "app.js": `const txs = [\n  { title: "Salary", amount: 3000, type: "income" },\n  { title: "Rent", amount: 1200, type: "expense" },\n  { title: "Coffee", amount: 5, type: "expense" }\n];\n// TODO: Compute net balance with reduce() and log "Balance: 1795"\n`,
          },
          solutionFiles: {
            "app.js": `const txs = [\n  { title: "Salary", amount: 3000, type: "income" },\n  { title: "Rent", amount: 1200, type: "expense" },\n  { title: "Coffee", amount: 5, type: "expense" }\n];\nconst balance = txs.reduce((bal, t) => (t.type === "income" ? bal + t.amount : bal - t.amount), 0);\nconsole.log("Balance:", balance);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs net balance 1795", includes: "Balance: 1795" },
          ],
        },
        {
          id: "p2-m4-t3",
          title: "Task 3: Group Totals by Category with reduce()",
          difficulty: "Apply",
          prompt:
            "Use `.reduce()` to build `{ Food: 35, Tech: 200 }` from `items` and log it as JSON.",
          hint: "`acc[item.cat] = (acc[item.cat] || 0) + item.amount; return acc;`",
          starterFiles: {
            "app.js": `const items = [\n  { cat: "Food", amount: 15 },\n  { cat: "Tech", amount: 200 },\n  { cat: "Food", amount: 20 }\n];\n// TODO: Group totals by cat with reduce()\n`,
          },
          solutionFiles: {
            "app.js": `const items = [\n  { cat: "Food", amount: 15 },\n  { cat: "Tech", amount: 200 },\n  { cat: "Food", amount: 20 }\n];\nconst grouped = items.reduce((acc, it) => {\n  acc[it.cat] = (acc[it.cat] || 0) + it.amount;\n  return acc;\n}, {});\nconsole.log(JSON.stringify(grouped));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Food total is 35", includes: "\"Food\":35" },
            { kind: "js-log-includes", label: "Tech total is 200", includes: "\"Tech\":200" },
          ],
        },
        {
          id: "p2-m4-t4",
          title: "Task 4: Chained Filter + Reduce Summary",
          difficulty: "Challenge",
          prompt:
            "Compute `{ income, expense, balance }` in one `.reduce()` call and log `JSON.stringify(summary)`.",
          hint: "Start with `{ income: 0, expense: 0, balance: 0 }` and update `acc.balance = acc.income - acc.expense`.",
          starterFiles: {
            "app.js": `const txs = [\n  { type: "income", amount: 2500 },\n  { type: "expense", amount: 800 },\n  { type: "expense", amount: 200 }\n];\n// TODO: Build { income, expense, balance } using reduce\n`,
          },
          solutionFiles: {
            "app.js": `const txs = [\n  { type: "income", amount: 2500 },\n  { type: "expense", amount: 800 },\n  { type: "expense", amount: 200 }\n];\nconst summary = txs.reduce((acc, t) => {\n  if (t.type === "income") acc.income += t.amount;\n  else acc.expense += t.amount;\n  acc.balance = acc.income - acc.expense;\n  return acc;\n}, { income: 0, expense: 0, balance: 0 });\nconsole.log(JSON.stringify(summary));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Income is 2500", includes: "\"income\":2500" },
            { kind: "js-log-includes", label: "Expense is 1000", includes: "\"expense\":1000" },
            { kind: "js-log-includes", label: "Balance is 1500", includes: "\"balance\":1500" },
          ],
        },
      ],
      pitfall: {
        wrong: `txs.reduce((acc, tx) => { acc += tx.amount; }, 0); // missing return!`,
        right: `txs.reduce((acc, tx) => acc + tx.amount, 0);`,
        reason: "Omitting `return` inside `{ ... }` makes `acc` undefined on iteration 2.",
      },
      keyTakeaways: [
        "Always supply an initial accumulator value to `.reduce()`.",
      ],
    },
    {
      id: "p2-m5",
      title: "DOM Manipulation & Event Listeners",
      languageTag: "DOM API",
      tier: "Intermediate",
      durationMinutes: 11,
      summary:
        "The Browser DOM turns HTML into live JavaScript objects. Query elements, call `e.preventDefault()` on forms, and update DOM safely with `textContent`.",
      deepDive: [
        "Use `document.getElementById(...)` to grab form and list references.",
        "Always prefer `el.textContent = ...` over `innerHTML` for user-entered text.",
      ],
      mentalModel:
        "User Event → e.preventDefault() → Update State Array → render() updates DOM.",
      syntaxBreakdown: [
        { token: "form.addEventListener('submit', fn)", meaning: "Runs callback when form submits" },
        { token: "e.preventDefault()", meaning: "Stops browser page reload on submit" },
        { token: "document.createElement('li')", meaning: "Creates a new list item node" },
      ],
      codeExample: {
        title: "Render Loop Pattern",
        language: "javascript",
        code: `function render(items) {
  return items.map((x) => \`• \${x}\`).join("\\n");
}`,
      },
      tasks: [
        {
          id: "p2-m5-t1",
          title: "Task 1: State-Driven Delete Helper",
          difficulty: "Guided",
          prompt:
            "Write `removeById(list, id)` using `.filter()` so deleting ID `2` leaves 2 items, and log the remaining count.",
          hint: "`return list.filter((item) => item.id !== id);`",
          starterFiles: {
            "app.js": `const items = [{ id: 1, name: "A" }, { id: 2, name: "B" }, { id: 3, name: "C" }];\nfunction removeById(list, id) {\n  // TODO: Return new array excluding id\n  return list;\n}\nconst next = removeById(items, 2);\nconsole.log("Remaining:", next.length);`,
          },
          solutionFiles: {
            "app.js": `const items = [{ id: 1, name: "A" }, { id: 2, name: "B" }, { id: 3, name: "C" }];\nfunction removeById(list, id) {\n  return list.filter((item) => item.id !== id);\n}\nconst next = removeById(items, 2);\nconsole.log("Remaining:", next.length);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Remaining count is 2", includes: "Remaining: 2" },
          ],
        },
        {
          id: "p2-m5-t2",
          title: "Task 2: Format Currency Output",
          difficulty: "Practice",
          prompt:
            "Write `formatMoney(amount)` returning `'$45.50'` for `45.5` and `'-$12.00'` for `-12`, then log both.",
          hint: "Check `amount < 0 ? '-$' + Math.abs(amount).toFixed(2) : '$' + amount.toFixed(2)`.",
          starterFiles: {
            "app.js": `function formatMoney(amount) {\n  // TODO: Format positive and negative dollar strings\n  return "";\n}\nconsole.log(formatMoney(45.5), formatMoney(-12));`,
          },
          solutionFiles: {
            "app.js": `function formatMoney(amount) {\n  const abs = Math.abs(amount).toFixed(2);\n  return amount < 0 ? "-$" + abs : "$" + abs;\n}\nconsole.log(formatMoney(45.5), formatMoney(-12));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Formats $45.50 and -$12.00", includes: "$45.50 -$12.00" },
          ],
        },
        {
          id: "p2-m5-t3",
          title: "Task 3: Escape-Free Label Builder",
          difficulty: "Apply",
          prompt:
            "Write `renderItemText(tx)` returning `'Rent (-$1200.00)'` for `{ title: 'Rent', amount: 1200, type: 'expense' }` and log it.",
          hint: "Use `tx.type === 'income' ? '+' : '-'` before `'$' + tx.amount.toFixed(2)`.",
          starterFiles: {
            "app.js": `function renderItemText(tx) {\n  // TODO: Return "Title (+$X.XX)" or "Title (-$X.XX)"\n  return "";\n}\nconsole.log(renderItemText({ title: "Rent", amount: 1200, type: "expense" }));`,
          },
          solutionFiles: {
            "app.js": `function renderItemText(tx) {\n  const sign = tx.type === "income" ? "+" : "-";\n  return \`\${tx.title} (\${sign}$\${tx.amount.toFixed(2)})\`;\n}\nconsole.log(renderItemText({ title: "Rent", amount: 1200, type: "expense" }));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Rent (-$1200.00)", includes: "Rent (-$1200.00)" },
          ],
        },
        {
          id: "p2-m5-t4",
          title: "Task 4: Event-Style State Controller",
          difficulty: "Challenge",
          prompt:
            "Implement `addAndCount(state, title, amount)` that appends `{ id: state.length + 1, title, amount }` and returns the new array, then log the count after adding `'Book'`.",
          hint: "`return [...state, { id: state.length + 1, title, amount }];`",
          starterFiles: {
            "app.js": `let state = [{ id: 1, title: "Pen", amount: 3 }];\nfunction addAndCount(list, title, amount) {\n  // TODO: Return new array with appended item\n  return list;\n}\nstate = addAndCount(state, "Book", 20);\nconsole.log("Count:", state.length, "Last:", state[1]?.title);`,
          },
          solutionFiles: {
            "app.js": `let state = [{ id: 1, title: "Pen", amount: 3 }];\nfunction addAndCount(list, title, amount) {\n  return [...list, { id: list.length + 1, title, amount }];\n}\nstate = addAndCount(state, "Book", 20);\nconsole.log("Count:", state.length, "Last:", state[1]?.title);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Logs Count: 2 Last: Book", includes: "Count: 2 Last: Book" },
          ],
        },
      ],
      pitfall: {
        wrong: `form.addEventListener("submit", () => addTx()); // reloads page!`,
        right: `form.addEventListener("submit", (e) => { e.preventDefault(); addTx(); });`,
        reason: "Without `e.preventDefault()`, submitting an HTML form refreshes the browser tab.",
      },
      keyTakeaways: [
        "Drive UI from a single state array + `render()` function.",
      ],
    },
    {
      id: "p2-m6",
      title: "JSON Serialization & localStorage Persistence",
      languageTag: "Storage API",
      tier: "Mastery",
      durationMinutes: 10,
      summary:
        "`localStorage` stores string key-value pairs across reloads. Serialize arrays with `JSON.stringify()` and safely restore them with `try/catch` + `JSON.parse()`.",
      deepDive: [
        "Always wrap `JSON.parse(...)` in `try/catch` so malformed storage strings return `[]` instead of crashing your app.",
      ],
      mentalModel:
        "Save: Array → JSON.stringify() → setItem | Load: getItem → try { JSON.parse() } → Array.",
      syntaxBreakdown: [
        { token: "JSON.stringify(data)", meaning: "Converts JS values into a JSON string" },
        { token: "JSON.parse(raw)", meaning: "Parses a JSON string back into JS data" },
      ],
      codeExample: {
        title: "Crash-Safe JSON Loader",
        language: "javascript",
        code: `function safeParse(raw) {
  try { return raw ? JSON.parse(raw) : []; } catch { return []; }
}`,
      },
      tasks: [
        {
          id: "p2-m6-t1",
          title: "Task 1: Round-Trip JSON Serialization",
          difficulty: "Guided",
          prompt:
            "Serialize `items` with `JSON.stringify`, parse it back with `JSON.parse`, and log the restored first item's `title`.",
          hint: "Log `restored[0].title` after `JSON.parse(json)`.",
          starterFiles: {
            "app.js": `const items = [{ id: 1, title: "Laptop", amount: 1200 }];\n// TODO: Stringify, parse back, and console.log restored[0].title\n`,
          },
          solutionFiles: {
            "app.js": `const items = [{ id: 1, title: "Laptop", amount: 1200 }];\nconst json = JSON.stringify(items);\nconst restored = JSON.parse(json);\nconsole.log("Title:", restored[0].title);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Restores and logs Laptop", includes: "Laptop" },
          ],
        },
        {
          id: "p2-m6-t2",
          title: "Task 2: Corrupt-Safe Parser",
          difficulty: "Challenge",
          prompt:
            "Write `safeLoad(raw)` using `try/catch` so invalid JSON `'{bad'` returns `[]` instead of throwing, and log `safeLoad('{bad').length`.",
          hint: "Return `[]` inside `catch`.",
          starterFiles: {
            "app.js": `function safeLoad(raw) {\n  // TODO: Wrap JSON.parse in try/catch so invalid JSON returns []\n  return JSON.parse(raw);\n}\nconsole.log("Valid:", safeLoad('[{"id":1}]').length);\nconsole.log("Fallback:", safeLoad("{bad").length);`,
          },
          solutionFiles: {
            "app.js": `function safeLoad(raw) {\n  try {\n    return raw ? JSON.parse(raw) : [];\n  } catch {\n    return [];\n  }\n}\nconsole.log("Valid:", safeLoad('[{"id":1}]').length);\nconsole.log("Fallback:", safeLoad("{bad").length);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Valid JSON returns length 1", includes: "Valid: 1" },
            { kind: "js-log-includes", label: "Corrupt JSON returns fallback length 0", includes: "Fallback: 0" },
          ],
        },
        {
          id: "p2-m6-t3",
          title: "Task 3: In-Memory Storage Adapter",
          difficulty: "Apply",
          prompt:
            "Write `saveToStore(store, key, data)` setting `store[key] = JSON.stringify(data)` and `loadFromStore(store, key)` returning the parsed array. Log restored length `2`.",
          hint: "Call `saveToStore(mem, 'tx', [{ id: 1 }, { id: 2 }])` then `loadFromStore(mem, 'tx')`.",
          starterFiles: {
            "app.js": `const mem = {};\nfunction saveToStore(store, key, data) {\n  // TODO: Serialize data into store[key]\n}\nfunction loadFromStore(store, key) {\n  // TODO: Parse store[key] safely\n  return [];\n}\nsaveToStore(mem, "tx", [{ id: 1 }, { id: 2 }]);\nconsole.log("Restored:", loadFromStore(mem, "tx").length);`,
          },
          solutionFiles: {
            "app.js": `const mem = {};\nfunction saveToStore(store, key, data) {\n  store[key] = JSON.stringify(data);\n}\nfunction loadFromStore(store, key) {\n  try {\n    return store[key] ? JSON.parse(store[key]) : [];\n  } catch {\n    return [];\n  }\n}\nsaveToStore(mem, "tx", [{ id: 1 }, { id: 2 }]);\nconsole.log("Restored:", loadFromStore(mem, "tx").length);`,
          },
          checks: [
            { kind: "js-log-includes", label: "Restored length is 2", includes: "Restored: 2" },
          ],
        },
        {
          id: "p2-m6-t4",
          title: "Task 4: Schema Guard on Loaded JSON",
          difficulty: "Challenge",
          prompt:
            "Ensure `loadArray(raw)` returns `[]` if parsed JSON is valid syntax like `'{\"not\":\"array\"}'` (an object instead of an Array!). Check `Array.isArray(parsed)`.",
          hint: "`return Array.isArray(parsed) ? parsed : [];`",
          starterFiles: {
            "app.js": `function loadArray(raw) {\n  try {\n    const parsed = JSON.parse(raw);\n    // TODO: Return parsed ONLY if Array.isArray(parsed)\n    return parsed;\n  } catch {\n    return [];\n  }\n}\nconsole.log("IsArray:", Array.isArray(loadArray('{"not":"array"}')));`,
          },
          solutionFiles: {
            "app.js": `function loadArray(raw) {\n  try {\n    const parsed = JSON.parse(raw);\n    return Array.isArray(parsed) ? parsed : [];\n  } catch {\n    return [];\n  }\n}\nconsole.log("IsArray:", Array.isArray(loadArray('{"not":"array"}')));`,
          },
          checks: [
            { kind: "js-log-includes", label: "Rejects non-array JSON -> true", includes: "IsArray: true" },
          ],
        },
      ],
      pitfall: {
        wrong: `JSON.parse(localStorage.getItem("key")); // crashes if corrupted!`,
        right: `try { return JSON.parse(raw || "[]"); } catch { return []; }`,
        reason: "Unguarded `JSON.parse` crashes the entire app on invalid strings.",
      },
      keyTakeaways: [
        "Always pair `JSON.stringify` with `try/catch` + `JSON.parse`.",
      ],
    },
  ],
  quiz: [
    {
      id: "p2-q1",
      question: "Why should functions return `[...list, item]` instead of calling `list.push(item)`?",
      options: [
        "`push()` only works on numbers",
        "Returning a new array avoids mutating the caller's original data",
        "`[...list]` converts the array into JSON",
      ],
      correctIndex: 1,
      explanation:
        "Immutability keeps state predictable and prevents hidden side effects across components.",
    },
    {
      id: "p2-q2",
      question: "What happens if you forget `return acc` inside `array.reduce(...)`?",
      options: [
        "JavaScript automatically returns `acc`",
        "`acc` becomes `undefined` on the next iteration",
        "The array is reversed",
      ],
      correctIndex: 1,
      explanation:
        "Every iteration of `.reduce()` passes the callback's return value as the next `acc`.",
    },
    {
      id: "p2-q3",
      question: "How must you store an array of objects in `localStorage`?",
      options: [
        "Pass the array directly to `localStorage.setItem`",
        "Convert it to a JSON string with `JSON.stringify(arr)`",
        "Convert it with `arr.toString()`",
      ],
      correctIndex: 1,
      explanation:
        "`localStorage` values are always strings; `JSON.stringify` preserves full object structure.",
    },
  ],
  playground: {
    title: "ES6+ JavaScript Sandbox",
    prompt: "Practice JavaScript tasks here and verify them live in Node.",
    language: "javascript",
    mode: "js",
    starterFiles: {
      "app.js": `const transactions = [\n  { title: "Salary", amount: 3000, type: "income" },\n  { title: "Rent", amount: 1100, type: "expense" },\n];\nconsole.log("Loaded", transactions.length, "transactions");`,
    },
  },
};
