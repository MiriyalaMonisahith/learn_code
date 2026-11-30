import type { LanguagePrimer } from "@/types/curriculum";

export const primer5: LanguagePrimer = {
  projectId: 5,
  languages: [
    {
      name: "SQL (DDL & DML)",
      badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      role: "Schemas, Constraints, Filtering, JOINs & Aggregations",
    },
  ],
  headline: "Relational SQL & Database Design: From Zero to Mastery",
  tagline:
    "Learn SQL from your first `CREATE TABLE` through constraints, foreign keys, catalog queries, multi-table `INNER JOIN`s, and `GROUP BY` / `HAVING` revenue analytics.",
  estimatedMinutes: 55,
  modules: [
    {
      id: "p5-m1",
      title: "Tables, Primary Keys & Data Constraints (DDL)",
      languageTag: "SQL DDL",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "Relational databases organize data into tables. `CREATE TABLE` defines column types and strict rules (`PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `CHECK`) so bad data can never enter.",
      deepDive: [
        "Every table should have `id INTEGER PRIMARY KEY AUTOINCREMENT`.",
        "`UNIQUE` rejects duplicate emails and `CHECK (price > 0)` rejects zero or negative prices.",
      ],
      mentalModel:
        "Table = Strict Spreadsheet guarded by PRIMARY KEY + NOT NULL + UNIQUE + CHECK.",
      syntaxBreakdown: [
        { token: "INTEGER PRIMARY KEY AUTOINCREMENT", meaning: "Unique auto-generated row ID" },
        { token: "TEXT NOT NULL UNIQUE", meaning: "Required unique string column" },
        { token: "REAL CHECK (price > 0)", meaning: "Strictly positive decimal price" },
      ],
      codeExample: {
        title: "Constrained Products Table",
        language: "sql",
        code: `CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  price REAL NOT NULL CHECK (price > 0)
);`,
      },
      tasks: [
        {
          id: "p5-m1-t1",
          title: "Task 1: Create Constrained Users Table",
          difficulty: "Guided",
          prompt:
            "Create a `users` table (`id`, `name`, `email` with `NOT NULL UNIQUE`), insert `'Ada'` (`'ada@lab.dev'`), and `SELECT name, email FROM users;`.",
          hint: "Add `email TEXT NOT NULL UNIQUE` to `CREATE TABLE users`.",
          starterFiles: {
            "query.sql": `-- TODO: Create users table with id, name, email (NOT NULL UNIQUE), insert Ada, and SELECT\nCREATE TABLE users (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL\n);\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  email TEXT NOT NULL UNIQUE\n);\nINSERT INTO users (name, email) VALUES ('Ada', 'ada@lab.dev');\nSELECT name, email FROM users;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table users exists", table: "users" },
            { kind: "sql-columns", label: "Returns columns [name, email]", columns: ["name", "email"] },
            { kind: "sql-row-includes", label: "Includes Ada", value: "ada@lab.dev" },
          ],
        },
        {
          id: "p5-m1-t2",
          title: "Task 2: Products Table with CHECK Constraint",
          difficulty: "Practice",
          prompt:
            "Create `products` (`id`, `name`, `price` with `CHECK (price > 0)`), insert `'Keyboard'` (`140`), and `SELECT name, price FROM products;`.",
          hint: "Include `price REAL NOT NULL CHECK (price > 0)`.",
          starterFiles: {
            "query.sql": `-- TODO: Create products table, insert Keyboard ($140), and SELECT name, price\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE products (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  price REAL NOT NULL CHECK (price > 0)\n);\nINSERT INTO products (name, price) VALUES ('Keyboard', 140);\nSELECT name, price FROM products;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table products exists", table: "products" },
            { kind: "sql-columns", label: "Returns [name, price]", columns: ["name", "price"] },
            { kind: "sql-row-includes", label: "Contains Keyboard", value: "Keyboard" },
          ],
        },
        {
          id: "p5-m1-t3",
          title: "Task 3: Default Values & Multi-Row Seed",
          difficulty: "Apply",
          prompt:
            "Create `inventory` with `stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)`, insert `'Mouse'` (omitting `stock`) and `'Desk'` (`stock = 5`), and `SELECT name, stock FROM inventory;`.",
          hint: "Omit `stock` in the first `INSERT INTO inventory (name) VALUES ('Mouse');` to trigger `DEFAULT 0`.",
          starterFiles: {
            "query.sql": `-- TODO: Create inventory(id, name, stock DEFAULT 0), insert Mouse (default stock) and Desk (5), SELECT name, stock\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE inventory (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  name TEXT NOT NULL,\n  stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0)\n);\nINSERT INTO inventory (name) VALUES ('Mouse');\nINSERT INTO inventory (name, stock) VALUES ('Desk', 5);\nSELECT name, stock FROM inventory;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table inventory exists", table: "inventory" },
            { kind: "sql-columns", label: "Returns [name, stock]", columns: ["name", "stock"] },
            { kind: "sql-min-rows", label: "Has 2 rows", minRows: 2 },
          ],
        },
        {
          id: "p5-m1-t4",
          title: "Task 4: Multi-Column UNIQUE Constraint",
          difficulty: "Challenge",
          prompt:
            "Create `reviews` with `UNIQUE(user_id, product_id)` and `CHECK (rating BETWEEN 1 AND 5)`, insert 1 review (`rating = 5`), and `SELECT user_id, rating FROM reviews;`.",
          hint: "Add `UNIQUE(user_id, product_id)` at the bottom of `CREATE TABLE reviews`.",
          starterFiles: {
            "query.sql": `-- TODO: Create reviews table with rating CHECK (rating BETWEEN 1 AND 5) and UNIQUE(user_id, product_id)\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE reviews (\n  id INTEGER PRIMARY KEY AUTOINCREMENT,\n  user_id INTEGER NOT NULL,\n  product_id INTEGER NOT NULL,\n  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),\n  UNIQUE(user_id, product_id)\n);\nINSERT INTO reviews (user_id, product_id, rating) VALUES (1, 10, 5);\nSELECT user_id, rating FROM reviews;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table reviews exists", table: "reviews" },
            { kind: "sql-columns", label: "Returns [user_id, rating]", columns: ["user_id", "rating"] },
            { kind: "sql-min-rows", label: "Has 1 review row", minRows: 1 },
          ],
        },
      ],
      pitfall: {
        wrong: `CREATE TABLE users (id INTEGER, email TEXT);`,
        right: `CREATE TABLE users (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE);`,
        reason: "Without constraints, duplicate or empty records pollute your database.",
      },
      keyTakeaways: [
        "Enforce `NOT NULL`, `UNIQUE`, and `CHECK` directly in `CREATE TABLE`.",
      ],
    },
    {
      id: "p5-m2",
      title: "Relationships & Foreign Keys",
      languageTag: "SQL Relations",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "Store `user_id` and `product_id` in child tables and enforce referential integrity with `FOREIGN KEY` constraints.",
      deepDive: [
        "`FOREIGN KEY (user_id) REFERENCES users(id)` prevents orphan orders pointing to non-existent users.",
      ],
      mentalModel:
        "users(id) ←── orders(user_id, product_id) ──→ products(id)",
      syntaxBreakdown: [
        { token: "FOREIGN KEY (user_id) REFERENCES users(id)", meaning: "Links child row to an existing parent ID" },
      ],
      codeExample: {
        title: "Normalized Orders Table",
        language: "sql",
        code: `CREATE TABLE orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);`,
      },
      tasks: [
        {
          id: "p5-m2-t1",
          title: "Task 1: Link Books to Authors via Foreign Key",
          difficulty: "Guided",
          prompt:
            "Create `books` with `author_id INTEGER NOT NULL` and `FOREIGN KEY (author_id) REFERENCES authors(id)`, insert a book for author `1`, and `SELECT title FROM books;`.",
          hint: "Insert author `1` first, then insert into `books`.",
          starterFiles: {
            "query.sql": `CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO authors VALUES (1, 'Ada Lovelace');\n-- TODO: Create books table with FOREIGN KEY (author_id), insert 1 book, SELECT title FROM books\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nINSERT INTO authors VALUES (1, 'Ada Lovelace');\nCREATE TABLE books (\n  id INTEGER PRIMARY KEY,\n  author_id INTEGER NOT NULL,\n  title TEXT NOT NULL,\n  FOREIGN KEY (author_id) REFERENCES authors(id)\n);\nINSERT INTO books VALUES (1, 1, 'Analytical Engine Notes');\nSELECT title FROM books;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table books exists", table: "books" },
            { kind: "sql-min-rows", label: "At least 1 book inserted", minRows: 1 },
          ],
        },
        {
          id: "p5-m2-t2",
          title: "Task 2: Multi-Parent Orders Table",
          difficulty: "Practice",
          prompt:
            "Create `orders` referencing BOTH `users(id)` and `products(id)`, insert 1 order (`quantity = 2`), and select `id, quantity`.",
          hint: "Declare two `FOREIGN KEY` clauses inside `CREATE TABLE orders`.",
          starterFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO users VALUES (1, 'Grace');\nINSERT INTO products VALUES (1, 'Monitor');\n-- TODO: Create orders(id, user_id, product_id, quantity), insert 1 row, SELECT id, quantity\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO users VALUES (1, 'Grace');\nINSERT INTO products VALUES (1, 'Monitor');\nCREATE TABLE orders (\n  id INTEGER PRIMARY KEY,\n  user_id INTEGER NOT NULL,\n  product_id INTEGER NOT NULL,\n  quantity INTEGER NOT NULL CHECK (quantity > 0),\n  FOREIGN KEY (user_id) REFERENCES users(id),\n  FOREIGN KEY (product_id) REFERENCES products(id)\n);\nINSERT INTO orders VALUES (1, 1, 1, 2);\nSELECT id, quantity FROM orders;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table orders exists", table: "orders" },
            { kind: "sql-columns", label: "Returns [id, quantity]", columns: ["id", "quantity"] },
            { kind: "sql-min-rows", label: "1 order returned", minRows: 1 },
          ],
        },
        {
          id: "p5-m2-t3",
          title: "Task 3: Cascading Delete on Foreign Key",
          difficulty: "Apply",
          prompt:
            "Create `tasks` referencing `projects(id) ON DELETE CASCADE`, insert project `1` and task `'Setup'`, delete project `1`, and `SELECT COUNT(*) AS remaining_tasks FROM tasks;` (expect `0`).",
          hint: "Add `FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE`.",
          starterFiles: {
            "query.sql": `CREATE TABLE projects (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO projects VALUES (1, 'Lab');\n-- TODO: Create tasks with ON DELETE CASCADE, insert 1 task, DELETE project 1, SELECT COUNT(*) AS remaining_tasks FROM tasks\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE projects (id INTEGER PRIMARY KEY, name TEXT);\nINSERT INTO projects VALUES (1, 'Lab');\nCREATE TABLE tasks (\n  id INTEGER PRIMARY KEY,\n  project_id INTEGER NOT NULL,\n  title TEXT,\n  FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE\n);\nINSERT INTO tasks VALUES (1, 1, 'Setup');\nDELETE FROM projects WHERE id = 1;\nSELECT COUNT(*) AS remaining_tasks FROM tasks;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table tasks exists", table: "tasks" },
            { kind: "sql-columns", label: "Returns [remaining_tasks]", columns: ["remaining_tasks"] },
            { kind: "sql-row-includes", label: "Remaining count is 0 after cascade", value: "0" },
          ],
        },
        {
          id: "p5-m2-t4",
          title: "Task 4: Full 3-Table E-Commerce Schema",
          difficulty: "Challenge",
          prompt:
            "Create `users`, `products`, and `orders` (linking both FKs), insert 1 user, 1 product, and 1 order, then `SELECT o.id, o.quantity FROM orders o;`.",
          hint: "Insert into `users` and `products` before inserting into `orders`.",
          starterFiles: {
            "query.sql": `-- TODO: Define users, products, and orders with FKs, seed 1 row each, and SELECT o.id, o.quantity FROM orders o\n`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT NOT NULL);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, price REAL NOT NULL CHECK (price > 0));\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER NOT NULL, product_id INTEGER NOT NULL, quantity INTEGER NOT NULL CHECK (quantity > 0), FOREIGN KEY (user_id) REFERENCES users(id), FOREIGN KEY (product_id) REFERENCES products(id));\nINSERT INTO users VALUES (1, 'Ada');\nINSERT INTO products VALUES (1, 'Laptop', 1200);\nINSERT INTO orders VALUES (1, 1, 1, 3);\nSELECT o.id, o.quantity FROM orders o;`,
          },
          checks: [
            { kind: "sql-table-exists", label: "Table orders exists", table: "orders" },
            { kind: "sql-columns", label: "Returns [id, quantity]", columns: ["id", "quantity"] },
            { kind: "sql-row-includes", label: "Includes quantity 3", value: "3" },
          ],
        },
      ],
      pitfall: {
        wrong: `Storing customer_name on every order without foreign keys`,
        right: `Normalize into users, products, and orders linked by FOREIGN KEYs`,
        reason: "Duplicating names causes stale data when a user updates their info.",
      },
      keyTakeaways: [
        "Always declare `FOREIGN KEY` constraints for parent-child links.",
      ],
    },
    {
      id: "p5-m3",
      title: "Filtering (WHERE) & Sorting (ORDER BY)",
      languageTag: "SQL Query",
      tier: "Intermediate",
      durationMinutes: 10,
      summary:
        "Use `SELECT <columns>` to project fields, `WHERE` with `AND` to filter rows, and `ORDER BY ... DESC` to sort.",
      deepDive: [
        "Always list explicit columns (`SELECT id, name, price`) instead of `SELECT *`.",
      ],
      mentalModel:
        "FROM table → WHERE filter rows → SELECT columns → ORDER BY sort output.",
      syntaxBreakdown: [
        { token: "WHERE category = 'Hardware' AND stock > 0", meaning: "Filters rows matching both conditions" },
        { token: "ORDER BY price DESC", meaning: "Highest price first" },
      ],
      codeExample: {
        title: "Catalog Filter & Sort",
        language: "sql",
        code: `SELECT id, name, price FROM products WHERE stock > 0 ORDER BY price DESC;`,
      },
      tasks: [
        {
          id: "p5-m3-t1",
          title: "Task 1: Filter In-Stock Items",
          difficulty: "Guided",
          prompt:
            "Query `name, price` from `products` where `stock > 0`, ordered by `price DESC`.",
          hint: "Replace `SELECT * FROM products;` with `SELECT name, price FROM products WHERE stock > 0 ORDER BY price DESC;`.",
          starterFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL, stock INTEGER);\nINSERT INTO products VALUES (1, 'Keyboard', 140, 10), (2, 'Hub', 45, 0), (3, 'Monitor', 399, 4);\n-- TODO: Select name, price where stock > 0 ordered by price DESC\nSELECT * FROM products;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL, stock INTEGER);\nINSERT INTO products VALUES (1, 'Keyboard', 140, 10), (2, 'Hub', 45, 0), (3, 'Monitor', 399, 4);\nSELECT name, price FROM products WHERE stock > 0 ORDER BY price DESC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [name, price]", columns: ["name", "price"] },
            { kind: "sql-min-rows", label: "Excludes out-of-stock Hub (2 rows)", minRows: 2 },
            { kind: "sql-row-includes", label: "Includes Monitor", value: "Monitor" },
          ],
        },
        {
          id: "p5-m3-t2",
          title: "Task 2: Compound Category + Price Filter",
          difficulty: "Practice",
          prompt:
            "Select `name, category, price` where `category = 'Hardware' AND price >= 100`, ordered by `price ASC`.",
          hint: "Combine two predicates with `AND` inside `WHERE`.",
          starterFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);\nINSERT INTO products VALUES (1, 'Keyboard', 'Hardware', 140), (2, 'Cable', 'Hardware', 15), (3, 'Desk', 'Furniture', 500), (4, 'Monitor', 'Hardware', 399);\n-- TODO: Filter category = 'Hardware' AND price >= 100, ORDER BY price ASC\nSELECT name FROM products;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);\nINSERT INTO products VALUES (1, 'Keyboard', 'Hardware', 140), (2, 'Cable', 'Hardware', 15), (3, 'Desk', 'Furniture', 500), (4, 'Monitor', 'Hardware', 399);\nSELECT name, category, price FROM products WHERE category = 'Hardware' AND price >= 100 ORDER BY price ASC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [name, category, price]", columns: ["name", "category", "price"] },
            { kind: "sql-min-rows", label: "Returns 2 matching Hardware items", minRows: 2 },
          ],
        },
        {
          id: "p5-m3-t3",
          title: "Task 3: Top-N Pagination with LIMIT & OFFSET",
          difficulty: "Apply",
          prompt:
            "Select `name, price` ordered by `price DESC` returning ONLY the top 2 most expensive items using `LIMIT 2`.",
          hint: "Append `ORDER BY price DESC LIMIT 2`.",
          starterFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nINSERT INTO products VALUES (1, 'Pen', 5), (2, 'Monitor', 399), (3, 'Desk', 520), (4, 'Keyboard', 140);\n-- TODO: Select name, price top 2 by price DESC\nSELECT name, price FROM products;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nINSERT INTO products VALUES (1, 'Pen', 5), (2, 'Monitor', 399), (3, 'Desk', 520), (4, 'Keyboard', 140);\nSELECT name, price FROM products ORDER BY price DESC LIMIT 2;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [name, price]", columns: ["name", "price"] },
            { kind: "sql-min-rows", label: "Returns exactly 2 top items (LIMIT 2)", minRows: 2, maxRows: 2 },
            { kind: "sql-row-includes", label: "Includes Desk", value: "Desk" },
          ],
        },
        {
          id: "p5-m3-t4",
          title: "Task 4: Pattern Search with LIKE & BETWEEN",
          difficulty: "Challenge",
          prompt:
            "Select `name, price` where `name LIKE '%Pro%'` AND `price BETWEEN 50 AND 300`.",
          hint: "Use `WHERE name LIKE '%Pro%' AND price BETWEEN 50 AND 300`.",
          starterFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nINSERT INTO products VALUES (1, 'Mouse Pro', 80), (2, 'Desk Pro', 600), (3, 'Cable', 15);\n-- TODO: Filter LIKE '%Pro%' AND price BETWEEN 50 AND 300\nSELECT name, price FROM products;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nINSERT INTO products VALUES (1, 'Mouse Pro', 80), (2, 'Desk Pro', 600), (3, 'Cable', 15);\nSELECT name, price FROM products WHERE name LIKE '%Pro%' AND price BETWEEN 50 AND 300;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [name, price]", columns: ["name", "price"] },
            { kind: "sql-min-rows", label: "Matches exactly 1 product", minRows: 1, maxRows: 1 },
            { kind: "sql-row-includes", label: "Matches Mouse Pro", value: "Mouse Pro" },
          ],
        },
      ],
      pitfall: {
        wrong: `WHERE category = "Hardware"`,
        right: `WHERE category = 'Hardware'`,
        reason: "SQL uses single quotes `'...'` for string literals.",
      },
      keyTakeaways: [
        "Always list explicit columns and use single quotes for strings.",
      ],
    },
    {
      id: "p5-m4",
      title: "Multi-Table INNER JOIN & Calculated Columns",
      languageTag: "SQL JOIN",
      tier: "Intermediate",
      durationMinutes: 12,
      summary:
        "`INNER JOIN` reconnects normalized tables on matching foreign/primary keys so you can combine customer names, product names, and calculated totals.",
      deepDive: [
        "Give tables short aliases (`o`, `u`, `p`) and qualify shared column names (`o.id`) to prevent ambiguity errors.",
      ],
      mentalModel:
        "orders o + INNER JOIN users u ON o.user_id = u.id + INNER JOIN products p ON o.product_id = p.id",
      syntaxBreakdown: [
        { token: "INNER JOIN users u ON o.user_id = u.id", meaning: "Matches order to customer" },
        { token: "(o.quantity * p.price) AS total_price", meaning: "Computed line-item total" },
      ],
      codeExample: {
        title: "2-Table JOIN",
        language: "sql",
        code: `SELECT o.id, u.name FROM orders o INNER JOIN users u ON o.user_id = u.id;`,
      },
      tasks: [
        {
          id: "p5-m4-t1",
          title: "Task 1: Join Orders with Customer Names",
          difficulty: "Guided",
          prompt:
            "Join `orders o` with `users u` to return `order_id` (`o.id`), `customer_name` (`u.name`), and `quantity`.",
          hint: "`SELECT o.id AS order_id, u.name AS customer_name, o.quantity FROM orders o INNER JOIN users u ON o.user_id = u.id;`",
          starterFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Grace');\nINSERT INTO orders VALUES (101, 1, 2), (102, 2, 5);\n-- TODO: Join orders and users to return order_id, customer_name, quantity\nSELECT id FROM orders;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Grace');\nINSERT INTO orders VALUES (101, 1, 2), (102, 2, 5);\nSELECT o.id AS order_id, u.name AS customer_name, o.quantity FROM orders o INNER JOIN users u ON o.user_id = u.id ORDER BY o.id ASC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [order_id, customer_name, quantity]", columns: ["order_id", "customer_name", "quantity"] },
            { kind: "sql-row-includes", label: "Includes Ada", value: "Ada" },
          ],
        },
        {
          id: "p5-m4-t2",
          title: "Task 2: 3-Table JOIN with Line Total",
          difficulty: "Challenge",
          prompt:
            "Join `orders`, `users`, and `products` to return `order_id`, `customer_name`, `product_name`, and `(o.quantity * p.price) AS total_price`.",
          hint: "Chain two `INNER JOIN` clauses.",
          starterFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada');\nINSERT INTO products VALUES (1, 'Keyboard', 140);\nINSERT INTO orders VALUES (101, 1, 1, 2);\n-- TODO: 3-table JOIN returning order_id, customer_name, product_name, total_price\nSELECT id FROM orders;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada');\nINSERT INTO products VALUES (1, 'Keyboard', 140);\nINSERT INTO orders VALUES (101, 1, 1, 2);\nSELECT o.id AS order_id, u.name AS customer_name, p.name AS product_name, (o.quantity * p.price) AS total_price FROM orders o INNER JOIN users u ON o.user_id = u.id INNER JOIN products p ON o.product_id = p.id;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns 4 joined columns", columns: ["order_id", "customer_name", "product_name", "total_price"] },
            { kind: "sql-row-includes", label: "Computes total_price 280", value: "280" },
          ],
        },
        {
          id: "p5-m4-t3",
          title: "Task 3: LEFT JOIN to Include Users with Zero Orders",
          difficulty: "Apply",
          prompt:
            "Use `LEFT JOIN orders o ON o.user_id = u.id` from `users u` returning `u.name AS customer_name, COALESCE(o.quantity, 0) AS qty` so `'Linus'` appears with `0`.",
          hint: "`FROM users u LEFT JOIN orders o ON o.user_id = u.id`",
          starterFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Linus');\nINSERT INTO orders VALUES (101, 1, 2);\n-- TODO: LEFT JOIN so Linus appears with qty 0\nSELECT u.name AS customer_name, o.quantity AS qty FROM users u INNER JOIN orders o ON o.user_id = u.id;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Linus');\nINSERT INTO orders VALUES (101, 1, 2);\nSELECT u.name AS customer_name, COALESCE(o.quantity, 0) AS qty FROM users u LEFT JOIN orders o ON o.user_id = u.id ORDER BY u.id ASC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [customer_name, qty]", columns: ["customer_name", "qty"] },
            { kind: "sql-min-rows", label: "Includes both Ada and Linus (2 rows)", minRows: 2 },
            { kind: "sql-row-includes", label: "Includes Linus", value: "Linus" },
          ],
        },
        {
          id: "p5-m4-t4",
          title: "Task 4: Filtered 3-Table Customer Report",
          difficulty: "Challenge",
          prompt:
            "Join `orders`, `users`, and `products`, filtering with `WHERE u.name = 'Ada'` and returning `o.id AS order_id, p.name AS product_name, (o.quantity * p.price) AS total_price`.",
          hint: "Add `WHERE u.name = 'Ada'` after your two `INNER JOIN` clauses.",
          starterFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Grace');\nINSERT INTO products VALUES (1, 'Keyboard', 140), (2, 'Desk', 500);\nINSERT INTO orders VALUES (101, 1, 1, 2), (102, 2, 2, 1);\n-- TODO: Return Ada's orders only with order_id, product_name, total_price\nSELECT id FROM orders;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Grace');\nINSERT INTO products VALUES (1, 'Keyboard', 140), (2, 'Desk', 500);\nINSERT INTO orders VALUES (101, 1, 1, 2), (102, 2, 2, 1);\nSELECT o.id AS order_id, p.name AS product_name, (o.quantity * p.price) AS total_price FROM orders o INNER JOIN users u ON o.user_id = u.id INNER JOIN products p ON o.product_id = p.id WHERE u.name = 'Ada';`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [order_id, product_name, total_price]", columns: ["order_id", "product_name", "total_price"] },
            { kind: "sql-row-includes", label: "Includes Keyboard", value: "Keyboard" },
          ],
        },
      ],
      pitfall: {
        wrong: `SELECT id, name FROM orders INNER JOIN users ON user_id = id;`,
        right: `SELECT o.id, u.name FROM orders o INNER JOIN users u ON o.user_id = u.id;`,
        reason: "Qualifying shared columns (`o.id`, `u.id`) avoids ambiguous column errors.",
      },
      keyTakeaways: [
        "Use short table aliases (`o`, `u`, `p`) and qualify shared column names.",
      ],
    },
    {
      id: "p5-m5",
      title: "Analytics Aggregations: GROUP BY & HAVING",
      languageTag: "SQL Analytics",
      tier: "Mastery",
      durationMinutes: 12,
      summary:
        "Collapse rows into summary metrics with `SUM()`, `COUNT()`, and `GROUP BY`, then filter aggregated buckets with `HAVING`.",
      deepDive: [
        "`WHERE` runs before grouping; `HAVING` runs after `GROUP BY` and filters on aggregate values like `SUM(...) >= 200`.",
      ],
      mentalModel:
        "WHERE filters raw rows BEFORE grouping | HAVING filters groups AFTER GROUP BY.",
      syntaxBreakdown: [
        { token: "SUM(amount) AS total", meaning: "Sums values per group" },
        { token: "GROUP BY product_name", meaning: "Buckets rows by product" },
        { token: "HAVING SUM(amount) >= 200", meaning: "Filters summary buckets" },
      ],
      codeExample: {
        title: "GROUP BY + HAVING",
        language: "sql",
        code: `SELECT product_name, SUM(amount) AS total FROM sales GROUP BY product_name HAVING SUM(amount) >= 200;`,
      },
      tasks: [
        {
          id: "p5-m5-t1",
          title: "Task 1: Total Units & Revenue by Product",
          difficulty: "Guided",
          prompt:
            "Group `sales` by `product_name` returning `product_name`, `COUNT(*) AS orders_count`, and `SUM(amount) AS total_revenue`, ordered by `total_revenue DESC`.",
          hint: "`SELECT product_name, COUNT(*) AS orders_count, SUM(amount) AS total_revenue FROM sales GROUP BY product_name ORDER BY total_revenue DESC;`",
          starterFiles: {
            "query.sql": `CREATE TABLE sales (product_name TEXT, amount REAL);\nINSERT INTO sales VALUES ('Desk', 520), ('Cable', 20), ('Keyboard', 140), ('Keyboard', 140);\n-- TODO: Group by product_name returning product_name, orders_count, total_revenue\nSELECT * FROM sales;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE sales (product_name TEXT, amount REAL);\nINSERT INTO sales VALUES ('Desk', 520), ('Cable', 20), ('Keyboard', 140), ('Keyboard', 140);\nSELECT product_name, COUNT(*) AS orders_count, SUM(amount) AS total_revenue FROM sales GROUP BY product_name ORDER BY total_revenue DESC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [product_name, orders_count, total_revenue]", columns: ["product_name", "orders_count", "total_revenue"] },
            { kind: "sql-min-rows", label: "Groups into 3 products", minRows: 3 },
          ],
        },
        {
          id: "p5-m5-t2",
          title: "Task 2: Filter High-Revenue Groups with HAVING",
          difficulty: "Challenge",
          prompt:
            "Add `HAVING SUM(amount) >= 200` so low-revenue `'Cable'` (`20`) is excluded, returning `product_name, total_revenue`.",
          hint: "Place `HAVING SUM(amount) >= 200` right after `GROUP BY product_name`.",
          starterFiles: {
            "query.sql": `CREATE TABLE sales (product_name TEXT, amount REAL);\nINSERT INTO sales VALUES ('Desk', 520), ('Cable', 20), ('Keyboard', 140), ('Keyboard', 140);\n-- TODO: Return product_name, total_revenue where SUM(amount) >= 200\nSELECT product_name FROM sales;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE sales (product_name TEXT, amount REAL);\nINSERT INTO sales VALUES ('Desk', 520), ('Cable', 20), ('Keyboard', 140), ('Keyboard', 140);\nSELECT product_name, SUM(amount) AS total_revenue FROM sales GROUP BY product_name HAVING SUM(amount) >= 200 ORDER BY total_revenue DESC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [product_name, total_revenue]", columns: ["product_name", "total_revenue"] },
            { kind: "sql-min-rows", label: "Returns Desk & Keyboard (2 rows)", minRows: 2 },
            { kind: "sql-row-includes", label: "Includes Keyboard total 280", value: "280" },
          ],
        },
        {
          id: "p5-m5-t3",
          title: "Task 3: Customer Spend Leaderboard",
          difficulty: "Apply",
          prompt:
            "Join `users`, `orders`, and `products` to return `u.name AS customer_name, SUM(o.quantity * p.price) AS total_spent` grouped by `u.id, u.name` ordered by `total_spent DESC`.",
          hint: "Join all 3 tables, `GROUP BY u.id, u.name`, and `ORDER BY total_spent DESC`.",
          starterFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Grace');\nINSERT INTO products VALUES (1, 'Keyboard', 140), (2, 'Monitor', 399);\nINSERT INTO orders VALUES (1, 1, 1, 2), (2, 2, 2, 1);\n-- TODO: Customer spend leaderboard\nSELECT name FROM users;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT);\nCREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nCREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, product_id INTEGER, quantity INTEGER);\nINSERT INTO users VALUES (1, 'Ada'), (2, 'Grace');\nINSERT INTO products VALUES (1, 'Keyboard', 140), (2, 'Monitor', 399);\nINSERT INTO orders VALUES (1, 1, 1, 2), (2, 2, 2, 1);\nSELECT u.name AS customer_name, SUM(o.quantity * p.price) AS total_spent FROM users u INNER JOIN orders o ON o.user_id = u.id INNER JOIN products p ON o.product_id = p.id GROUP BY u.id, u.name ORDER BY total_spent DESC;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [customer_name, total_spent]", columns: ["customer_name", "total_spent"] },
            { kind: "sql-min-rows", label: "Returns 2 customers", minRows: 2 },
            { kind: "sql-row-includes", label: "Includes Grace 399", value: "399" },
          ],
        },
        {
          id: "p5-m5-t4",
          title: "Task 4: Combine WHERE + GROUP BY + HAVING",
          difficulty: "Challenge",
          prompt:
            "Filter orders to `quantity >= 2` with `WHERE`, group by `product_id`, and keep products with `SUM(quantity) >= 3` via `HAVING`, returning `product_id, SUM(quantity) AS total_qty`.",
          hint: "Put `WHERE quantity >= 2` BEFORE `GROUP BY product_id`, and `HAVING SUM(quantity) >= 3` AFTER.",
          starterFiles: {
            "query.sql": `CREATE TABLE orders (id INTEGER PRIMARY KEY, product_id INTEGER, quantity INTEGER);\nINSERT INTO orders VALUES (1, 10, 1), (2, 10, 2), (3, 10, 2), (4, 20, 2);\n-- TODO: WHERE quantity >= 2, GROUP BY product_id, HAVING SUM(quantity) >= 3\nSELECT product_id FROM orders;`,
          },
          solutionFiles: {
            "query.sql": `CREATE TABLE orders (id INTEGER PRIMARY KEY, product_id INTEGER, quantity INTEGER);\nINSERT INTO orders VALUES (1, 10, 1), (2, 10, 2), (3, 10, 2), (4, 20, 2);\nSELECT product_id, SUM(quantity) AS total_qty FROM orders WHERE quantity >= 2 GROUP BY product_id HAVING SUM(quantity) >= 3;`,
          },
          checks: [
            { kind: "sql-columns", label: "Returns [product_id, total_qty]", columns: ["product_id", "total_qty"] },
            { kind: "sql-row-includes", label: "Computes total_qty 4 for product 10", value: "4" },
          ],
        },
      ],
      pitfall: {
        wrong: `WHERE SUM(amount) >= 200`,
        right: `GROUP BY product_name HAVING SUM(amount) >= 200`,
        reason: "Aggregate functions cannot appear in `WHERE`.",
      },
      keyTakeaways: [
        "Use `HAVING` to filter grouped aggregates after `GROUP BY`.",
      ],
    },
  ],
  quiz: [
    {
      id: "p5-q1",
      question: "When should you use `HAVING` instead of `WHERE` in SQL?",
      options: [
        "When filtering on an aggregate function like `SUM(quantity) >= 2` after `GROUP BY`",
        "Whenever sorting with `ORDER BY`",
        "When creating a new table with `CREATE TABLE`",
      ],
      correctIndex: 0,
      explanation:
        "`WHERE` filters raw rows prior to grouping; `HAVING` filters grouped rows using aggregate calculations.",
    },
    {
      id: "p5-q2",
      question: "What does a `FOREIGN KEY (user_id) REFERENCES users(id)` constraint guarantee?",
      options: [
        "That `user_id` is automatically incremented",
        "That every `user_id` in `orders` must match an existing `id` in `users`",
        "That user names are unique",
      ],
      correctIndex: 1,
      explanation:
        "Foreign keys enforce referential integrity between child and parent tables.",
    },
    {
      id: "p5-q3",
      question: "Why do we write `o.id` instead of `id` when joining `orders` and `users`?",
      options: [
        "To prevent an 'ambiguous column name: id' error when both tables have an `id` column",
        "Because SQLite forbids columns named `id`",
        "To sort faster",
      ],
      correctIndex: 0,
      explanation:
        "Qualifying shared columns with table aliases removes ambiguity.",
    },
  ],
  playground: {
    title: "SQLite Live Query Sandbox",
    prompt: "Practice SQL tasks against a freshly seeded in-memory SQLite database.",
    language: "sql",
    mode: "sql",
    starterFiles: {
      "query.sql": `CREATE TABLE demo_items (id INTEGER PRIMARY KEY, name TEXT, price REAL);\nINSERT INTO demo_items (name, price) VALUES ('Keyboard', 140), ('Mouse', 60);\nSELECT name, price FROM demo_items WHERE price > 50 ORDER BY price DESC;`,
    },
  },
};
