import type { ProjectDefinition } from "@/types/curriculum";

const ECOMMERCE_SEED_SQL = `
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price REAL NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

INSERT INTO users (id, name, email) VALUES
  (1, 'Ada Lovelace', 'ada@lab.dev'),
  (2, 'Grace Hopper', 'grace@lab.dev'),
  (3, 'Linus Torvalds', 'linus@lab.dev');

INSERT INTO products (id, name, category, price, stock) VALUES
  (1, 'Mechanical Keyboard', 'Hardware', 140.00, 12),
  (2, 'USB-C Hub', 'Hardware', 45.00, 0),
  (3, '4K Monitor', 'Hardware', 399.00, 5),
  (4, 'SQL Mastery eBook', 'Books', 29.00, 50),
  (5, 'Standing Desk', 'Furniture', 520.00, 3);

INSERT INTO orders (id, user_id, product_id, quantity) VALUES
  (101, 1, 1, 2),
  (102, 2, 3, 1),
  (103, 1, 4, 3),
  (104, 3, 1, 1),
  (105, 2, 5, 1);
`;

export const project5: ProjectDefinition = {
  id: 5,
  slug: "ecommerce-sql-analytics",
  title: "E-Commerce Store & Analytics Engine",
  shortTitle: "E-Commerce SQL Analytics",
  stackLabel: "Relational SQL & SQLite",
  description:
    "Design normalized relational tables with primary/foreign keys and constraints, filter catalogs, join multi-table order histories, and aggregate revenue with GROUP BY & HAVING.",
  concepts: [
    "CREATE TABLE, PRIMARY KEY & FOREIGN KEY Constraints",
    "SELECT, WHERE, ORDER BY & LIMIT",
    "INNER JOIN & Multi-Table Relationships",
    "SUM(), COUNT(), GROUP BY & HAVING Analytics",
  ],
  steps: [
    {
      id: "p5-s1",
      projectId: 5,
      stepNumber: 1,
      title: "Designing users, products & orders Tables",
      summary:
        "Write DDL statements defining users, products, and orders with primary keys, UNIQUE, NOT NULL, CHECK, and FOREIGN KEY constraints.",
      sandbox: "sql",
      entryFile: "schema.sql",
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "Relational databases enforce data integrity at the storage layer. Foreign keys prevent orphan orders pointing to non-existent users, while `UNIQUE` and `CHECK` reject duplicate emails or negative prices.",
        how: [
          "Create `users` with `id INTEGER PRIMARY KEY AUTOINCREMENT`, `name TEXT NOT NULL`, and `email TEXT NOT NULL UNIQUE`.",
          "Create `products` with `id INTEGER PRIMARY KEY AUTOINCREMENT`, `name TEXT NOT NULL`, `price REAL NOT NULL CHECK (price > 0)`, and `stock INTEGER NOT NULL DEFAULT 0`.",
          "Create `orders` with `id INTEGER PRIMARY KEY AUTOINCREMENT`, `user_id INTEGER NOT NULL`, `product_id INTEGER NOT NULL`, `quantity INTEGER NOT NULL CHECK (quantity > 0)`, and `FOREIGN KEY` constraints referencing `users(id)` and `products(id)`.",
        ],
        syntaxSnippet: `CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);`,
        syntaxLanguage: "sql",
      },
      hints: [
        "Foreign keys must match the referenced column types (`users(id)` and `products(id)`).",
        "Remember `UNIQUE` on `users.email` and `CHECK (price > 0)` on `products.price`.",
      ],
      files: [{ name: "schema.sql", language: "sql" }],
      starterCode: {
        "schema.sql": `-- TODO: Define users, products, and orders tables with constraints
CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL
  -- Missing email with NOT NULL UNIQUE
);

-- TODO: Add products and orders tables`,
      },
      referenceSolution: {
        "schema.sql": `CREATE TABLE users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'General',
  price REAL NOT NULL CHECK (price > 0),
  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)
);

CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL CHECK (quantity > 0),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);`,
      },
      sqlTests: [
        {
          id: "p5-s1-t1",
          label: "Creates users, products, and orders tables",
          fn: (ctx) => {
            const tables = ctx.db.tables();
            const hasAll =
              tables.includes("users") &&
              tables.includes("products") &&
              tables.includes("orders");
            return ctx.expect(
              hasAll,
              "Tables: orders, products, users",
              tables.join(", ") || "(none)"
            );
          },
        },
        {
          id: "p5-s1-t2",
          label: "orders declares FOREIGN KEY constraints to users(id) and products(id)",
          fn: (ctx) => {
            const fks = ctx.db.foreignKeys("orders");
            const hasUserFk = fks.some(
              (f) => f.table === "users" && f.from === "user_id" && f.to === "id"
            );
            const hasProdFk = fks.some(
              (f) =>
                f.table === "products" && f.from === "product_id" && f.to === "id"
            );
            return ctx.expect(
              hasUserFk && hasProdFk,
              "FOREIGN KEYs for user_id -> users(id) and product_id -> products(id)",
              JSON.stringify(fks)
            );
          },
        },
        {
          id: "p5-s1-t3",
          label: "Constraints reject duplicate user email, price <= 0, and orphan orders",
          fn: (ctx) => {
            ctx.db.exec(
              "INSERT INTO users (name, email) VALUES ('Ada', 'ada@test.dev');"
            );
            ctx.db.exec(
              "INSERT INTO products (name, price, stock) VALUES ('Keyboard', 99.0, 5);"
            );
            const dupEmail = ctx.db.throwsSql(
              "INSERT INTO users (name, email) VALUES ('Ada 2', 'ada@test.dev');"
            );
            const badPrice = ctx.db.throwsSql(
              "INSERT INTO products (name, price, stock) VALUES ('Freebie', -5, 1);"
            );
            const badFk = ctx.db.throwsSql(
              "INSERT INTO orders (user_id, product_id, quantity) VALUES (999, 1, 1);"
            );
            const ok = dupEmail.threw && badPrice.threw && badFk.threw;
            return ctx.expect(
              ok,
              "All 3 invalid inserts rejected by constraints",
              `dupEmail:${dupEmail.threw}, badPrice:${badPrice.threw}, orphanFk:${badFk.threw}`
            );
          },
        },
      ],
    },
    {
      id: "p5-s2",
      projectId: 5,
      stepNumber: 2,
      title: "Filtering & Sorting Catalog Queries",
      summary:
        "Query in-stock Hardware products ordered from highest to lowest price.",
      sandbox: "sql",
      entryFile: "query.sql",
      seedSql: ECOMMERCE_SEED_SQL,
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "Catalog pages rarely show every row unsorted. Combining `WHERE` predicates with `ORDER BY` lets the database filter and sort efficiently before sending rows over the network.",
        how: [
          "Select columns `id, name, category, price, stock` from `products`.",
          "Filter with `WHERE category = 'Hardware' AND stock > 0`.",
          "Sort with `ORDER BY price DESC`.",
        ],
        syntaxSnippet: `SELECT id, name, category, price, stock
FROM products
WHERE category = 'Hardware' AND stock > 0
ORDER BY price DESC;`,
        syntaxLanguage: "sql",
      },
      hints: [
        "Watch out for the out-of-stock `'USB-C Hub'` (`stock = 0`)—it should be excluded by `stock > 0`.",
        "Return exact columns: `id, name, category, price, stock`.",
      ],
      files: [
        { name: "query.sql", language: "sql" },
        { name: "schema.sql", language: "sql", readOnly: true },
      ],
      starterCode: {
        "query.sql": `-- TODO: Select id, name, category, price, stock for in-stock Hardware products, highest price first
SELECT * FROM products;`,
        "schema.sql": ECOMMERCE_SEED_SQL.trim(),
      },
      referenceSolution: {
        "query.sql": `SELECT id, name, category, price, stock
FROM products
WHERE category = 'Hardware' AND stock > 0
ORDER BY price DESC;`,
        "schema.sql": ECOMMERCE_SEED_SQL.trim(),
      },
      sqlTests: [
        {
          id: "p5-s2-t1",
          label: "Returns exact columns [id, name, category, price, stock]",
          fn: (ctx) => {
            const expectedCols = ["id", "name", "category", "price", "stock"];
            return ctx.expect(
              ctx.deepEqual(ctx.userResult.columns, expectedCols),
              JSON.stringify(expectedCols),
              JSON.stringify(ctx.userResult.columns)
            );
          },
        },
        {
          id: "p5-s2-t2",
          label: "Filters to 2 in-stock Hardware items ordered by price DESC",
          fn: (ctx) => {
            const expected = [
              [3, "4K Monitor", "Hardware", 399, 5],
              [1, "Mechanical Keyboard", "Hardware", 140, 12],
            ];
            return ctx.expect(
              ctx.deepEqual(ctx.userResult.rows, expected),
              ctx.formatRows(expected),
              ctx.formatRows(ctx.userResult.rows)
            );
          },
        },
      ],
    },
    {
      id: "p5-s3",
      projectId: 5,
      stepNumber: 3,
      title: "Multi-Table JOIN for Customer Order History",
      summary:
        "Join orders, users, and products to produce a readable customer order history report.",
      sandbox: "sql",
      entryFile: "query.sql",
      seedSql: ECOMMERCE_SEED_SQL,
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "Normalized tables store `user_id` and `product_id` instead of duplicating names. `INNER JOIN` reconnects those tables at query time so you can display human-readable names and compute line totals.",
        how: [
          "Start from `orders o`.",
          "`INNER JOIN users u ON o.user_id = u.id` and `INNER JOIN products p ON o.product_id = p.id`.",
          "Select `o.id AS order_id, u.name AS customer_name, p.name AS product_name, o.quantity, (o.quantity * p.price) AS total_price`.",
          "Order by `o.id ASC`.",
        ],
        syntaxSnippet: `SELECT
  o.id AS order_id,
  u.name AS customer_name,
  p.name AS product_name,
  o.quantity,
  (o.quantity * p.price) AS total_price
FROM orders o
INNER JOIN users u ON o.user_id = u.id
INNER JOIN products p ON o.product_id = p.id
ORDER BY o.id ASC;`,
        syntaxLanguage: "sql",
      },
      hints: [
        "Alias your columns exactly: `order_id`, `customer_name`, `product_name`, `quantity`, `total_price`.",
        "Order results with `ORDER BY o.id ASC`.",
      ],
      files: [
        { name: "query.sql", language: "sql" },
        { name: "schema.sql", language: "sql", readOnly: true },
      ],
      starterCode: {
        "query.sql": `-- TODO: Join orders, users, and products to return:
-- order_id, customer_name, product_name, quantity, total_price ordered by order_id ASC
SELECT id FROM orders;`,
        "schema.sql": ECOMMERCE_SEED_SQL.trim(),
      },
      referenceSolution: {
        "query.sql": `SELECT
  o.id AS order_id,
  u.name AS customer_name,
  p.name AS product_name,
  o.quantity,
  (o.quantity * p.price) AS total_price
FROM orders o
INNER JOIN users u ON o.user_id = u.id
INNER JOIN products p ON o.product_id = p.id
ORDER BY o.id ASC;`,
        "schema.sql": ECOMMERCE_SEED_SQL.trim(),
      },
      sqlTests: [
        {
          id: "p5-s3-t1",
          label: "Returns columns [order_id, customer_name, product_name, quantity, total_price]",
          fn: (ctx) => {
            const expected = [
              "order_id",
              "customer_name",
              "product_name",
              "quantity",
              "total_price",
            ];
            return ctx.expect(
              ctx.deepEqual(ctx.userResult.columns, expected),
              JSON.stringify(expected),
              JSON.stringify(ctx.userResult.columns)
            );
          },
        },
        {
          id: "p5-s3-t2",
          label: "Joins all 5 orders with accurate customer names, product names, and totals",
          fn: (ctx) => {
            const expected = [
              [101, "Ada Lovelace", "Mechanical Keyboard", 2, 280],
              [102, "Grace Hopper", "4K Monitor", 1, 399],
              [103, "Ada Lovelace", "SQL Mastery eBook", 3, 87],
              [104, "Linus Torvalds", "Mechanical Keyboard", 1, 140],
              [105, "Grace Hopper", "Standing Desk", 1, 520],
            ];
            return ctx.expect(
              ctx.deepEqual(ctx.userResult.rows, expected),
              ctx.formatRows(expected),
              ctx.formatRows(ctx.userResult.rows)
            );
          },
        },
      ],
    },
    {
      id: "p5-s4",
      projectId: 5,
      stepNumber: 4,
      title: "Revenue & Top-Product Aggregations (GROUP BY / HAVING)",
      summary:
        "Aggregate total units sold and revenue per product, filtering high-revenue products with HAVING.",
      sandbox: "sql",
      entryFile: "query.sql",
      seedSql: ECOMMERCE_SEED_SQL,
      defaultPreviewTab: "inspector",
      conceptGuide: {
        why: "`WHERE` filters individual rows *before* grouping, whereas `HAVING` filters groups *after* `GROUP BY` and aggregate functions (`SUM`, `COUNT`) have been calculated.",
        how: [
          "Join `products p` with `orders o ON o.product_id = p.id`.",
          "Group by `p.id, p.name`.",
          "Compute `SUM(o.quantity) AS total_units` and `SUM(o.quantity * p.price) AS total_revenue`.",
          "Use `HAVING SUM(o.quantity * p.price) >= 200` and `ORDER BY total_revenue DESC`.",
        ],
        syntaxSnippet: `SELECT
  p.name AS product_name,
  SUM(o.quantity) AS total_units,
  SUM(o.quantity * p.price) AS total_revenue
FROM products p
INNER JOIN orders o ON o.product_id = p.id
GROUP BY p.id, p.name
HAVING SUM(o.quantity * p.price) >= 200
ORDER BY total_revenue DESC;`,
        syntaxLanguage: "sql",
      },
      hints: [
        "Mechanical Keyboard sold 2 + 1 = 3 units ($420), Standing Desk sold 1 unit ($520), 4K Monitor sold 1 unit ($399), and SQL Mastery eBook ($87) should be filtered out by HAVING >= 200.",
      ],
      files: [
        { name: "query.sql", language: "sql" },
        { name: "schema.sql", language: "sql", readOnly: true },
      ],
      starterCode: {
        "query.sql": `-- TODO: Return product_name, total_units, total_revenue
-- Group by product, keep total_revenue >= 200 with HAVING, order by total_revenue DESC
SELECT name FROM products;`,
        "schema.sql": ECOMMERCE_SEED_SQL.trim(),
      },
      referenceSolution: {
        "query.sql": `SELECT
  p.name AS product_name,
  SUM(o.quantity) AS total_units,
  SUM(o.quantity * p.price) AS total_revenue
FROM products p
INNER JOIN orders o ON o.product_id = p.id
GROUP BY p.id, p.name
HAVING SUM(o.quantity * p.price) >= 200
ORDER BY total_revenue DESC;`,
        "schema.sql": ECOMMERCE_SEED_SQL.trim(),
      },
      sqlTests: [
        {
          id: "p5-s4-t1",
          label: "Returns columns [product_name, total_units, total_revenue]",
          fn: (ctx) => {
            const expected = ["product_name", "total_units", "total_revenue"];
            return ctx.expect(
              ctx.deepEqual(ctx.userResult.columns, expected),
              JSON.stringify(expected),
              JSON.stringify(ctx.userResult.columns)
            );
          },
        },
        {
          id: "p5-s4-t2",
          label: "Aggregates revenue >= 200 ordered from highest to lowest",
          fn: (ctx) => {
            const expected = [
              ["Standing Desk", 1, 520],
              ["Mechanical Keyboard", 3, 420],
              ["4K Monitor", 1, 399],
            ];
            return ctx.expect(
              ctx.deepEqual(ctx.userResult.rows, expected),
              ctx.formatRows(expected),
              ctx.formatRows(ctx.userResult.rows)
            );
          },
        },
      ],
    },
  ],
};
