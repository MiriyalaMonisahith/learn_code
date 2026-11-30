import type { LanguagePrimer } from "@/types/curriculum";

export const primer1: LanguagePrimer = {
  projectId: 1,
  languages: [
    {
      name: "HTML5",
      badgeClass: "bg-orange-500/15 text-orange-300 border-orange-500/30",
      role: "Document Structure, Semantics & Forms",
    },
    {
      name: "CSS3",
      badgeClass: "bg-sky-500/15 text-sky-300 border-sky-500/30",
      role: "Box Model, Flexbox, Grid & Responsive Breakpoints",
    },
  ],
  headline: "HTML5 & CSS3: From Absolute Zero to Responsive Mastery",
  tagline:
    "Take your time mastering how the web works from your very first HTML tag to responsive Flexbox, CSS Grid, and mobile media queries—then apply it in Project 1.",
  estimatedMinutes: 60,
  modules: [
    {
      id: "p1-m1",
      title: "Anatomy of an HTML Document & Elements",
      languageTag: "HTML5",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "Every web page starts as plain text wrapped in HTML tags. Tags tell the browser what each piece of content IS—a heading, paragraph, link, or list.",
      deepDive: [
        "An HTML element usually has an opening tag (`<h1>`), content (`Hello`), and a closing tag (`</h1>`). Some tags like `<input>` and `<meta>` are self-closing (void elements).",
        "Attributes live inside the opening tag (`href=\"#projects\"`, `id=\"about\"`) and give extra instructions or identifiers to that element.",
        "Every valid HTML5 page starts with `<!DOCTYPE html>`, followed by `<html>` containing `<head>` (metadata) and `<body>` (visible content).",
      ],
      mentalModel:
        "<!DOCTYPE html> → <html> → <head> (metadata) + <body> (visible tree of nested elements)",
      syntaxBreakdown: [
        { token: "<!DOCTYPE html>", meaning: "Tells the browser to use modern HTML5 standards" },
        { token: "<h1 id=\"title\">...</h1>", meaning: "Primary heading with an `id` attribute" },
        { token: "<a href=\"#work\">Work</a>", meaning: "Hyperlink jumping to `#work` or an external URL" },
        { token: "<ul><li>Item</li></ul>", meaning: "Unordered bulleted list with list item children" },
      ],
      codeExample: {
        title: "Minimal HTML5 Profile",
        language: "html",
        code: `<h1>Alex Rivera</h1>
<h2>Full-Stack Learner</h2>
<p>Building web interfaces from scratch.</p>
<ul>
  <li>HTML5</li>
  <li>CSS3</li>
</ul>
<a href="#contact">Contact Me</a>`,
      },
      tasks: [
        {
          id: "p1-m1-t1",
          title: "Task 1: Headings & Bio Paragraph",
          difficulty: "Guided",
          prompt:
            "Add an `<h2>` subheading with text `Skills` and a `<p>` paragraph introducing yourself below the `<h1>`.",
          hint: "Write `<h2>Skills</h2>` and `<p>Learning HTML from scratch.</p>`.",
          starterFiles: {
            "index.html": `<h1>Alex Rivera</h1>\n<!-- TODO: Add <h2>Skills</h2> and a <p> bio below -->\n`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; }`,
          },
          solutionFiles: {
            "index.html": `<h1>Alex Rivera</h1>\n<h2>Skills</h2>\n<p>Learning HTML5 and CSS3 from scratch.</p>`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; }`,
          },
          checks: [
            { kind: "dom-exists", label: "Contains an <h2> subheading", selector: "h2" },
            { kind: "dom-text", label: "<h2> mentions Skills", selector: "h2", includes: "Skills" },
            { kind: "dom-exists", label: "Contains a <p> paragraph", selector: "p" },
          ],
        },
        {
          id: "p1-m1-t2",
          title: "Task 2: Nested Skill List & Anchor Link",
          difficulty: "Challenge",
          prompt:
            "Build an unordered list `<ul>` with at least 3 `<li>` skill items AND an `<a href=\"#contact\">` link.",
          hint: "Create `<ul><li>HTML</li><li>CSS</li><li>JS</li></ul>` and `<a href=\"#contact\">Contact</a>`.",
          starterFiles: {
            "index.html": `<h2>My Stack</h2>\n<!-- TODO: Add <ul> with 3 <li> items and <a href="#contact"> -->\n`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; } a { color: #38bdf8; }`,
          },
          solutionFiles: {
            "index.html": `<h2>My Stack</h2>\n<ul>\n  <li>HTML5</li>\n  <li>CSS3</li>\n  <li>JavaScript</li>\n</ul>\n<a href="#contact">Go to Contact</a>`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; } a { color: #38bdf8; }`,
          },
          checks: [
            { kind: "dom-exists", label: "Contains <ul> with at least 3 <li> items", selector: "ul li", minCount: 3 },
            { kind: "dom-attr", label: "Anchor link points to #contact", selector: "a", attr: "href", equals: "#contact" },
          ],
        },
        {
          id: "p1-m1-t3",
          title: "Task 3: Ordered Steps & Strong Emphasis",
          difficulty: "Apply",
          prompt:
            "Create an ordered list `<ol>` with 3 `<li>` steps and highlight an important phrase using `<strong>` inside a `<p>`.",
          hint: "Use `<ol><li>Step 1</li>...</ol>` and `<p><strong>Note:</strong> ...</p>`.",
          starterFiles: {
            "index.html": `<h2>Learning Path</h2>\n<!-- TODO: Add <ol> with 3 <li> items and <p> containing <strong> -->\n`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          solutionFiles: {
            "index.html": `<h2>Learning Path</h2>\n<ol>\n  <li>HTML</li>\n  <li>CSS</li>\n  <li>JavaScript</li>\n</ol>\n<p><strong>Goal:</strong> Build real projects.</p>`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          checks: [
            { kind: "dom-exists", label: "Ordered list has at least 3 steps", selector: "ol li", minCount: 3 },
            { kind: "dom-exists", label: "Paragraph contains <strong> emphasis", selector: "p strong" },
          ],
        },
        {
          id: "p1-m1-t4",
          title: "Task 4: Profile Card with Image Alt & External Link",
          difficulty: "Challenge",
          prompt:
            "Build an `<article id=\"profile\">` containing an `<h1>`, an `<img src=\"avatar.png\" alt=\"Profile photo\" />`, and an external link `<a href=\"https://github.com\" target=\"_blank\">`.",
          hint: "Give `<article>` `id=\"profile\"` and set `alt` on `<img>` and `target=\"_blank\"` on `<a>`.",
          starterFiles: {
            "index.html": `<!-- TODO: Add article#profile with h1, img[alt], and a[target="_blank"] -->\n`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; } a { color: #38bdf8; }`,
          },
          solutionFiles: {
            "index.html": `<article id="profile">\n  <h1>Alex Rivera</h1>\n  <img src="avatar.png" alt="Profile photo" />\n  <p><a href="https://github.com" target="_blank">GitHub</a></p>\n</article>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; } a { color: #38bdf8; }`,
          },
          checks: [
            { kind: "dom-exists", label: "article#profile with h1 exists", selector: "article#profile h1" },
            { kind: "dom-attr", label: "Image has alt attribute", selector: "article#profile img", attr: "alt" },
            { kind: "dom-attr", label: "Link opens in new tab (_blank)", selector: "article#profile a", attr: "target", equals: "_blank" },
          ],
        },
      ],
      pitfall: {
        wrong: `<h1>Welcome<h2>Subtitle</h1></h2>`,
        right: `<h1>Welcome</h1><h2>Subtitle</h2>`,
        reason:
          "Tags must close in the exact reverse order they opened—never overlap opening and closing tags.",
      },
      keyTakeaways: [
        "HTML uses nested opening and closing tags to form a DOM tree.",
        "Attributes like `id`, `class`, and `href` configure element behavior and targeting.",
      ],
    },
    {
      id: "p1-m2",
      title: "Semantic HTML5 Landmarks & Accessible Forms",
      languageTag: "HTML5",
      tier: "Fundamentals",
      durationMinutes: 12,
      summary:
        "Semantic HTML replaces meaningless `<div>` containers with descriptive landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`) and accessible `<form>` controls.",
      deepDive: [
        "Screen readers use `<header>`, `<main>`, and `<footer>` to let visually impaired users jump directly to content.",
        "Inside forms, NEVER rely solely on `placeholder` text. Always connect `<label for=\"email\">` to `<input id=\"email\" type=\"email\" required />`.",
        "Using `type=\"email\"` and `required` gives instant native browser validation before any JavaScript runs.",
      ],
      mentalModel:
        "<header> (top) → <main> (<section> blocks) → <footer> (bottom) | <label for='x'> ↔ <input id='x'>",
      syntaxBreakdown: [
        { token: "<header> / <main> / <footer>", meaning: "Top-level semantic page landmarks" },
        { token: "<label for=\"email\">", meaning: "Accessible caption bound to the input with id='email'" },
        { token: "type=\"email\" required", meaning: "Enforces valid email format and non-empty submission" },
        { token: "<button type=\"submit\">", meaning: "Triggers form submission" },
      ],
      codeExample: {
        title: "Accessible Portfolio Contact Form",
        language: "html",
        code: `<header><h1>Alex Rivera</h1></header>
<main>
  <section id="contact">
    <form id="contact-form">
      <label for="email">Email</label>
      <input id="email" type="email" required />
      <button type="submit">Send</button>
    </form>
  </section>
</main>
<footer>© 2026 Alex Rivera</footer>`,
      },
      tasks: [
        {
          id: "p1-m2-t1",
          title: "Task 1: Semantic Landmarks Skeleton",
          difficulty: "Guided",
          prompt:
            "Replace the generic `<div>` tags with semantic `<header>`, `<main>`, and `<footer>` landmarks, keeping an `<h1>` inside `<header>`.",
          hint: "Wrap the title in `<header>`, main text in `<main>`, and copyright in `<footer>`.",
          starterFiles: {
            "index.html": `<div class="top"><h1>Portfolio</h1></div>\n<div class="middle"><p>Welcome!</p></div>\n<div class="bottom"><p>© 2026</p></div>`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          solutionFiles: {
            "index.html": `<header><h1>Portfolio</h1></header>\n<main><p>Welcome!</p></main>\n<footer><p>© 2026</p></footer>`,
            "styles.css": `body { margin: 0; padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          checks: [
            { kind: "dom-exists", label: "Has <header> with <h1>", selector: "header h1" },
            { kind: "dom-exists", label: "Has <main> landmark", selector: "main" },
            { kind: "dom-exists", label: "Has <footer> landmark", selector: "footer" },
          ],
        },
        {
          id: "p1-m2-t2",
          title: "Task 2: Accessible Labeled Form",
          difficulty: "Challenge",
          prompt:
            "Inside `<form>`, add a `<label for=\"email\">`, a required `<input id=\"email\" type=\"email\" required />`, a `<textarea id=\"msg\"></textarea>`, and a `<button type=\"submit\">`.",
          hint: "Match `for=\"email\"` on `<label>` with `id=\"email\"` on `<input>`.",
          starterFiles: {
            "index.html": `<form style="display:flex;flex-direction:column;gap:8px;max-width:300px">\n  <!-- TODO: Add label[for="email"], input#email[type="email"][required], textarea#msg, button[type="submit"] -->\n</form>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; } input, textarea { padding: 8px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #fff; } button { padding: 8px; background: #38bdf8; border: none; border-radius: 6px; font-weight: 700; }`,
          },
          solutionFiles: {
            "index.html": `<form style="display:flex;flex-direction:column;gap:8px;max-width:300px">\n  <label for="email">Email</label>\n  <input id="email" type="email" required />\n  <label for="msg">Message</label>\n  <textarea id="msg"></textarea>\n  <button type="submit">Send</button>\n</form>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; } input, textarea { padding: 8px; border-radius: 6px; border: 1px solid #334155; background: #1e293b; color: #fff; } button { padding: 8px; background: #38bdf8; border: none; border-radius: 6px; font-weight: 700; }`,
          },
          checks: [
            { kind: "dom-exists", label: "Label bound to #email", selector: "label[for='email']" },
            { kind: "dom-attr", label: "Email input has required attribute", selector: "input#email[type='email']", attr: "required" },
            { kind: "dom-exists", label: "Form has textarea and submit button", selector: "form textarea" },
            { kind: "dom-exists", label: "Form has submit button", selector: "form button[type='submit']" },
          ],
        },
        {
          id: "p1-m2-t3",
          title: "Task 3: Multi-Section Page with <nav> & <article>",
          difficulty: "Apply",
          prompt:
            "Inside `<header>`, add a `<nav>` with 2 links; inside `<main>`, add `<section id=\"work\">` containing 2 `<article>` cards.",
          hint: "Structure `<header><nav>...</nav></header>` and `<main><section id=\"work\"><article>...</article><article>...</article></section></main>`.",
          starterFiles: {
            "index.html": `<header>\n  <h1>Alex</h1>\n</header>\n<main>\n  <!-- TODO: Add section#work with 2 <article> elements -->\n</main>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          solutionFiles: {
            "index.html": `<header>\n  <h1>Alex</h1>\n  <nav><a href="#work">Work</a> <a href="#contact">Contact</a></nav>\n</header>\n<main>\n  <section id="work">\n    <article><h3>App 1</h3></article>\n    <article><h3>App 2</h3></article>\n  </section>\n</main>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          checks: [
            { kind: "dom-exists", label: "<nav> has at least 2 links", selector: "header nav a", minCount: 2 },
            { kind: "dom-exists", label: "section#work contains 2 articles", selector: "main section#work article", minCount: 2 },
          ],
        },
        {
          id: "p1-m2-t4",
          title: "Task 4: Select Dropdown & Checkbox Accessibility",
          difficulty: "Challenge",
          prompt:
            "Add a labeled `<select id=\"topic\">` with 2 `<option>` items and a required checkbox `<input id=\"agree\" type=\"checkbox\" required />` with `<label for=\"agree\">`.",
          hint: "Pair `<label for=\"topic\">` with `<select id=\"topic\">` and `<label for=\"agree\">` with `<input id=\"agree\" type=\"checkbox\" required />`.",
          starterFiles: {
            "index.html": `<form style="display:flex;flex-direction:column;gap:8px;max-width:300px">\n  <!-- TODO: Add labeled select#topic and required checkbox#agree -->\n</form>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          solutionFiles: {
            "index.html": `<form style="display:flex;flex-direction:column;gap:8px;max-width:300px">\n  <label for="topic">Topic</label>\n  <select id="topic"><option value="web">Web</option><option value="api">API</option></select>\n  <label for="agree"><input id="agree" type="checkbox" required /> Agree to terms</label>\n</form>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }`,
          },
          checks: [
            { kind: "dom-exists", label: "Label for #topic exists", selector: "label[for='topic']" },
            { kind: "dom-exists", label: "select#topic has >= 2 options", selector: "select#topic option", minCount: 2 },
            { kind: "dom-attr", label: "Required checkbox #agree exists", selector: "input#agree[type='checkbox']", attr: "required" },
          ],
        },
      ],
      pitfall: {
        wrong: `<div class="form"><input placeholder="Your email" /></div>`,
        right: `<form><label for="email">Email</label><input id="email" type="email" required /></form>`,
        reason:
          "Placeholders vanish as soon as typing begins and aren't exposed reliably to assistive tech.",
      },
      keyTakeaways: [
        "Always wrap main page content in `<main>` and bottom info in `<footer>`.",
        "Pair every form field with a matching `<label for=\"...\">`.",
      ],
    },
    {
      id: "p1-m3",
      title: "CSS Selectors, Cascade & The Box Model",
      languageTag: "CSS3",
      tier: "Fundamentals",
      durationMinutes: 10,
      summary:
        "CSS controls visual styling by matching selectors (`.class`, `#id`) and applying property-value rules. Every element renders as a 4-layer box: content, padding, border, and margin.",
      deepDive: [
        "By default (`content-box`), adding `padding: 20px` to a `width: 300px` box makes it 340px wide! Adding `* { box-sizing: border-box; }` forces padding and borders to stay *inside* the declared width.",
        "Specificity decides which rule wins when two rules target the same element: `#id` > `.class` > `tag`.",
      ],
      mentalModel:
        "[ Margin [ Border [ Padding [ Content ] ] ] ] — border-box keeps width predictable.",
      syntaxBreakdown: [
        { token: "* { box-sizing: border-box; }", meaning: "Includes padding & border inside declared width" },
        { token: "padding: 20px;", meaning: "Inner spacing between content and border" },
        { token: "border-radius: 12px;", meaning: "Rounds the corners of the element's border box" },
      ],
      codeExample: {
        title: "Predictable Box Model Card",
        language: "css",
        code: `* { box-sizing: border-box; }
.card {
  width: 280px;
  padding: 20px;
  border: 2px solid #38bdf8;
  border-radius: 12px;
}`,
      },
      tasks: [
        {
          id: "p1-m3-t1",
          title: "Task 1: Global Border-Box & Padding",
          difficulty: "Guided",
          prompt:
            "Add `* { box-sizing: border-box; }` and give `.box` at least `20px` of `padding`.",
          hint: "Put `* { box-sizing: border-box; }` at the top of `styles.css`.",
          starterFiles: {
            "index.html": `<div class="box">Box Model Demo</div>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.box {\n  width: 240px;\n  background: #1e293b;\n  border: 2px solid #38bdf8;\n}`,
          },
          solutionFiles: {
            "index.html": `<div class="box">Box Model Demo</div>`,
            "styles.css": `* { box-sizing: border-box; }\nbody { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.box {\n  width: 240px;\n  padding: 24px;\n  background: #1e293b;\n  border: 2px solid #38bdf8;\n}`,
          },
          checks: [
            { kind: "css-match", label: "box-sizing is border-box", selector: ".box", prop: "boxSizing", regex: "^border-box$" },
            { kind: "css-match", label: ".box has non-zero padding", selector: ".box", prop: "padding", regex: "^[1-9]" },
          ],
        },
        {
          id: "p1-m3-t2",
          title: "Task 2: Styled Badge Card",
          difficulty: "Practice",
          prompt:
            "Give `.badge-card` rounded corners (`border-radius: 12px`), a `border`, and `margin: 16px`.",
          hint: "Style `.badge-card` with `border-radius`, `border`, and `margin`.",
          starterFiles: {
            "index.html": `<div class="badge-card">Pro Card</div>`,
            "styles.css": `* { box-sizing: border-box; }\nbody { background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.badge-card {\n  padding: 18px;\n  background: #1e293b;\n  /* Add border-radius and margin */\n}`,
          },
          solutionFiles: {
            "index.html": `<div class="badge-card">Pro Card</div>`,
            "styles.css": `* { box-sizing: border-box; }\nbody { background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.badge-card {\n  padding: 18px;\n  margin: 16px;\n  border: 1px solid #38bdf8;\n  border-radius: 12px;\n  background: #1e293b;\n}`,
          },
          checks: [
            { kind: "css-match", label: "border-radius is set", selector: ".badge-card", prop: "borderRadius", regex: "^[1-9]" },
            { kind: "css-match", label: "margin is set", selector: ".badge-card", prop: "margin", regex: "^[1-9]" },
          ],
        },
        {
          id: "p1-m3-t3",
          title: "Task 3: Class vs ID Specificity",
          difficulty: "Apply",
          prompt:
            "Keep `.btn { background: #334155; }` and override only `#primary-btn` to `background: #38bdf8;` and `color: #0f172a;`.",
          hint: "Add `#primary-btn { background: #38bdf8; color: #0f172a; }` below `.btn`.",
          starterFiles: {
            "index.html": `<button class="btn">Secondary</button> <button id="primary-btn" class="btn">Primary</button>`,
            "styles.css": `body { padding: 20px; background: #0f172a; font-family: system-ui; }\n.btn { padding: 10px 16px; border: none; border-radius: 6px; background: #334155; color: #f8fafc; }\n/* TODO: Style #primary-btn */`,
          },
          solutionFiles: {
            "index.html": `<button class="btn">Secondary</button> <button id="primary-btn" class="btn">Primary</button>`,
            "styles.css": `body { padding: 20px; background: #0f172a; font-family: system-ui; }\n.btn { padding: 10px 16px; border: none; border-radius: 6px; background: #334155; color: #f8fafc; }\n#primary-btn { background: #38bdf8; color: #0f172a; }`,
          },
          checks: [
            { kind: "css-match", label: "#primary-btn overrides background", selector: "#primary-btn", prop: "background", regex: "#38bdf8|rgb\\(56" },
            { kind: "css-match", label: "#primary-btn sets dark text color", selector: "#primary-btn", prop: "color", regex: "#0f172a|rgb\\(15" },
          ],
        },
        {
          id: "p1-m3-t4",
          title: "Task 4: Centered Max-Width Container",
          difficulty: "Challenge",
          prompt:
            "Create a `.container` rule with `max-width: 640px`, `margin: 0 auto`, and `padding: 24px`.",
          hint: "Set `max-width: 640px; margin: 0 auto; padding: 24px;` on `.container`.",
          starterFiles: {
            "index.html": `<div class="container"><h2>Centered Content</h2></div>`,
            "styles.css": `* { box-sizing: border-box; }\nbody { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.container { background: #1e293b; }`,
          },
          solutionFiles: {
            "index.html": `<div class="container"><h2>Centered Content</h2></div>`,
            "styles.css": `* { box-sizing: border-box; }\nbody { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.container { max-width: 640px; margin: 0 auto; padding: 24px; background: #1e293b; }`,
          },
          checks: [
            { kind: "css-match", label: "max-width is 640px", selector: ".container", prop: "maxWidth", regex: "640px" },
            { kind: "css-match", label: "margin uses auto centering", selector: ".container", prop: "margin", regex: "auto" },
            { kind: "css-match", label: "padding is 24px", selector: ".container", prop: "padding", regex: "24px" },
          ],
        },
      ],
      pitfall: {
        wrong: `.box { width: 100%; padding: 24px; } /* overflows without border-box! */`,
        right: `* { box-sizing: border-box; } .box { width: 100%; padding: 24px; }`,
        reason:
          "Without `border-box`, 100% + 48px padding exceeds the parent container and causes horizontal scrollbars.",
      },
      keyTakeaways: [
        "Always start CSS files with `* { box-sizing: border-box; }`.",
      ],
    },
    {
      id: "p1-m4",
      title: "Flexbox: Mastering 1D Rows, Columns & Alignment",
      languageTag: "CSS3",
      tier: "Intermediate",
      durationMinutes: 10,
      summary:
        "Flexbox (`display: flex`) arranges child items along a single axis (row or column), making navigation bars, centered heroes, and button toolbars effortless.",
      deepDive: [
        "You put `display: flex` on the parent container (`.navbar`), and its direct children become flex items.",
        "`justify-content: space-between` pushes the first item left and last item right; `align-items: center` centers items vertically.",
      ],
      mentalModel:
        "flex-direction: row → Main Axis is Horizontal (justify-content) | Cross Axis is Vertical (align-items).",
      syntaxBreakdown: [
        { token: "display: flex;", meaning: "Turns container into a Flexbox layout context" },
        { token: "justify-content: space-between;", meaning: "Distributes extra space between items" },
        { token: "align-items: center;", meaning: "Vertically centers items in a row" },
        { token: "list-style: none; gap: 16px;", meaning: "Removes <ul> bullets and adds uniform spacing" },
      ],
      codeExample: {
        title: "Flexbox Navigation Bar",
        language: "css",
        code: `.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.nav-links {
  display: flex;
  list-style: none;
  gap: 20px;
}`,
      },
      tasks: [
        {
          id: "p1-m4-t1",
          title: "Task 1: Flexbox Navbar Container",
          difficulty: "Guided",
          prompt:
            "Style `.navbar` with `display: flex`, `justify-content: space-between`, and `align-items: center`.",
          hint: "Add those 3 properties inside `.navbar { ... }`.",
          starterFiles: {
            "index.html": `<nav class="navbar"><strong>Alex.dev</strong><span>Menu</span></nav>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.navbar { padding: 14px 20px; background: #1e293b; }`,
          },
          solutionFiles: {
            "index.html": `<nav class="navbar"><strong>Alex.dev</strong><span>Menu</span></nav>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.navbar { display: flex; justify-content: space-between; align-items: center; padding: 14px 20px; background: #1e293b; }`,
          },
          checks: [
            { kind: "css-match", label: ".navbar uses display: flex", selector: ".navbar", prop: "display", regex: "^flex$" },
            { kind: "css-match", label: "justify-content is space-between", selector: ".navbar", prop: "justifyContent", regex: "^space-between$" },
            { kind: "css-match", label: "align-items is center", selector: ".navbar", prop: "alignItems", regex: "^center$" },
          ],
        },
        {
          id: "p1-m4-t2",
          title: "Task 2: Horizontal Bullet-Free Nav Links",
          difficulty: "Practice",
          prompt:
            "Turn `.nav-links` into a horizontal flex list with `list-style: none` and `gap: 16px`.",
          hint: "Set `display: flex; list-style: none; gap: 16px;` on `.nav-links`.",
          starterFiles: {
            "index.html": `<ul class="nav-links"><li>Home</li><li>Projects</li><li>Contact</li></ul>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.nav-links { margin: 0; padding: 0; }`,
          },
          solutionFiles: {
            "index.html": `<ul class="nav-links"><li>Home</li><li>Projects</li><li>Contact</li></ul>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.nav-links { display: flex; list-style: none; gap: 16px; margin: 0; padding: 0; }`,
          },
          checks: [
            { kind: "css-match", label: ".nav-links uses display: flex", selector: ".nav-links", prop: "display", regex: "^flex$" },
            { kind: "css-match", label: "list-style removes bullets", selector: ".nav-links", prop: "listStyleType", regex: "^none$" },
            { kind: "css-match", label: "gap is set", selector: ".nav-links", prop: "gap", regex: "^[1-9]" },
          ],
        },
        {
          id: "p1-m4-t3",
          title: "Task 3: Centered Hero Banner",
          difficulty: "Apply",
          prompt:
            "Center `.hero` both horizontally and vertically using `display: flex`, `flex-direction: column`, `justify-content: center`, and `align-items: center`.",
          hint: "Add `min-height: 200px` and all 4 Flexbox properties to `.hero`.",
          starterFiles: {
            "index.html": `<section class="hero"><h1>Welcome</h1><p>Developer Lab</p></section>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.hero { min-height: 200px; background: #1e293b; }`,
          },
          solutionFiles: {
            "index.html": `<section class="hero"><h1>Welcome</h1><p>Developer Lab</p></section>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.hero { min-height: 200px; display: flex; flex-direction: column; justify-content: center; align-items: center; background: #1e293b; }`,
          },
          checks: [
            { kind: "css-match", label: ".hero is flex column", selector: ".hero", prop: "flexDirection", regex: "^column$" },
            { kind: "css-match", label: "justify-content is center", selector: ".hero", prop: "justifyContent", regex: "^center$" },
            { kind: "css-match", label: "align-items is center", selector: ".hero", prop: "alignItems", regex: "^center$" },
          ],
        },
        {
          id: "p1-m4-t4",
          title: "Task 4: Wrapping Tag Pills with flex-wrap",
          difficulty: "Challenge",
          prompt:
            "Make `.tags` wrap cleanly across lines with `display: flex`, `flex-wrap: wrap`, and `gap: 8px`.",
          hint: "Set `flex-wrap: wrap` on `.tags`.",
          starterFiles: {
            "index.html": `<div class="tags"><span class="tag">HTML5</span><span class="tag">CSS3</span><span class="tag">Flexbox</span><span class="tag">Grid</span></div>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.tags { max-width: 220px; }\n.tag { padding: 4px 10px; border-radius: 999px; background: #1e293b; border: 1px solid #38bdf8; }`,
          },
          solutionFiles: {
            "index.html": `<div class="tags"><span class="tag">HTML5</span><span class="tag">CSS3</span><span class="tag">Flexbox</span><span class="tag">Grid</span></div>`,
            "styles.css": `body { padding: 20px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.tags { max-width: 220px; display: flex; flex-wrap: wrap; gap: 8px; }\n.tag { padding: 4px 10px; border-radius: 999px; background: #1e293b; border: 1px solid #38bdf8; }`,
          },
          checks: [
            { kind: "css-match", label: ".tags uses display: flex", selector: ".tags", prop: "display", regex: "^flex$" },
            { kind: "css-match", label: "flex-wrap is wrap", selector: ".tags", prop: "flexWrap", regex: "^wrap$" },
            { kind: "css-match", label: "gap is set", selector: ".tags", prop: "gap", regex: "^[1-9]" },
          ],
        },
      ],
      pitfall: {
        wrong: `.nav-links li { float: left; margin-right: 16px; }`,
        right: `.nav-links { display: flex; gap: 16px; align-items: center; }`,
        reason:
          "Floats collapse parent heights and require clearfix hacks. Flexbox handles alignment and spacing natively.",
      },
      keyTakeaways: [
        "Set `display: flex` on the parent container, not the child items.",
      ],
    },
    {
      id: "p1-m5",
      title: "CSS Grid: 2D Multi-Column Card Layouts",
      languageTag: "CSS3",
      tier: "Intermediate",
      durationMinutes: 9,
      summary:
        "CSS Grid (`display: grid`) controls rows AND columns simultaneously—perfect for responsive project card galleries.",
      deepDive: [
        "`grid-template-columns: repeat(3, 1fr)` creates 3 equal-width columns sharing remaining space evenly.",
        "`repeat(auto-fit, minmax(180px, 1fr))` lets cards wrap automatically onto new rows.",
      ],
      mentalModel:
        "Flexbox = 1D line | CSS Grid = 2D matrix of rows & columns sized with `fr` tracks and `gap`.",
      syntaxBreakdown: [
        { token: "display: grid;", meaning: "Enables 2D CSS Grid layout on the container" },
        { token: "grid-template-columns: repeat(3, 1fr);", meaning: "Creates 3 equal fractional columns" },
        { token: "gap: 16px;", meaning: "Uniform gutters between grid cells" },
      ],
      codeExample: {
        title: "3-Column Project Grid",
        language: "css",
        code: `.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}`,
      },
      tasks: [
        {
          id: "p1-m5-t1",
          title: "Task 1: 3-Column Card Grid",
          difficulty: "Guided",
          prompt:
            "Style `.grid` with `display: grid`, `grid-template-columns: repeat(3, 1fr)`, and `gap: 16px`.",
          hint: "Add all 3 CSS properties inside `.grid { ... }`.",
          starterFiles: {
            "index.html": `<div class="grid"><div class="card">1</div><div class="card">2</div><div class="card">3</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.grid { /* Make 3-column grid */ }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155; text-align: center; }`,
          },
          solutionFiles: {
            "index.html": `<div class="grid"><div class="card">1</div><div class="card">2</div><div class="card">3</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155; text-align: center; }`,
          },
          checks: [
            { kind: "css-match", label: ".grid uses display: grid", selector: ".grid", prop: "display", regex: "^grid$" },
            { kind: "css-match", label: "grid-template-columns defines multi-column tracks", selector: ".grid", prop: "gridTemplateColumns", regex: "repeat\\(\\s*[2-9]|\\S+\\s+\\S+" },
            { kind: "css-match", label: "gap is non-zero", selector: ".grid", prop: "gap", regex: "^[1-9]" },
          ],
        },
        {
          id: "p1-m5-t2",
          title: "Task 2: Auto-Fit Fluid Gallery",
          difficulty: "Challenge",
          prompt:
            "Use `repeat(auto-fit, minmax(140px, 1fr))` on `.gallery` so cards adapt automatically.",
          hint: "Set `display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px;`.",
          starterFiles: {
            "index.html": `<div class="gallery"><div class="card">A</div><div class="card">B</div><div class="card">C</div><div class="card">D</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.gallery { /* Add auto-fit grid */ }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #38bdf8; text-align: center; }`,
          },
          solutionFiles: {
            "index.html": `<div class="gallery"><div class="card">A</div><div class="card">B</div><div class="card">C</div><div class="card">D</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.gallery { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #38bdf8; text-align: center; }`,
          },
          checks: [
            { kind: "css-match", label: ".gallery uses display: grid", selector: ".gallery", prop: "display", regex: "^grid$" },
            { kind: "css-match", label: "Uses auto-fit minmax track sizing", selector: ".gallery", prop: "gridTemplateColumns", regex: "auto-fit" },
          ],
        },
        {
          id: "p1-m5-t3",
          title: "Task 3: 2-Column Asymmetric Sidebar Grid",
          difficulty: "Apply",
          prompt:
            "Build a `.layout` grid with `grid-template-columns: 220px 1fr` and `gap: 16px`.",
          hint: "Set `display: grid; grid-template-columns: 220px 1fr; gap: 16px;` on `.layout`.",
          starterFiles: {
            "index.html": `<div class="layout"><aside>Sidebar</aside><section>Main Content</section></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.layout { /* Add 220px 1fr grid */ }\naside, section { background: #1e293b; padding: 16px; border-radius: 8px; }`,
          },
          solutionFiles: {
            "index.html": `<div class="layout"><aside>Sidebar</aside><section>Main Content</section></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.layout { display: grid; grid-template-columns: 220px 1fr; gap: 16px; }\naside, section { background: #1e293b; padding: 16px; border-radius: 8px; }`,
          },
          checks: [
            { kind: "css-match", label: ".layout uses display: grid", selector: ".layout", prop: "display", regex: "^grid$" },
            { kind: "css-match", label: "Tracks are 220px 1fr", selector: ".layout", prop: "gridTemplateColumns", regex: "220px\\s+1fr" },
          ],
        },
        {
          id: "p1-m5-t4",
          title: "Task 4: Spanning a Featured Card Across 2 Columns",
          difficulty: "Challenge",
          prompt:
            "Make `.featured` span 2 columns inside `.grid` using `grid-column: span 2`.",
          hint: "Add `.featured { grid-column: span 2; }` below `.grid`.",
          starterFiles: {
            "index.html": `<div class="grid"><div class="card featured">Featured</div><div class="card">B</div><div class="card">C</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155; }\n/* TODO: Make .featured span 2 columns */`,
          },
          solutionFiles: {
            "index.html": `<div class="grid"><div class="card featured">Featured</div><div class="card">B</div><div class="card">C</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #334155; }\n.featured { grid-column: span 2; border-color: #38bdf8; }`,
          },
          checks: [
            { kind: "css-match", label: ".featured spans 2 columns", selector: ".featured", prop: "gridColumn", regex: "span\\s+2" },
          ],
        },
      ],
      pitfall: {
        wrong: `.card { width: 33.33%; display: inline-block; }`,
        right: `.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }`,
        reason:
          "Percentage widths break as soon as you add gaps or borders; `1fr` accounts for `gap` automatically.",
      },
      keyTakeaways: [
        "Use `repeat(3, 1fr)` for fixed column counts and `auto-fit, minmax(...)` for fluid galleries.",
      ],
    },
    {
      id: "p1-m6",
      title: "Responsive Media Queries & Mobile Breakpoints",
      languageTag: "CSS3",
      tier: "Mastery",
      durationMinutes: 10,
      summary:
        "Media queries adapt your layout to phones, tablets, and desktops. A `@media (max-width: 768px)` block overrides desktop rules when the viewport narrows.",
      deepDive: [
        "Include `<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />` in `<head>` so phones report their real CSS width.",
        "Place `@media (max-width: 768px)` rules **below** desktop styles so the CSS cascade overrides them cleanly.",
      ],
      mentalModel:
        "Desktop (>768px): horizontal navbar + 3-col grid → Mobile (≤768px): column navbar + 1fr stacked grid.",
      syntaxBreakdown: [
        { token: "@media (max-width: 768px)", meaning: "Applies nested rules only when viewport width ≤ 768px" },
        { token: "flex-direction: column;", meaning: "Stacks flex children vertically" },
        { token: "grid-template-columns: 1fr;", meaning: "Collapses multi-column grid into 1 column" },
      ],
      codeExample: {
        title: "Mobile Breakpoint Override",
        language: "css",
        code: `@media (max-width: 768px) {
  .navbar { flex-direction: column; }
  .grid { grid-template-columns: 1fr; }
}`,
      },
      tasks: [
        {
          id: "p1-m6-t1",
          title: "Task 1: Collapse Grid on Mobile",
          difficulty: "Guided",
          prompt:
            "Add `@media (max-width: 768px)` at the bottom of `styles.css` so `.grid` becomes `grid-template-columns: 1fr;` at 375px.",
          hint: "Place `@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }` below `.grid`.",
          starterFiles: {
            "index.html": `<div class="grid"><div class="card">1</div><div class="card">2</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #38bdf8; }\n/* Add @media (max-width: 768px) below */`,
          },
          solutionFiles: {
            "index.html": `<div class="grid"><div class="card">1</div><div class="card">2</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; border: 1px solid #38bdf8; }\n@media (max-width: 768px) {\n  .grid { grid-template-columns: 1fr; }\n}`,
          },
          checks: [
            { kind: "css-match", label: "Desktop (1024px) stays multi-column", selector: ".grid", prop: "gridTemplateColumns", regex: "repeat\\(2", viewportWidth: 1024 },
            { kind: "css-match", label: "Mobile (375px) collapses to 1fr", selector: ".grid", prop: "gridTemplateColumns", regex: "^1fr$", viewportWidth: 375 },
          ],
        },
        {
          id: "p1-m6-t2",
          title: "Task 2: Stack Navbar Vertically on Mobile",
          difficulty: "Challenge",
          prompt:
            "Keep `.navbar` as `flex-direction: row` on desktop and switch to `flex-direction: column` inside `@media (max-width: 768px)`.",
          hint: "Inside `@media (max-width: 768px)`, set `.navbar { flex-direction: column; }`.",
          starterFiles: {
            "index.html": `<nav class="navbar"><strong>Brand</strong><span>Links</span></nav>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.navbar { display: flex; flex-direction: row; justify-content: space-between; padding: 14px 20px; background: #1e293b; }\n/* Add mobile media query */`,
          },
          solutionFiles: {
            "index.html": `<nav class="navbar"><strong>Brand</strong><span>Links</span></nav>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.navbar { display: flex; flex-direction: row; justify-content: space-between; padding: 14px 20px; background: #1e293b; }\n@media (max-width: 768px) {\n  .navbar { flex-direction: column; gap: 10px; }\n}`,
          },
          checks: [
            { kind: "css-match", label: "Desktop (1024px) is row", selector: ".navbar", prop: "flexDirection", regex: "^row$", viewportWidth: 1024 },
            { kind: "css-match", label: "Mobile (375px) stacks as column", selector: ".navbar", prop: "flexDirection", regex: "^column$", viewportWidth: 375 },
          ],
        },
        {
          id: "p1-m6-t3",
          title: "Task 3: Compact Mobile Padding",
          difficulty: "Apply",
          prompt:
            "Give `.page` `padding: 40px` on desktop and reduce it to `padding: 16px` inside `@media (max-width: 768px)`.",
          hint: "Override `.page { padding: 16px; }` inside `@media (max-width: 768px)`.",
          starterFiles: {
            "index.html": `<main class="page"><h1>Responsive Spacing</h1></main>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.page { padding: 40px; }\n/* Add @media (max-width: 768px) padding: 16px */`,
          },
          solutionFiles: {
            "index.html": `<main class="page"><h1>Responsive Spacing</h1></main>`,
            "styles.css": `body { margin: 0; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.page { padding: 40px; }\n@media (max-width: 768px) {\n  .page { padding: 16px; }\n}`,
          },
          checks: [
            { kind: "css-match", label: "Desktop padding is 40px", selector: ".page", prop: "padding", regex: "40px", viewportWidth: 1024 },
            { kind: "css-match", label: "Mobile padding is 16px", selector: ".page", prop: "padding", regex: "16px", viewportWidth: 375 },
          ],
        },
        {
          id: "p1-m6-t4",
          title: "Task 4: Mobile-First min-width Breakpoint",
          difficulty: "Challenge",
          prompt:
            "Write a mobile-first `.cards` rule defaulting to `grid-template-columns: 1fr`, then expand to `repeat(3, 1fr)` inside `@media (min-width: 768px)`.",
          hint: "Base rule: `1fr`; `@media (min-width: 768px)` rule: `repeat(3, 1fr)`.",
          starterFiles: {
            "index.html": `<div class="cards"><div class="card">1</div><div class="card">2</div><div class="card">3</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.cards { display: grid; grid-template-columns: 1fr; gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; }\n/* Add @media (min-width: 768px) for 3 columns */`,
          },
          solutionFiles: {
            "index.html": `<div class="cards"><div class="card">1</div><div class="card">2</div><div class="card">3</div></div>`,
            "styles.css": `body { padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui; }\n.cards { display: grid; grid-template-columns: 1fr; gap: 12px; }\n.card { background: #1e293b; padding: 16px; border-radius: 8px; }\n@media (min-width: 768px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}`,
          },
          checks: [
            { kind: "css-match", label: "Mobile (375px) defaults to 1fr", selector: ".cards", prop: "gridTemplateColumns", regex: "^1fr$", viewportWidth: 375 },
            { kind: "css-match", label: "Desktop (1024px) expands to 3 columns", selector: ".cards", prop: "gridTemplateColumns", regex: "repeat\\(3", viewportWidth: 1024 },
          ],
        },
      ],
      pitfall: {
        wrong: `Putting @media (max-width: 768px) at the top of styles.css before desktop rules`,
        right: `Putting @media (max-width: 768px) at the bottom after base desktop rules`,
        reason:
          "Later rules of equal specificity win in CSS—putting base rules after the media query overwrites your mobile fixes!",
      },
      keyTakeaways: [
        "Test layouts at both 1024px (desktop) and 375px (mobile).",
      ],
    },
  ],
  quiz: [
    {
      id: "p1-q1",
      question: "Why should you apply `box-sizing: border-box` globally?",
      options: [
        "It automatically centers all text inside divs",
        "Padding and border stay inside the element's declared width instead of adding to it",
        "It turns every element into a Flexbox container",
      ],
      correctIndex: 1,
      explanation:
        "With border-box, a 300px wide card with 20px padding stays exactly 300px wide instead of growing to 340px.",
    },
    {
      id: "p1-q2",
      question: "Which attribute pair binds an accessible `<label>` to its `<input>` element?",
      options: [
        "`class` on label matching `name` on input",
        "`for` on label matching `id` on input",
        "`title` on label matching `placeholder` on input",
      ],
      correctIndex: 1,
      explanation:
        "Screen readers and click-to-focus rely on `<label for=\"fieldId\">` matching `<input id=\"fieldId\">`.",
    },
    {
      id: "p1-q3",
      question:
        "Which CSS rule turns a 3-column grid into a single stacked column on screens 768px or narrower?",
      options: [
        "@media (max-width: 768px) { .grid { grid-template-columns: 1fr; } }",
        "@media (min-width: 768px) { .grid { display: block; } }",
        ".grid { flex-direction: column; }",
      ],
      correctIndex: 0,
      explanation:
        "`max-width: 768px` applies when viewport width ≤ 768px, and `grid-template-columns: 1fr` sets a single full-width column.",
    },
  ],
  playground: {
    title: "HTML5 & CSS3 Interactive Sandbox",
    prompt: "Practice any HTML/CSS task here with instant live preview & automated checks.",
    language: "html",
    mode: "dom",
    starterFiles: {
      "index.html": `<div class="card-grid">\n  <div class="card">Semantic HTML</div>\n  <div class="card">Flexbox & Grid</div>\n</div>`,
      "styles.css": `body { margin: 0; padding: 16px; background: #0f172a; color: #f8fafc; font-family: system-ui, sans-serif; }\n.card-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }\n.card { background: #1e293b; border: 1px solid #38bdf8; border-radius: 8px; padding: 16px; text-align: center; font-weight: 600; }`,
    },
  },
};
