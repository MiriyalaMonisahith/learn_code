import type { ProjectDefinition } from "@/types/curriculum";

export const project1: ProjectDefinition = {
  id: 1,
  slug: "portfolio-landing-page",
  title: "Personal Portfolio & Responsive Landing Page",
  shortTitle: "Portfolio Landing Page",
  stackLabel: "HTML5 & CSS3",
  description:
    "Build a clean, accessible developer portfolio from scratch while mastering semantic HTML5 landmarks, forms, the CSS Box Model, Flexbox, CSS Grid, and responsive media queries.",
  concepts: [
    "Semantic HTML5 (<header>, <main>, <section>, <footer>)",
    "Accessible Forms (<label for>, required, input types)",
    "CSS Box Model & Flexbox Navigation",
    "CSS Grid & Responsive Media Queries",
  ],
  steps: [
    {
      id: "p1-s1",
      projectId: 1,
      stepNumber: 1,
      title: "Semantic Page Skeleton & Contact Form",
      summary:
        "Structure your portfolio with semantic HTML5 landmarks and an accessible contact form.",
      sandbox: "dom",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Screen readers, search engines, and fellow developers rely on semantic HTML tags like <header>, <main>, <section>, and <footer> instead of generic <div> soup. Accessible forms pair every <input> with a <label for='...'> so clicking the label focuses the input.",
        how: [
          "Wrap the top area in a <header> containing a primary <h1> heading with your name or title.",
          "Place your main page content inside a <main> element with a <section id='contact'>.",
          "Inside <form id='contact-form'>, include labeled inputs for name (type='text'), email (type='email', required), a <textarea id='message'>, and a submit <button type='submit'>.",
          "Add a <footer> at the bottom of the page.",
        ],
        syntaxSnippet: `<header>
  <h1>Alex Rivera</h1>
</header>
<main>
  <section id="contact">
    <form id="contact-form">
      <label for="name">Name</label>
      <input id="name" type="text" required />
      <label for="email">Email</label>
      <input id="email" type="email" required />
      <label for="message">Message</label>
      <textarea id="message" required></textarea>
      <button type="submit">Send Message</button>
    </form>
  </section>
</main>
<footer>© 2026 Alex Rivera</footer>`,
        syntaxLanguage: "html",
      },
      hints: [
        "Make sure <label for='email'> matches the id='email' on the email <input>.",
        "The email input needs type='email' and the required attribute for native browser validation.",
        "Remember to include <header>, <main>, and <footer> tags directly inside <body>.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
      ],
      starterCode: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Developer Portfolio</title>
</head>
<body>
  <!-- TODO: Replace generic divs with semantic <header>, <main>, <section id="contact">, and <footer> -->
  <div class="top">
    <h2>My Portfolio</h2>
  </div>

  <div class="content">
    <p>Welcome to my site. Add an accessible contact form below!</p>
  </div>
</body>
</html>`,
        "styles.css": `body {
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #e2e8f0;
  margin: 0;
  padding: 24px;
  line-height: 1.6;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 420px;
}

input, textarea {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #334155;
  background: #1e293b;
  color: #f8fafc;
}

button {
  padding: 10px 16px;
  border-radius: 6px;
  border: none;
  background: #38bdf8;
  color: #0f172a;
  font-weight: 600;
  cursor: pointer;
}`,
      },
      referenceSolution: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Alex Rivera — Portfolio</title>
</head>
<body>
  <header>
    <h1>Alex Rivera</h1>
    <p>Full-Stack Developer</p>
  </header>

  <main>
    <section id="about">
      <h2>About Me</h2>
      <p>Building fast, accessible web applications.</p>
    </section>

    <section id="contact">
      <h2>Contact Me</h2>
      <form id="contact-form">
        <label for="name">Name</label>
        <input id="name" name="name" type="text" required />

        <label for="email">Email</label>
        <input id="email" name="email" type="email" required />

        <label for="message">Message</label>
        <textarea id="message" name="message" rows="3" required></textarea>

        <button type="submit">Send Message</button>
      </form>
    </section>
  </main>

  <footer>
    <p>© 2026 Alex Rivera</p>
  </footer>
</body>
</html>`,
        "styles.css": `body {
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #e2e8f0;
  margin: 0;
  padding: 24px;
  line-height: 1.6;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-width: 420px;
}

input, textarea {
  padding: 10px;
  border-radius: 6px;
  border: 1px solid #334155;
  background: #1e293b;
  color: #f8fafc;
}

button {
  padding: 10px 16px;
  border-radius: 6px;
  border: none;
  background: #38bdf8;
  color: #0f172a;
  font-weight: 600;
  cursor: pointer;
}`,
      },
      domTests: [
        {
          id: "p1-s1-t1",
          label: "Page uses semantic <header>, <main>, and <footer> landmarks",
          fn: (ctx) => {
            const ok =
              ctx.exists("header") &&
              ctx.exists("main") &&
              ctx.exists("footer");
            return ctx.expect(
              ok,
              "<header>, <main>, and <footer> present",
              `header:${ctx.exists("header")}, main:${ctx.exists("main")}, footer:${ctx.exists("footer")}`
            );
          },
        },
        {
          id: "p1-s1-t2",
          label: "Header contains a non-empty <h1> title",
          fn: (ctx) => {
            const title = ctx.text("header h1");
            return ctx.expect(
              title.length > 0,
              "Non-empty text inside header h1",
              title || "(missing)"
            );
          },
        },
        {
          id: "p1-s1-t3",
          label: "Accessible contact form has labeled name, required email, and message fields",
          fn: (ctx) => {
            const form = ctx.query("main form");
            const emailInput = ctx.query("form input[type='email']");
            const nameInput = ctx.query("form input[type='text']");
            const textarea = ctx.query("form textarea");
            const emailId = emailInput ? emailInput.getAttribute("id") : "";
            const hasEmailLabel = emailId
              ? ctx.exists(`label[for='${emailId}']`)
              : false;
            const isReq = emailInput ? emailInput.hasAttribute("required") : false;
            const ok = Boolean(
              form && emailInput && nameInput && textarea && hasEmailLabel && isReq
            );
            return ctx.expect(
              ok,
              "form with text input, required email input + matching label, and textarea",
              `form:${Boolean(form)}, email:${Boolean(emailInput)}, label:${hasEmailLabel}, required:${isReq}, textarea:${Boolean(textarea)}`
            );
          },
        },
        {
          id: "p1-s1-t4",
          label: "Contact form includes a submit button",
          fn: (ctx) => {
            const btn = ctx.query("form button[type='submit'], form input[type='submit']");
            return ctx.expect(
              Boolean(btn),
              "Submit button inside form",
              btn ? btn.tagName.toLowerCase() : "missing"
            );
          },
        },
      ],
    },
    {
      id: "p1-s2",
      projectId: 1,
      stepNumber: 2,
      title: "Flexbox Navigation Bar & Box Model",
      summary:
        "Style a horizontal Flexbox navigation bar with clean spacing and consistent box-sizing.",
      sandbox: "dom",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Flexbox makes 1-dimensional layouts (like navigation bars) effortless. Setting box-sizing: border-box ensures padding and borders are included inside an element's width instead of unexpectedly expanding it.",
        how: [
          "Apply box-sizing: border-box globally using the universal * selector.",
          "Turn <nav class='navbar'> into a Flex container with display: flex, justify-content: space-between, and align-items: center.",
          "Make the <ul class='nav-links'> a horizontal row using display: flex, list-style: none, and a gap of at least 16px.",
          "Give .navbar horizontal and vertical padding so links have breathing room.",
        ],
        syntaxSnippet: `* {
  box-sizing: border-box;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 20px;
  margin: 0;
  padding: 0;
}`,
        syntaxLanguage: "css",
      },
      hints: [
        "Check that .navbar has display: flex and justify-content: space-between.",
        "Make sure .nav-links also has display: flex so the <li> items sit side by side.",
        "Add * { box-sizing: border-box; } at the top of styles.css.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
      ],
      starterCode: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Alex Rivera — Portfolio</title>
</head>
<body>
  <header>
    <nav class="navbar">
      <a class="brand" href="#top">Alex.dev</a>
      <ul class="nav-links">
        <li><a href="#projects">Projects</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="hero">
      <h1>Full-Stack Developer</h1>
      <p>Designing clean interfaces and reliable APIs.</p>
    </section>
  </main>
</body>
</html>`,
        "styles.css": `/* TODO: Add universal box-sizing: border-box */
body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

/* TODO: Turn .navbar into a Flexbox row with space-between and padding */
.navbar {
  background: #1e293b;
  border-bottom: 1px solid #334155;
}

.brand {
  font-weight: 700;
  color: #38bdf8;
  text-decoration: none;
}

/* TODO: Arrange .nav-links horizontally with Flexbox and gap */
.nav-links {
  margin: 0;
  padding: 0;
}

.nav-links a {
  color: #cbd5e1;
  text-decoration: none;
}

.hero {
  padding: 48px 24px;
}`,
      },
      referenceSolution: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Alex Rivera — Portfolio</title>
</head>
<body>
  <header>
    <nav class="navbar">
      <a class="brand" href="#top">Alex.dev</a>
      <ul class="nav-links">
        <li><a href="#projects">Projects</a></li>
        <li><a href="#about">About</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section class="hero">
      <h1>Full-Stack Developer</h1>
      <p>Designing clean interfaces and reliable APIs.</p>
    </section>
  </main>
</body>
</html>`,
        "styles.css": `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #1e293b;
  border-bottom: 1px solid #334155;
}

.brand {
  font-weight: 700;
  color: #38bdf8;
  text-decoration: none;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 20px;
  margin: 0;
  padding: 0;
}

.nav-links a {
  color: #cbd5e1;
  text-decoration: none;
}

.hero {
  padding: 48px 24px;
}`,
      },
      domTests: [
        {
          id: "p1-s2-t1",
          label: "Global box-sizing is set to border-box",
          fn: (ctx) => {
            const box = ctx.style(".navbar", "boxSizing");
            return ctx.expect(
              box === "border-box",
              "border-box",
              box || "(unset)"
            );
          },
        },
        {
          id: "p1-s2-t2",
          label: ".navbar uses Flexbox with space-between and center alignment",
          fn: (ctx) => {
            const d = ctx.style(".navbar", "display");
            const jc = ctx.style(".navbar", "justifyContent");
            const ai = ctx.style(".navbar", "alignItems");
            const ok = d === "flex" && jc === "space-between" && ai === "center";
            return ctx.expect(
              ok,
              "display:flex, justify-content:space-between, align-items:center",
              `display:${d}, justify-content:${jc}, align-items:${ai}`
            );
          },
        },
        {
          id: "p1-s2-t3",
          label: ".nav-links displays horizontally with list bullets removed and gap",
          fn: (ctx) => {
            const d = ctx.style(".nav-links", "display");
            const ls = ctx.style(".nav-links", "listStyleType") || ctx.style(".nav-links", "listStyle");
            const gap = ctx.style(".nav-links", "gap");
            const hasGap = Boolean(gap && gap !== "normal" && gap !== "0px");
            const ok = d === "flex" && /none/.test(ls) && hasGap;
            return ctx.expect(
              ok,
              "display:flex, list-style:none, non-zero gap",
              `display:${d}, list-style:${ls}, gap:${gap}`
            );
          },
        },
      ],
    },
    {
      id: "p1-s3",
      projectId: 1,
      stepNumber: 3,
      title: "Responsive CSS Grid Project Cards",
      summary:
        "Arrange portfolio project cards into a multi-column CSS Grid with consistent card spacing.",
      sandbox: "dom",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "CSS Grid excels at 2-dimensional layouts like card galleries. With repeat(3, 1fr) or repeat(auto-fit, minmax(220px, 1fr)), every card automatically gets equal width and clean gutters via gap.",
        how: [
          "Ensure <section id='projects'> contains a .projects-grid container with at least 3 .project-card elements.",
          "Set display: grid on .projects-grid.",
          "Define multi-column tracks with grid-template-columns: repeat(3, 1fr) (or repeat(auto-fit, minmax(220px, 1fr))).",
          "Add gap: 20px and style .project-card with padding and border-radius.",
        ],
        syntaxSnippet: `.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
}

.project-card {
  padding: 20px;
  border-radius: 10px;
  background: #1e293b;
}`,
        syntaxLanguage: "css",
      },
      hints: [
        "Create at least 3 <article class='project-card'> elements inside .projects-grid.",
        "On .projects-grid, set display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;.",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
      ],
      starterCode: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Portfolio Projects</title>
</head>
<body>
  <main>
    <section id="projects">
      <h2>Featured Projects</h2>
      <div class="projects-grid">
        <article class="project-card">
          <h3>Expense Tracker</h3>
          <p>Budget analytics with localStorage.</p>
        </article>
        <article class="project-card">
          <h3>Weather Explorer</h3>
          <p>Async fetch + TypeScript UI.</p>
        </article>
        <!-- TODO: Add a 3rd .project-card -->
      </div>
    </section>
  </main>
</body>
</html>`,
        "styles.css": `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

/* TODO: Make .projects-grid a multi-column CSS Grid with gap */
.projects-grid {
  margin-top: 16px;
}

/* TODO: Add padding and border-radius to .project-card */
.project-card {
  background: #1e293b;
  border: 1px solid #334155;
}`,
      },
      referenceSolution: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Portfolio Projects</title>
</head>
<body>
  <main>
    <section id="projects">
      <h2>Featured Projects</h2>
      <div class="projects-grid">
        <article class="project-card">
          <h3>Expense Tracker</h3>
          <p>Budget analytics with localStorage.</p>
        </article>
        <article class="project-card">
          <h3>Weather Explorer</h3>
          <p>Async fetch + TypeScript UI.</p>
        </article>
        <article class="project-card">
          <h3>Task API</h3>
          <p>RESTful Express service with auth middleware.</p>
        </article>
      </div>
    </section>
  </main>
</body>
</html>`,
        "styles.css": `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 24px;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  margin-top: 16px;
}

.project-card {
  background: #1e293b;
  border: 1px solid #334155;
  padding: 20px;
  border-radius: 10px;
}`,
      },
      domTests: [
        {
          id: "p1-s3-t1",
          label: "At least 3 .project-card elements exist inside .projects-grid",
          fn: (ctx) => {
            const n = ctx.count(".projects-grid .project-card");
            return ctx.expect(n >= 3, ">= 3 project cards", `${n} card(s)`);
          },
        },
        {
          id: "p1-s3-t2",
          label: ".projects-grid uses display: grid with multi-column tracks and gap",
          fn: (ctx) => {
            ctx.setViewport(1024);
            const d = ctx.style(".projects-grid", "display");
            const cols = ctx.style(".projects-grid", "gridTemplateColumns").trim();
            const gap = ctx.style(".projects-grid", "gap");
            const isMulti =
              /repeat\s*\(\s*(?:[2-9]|auto-fit|auto-fill)/i.test(cols) ||
              cols.split(/\s+/).filter(Boolean).length >= 2;
            const hasGap = Boolean(gap && gap !== "normal" && gap !== "0px");
            const ok = d === "grid" && isMulti && hasGap;
            return ctx.expect(
              ok,
              "display:grid, >=2 columns, non-zero gap",
              `display:${d}, columns:${cols || "(none)"}, gap:${gap || "(none)"}`
            );
          },
        },
        {
          id: "p1-s3-t3",
          label: ".project-card has padding and rounded corners",
          fn: (ctx) => {
            const pad = ctx.style(".project-card", "padding");
            const rad = ctx.style(".project-card", "borderRadius");
            const hasPad = Boolean(pad && pad !== "0px");
            const hasRad = Boolean(rad && rad !== "0px");
            return ctx.expect(
              hasPad && hasRad,
              "non-zero padding and border-radius",
              `padding:${pad || "0px"}, border-radius:${rad || "0px"}`
            );
          },
        },
      ],
    },
    {
      id: "p1-s4",
      projectId: 1,
      stepNumber: 4,
      title: "Mobile Breakpoint Styling",
      summary:
        "Use @media queries so your navbar and project grid stack cleanly on mobile screens.",
      sandbox: "dom",
      defaultPreviewTab: "preview",
      conceptGuide: {
        why: "Desktop layouts break on phones unless you adapt them with CSS media queries. A breakpoint like @media (max-width: 768px) overrides desktop grid/flex rules when the viewport narrows.",
        how: [
          "Keep your desktop styles: .navbar as flex-direction: row and .projects-grid as 3 columns.",
          "Add @media (max-width: 768px) at the bottom of styles.css.",
          "Inside the media query, switch .navbar to flex-direction: column so brand and links stack neatly.",
          "Inside the media query, set .projects-grid to grid-template-columns: 1fr for single-column cards.",
        ],
        syntaxSnippet: `@media (max-width: 768px) {
  .navbar {
    flex-direction: column;
    gap: 12px;
  }

  .projects-grid {
    grid-template-columns: 1fr;
  }
}`,
        syntaxLanguage: "css",
      },
      hints: [
        "Place @media (max-width: 768px) { ... } AFTER your desktop rules so the cascade overrides them on narrow viewports.",
        "Test both Desktop (1024px) and Mobile (375px) viewports in the preview toolbar!",
      ],
      files: [
        { name: "index.html", language: "html" },
        { name: "styles.css", language: "css" },
      ],
      starterCode: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Responsive Portfolio</title>
</head>
<body>
  <header>
    <nav class="navbar">
      <a class="brand" href="#top">Alex.dev</a>
      <ul class="nav-links">
        <li><a href="#projects">Projects</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section id="projects">
      <h2>Projects</h2>
      <div class="projects-grid">
        <article class="project-card"><h3>App 1</h3></article>
        <article class="project-card"><h3>App 2</h3></article>
        <article class="project-card"><h3>App 3</h3></article>
      </div>
    </section>
  </main>
</body>
</html>`,
        "styles.css": `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

.navbar {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #1e293b;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 16px;
  margin: 0;
  padding: 0;
}

.nav-links a, .brand {
  color: #f8fafc;
  text-decoration: none;
}

main {
  padding: 24px;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.project-card {
  background: #1e293b;
  padding: 18px;
  border-radius: 8px;
}

/* TODO: Add @media (max-width: 768px) to stack .navbar vertically and make .projects-grid 1 column */`,
      },
      referenceSolution: {
        "index.html": `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Responsive Portfolio</title>
</head>
<body>
  <header>
    <nav class="navbar">
      <a class="brand" href="#top">Alex.dev</a>
      <ul class="nav-links">
        <li><a href="#projects">Projects</a></li>
        <li><a href="#contact">Contact</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section id="projects">
      <h2>Projects</h2>
      <div class="projects-grid">
        <article class="project-card"><h3>App 1</h3></article>
        <article class="project-card"><h3>App 2</h3></article>
        <article class="project-card"><h3>App 3</h3></article>
      </div>
    </section>
  </main>
</body>
</html>`,
        "styles.css": `* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #0f172a;
  color: #f8fafc;
}

.navbar {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: #1e293b;
}

.nav-links {
  display: flex;
  list-style: none;
  gap: 16px;
  margin: 0;
  padding: 0;
}

.nav-links a, .brand {
  color: #f8fafc;
  text-decoration: none;
}

main {
  padding: 24px;
}

.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.project-card {
  background: #1e293b;
  padding: 18px;
  border-radius: 8px;
}

@media (max-width: 768px) {
  .navbar {
    flex-direction: column;
    gap: 12px;
  }

  .projects-grid {
    grid-template-columns: 1fr;
  }
}`,
      },
      domTests: [
        {
          id: "p1-s4-t1",
          label: "Desktop viewport (1024px) renders horizontal navbar and multi-column grid",
          fn: async (ctx) => {
            ctx.setViewport(1024);
            await ctx.wait(40);
            const navDir = ctx.style(".navbar", "flexDirection");
            const cols = ctx.style(".projects-grid", "gridTemplateColumns").trim();
            const isMulti =
              /repeat\s*\(\s*[2-9]/i.test(cols) ||
              cols.split(/\s+/).filter(Boolean).length >= 2;
            return ctx.expect(
              navDir === "row" && isMulti,
              "navbar row & multi-column grid at 1024px",
              `flex-direction:${navDir}, grid-template-columns:${cols}`
            );
          },
        },
        {
          id: "p1-s4-t2",
          label: "Mobile viewport (375px) stacks .navbar into flex-direction: column",
          fn: async (ctx) => {
            ctx.setViewport(375);
            await ctx.wait(40);
            const navDir = ctx.style(".navbar", "flexDirection");
            return ctx.expect(
              navDir === "column",
              "flex-direction: column at 375px",
              `flex-direction: ${navDir || "(none)"}`
            );
          },
        },
        {
          id: "p1-s4-t3",
          label: "Mobile viewport (375px) collapses .projects-grid to 1 column",
          fn: async (ctx) => {
            ctx.setViewport(375);
            await ctx.wait(40);
            const cols = ctx.style(".projects-grid", "gridTemplateColumns").trim();
            const isSingle =
              cols === "1fr" ||
              /^repeat\s*\(\s*1\b/i.test(cols) ||
              (cols.length > 0 &&
                cols !== "none" &&
                !/repeat/i.test(cols) &&
                cols.split(/\s+/).filter(Boolean).length === 1);
            ctx.setViewport(1024);
            return ctx.expect(
              isSingle,
              "single-column grid (1fr) at 375px",
              `grid-template-columns: ${cols || "(none)"}`
            );
          },
        },
      ],
    },
  ],
};
