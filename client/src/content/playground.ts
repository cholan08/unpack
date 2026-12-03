/**
 * THE PLAYGROUND'S CONTENT — the runtimes and the examples (site/playground/PlaygroundPage.tsx).
 *
 * A runtime is a kind of code the Playground can run, in the learner's browser:
 *   web      HTML + CSS + JavaScript, drawn in a live preview
 *   js       JavaScript on its own: the console
 *   react    a React component (JSX), drawn in a live preview
 *   express  an Express server (a teaching version that runs in the browser), with a request panel
 *   ts       TypeScript: types are removed, then it runs (they are not checked)
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────
 * THIS FILE IS A TEMPLATE — how to add an example or an exercise
 * ─────────────────────────────────────────────────────────────────────────────────────────────
 * Copy one entry in EXAMPLES and change it:
 *   id        unique, used in the link: /playground?ex=<id>
 *   runtime   one of the five above; `files` must use that runtime's file names (RUNTIMES[].files)
 *   kind      'example' (something to read and change) or 'exercise' (a task with checks)
 *   tryThis   for examples: two or three small changes to make
 *   task      for exercises: what to do, in one or two sentences
 *   checks    for exercises: { label, run } — `run` is a JavaScript expression that must be true.
 *             It runs inside the preview after the learner's code, so it can call their functions.
 *             Helpers: __cm.text(sel), __cm.$(sel), __cm.$$(sel), __cm.click(sel),
 *             await __cm.type(sel, text), await __cm.wait(ms), __cm.style(sel, 'prop'),
 *             await __cm.request('GET', '/path', body?, headers?) → { status, json, text }, __cm.logs
 *   requests  for Express: buttons in the request panel ({ method, path, body?, headers? })
 *   learn     links to where it's taught: the same references as content/stages.ts
 *
 * AI drafted these; the owner reviews them.
 */
import type { Ref } from './stages';
import type { Tone } from '@/engine/types';

export type RuntimeId = 'web' | 'js' | 'react' | 'express' | 'ts';

export interface Runtime {
  id: RuntimeId;
  name: string;
  /** One line: what it runs. */
  text: string;
  tone: Tone;
  /** The files, in tab order, and the language each is highlighted as. */
  files: { name: string; lang: 'markup' | 'css' | 'javascript' | 'jsx' | 'typescript' }[];
  /** What the result panel shows. */
  output: 'preview' | 'console' | 'server';
  /** Said plainly where it differs from the real thing. */
  note?: string;
}

export const RUNTIMES: Runtime[] = [
  {
    id: 'web',
    name: 'HTML & CSS',
    text: 'A web page: structure in HTML, looks in CSS, behaviour in JavaScript.',
    tone: 'client',
    files: [
      { name: 'index.html', lang: 'markup' },
      { name: 'style.css', lang: 'css' },
      { name: 'script.js', lang: 'javascript' },
    ],
    output: 'preview',
  },
  {
    id: 'js',
    name: 'JavaScript',
    text: 'JavaScript on its own: values, functions, arrays, promises — and the console.',
    tone: 'warn',
    files: [{ name: 'main.js', lang: 'javascript' }],
    output: 'console',
  },
  {
    id: 'react',
    name: 'React',
    text: 'A React component, drawn live. Export it as default and it appears.',
    tone: 'net',
    files: [
      { name: 'App.jsx', lang: 'jsx' },
      { name: 'style.css', lang: 'css' },
    ],
    output: 'preview',
    note: 'Runs React 18 from your browser. You can import from react and react-dom/client; other packages aren’t installed.',
  },
  {
    id: 'express',
    name: 'Express',
    text: 'A server: routes, middleware and JSON. Send it requests and watch what it answers.',
    tone: 'server',
    files: [{ name: 'server.js', lang: 'javascript' }],
    output: 'server',
    note: 'A teaching version of Express 5 that runs in your browser: routes, params, middleware, routers, express.json() and errors behave like the real thing. It is not Node — no files, database, network or npm packages.',
  },
  {
    id: 'ts',
    name: 'TypeScript',
    text: 'JavaScript with types. The types are removed, then the code runs.',
    tone: 'client',
    files: [{ name: 'main.ts', lang: 'typescript' }],
    output: 'console',
    note: 'The Playground removes the types and runs the JavaScript. It does not check them — your editor and tsc do that.',
  },
];

export interface Check {
  label: string;
  run: string;
}

export interface Request {
  method: string;
  path: string;
  body?: string;
  headers?: Record<string, string>;
}

export interface Example {
  id: string;
  runtime: RuntimeId;
  kind: 'example' | 'exercise';
  title: string;
  summary: string;
  files: Record<string, string>;
  tryThis?: string[];
  task?: string;
  checks?: Check[];
  requests?: Request[];
  learn?: Ref[];
}

const CARD_CSS = `body { font-family: system-ui, sans-serif; background: #f6f3ee; padding: 24px; }
.card { max-width: 420px; padding: 20px 24px; background: white; border: 1px solid #ddd5c8; border-radius: 14px; }
button { font: inherit; padding: 6px 14px; margin-right: 6px; border-radius: 8px; border: 1px solid #bbb; background: white; cursor: pointer; }
button:hover { background: #f0ece6; }
`;

/** In a check: every CSS rule the learner wrote (style.css), skipping the Playground's own base styles. */
const RULES = '[...document.styleSheets].slice(1).flatMap((s) => [...s.cssRules]).filter((r) => r instanceof CSSStyleRule)';

export const EXAMPLES: Example[] = [
  /* ───────────────────────── HTML & CSS ───────────────────────── */
  {
    id: 'html-first-page',
    runtime: 'web',
    kind: 'example',
    title: 'Your first web page',
    summary: 'Headings, paragraphs, a list and a link: the structure every page is made of.',
    files: {
      'index.html': `<!-- Change anything, then press Run (or Ctrl + Enter). -->
<h1>Hello, I'm Asha</h1>
<p>I'm learning to build things for the web.</p>

<h2>Things I like</h2>
<ul>
  <li>Tea</li>
  <li>Cricket</li>
  <li>Old maps</li>
</ul>

<p>Find me on <a href="https://github.com" target="_blank">GitHub</a>.</p>
`,
      'style.css': `body {
  font-family: Georgia, serif;
  max-width: 560px;
  margin: 24px auto;
}

h1 {
  color: #b4441c;
}
`,
      'script.js': '',
    },
    tryThis: ['Put your own name in the <h1>.', 'Add a fourth <li> to the list.', 'In style.css, give h2 a colour of its own.'],
    learn: ['chapter:show-it', 'notebook:html'],
  },
  {
    id: 'html-profile-card',
    runtime: 'web',
    kind: 'exercise',
    title: 'Build a profile card',
    summary: 'HTML for the content, CSS for the look — and a class to connect them.',
    task: 'Inside the card: an <h1> with your name, a <p class="role"> that says what you do, and a <button> that says Follow. Then give .card rounded corners in style.css.',
    files: {
      'index.html': `<div class="card">
  <!-- your h1, p.role and button go here -->

</div>
`,
      'style.css': `body {
  font-family: system-ui, sans-serif;
  background: #f6f3ee;
  padding: 24px;
}

.card {
  max-width: 320px;
  padding: 20px;
  background: white;
  border: 1px solid #ddd5c8;
  /* rounded corners: border-radius */
}
`,
      'script.js': '',
    },
    checks: [
      { label: 'An <h1> with your name', run: "__cm.text('.card h1').length > 0" },
      { label: 'A <p class="role">', run: "__cm.text('.card p.role').length > 0" },
      { label: 'A button that says Follow', run: "/follow/i.test(__cm.text('.card button'))" },
      { label: 'The card has rounded corners', run: "parseFloat(__cm.style('.card', 'borderTopLeftRadius')) > 0" },
    ],
    learn: ['chapter:show-it', 'notebook:css'],
  },
  {
    id: 'css-flexbox',
    runtime: 'web',
    kind: 'example',
    title: 'Lay things out with flexbox',
    summary: 'Three boxes in a row, spaced evenly — the layout behind most navbars and card grids.',
    files: {
      'index.html': `<div class="row">
  <div class="box">One</div>
  <div class="box">Two</div>
  <div class="box">Three</div>
</div>
`,
      'style.css': `.row {
  display: flex;          /* children sit side by side */
  gap: 12px;              /* space between them */
  justify-content: center;
}

.box {
  padding: 24px 28px;
  background: #e8f0ff;
  border: 2px solid #3b6fd8;
  border-radius: 10px;
  font-weight: 600;
}
`,
      'script.js': '',
    },
    tryThis: ['Change justify-content to space-between.', 'Add flex-direction: column to .row.', 'Give the second box flex: 1 and watch it stretch.'],
    learn: ['chapter:show-it', 'notebook:css'],
  },
  {
    id: 'js-dom-counter',
    runtime: 'web',
    kind: 'exercise',
    title: 'Make a counter work',
    summary: 'JavaScript listens for clicks and changes the page: the start of every interactive app.',
    task: 'The + button already works. Make − take 1 away, the same way.',
    files: {
      'index.html': `<p>Count: <span id="count">0</span></p>
<button id="minus">−</button>
<button id="plus">+</button>
`,
      'style.css': `body { font-family: system-ui, sans-serif; font-size: 20px; padding: 24px; }
button { font-size: 20px; width: 48px; height: 40px; }
`,
      'script.js': `const countEl = document.querySelector('#count');
let count = 0;

document.querySelector('#plus').addEventListener('click', () => {
  count = count + 1;
  countEl.textContent = count;
});

// TODO: make the − button take 1 away
`,
    },
    checks: [
      { label: 'Clicking + twice shows 2', run: "__cm.click('#plus') && __cm.click('#plus') && __cm.text('#count') === '2'" },
      { label: 'Then clicking − shows 1', run: "__cm.click('#minus') && __cm.text('#count') === '1'" },
    ],
    learn: ['lesson:events', 'lesson:dom-manipulation', 'chapter:interact'],
  },

  {
    id: 'html-links-images',
    runtime: 'web',
    kind: 'exercise',
    title: 'Links, lists and images',
    summary: 'A heading outline, a list, an image with alt text and a link to another page.',
    task: 'Give the page one <h1>, two <h2> sections, a list with at least three items, an image with alt text and a width and height, and a link to about.html. (There’s no loaf.jpg here, so the browser shows your alt text instead — just as a screen reader would read it.)',
    files: {
      'index.html': `<!-- Asha's Bakery: build the page below -->

<!-- 1. one h1 -->

<!-- 2. an h2 "Our breads", then a list of three breads -->

<!-- 3. an image: src="images/loaf.jpg", with alt, width and height -->

<!-- 4. an h2 "About", then a link to about.html -->
`,
      'style.css': `body { font-family: Georgia, serif; max-width: 560px; margin: 24px auto; }
img { display: block; max-width: 100%; height: auto; background: #f3ece2; }
`,
      'script.js': '',
    },
    checks: [
      { label: 'One <h1>', run: "__cm.$$('h1').length === 1" },
      { label: 'At least two <h2> sections', run: "__cm.$$('h2').length >= 2" },
      { label: 'A list with three or more items', run: "__cm.$$('ul > li, ol > li').length >= 3" },
      { label: 'An image with real alt text', run: "__cm.$$('img').some((i) => (i.getAttribute('alt') || '').trim().length > 3)" },
      { label: 'The image has a width and a height', run: "__cm.$$('img').some((i) => i.hasAttribute('width') && i.hasAttribute('height'))" },
      { label: 'A link to about.html', run: "__cm.$$('a[href]').some((a) => a.getAttribute('href').replace(/^\\.\\//, '') === 'about.html' && a.textContent.trim().length > 0)" },
    ],
    learn: ['lesson:html-content', 'notebook:html'],
  },
  {
    id: 'html-form',
    runtime: 'web',
    kind: 'exercise',
    title: 'A pre-order form',
    summary: 'Labels, names, the right input types and built-in validation.',
    task: 'Build Saturday’s pre-order form: name (name="name"), email, number of loaves (1 to 6) and a pickup date. Every input needs a label and a name; use the right types; name and email are required. Then press Order with the form empty.',
    files: {
      'index.html': `<h1>Pre-order for Saturday</h1>

<form action="/orders" method="post">
  <!-- your four labelled inputs go here -->

  <button>Order</button>
</form>
`,
      'style.css': `body { font-family: system-ui, sans-serif; max-width: 420px; margin: 24px auto; }
form { display: grid; gap: 6px; }
label { margin-top: 8px; font-weight: 600; }
input { font: inherit; padding: 8px; }
button { font: inherit; margin-top: 14px; padding: 8px 14px; }
`,
      'script.js': '',
    },
    checks: [
      { label: 'Four inputs, each with a label', run: "__cm.$$('form input').length >= 4 && __cm.$$('form input').every((i) => (i.id && document.querySelector('label[for=\"' + i.id + '\"]')) || i.closest('label'))" },
      { label: 'Every input has a name', run: "__cm.$$('form input').length >= 4 && __cm.$$('form input').every((i) => i.name)" },
      { label: 'An email field (type="email")', run: "!!__cm.$('form input[type=email]')" },
      { label: 'Loaves: a number from 1 to 6', run: "(() => { const n = __cm.$('form input[type=number]'); return !!n && n.min === '1' && n.max === '6'; })()" },
      { label: 'A pickup date (type="date")', run: "!!__cm.$('form input[type=date]')" },
      { label: 'Name and email are required', run: "(() => { const e = __cm.$('form input[type=email]'); const n = __cm.$('form input[name=name]'); return !!e && e.required && !!n && n.required; })()" },
    ],
    learn: ['lesson:html-forms', 'notebook:html'],
  },
  {
    id: 'html-semantic',
    runtime: 'web',
    kind: 'exercise',
    title: 'Fix the div soup',
    summary: 'The same page, rebuilt with header, nav, main, footer and a real button.',
    task: 'This page is all <div>s. Rebuild it with a <header> (holding the h1 and a <nav> with the links), one <main>, a <footer>, and turn the clickable “Order” div into a real <button>. Then press Tab and see the button get focus.',
    files: {
      'index.html': `<div class="top">
  <h1>Asha's Bakery</h1>
  <div class="links">
    <a href="#menu">Menu</a>
    <a href="#visit">Visit</a>
  </div>
</div>
<div class="content">
  <h2>Saturday pre-orders</h2>
  <p>Order by Friday 6 pm, collect from 8 am.</p>
  <div class="btn" onclick="order()">Order</div>
</div>
<div class="bottom">© 2026 Asha's Bakery</div>
`,
      'style.css': `body { font-family: system-ui, sans-serif; max-width: 560px; margin: 24px auto; }
.btn, button { display: inline-block; font: inherit; padding: 8px 16px; border-radius: 8px; border: 1px solid #b4441c; background: #b4441c; color: white; cursor: pointer; }
a { margin-right: 12px; }
`,
      'script.js': `function order() {
  console.log('Ordered!');
}
`,
    },
    checks: [
      { label: 'A <header> holding the h1', run: "!!__cm.$('header h1')" },
      { label: 'A <nav> with the links', run: "__cm.$$('nav a').length >= 2" },
      { label: 'Exactly one <main>', run: "__cm.$$('main').length === 1" },
      { label: 'A <footer>', run: "!!__cm.$('footer')" },
      { label: 'Order is a real <button>', run: "/order/i.test(__cm.text('main button'))" },
      { label: 'No clickable divs left', run: "__cm.$$('div[onclick]').length === 0" },
    ],
    learn: ['lesson:html-semantic', 'notebook:html'],
  },
  {
    id: 'css-style-page',
    runtime: 'web',
    kind: 'exercise',
    title: 'Style the bakery page',
    summary: 'Fonts on body, a brand colour in a custom property, and a reusable class.',
    task: 'In style.css: set font-family, line-height and color on body; declare --brand on :root and use it with var(--brand) for the h1’s colour; make .price bold.',
    files: {
      'index.html': `<h1>Asha's Bakery</h1>
<p>Fresh bread every morning, baked in Pune since 2019.</p>
<ul>
  <li>Sourdough — <span class="price">₹180</span></li>
  <li>Rye — <span class="price">₹160</span></li>
</ul>
`,
      'style.css': `/* 1. body: font-family, line-height, color */

/* 2. :root { --brand: … } and use it on h1 */

/* 3. .price: bold */
`,
      'script.js': '',
    },
    checks: [
      { label: 'body sets font-family, line-height and color', run: `${RULES}.some((r) => r.selectorText === 'body' && r.style.fontFamily && r.style.lineHeight && r.style.color)` },
      { label: '--brand is declared on :root', run: "getComputedStyle(document.documentElement).getPropertyValue('--brand').trim() !== ''" },
      { label: 'The h1 uses var(--brand)', run: `${RULES}.some((r) => /\\bh1\\b/.test(r.selectorText) && /var\\(--brand\\)/.test(r.style.color))` },
      { label: 'Both prices are bold', run: "__cm.$$('.price').length >= 2 && __cm.$$('.price').every((e) => Number(getComputedStyle(e).fontWeight) >= 600)" },
    ],
    learn: ['lesson:css-intro', 'notebook:css'],
  },
  {
    id: 'css-box-card',
    runtime: 'web',
    kind: 'exercise',
    title: 'Size the card',
    summary: 'box-sizing, padding and auto margins: exactly 320px, centred.',
    task: 'The card should be exactly 320px wide on screen, padding and border included, and centred on the page. Right now it’s wider than that. Fix it without changing the padding or the border.',
    files: {
      'index.html': `<div class="card">
  <h2>Sourdough</h2>
  <p>Slow-fermented for 24 hours. Crisp crust, open crumb.</p>
</div>
`,
      'style.css': `.card {
  width: 320px;
  padding: 24px;
  border: 2px solid #ddd5c8;
  border-radius: 12px;
  background: #fffaf3;
}
`,
      'script.js': '',
    },
    checks: [
      { label: 'box-sizing is border-box', run: "__cm.style('.card', 'boxSizing') === 'border-box'" },
      { label: 'The card is 320px wide on screen', run: "Math.round(__cm.$('.card').getBoundingClientRect().width) === 320" },
      { label: 'The padding is still 24px', run: "__cm.style('.card', 'paddingLeft') === '24px'" },
      { label: 'It is centred', run: "(() => { const r = __cm.$('.card').getBoundingClientRect(); return r.left > 16 && Math.abs(r.left - (document.documentElement.clientWidth - r.right)) <= 2; })()" },
    ],
    learn: ['lesson:box-model', 'notebook:css'],
  },
  {
    id: 'css-flex-nav',
    runtime: 'web',
    kind: 'exercise',
    title: 'A navbar with flexbox',
    summary: 'Logo left, links right, everything vertically centred.',
    task: 'Make .nav a flex container with the logo on the left and the links on the right, vertically centred. Put the links in a row, 16px apart.',
    files: {
      'index.html': `<nav class="nav">
  <a class="logo" href="/">Asha's Bakery</a>
  <ul class="links">
    <li><a href="/menu">Menu</a></li>
    <li><a href="/visit">Visit</a></li>
    <li><a href="/order">Order</a></li>
  </ul>
</nav>
`,
      'style.css': `.nav {
  padding: 12px 16px;
  background: #2b2620;
  border-radius: 12px;
}
.logo { color: white; font-weight: 700; font-size: 1.2rem; text-decoration: none; }
.links { list-style: none; margin: 0; padding: 0; }
.links a { color: #f3ece2; }
`,
      'script.js': '',
    },
    checks: [
      { label: '.nav is a flex container', run: "__cm.style('.nav', 'display') === 'flex'" },
      { label: 'Logo on the left, links on the right', run: "(() => { const n = __cm.$('.nav').getBoundingClientRect(), l = __cm.$('.logo').getBoundingClientRect(), u = __cm.$('.links').getBoundingClientRect(); return l.left - n.left < 40 && n.right - u.right < 40 && u.left > l.right; })()" },
      { label: 'Vertically centred', run: "__cm.style('.nav', 'alignItems') === 'center'" },
      { label: 'The links sit in a row', run: "(() => { const li = __cm.$$('.links li'); return __cm.style('.links', 'display') === 'flex' && Math.abs(li[0].getBoundingClientRect().top - li[2].getBoundingClientRect().top) < 2; })()" },
      { label: '16px between the links', run: "__cm.style('.links', 'columnGap') === '16px'" },
    ],
    learn: ['lesson:flexbox', 'notebook:css'],
  },
  {
    id: 'css-grid-gallery',
    runtime: 'web',
    kind: 'exercise',
    title: 'A card gallery with grid',
    summary: 'auto-fill and minmax(): responsive columns with one line of CSS.',
    task: 'Lay out .gallery with grid: as many columns of at least 160px as fit, sharing the leftover space, with a 16px gap. Then drag the divider to make the preview narrower and watch the columns change.',
    files: {
      'index.html': `<div class="gallery">
  <div class="card">Sourdough</div>
  <div class="card">Rye</div>
  <div class="card">Seeded</div>
  <div class="card">Focaccia</div>
  <div class="card">Brioche</div>
  <div class="card">Baguette</div>
</div>
`,
      'style.css': `.gallery {
  /* your grid here */
}
.card { padding: 28px 16px; border-radius: 12px; background: #e8f0ff; border: 2px solid #3b6fd8; font-weight: 600; text-align: center; }
`,
      'script.js': '',
    },
    checks: [
      { label: '.gallery is a grid', run: "__cm.style('.gallery', 'display') === 'grid'" },
      { label: 'repeat(auto-fill, minmax(160px, 1fr))', run: `${RULES}.some((r) => r.selectorText === '.gallery' && /repeat\\(\\s*auto-(fill|fit)\\s*,\\s*minmax\\(\\s*160px\\s*,\\s*1fr\\s*\\)\\s*\\)/.test(r.style.gridTemplateColumns))` },
      { label: 'A 16px gap both ways', run: "__cm.style('.gallery', 'columnGap') === '16px' && __cm.style('.gallery', 'rowGap') === '16px'" },
    ],
    learn: ['lesson:css-grid', 'notebook:css'],
  },
  {
    id: 'css-responsive',
    runtime: 'web',
    kind: 'exercise',
    title: 'Make it work on a phone',
    summary: 'From a fixed desktop layout to mobile-first with one media query.',
    task: 'This page was built for a desktop only. Make it mobile-first: replace the fixed width on .page with a max-width, give .cards one column by default, and switch to three columns from 800px up with a min-width media query.',
    files: {
      'index.html': `<div class="page">
  <h1>Asha's Bakery</h1>
  <div class="cards">
    <div class="card">Sourdough</div>
    <div class="card">Rye</div>
    <div class="card">Seeded</div>
  </div>
</div>
`,
      'style.css': `.page {
  width: 960px;
  margin: 0 auto;
}
.cards {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}
.card { padding: 28px 16px; border-radius: 12px; background: #fdf0e6; border: 2px solid #b4441c; }
`,
      'script.js': '',
    },
    checks: [
      { label: 'No fixed width on .page (use max-width)', run: `!${RULES}.some((r) => r.selectorText === '.page' && /px$/.test(r.style.width)) && ${RULES}.some((r) => r.selectorText === '.page' && r.style.maxWidth)` },
      { label: 'Nothing scrolls sideways', run: 'document.documentElement.scrollWidth <= document.documentElement.clientWidth' },
      { label: 'One column by default', run: `!${RULES}.some((r) => r.selectorText === '.cards' && /repeat\\(3|1fr 1fr 1fr/.test(r.style.gridTemplateColumns))` },
      { label: 'Three columns from 800px up', run: "[...document.styleSheets].slice(1).flatMap((s) => [...s.cssRules]).some((m) => m instanceof CSSMediaRule && /min-width:\\s*800px/.test(m.conditionText) && [...m.cssRules].some((r) => r.selectorText === '.cards' && /repeat\\(3|1fr 1fr 1fr/.test(r.style.gridTemplateColumns)))" },
    ],
    learn: ['lesson:responsive', 'notebook:css'],
  },
  /* ───────────────────────── JavaScript ───────────────────────── */
  {
    id: 'js-values',
    runtime: 'js',
    kind: 'example',
    title: 'Values and references',
    summary: 'Why changing a copy sometimes changes the original — the bug behind half of all React state bugs.',
    files: {
      'main.js': `// Numbers, strings and booleans are copied
let a = 5;
let b = a;
b = 10;
console.log('a is', a, '— b is', b);

// Objects and arrays are shared: both names point at the same thing
const user = { name: 'Asha' };
const same = user;
same.name = 'Ravi';
console.log('user.name is', user.name);

// A real copy: spread into a new object
const copy = { ...user, name: 'Meena' };
console.log(user.name, 'and', copy.name);
`,
    },
    tryThis: ['Make an array, copy it with = and push to the copy. Print both.', 'Now copy it with [...list] instead.'],
    learn: ['lesson:values-references'],
  },
  {
    id: 'js-total',
    runtime: 'js',
    kind: 'exercise',
    title: 'Write a function: total',
    summary: 'A function that takes an array of prices and adds them up.',
    task: 'Finish total(prices) so it returns the sum of the numbers. An empty array totals 0.',
    files: {
      'main.js': `function total(prices) {
  // your code here
}

console.log(total([120, 80, 50])); // should print 250
`,
    },
    checks: [
      { label: 'total([120, 80, 50]) is 250', run: 'total([120, 80, 50]) === 250' },
      { label: 'total([]) is 0', run: 'total([]) === 0' },
      { label: 'total([7]) is 7', run: 'total([7]) === 7' },
    ],
    learn: ['lesson:functions', 'lesson:arrays', 'notebook:javascript'],
  },
  {
    id: 'js-filter-map',
    runtime: 'js',
    kind: 'exercise',
    title: 'Filter and map a list',
    summary: 'The two array methods you will use every day: keep some items, then reshape them.',
    task: 'Finish cheapNames(items, max): keep the items that cost less than max, and return just their names.',
    files: {
      'main.js': `const menu = [
  { name: 'Tea', price: 20 },
  { name: 'Dosa', price: 90 },
  { name: 'Thali', price: 180 },
  { name: 'Coffee', price: 30 },
];

function cheapNames(items, max) {
  // use items.filter(...) then .map(...)
}

console.log(cheapNames(menu, 50)); // [ "Tea", "Coffee" ]
`,
    },
    checks: [
      { label: 'Under 50: Tea and Coffee', run: "JSON.stringify(cheapNames(menu, 50)) === JSON.stringify(['Tea', 'Coffee'])" },
      { label: 'Under 100: three items', run: 'cheapNames(menu, 100).length === 3' },
      { label: 'Under 10: an empty array', run: 'Array.isArray(cheapNames(menu, 10)) && cheapNames(menu, 10).length === 0' },
    ],
    learn: ['lesson:arrays', 'notebook:javascript'],
  },
  {
    id: 'js-event-loop',
    runtime: 'js',
    kind: 'example',
    title: 'The event loop, in order',
    summary: 'Run it and read the numbers: the script first, then promises, then timers.',
    files: {
      'main.js': `console.log('1 · the script starts');

setTimeout(() => console.log('5 · a timer (a task)'), 0);

Promise.resolve().then(() => console.log('4 · a promise (a microtask)'));

loadUser();

console.log('3 · the script ends');

async function loadUser() {
  console.log('2 · loadUser starts, then waits…');
  await new Promise((resolve) => setTimeout(resolve, 500));
  console.log('6 · …and finishes 500 ms later');
}
`,
    },
    tryThis: ['Change the timer to 1000 ms. Which line moves?', 'Add another Promise.resolve().then(…). Where does it land?'],
    learn: ['lesson:event-loop', 'lesson:promises'],
  },

  /* ───────────────────────── React ───────────────────────── */
  {
    id: 'react-counter',
    runtime: 'react',
    kind: 'example',
    title: 'A component with state',
    summary: 'useState keeps a value; changing it draws the component again.',
    files: {
      'App.jsx': `import { useState } from 'react';

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <main className="card">
      <h1>Count: {count}</h1>
      <button onClick={() => setCount(count + 1)}>Add one</button>
      <button onClick={() => setCount(0)}>Reset</button>
      {count >= 5 && <p>That’s a lot of clicking.</p>}
    </main>
  );
}
`,
      'style.css': CARD_CSS,
    },
    tryThis: ['Add a “Take one” button.', 'Change the message to appear at 3.', 'Show the count in red when it’s above 10.'],
    learn: ['lesson:react-rendering', 'chapter:interact'],
  },
  {
    id: 'react-props',
    runtime: 'react',
    kind: 'example',
    title: 'Components and props',
    summary: 'One component, used three times with different props: how big interfaces are built from small parts.',
    files: {
      'App.jsx': `function Person({ name, role, online }) {
  return (
    <li className="person">
      <span className={online ? 'dot on' : 'dot'} />
      <strong>{name}</strong> — {role}
    </li>
  );
}

export default function App() {
  return (
    <main className="card">
      <h1>The team</h1>
      <ul>
        <Person name="Asha" role="Frontend" online />
        <Person name="Ravi" role="Backend" />
        <Person name="Meena" role="Design" online />
      </ul>
    </main>
  );
}
`,
      'style.css': `${CARD_CSS}ul { list-style: none; padding: 0; }
.person { padding: 6px 0; }
.dot { display: inline-block; width: 9px; height: 9px; margin-right: 8px; border-radius: 50%; background: #bbb; }
.dot.on { background: #1f9d55; }
`,
    },
    tryThis: ['Add a fourth person.', 'Give Person a new prop, city, and show it.', 'Build the list from an array with .map() — and see the key warning in the console until you add key.'],
    learn: ['lesson:components-props', 'lesson:lists-keys'],
  },
  {
    id: 'react-todo',
    runtime: 'react',
    kind: 'exercise',
    title: 'Finish a to-do list',
    summary: 'A form, a list in state, and a new array on every change.',
    task: 'Make Add work: add { id, title } to todos as a new array, then empty the box.',
    files: {
      'App.jsx': `import { useState } from 'react';

export default function App() {
  const [text, setText] = useState('');
  const [todos, setTodos] = useState([{ id: 1, title: 'Learn components' }]);

  function addTodo(event) {
    event.preventDefault(); // stop the form from reloading the page
    // TODO: add { id: Date.now(), title: text } to todos — make a NEW array
    // TODO: then empty the box
  }

  return (
    <main className="card">
      <h1>My to-dos</h1>
      <form onSubmit={addTodo}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="What needs doing?" />
        <button>Add</button>
      </form>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>{todo.title}</li>
        ))}
      </ul>
    </main>
  );
}
`,
      'style.css': `${CARD_CSS}input { font: inherit; padding: 6px 10px; margin-right: 6px; border: 1px solid #bbb; border-radius: 8px; }
`,
    },
    checks: [
      { label: 'It starts with one to-do', run: "__cm.$$('li').length === 1" },
      { label: 'Adding “Buy milk” shows it in the list', run: "(await __cm.type('input', 'Buy milk'), __cm.click('button'), await __cm.wait(60), __cm.$$('li').length === 2 && __cm.text('li:last-child') === 'Buy milk')" },
      { label: 'The box is empty again', run: "__cm.$('input').value === ''" },
    ],
    learn: ['lesson:lists-keys', 'lesson:react-rendering'],
  },

  /* ───────────────────────── Express ───────────────────────── */
  {
    id: 'express-hello',
    runtime: 'express',
    kind: 'example',
    title: 'Your first server',
    summary: 'A route is a method plus a path. Send requests and see which handler answers.',
    files: {
      'server.js': `const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello from your first server!');
});

app.get('/time', (req, res) => {
  res.json({ now: new Date().toISOString() });
});

app.get('/hello/:name', (req, res) => {
  res.send(\`Hello, \${req.params.name}!\`);
});

app.listen(3000, () => {
  console.log('Server listening on http://localhost:3000');
});
`,
    },
    requests: [
      { method: 'GET', path: '/' },
      { method: 'GET', path: '/time' },
      { method: 'GET', path: '/hello/asha' },
      { method: 'GET', path: '/nope' },
    ],
    tryThis: ['Add GET /about that sends a sentence about you.', 'Read a query string: /search?q=tea → req.query.q.'],
    learn: ['chapter:answer-requests', 'lesson:rest-api'],
  },
  {
    id: 'express-todos',
    runtime: 'express',
    kind: 'example',
    title: 'A JSON API',
    summary: 'GET to read, POST to create, express.json() to read the body, and status codes that mean something.',
    files: {
      'server.js': `const express = require('express');
const app = express();
app.use(express.json()); // turns a JSON body into req.body

let todos = [
  { id: 1, title: 'Learn routes', done: false },
  { id: 2, title: 'Learn middleware', done: false },
];

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.post('/api/todos', (req, res) => {
  const title = req.body?.title;
  if (!title) {
    return res.status(400).json({ error: 'title is required' });
  }
  const todo = { id: todos.length + 1, title, done: false };
  todos.push(todo);
  res.status(201).json(todo);
});

app.listen(3000, () => console.log('Todo API on port 3000'));
`,
    },
    requests: [
      { method: 'GET', path: '/api/todos' },
      { method: 'POST', path: '/api/todos', body: '{ "title": "Ship it" }' },
      { method: 'POST', path: '/api/todos', body: '{}' },
    ],
    tryThis: ['POST a to-do, then GET the list again.', 'Add DELETE /api/todos/:id.'],
    learn: ['lesson:rest-api', 'lesson:validation', 'chapter:answer-requests'],
  },
  {
    id: 'express-get-one',
    runtime: 'express',
    kind: 'exercise',
    title: 'Get one to-do, or a 404',
    summary: 'Route params, finding by id, and the right answer when it isn’t there.',
    task: 'Add GET /api/todos/:id: send the to-do with that id, or status 404 with { "error": "not found" }. Careful: req.params.id is a string.',
    files: {
      'server.js': `const express = require('express');
const app = express();

const todos = [
  { id: 1, title: 'Learn routes' },
  { id: 2, title: 'Learn middleware' },
];

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

// TODO: GET /api/todos/:id

app.listen(3000);
`,
    },
    requests: [
      { method: 'GET', path: '/api/todos/1' },
      { method: 'GET', path: '/api/todos/99' },
    ],
    checks: [
      { label: 'GET /api/todos/1 answers 200', run: "(await __cm.request('GET', '/api/todos/1')).status === 200" },
      { label: '…with “Learn routes”', run: "(await __cm.request('GET', '/api/todos/1')).json?.title === 'Learn routes'" },
      { label: 'GET /api/todos/99 answers 404', run: "(await __cm.request('GET', '/api/todos/99')).status === 404" },
      { label: '…with { error: "not found" }', run: "(await __cm.request('GET', '/api/todos/99')).json?.error === 'not found'" },
    ],
    learn: ['lesson:rest-api', 'lesson:errors'],
  },
  {
    id: 'express-middleware',
    runtime: 'express',
    kind: 'example',
    title: 'Middleware and errors',
    summary: 'Every request walks a line of functions. Some pass it on, some answer, one catches what breaks.',
    files: {
      'server.js': `const express = require('express');
const app = express();

// 1. Runs for every request, then passes it on with next()
app.use((req, res, next) => {
  console.log(\`\${req.method} \${req.path}\`);
  next();
});

// 2. Only for the routes that list it
function requireKey(req, res, next) {
  if (req.get('x-api-key') !== 'secret') {
    return res.status(401).json({ error: 'missing or wrong x-api-key' });
  }
  next();
}

app.get('/public', (req, res) => res.json({ ok: true }));
app.get('/private', requireKey, (req, res) => res.json({ secret: 42 }));

// 3. Something breaks…
app.get('/broken', (req, res) => {
  throw new Error('Database is down');
});

// 4. …and the error handler (four arguments) answers instead of crashing
app.use((err, req, res, next) => {
  console.error('Caught:', err.message);
  res.status(500).json({ error: 'Something went wrong' });
});

app.listen(3000, () => console.log('Listening on 3000'));
`,
    },
    requests: [
      { method: 'GET', path: '/public' },
      { method: 'GET', path: '/private' },
      { method: 'GET', path: '/private', headers: { 'x-api-key': 'secret' } },
      { method: 'GET', path: '/broken' },
    ],
    tryThis: ['Remove next() from the first middleware. What happens to every request?', 'Delete the error handler and request /broken again.'],
    learn: ['lesson:middleware', 'lesson:errors'],
  },

  /* ───────────────────────── TypeScript ───────────────────────── */
  {
    id: 'ts-types',
    runtime: 'ts',
    kind: 'example',
    title: 'Types for your data',
    summary: 'Describe the shape of a thing once; your editor then catches typos and wrong values for you.',
    files: {
      'main.ts': `type Todo = {
  id: number;
  title: string;
  done: boolean;
};

function describe(todo: Todo): string {
  return \`\${todo.done ? '✓' : '○'} \${todo.title}\`;
}

const todos: Todo[] = [
  { id: 1, title: 'Learn types', done: true },
  { id: 2, title: 'Ship the app', done: false },
];

todos.forEach((t) => console.log(describe(t)));
`,
    },
    tryThis: ['Add an optional field: due?: string.', 'Write a function that takes Todo[] and returns how many are done.'],
    learn: ['notebook:typescript'],
  },
];

export const getRuntime = (id: RuntimeId) => RUNTIMES.find((r) => r.id === id)!;
export const getExample = (id: string | null | undefined) => EXAMPLES.find((e) => e.id === id);
