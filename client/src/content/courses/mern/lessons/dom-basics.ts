import { browser, callout, chip, code, defineLesson, doc, field, flow, h, keys, link, practice, table, walk } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- layout: the page on the left, its DOM tree on the right ---------- */
type St = NodeSpec['state'];
const page = (o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...browser(180, 300, {
      w: 270,
      h: 230,
      url: 'todos.html',
      screen: [
        { t: 'h', text: 'My todos' },
        { t: 'item', text: 'Buy milk' },
        { t: 'item', text: 'Call Ada' },
        { t: 'btn', text: 'Add' },
      ],
    }),
    ...o,
  }) as NodeSpec;
function tree(on: Partial<Record<'doc' | 'body' | 'h1' | 'ul' | 'li1' | 'li2' | 'btn' | 'txt', St>> = {}, extra: Record<string, NodeSpec> = {}) {
  const t = (x: number, y: number, label: string, id: keyof typeof on, tone: NodeSpec['tone'] = 'client') => chip(x, y, label, { tone, state: on[id] });
  const nodes: Record<string, NodeSpec> = {
    doc: t(660, 90, 'document', 'doc', 'neutral'),
    body: t(660, 180, '<body>', 'body'),
    h1: t(470, 290, '<h1>', 'h1'),
    ul: t(660, 290, '<ul id="todos">', 'ul'),
    btn: t(870, 290, '<button>', 'btn'),
    li1: t(580, 400, '<li>', 'li1'),
    li2: t(740, 400, '<li>', 'li2'),
    txt: t(580, 500, '"Buy milk"', 'txt', 'neutral'),
    ...extra,
  };
  const links: LinkSpec[] = [
    link('doc', 'body'),
    link('body', 'h1'),
    link('body', 'ul'),
    link('body', 'btn'),
    link('ul', 'li1'),
    link('ul', 'li2'),
    link('li1', 'txt', { style: 'dashed' }),
  ];
  return { nodes: { page: page(), ...nodes }, links };
}

export default defineLesson({
  goals: [
    { text: 'What the DOM is', step: 1 },
    { text: 'Find elements with querySelector', step: 3 },
    { text: 'Why a query can return null', step: 4 },
    { text: 'Move around the tree', step: 5 },
    { text: 'Read text, values and attributes', step: 6 },
  ],
  steps: [
    {
      short: 'A tree',
      beat: 'setup',
      title: 'The browser turns HTML into a tree of objects',
      body: [
        'Your HTML file is just text. When the page loads, the browser reads it and builds the [[dom|DOM]] — the Document Object Model: one JavaScript object for every element, arranged in a **tree** that mirrors the nesting of the HTML.',
        'This tree is what the browser draws on screen, and it is what your JavaScript talks to. Change the tree, and the page changes.',
      ],
      code: { file: 'todos.html', lang: 'html', code: `<body>\n  <h1>My todos</h1>\n  <ul id="todos">\n    <li>Buy milk</li>\n    <li>Call Ada</li>\n  </ul>\n  <button>Add</button>\n</body>`, hl: [3, 4] },
      scene: { ...tree({ ul: 'active' }), flows: [flow(['page', 'body', 'ul'], { kind: 'data', label: ['HTML', 'parsed'], every: 4.2 })] },
    },
    {
      short: 'Nodes',
      beat: 'technique',
      title: 'Every piece is a node with a parent and children',
      body: [
        'Each object in the tree is a [[dom-node|node]]. Elements like `<li>` are nodes, and so is the text inside them. At the very top sits `document`, the object your code starts from.',
        'Every node knows its family: its **parent** (the element around it) and its **children** (the elements inside it). `<ul>` is the parent of both `<li>`s; they are siblings.',
      ],
      code: { file: 'console', lang: 'js', code: `document.body;                  // the <body> element\nconst list = document.querySelector('ul');\nlist.children.length;           // 2 — the two <li>\nlist.parentElement;             // <body>`, hl: [3, 4] },
      scene: tree({ ul: 'active', li1: 'ok', li2: 'ok', body: 'ok' }),
    },
    {
      short: 'Find',
      beat: 'technique',
      title: 'Find elements with CSS selectors',
      body: [
        '`document.querySelector(selector)` returns the **first** element that matches a CSS selector — the same selectors you write in stylesheets: `\'#todos\'` by id, `\'.done\'` by class, `\'ul li\'` by nesting.',
        '`querySelectorAll` returns **all** matches as a list you can loop over. `getElementById(\'todos\')` is the older, id-only version.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const list = document.querySelector('#todos');   // one\nconst items = document.querySelectorAll('#todos li'); // all\nitems.length;              // 2\nfor (const li of items) console.log(li.textContent);`, hl: [1, 2] },
      detail: [
        table(['Selector', 'Matches'], ['`\'#todos\'`', 'the element with `id="todos"`'], ['`\'.done\'`', 'elements with `class="done"`'], ['`\'li\'`', 'every `<li>`'], ['`\'#todos li\'`', '`<li>`s inside `#todos`'], ['`\'[data-id="3"]\'`', 'an attribute value']),
        callout('tip', '`querySelectorAll` returns a NodeList: `for…of` and `forEach` work on it, but `map` and `filter` don’t. Turn it into an array first: `[...items].map(…)`.'),
        keys('`querySelector` → the first match (or `null`).', '`querySelectorAll` → every match, as a list.'),
      ],
      scene: tree({ ul: 'active', li1: 'ok', li2: 'ok' }, { q: chip(870, 500, "querySelectorAll('#todos li')", { tone: 'warn', icon: 'search' }) }),
    },
    {
      short: 'null',
      beat: 'problem',
      title: 'No match gives null — often because the script ran too early',
      body: [
        'When nothing matches, `querySelector` returns `null`, and the next line fails: `TypeError: Cannot read properties of null (reading \'addEventListener\')`. Either the selector has a typo, or the element **doesn’t exist yet**.',
        'A plain `<script>` in the `<head>` runs before the browser has read the `<body>`, so the tree is still empty. Load your script with `defer` (or `type="module"`) and it runs after the whole tree is built.',
      ],
      check: {
        q: 'A script in `<head>` without `defer` runs `document.querySelector(\'#todos\')`. The `<ul id="todos">` is in the body. What does it return?',
        options: ['The <ul> element', 'null — the body hasn’t been read yet', 'An empty NodeList', 'It waits until the element exists'],
        answer: 1,
        explain: 'The browser builds the tree as it reads the HTML. A script in the head runs before the body exists, so there is nothing to find. `defer` delays the script until the tree is complete.',
      },
      code: { file: 'index.html', lang: 'html', code: `<head>\n  <script src="app.js"></script>        <!-- ❌ runs too early -->\n  <script src="app.js" defer></script>  <!-- ✅ after the HTML -->\n</head>`, err: [2], hl: [3] },
      scene: {
        nodes: {
          page: page({ state: 'dim' }),
          doc: chip(660, 120, 'document', { tone: 'neutral' }),
          head: chip(660, 220, '<head>  (only this so far)', { tone: 'client' }),
          q: chip(660, 340, "querySelector('#todos') → null", { tone: 'danger', state: 'error' }),
          err: chip(660, 450, "TypeError: … of null", { tone: 'danger', icon: 'bug' }),
        },
        links: [link('doc', 'head'), link('head', 'q', { state: 'error' }), link('q', 'err', { state: 'error' })],
      },
    },
    {
      short: 'Walk',
      beat: 'technique',
      title: 'Move around the tree from any element',
      body: [
        'Once you have one element, you can reach its neighbours: `parentElement` goes up one level, `children` lists the elements inside, and `nextElementSibling` moves sideways.',
        'The most useful is `closest(selector)`: it walks **up** from an element until something matches. Given a click on a button inside a list item, `button.closest(\'li\')` finds that item.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const first = document.querySelector('li');\nfirst.parentElement;          // <ul id="todos">\nfirst.nextElementSibling;     // the second <li>\nfirst.closest('ul');          // <ul> — walks up`, hl: [4] },
      scene: { ...tree({ li1: 'active', ul: 'ok', li2: 'ok' }), flows: [flow(['li1', 'ul'], { kind: 'event', label: "closest('ul')", every: 3.4 })] },
    },
    {
      short: 'Read',
      beat: 'technique',
      title: 'Read what an element holds',
      body: [
        '`el.textContent` is the text inside. Form fields have a `value` (always a string). `el.getAttribute(\'href\')` reads any attribute, and `el.dataset` reads the `data-*` attributes you add for your own use: `data-id="3"` becomes `el.dataset.id`.',
        'Elements are objects, so they are full of properties: `id`, `className`, `checked`, `disabled`…',
      ],
      code: { file: 'app.js', lang: 'js', code: `const li = document.querySelector('li');\nli.textContent;        // 'Buy milk'\nli.dataset.id;         // '3'   (from data-id="3")\n\nconst input = document.querySelector('input');\ninput.value;           // what the user typed (a string)`, hl: [2, 3, 6] },
      scene: {
        nodes: {
          page: page(),
          el: doc(660, 290, '<li data-id="3">', [field('textContent', "'Buy milk'", { hl: true }), field('dataset.id', "'3'", { hl: true }), field('className', "'todo'"), field('parentElement', '<ul id="todos">')], { w: 330 }),
        },
        links: [link('page', 'el', { tone: 'client' })],
      },
    },
    {
      short: 'DevTools',
      beat: 'insight',
      title: 'DevTools shows the live tree, not your file',
      body: [
        'The **Elements** panel in DevTools shows the DOM as it is **right now** — including everything JavaScript has added or changed since the page loaded. “View source” shows the original HTML file.',
        'Select an element there, switch to the Console, and `$0` is that element. It is the quickest way to try out a selector before putting it in your code.',
      ],
      detail: [
        h('A selector workflow'),
        walk(['1', 'Right-click the element on the page → Inspect.'], ['2', 'In the Console, try `document.querySelectorAll(\'your selector\')`.'], ['3', 'When it returns exactly what you want, copy it into your code.']),
        callout('picture', 'The HTML file is the recipe; the DOM is the dish on the table. DevTools shows you the dish — with everything JavaScript has added since.'),
        keys('DevTools Elements = the live DOM.', '`$0` in the Console is the element you selected.'),
      ],
      code: { file: 'console', lang: 'js', code: `$0;                          // the element selected in Elements\n$0.textContent;\ndocument.querySelectorAll('#todos li').length;`, hl: [1] },
      scene: {
        nodes: {
          file: code(200, 290, `<ul id="todos">\n  <li>Buy milk</li>\n</ul>`, { file: 'todos.html (the file)', w: 300 }),
          live: code(720, 290, `<ul id="todos">\n  <li>Buy milk</li>\n  <li>Call Ada</li>\n  <li class="new">Pay rent</li>\n</ul>`, { file: 'Elements panel (live)', w: 340, hl: [4] }),
        },
        links: [link('file', 'live', { label: 'JavaScript changed it', tone: 'client' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: search a tree yourself',
      body: [
        'The runner has no real page, so here is a tiny tree of plain objects: each node has a `tag`, maybe an `id`, and `children`. Write `findById(node, id)` — what `getElementById` does: return the node with that `id`, searching the children recursively, or `null`.',
      ],
      practice: practice(
        'Return the node whose id matches, searching children recursively, or null.',
        `function findById(node, id) {\n  // check this node, then each child\n}\n\nconst body = { tag: 'body', children: [\n  { tag: 'h1', children: [] },\n  { tag: 'ul', id: 'todos', children: [\n    { tag: 'li', id: 'first', children: [] },\n  ] },\n] };\nconsole.log(findById(body, 'first'));`,
        `function findById(node, id) {\n  if (node.id === id) return node;\n  for (const child of node.children) {\n    const found = findById(child, id);\n    if (found) return found;\n  }\n  return null;\n}`,
        [
          { label: 'finds a direct child', run: "(() => { const t = { tag: 'body', children: [{ tag: 'ul', id: 'todos', children: [] }] }; return findById(t, 'todos').tag === 'ul'; })()" },
          { label: 'finds a nested node', run: "(() => { const t = { tag: 'body', children: [{ tag: 'ul', children: [{ tag: 'li', id: 'x', children: [] }] }] }; return findById(t, 'x').tag === 'li'; })()" },
          { label: 'returns null when missing', run: "findById({ tag: 'body', children: [] }, 'nope') === null" },
        ],
        ['First: if (node.id === id) return node;', 'Then loop over node.children and call findById on each.', 'Return the first non-null result; return null at the end.'],
      ),
      scene: tree({ body: 'active', ul: 'active', li1: 'ok' }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'The DOM',
      body: [
        'The browser turns HTML into the {client:DOM}: a tree of objects starting at `document`, where each node has a parent and children. It is what you see, and what your JavaScript changes.',
        'Find elements with `querySelector` (first match) and `querySelectorAll` (all), walk with `parentElement`, `children` and `closest`, and read `textContent`, `value`, attributes and `dataset`. A {danger:null} usually means a typo — or a script without `defer` that ran before the HTML was read.',
      ],
      scene: tree({ ul: 'active' }),
    },
  ],
});
