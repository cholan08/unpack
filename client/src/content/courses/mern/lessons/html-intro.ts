import { box, browser, callout, chip, code, defineLesson, doc, field, flow, h, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: the file on the left, what the browser draws on the right ---------- */
const file = (src: string, o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(250, 300, src, { file: 'index.html', lang: 'html', w: 390 }), ...o }) as NodeSpec;
const page = (screen: ScreenLine[], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(760, 300, { w: 300, h: 250, url: 'index.html', screen }), ...o }) as NodeSpec;
const reads = link('file', 'page', { label: 'the browser reads it', tone: 'client' });

const bakery: ScreenLine[] = [
  { t: 'h', text: 'Asha’s Bakery' },
  { t: 'text', text: 'Fresh bread every morning.' },
  { t: 'item', text: 'Sourdough' },
  { t: 'item', text: 'Rye' },
];
const bakerySrc = `<h1>Asha's Bakery</h1>
<p>Fresh bread every morning.</p>
<ul>
  <li>Sourdough</li>
  <li>Rye</li>
</ul>`;

/* the tree the browser builds from nested tags */
const tree = (on: Partial<Record<'html' | 'head' | 'body' | 'title' | 'h1' | 'p' | 'ul' | 'li1' | 'li2', NodeSpec['state']>> = {}) => {
  const t = (x: number, y: number, label: string, id: keyof typeof on, tone: NodeSpec['tone'] = 'client') => chip(x, y, label, { tone, state: on[id] });
  return {
    nodes: {
      html: t(500, 80, '<html>', 'html', 'neutral'),
      head: t(270, 190, '<head>', 'head', 'neutral'),
      body: t(690, 190, '<body>', 'body'),
      title: t(270, 300, '<title>', 'title', 'neutral'),
      h1: t(510, 300, '<h1>', 'h1'),
      p: t(690, 300, '<p>', 'p'),
      ul: t(870, 300, '<ul>', 'ul'),
      li1: t(800, 420, '<li>', 'li1'),
      li2: t(940, 420, '<li>', 'li2'),
    },
    links: [link('html', 'head'), link('html', 'body'), link('head', 'title'), link('body', 'h1'), link('body', 'p'), link('body', 'ul'), link('ul', 'li1'), link('ul', 'li2')],
  };
};

export default defineLesson({
  goals: [
    { text: 'What HTML is for', step: 1 },
    { text: 'Elements, tags and attributes', step: 3 },
    { text: 'Why nesting forms a tree', step: 5 },
    { text: 'The skeleton every page shares', step: 6 },
    { text: 'Check what the browser really built', step: 7 },
  ],
  steps: [
    {
      short: 'A text file',
      beat: 'setup',
      title: 'A web page starts as a text file',
      body: [
        'Every page on the web — a shop, a search result, this lesson — arrives in your browser as a file of **HTML**: HyperText Markup Language. It is plain text you can write in any editor, with **tags** that mark what each piece is: this is a heading, this is a paragraph, this is a list.',
        'The browser reads the file from top to bottom and draws it. HTML is not a programming language — it has no logic, no “if”, no loops. It *describes* a page.',
      ],
      code: { file: 'index.html', lang: 'html', code: bakerySrc, hl: [1, 2] },
      scene: { nodes: { file: file(bakerySrc, { hl: [1, 2] }), page: page(bakery) }, links: [reads], flows: [flow(['file', 'page'], { kind: 'data', label: 'HTML', every: 4 })] },
    },
    {
      short: 'No tags',
      beat: 'problem',
      title: 'Without tags, the browser sees one long line',
      body: [
        'Type the same words with no tags and open the file. The browser shows them as **one run-on paragraph**: it ignores your line breaks and squeezes every run of spaces into one.',
        'That’s on purpose. Spacing in the file is for *you*, the person reading the code; the browser only listens to tags. If you want a heading, you have to say so.',
      ],
      check: {
        q: 'An .html file holds three lines of plain text — a name, a sentence, and a list of two breads — with no tags at all. What does the browser show?',
        options: ['Three separate lines, just like the file', 'All the words on one line, joined by single spaces', 'An error: HTML needs tags', 'A blank page'],
        answer: 1,
        explain: 'Browsers collapse line breaks and repeated spaces into a single space, so untagged text becomes one paragraph. Structure comes only from tags.',
      },
      code: { file: 'index.html', lang: 'html', code: `Asha's Bakery\nFresh bread every morning.\nSourdough\nRye` },
      scene: {
        nodes: {
          file: file(`Asha's Bakery\nFresh bread every morning.\nSourdough\nRye`),
          page: page([{ t: 'text', text: 'Asha’s Bakery Fresh bread every morning. Sourdough Rye' }], { state: 'error' }),
        },
        links: [link('file', 'page', { label: 'no structure', tone: 'danger', state: 'error' })],
      },
    },
    {
      short: 'Elements',
      beat: 'solution',
      title: 'Tags wrap content to make an element',
      body: [
        'An [[element|element]] is an opening tag, some content, and a closing tag with a slash: `<p>Fresh bread every morning.</p>`. The tag’s name says what the content **is**: `p` is a paragraph, `h1` the main heading, `li` an item in a list.',
        'Notice what a tag does *not* say: how it looks. `h1` means “the most important heading”, not “big and bold” — the browser gives it a default look, and later CSS decides the real one.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<h1>Asha's Bakery</h1>\n<p>Fresh bread every morning.</p>\n\n<img src="loaf.jpg" alt="A sourdough loaf">\n<br>`, hl: [2], err: [] },
      detail: [
        h('The parts of an element'),
        table(['Part', 'Example', 'What it is'], ['opening tag', '`<p>`', 'starts the element'], ['content', '`Fresh bread…`', 'text, or more elements'], ['closing tag', '`</p>`', 'ends it — note the `/`']),
        callout('tip', 'A few elements can’t hold content, so they have no closing tag: `<img>`, `<br>`, `<input>`, `<meta>`, `<link>`. They are called [[void-element|void elements]].'),
        callout('mistake', 'Forgetting the slash: `<p>Hello<p>` opens a *second* paragraph instead of closing the first.'),
        keys('Element = opening tag + content + closing tag.', 'A tag says what something **is**, not how it looks.'),
      ],
      scene: {
        nodes: {
          open: chip(230, 260, '<p>', { tone: 'client', badge: { text: 'opening tag', tone: 'client' } }),
          content: box(500, 260, 'Fresh bread every morning.', { tone: 'neutral', w: 290 }),
          close: chip(770, 260, '</p>', { tone: 'client', badge: { text: 'closing tag', tone: 'client' } }),
          el: box(500, 430, 'one paragraph element', { sub: 'what the browser makes of it', tone: 'client', icon: 'file', w: 300, state: 'active' }),
        },
        links: [link('open', 'content', { arrow: false }), link('content', 'close', { arrow: false }), link('content', 'el', { tone: 'client' })],
      },
    },
    {
      short: 'Attributes',
      beat: 'technique',
      title: 'Attributes add the details',
      body: [
        'Some elements need more than content. A link needs to know where it goes; an image needs to know which file to show. That information goes in [[attribute|attributes]]: `name="value"` pairs inside the opening tag.',
        '`<a href="menu.html">` — `href` is where the link points. `<img src="loaf.jpg" alt="A sourdough loaf">` — `src` is the file, `alt` the words read out when the image can’t be seen.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<a href="menu.html">See the menu</a>\n\n<img src="loaf.jpg" alt="A sourdough loaf">\n\n<p class="note" id="hours">Open 7–2</p>`, hl: [1, 3] },
      detail: [
        table(['Attribute', 'On', 'Means'], ['`href`', '`<a>`', 'where the link goes'], ['`src`', '`<img>`, `<script>`', 'the file to load'], ['`alt`', '`<img>`', 'a text version of the image'], ['`class`', 'any element', 'a group name, for CSS and JS'], ['`id`', 'any element', 'a unique name on the page']),
        callout('tip', 'Always put attribute values in double quotes. Without them, `alt=A sourdough loaf` stops at the first space.'),
        keys('Attributes live in the opening tag as `name="value"`.', '`class` can repeat across elements; an `id` must be unique on the page.'),
      ],
      scene: {
        nodes: {
          tag: code(250, 300, `<img src="loaf.jpg"\n     alt="A sourdough loaf">`, { file: 'one element', lang: 'html', w: 360, hl: [1, 2] }),
          el: doc(720, 300, '<img> element', [field('src', '"loaf.jpg"', { hl: true }), field('alt', '"A sourdough loaf"', { hl: true }), field('width', '(not set)')], { w: 320 }),
        },
        links: [link('tag', 'el', { label: 'attributes', tone: 'client' })],
      },
    },
    {
      short: 'Nesting',
      beat: 'technique',
      title: 'Elements nest — and nesting makes a tree',
      body: [
        'Elements go inside other elements. A list `<ul>` holds list items `<li>`; the whole page lives inside `<body>`. The browser turns that nesting into a **tree**: every element has one parent, and may have children.',
        'This tree — the [[dom|DOM]] — is what the browser actually draws, what CSS styles and what JavaScript changes. Close tags in the reverse order you opened them, so the tree is never ambiguous.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<ul>\n  <li>Sourdough</li>\n  <li>Rye</li>\n</ul>\n\n<!-- ❌ overlapping: closes in the wrong order -->\n<p><strong>Fresh</p></strong>`, hl: [1, 2, 3, 4], err: [7] },
      detail: [
        callout('picture', 'Nesting is like boxes inside boxes: you can put a small box in a big one, but a box can’t be half inside two others.'),
        callout('tip', 'Indent the children by two spaces. The browser doesn’t care, but you will see the tree at a glance — and so will the next person who reads it.'),
        keys('Every element has one parent; the tree starts at `<html>`.', 'Close the inner element before the outer one.'),
      ],
      scene: tree({ ul: 'active', li1: 'ok', li2: 'ok' }),
    },
    {
      short: 'Skeleton',
      beat: 'technique',
      title: 'Every page shares the same skeleton',
      body: [
        'A real HTML file wraps its content in a few standard lines. `<!DOCTYPE html>` tells the browser to use modern rules. `<html lang="en">` holds everything and says the language. The `<head>` holds facts **about** the page; the `<body>` holds what people **see**.',
        'Two lines in the head matter from day one: `<meta charset="utf-8">` so letters like é and ₹ show correctly, and the viewport line so phones don’t shrink the page to a tiny desktop view.',
      ],
      code: {
        file: 'index.html',
        lang: 'html',
        code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <meta name="viewport" content="width=device-width, initial-scale=1">\n    <title>Asha's Bakery</title>\n  </head>\n  <body>\n    <h1>Asha's Bakery</h1>\n  </body>\n</html>`,
        hl: [1, 4, 5, 6],
      },
      detail: [
        walk(['L1', '[[doctype|`<!DOCTYPE html>`]]: use the modern standard, not 1990s “quirks mode”.'], ['L2', 'The root element; `lang` helps screen readers pronounce the words and helps translation tools.'], ['L4', 'The text encoding. UTF-8 covers every language.'], ['L5', 'Phones: use the screen’s real width.'], ['L6', 'The name on the browser tab, in bookmarks and in search results.'], ['L8–10', 'Everything visible goes in the body.']),
        callout('tip', 'In VS Code, type `!` in an empty .html file and press Tab: it writes this whole skeleton for you.'),
        keys('Head = about the page. Body = the page.', 'Start every file with the doctype, charset and viewport lines.'),
      ],
      scene: { ...tree({ html: 'active', head: 'ok', body: 'ok', title: 'ok' }) },
    },
    {
      short: 'Forgiving',
      beat: 'tradeoff',
      title: 'Browsers forgive mistakes — which hides them',
      body: [
        'Leave out a closing tag and the page usually still looks right: browsers follow detailed rules to repair broken HTML. That makes the web sturdy, but it means a mistake can sit unnoticed until it breaks the layout, a form, or a screen reader.',
        'So check what the browser **actually built**. Right-click → **Inspect** opens DevTools, whose Elements panel shows the repaired tree. The free validator at validator.w3.org lists every error in a file.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<ul>\n  <li>Sourdough\n  <li>Rye\n</ul>\n<p>Open 7–2\n<p>Closed Mondays`, hl: [2, 3, 5, 6] },
      detail: [
        callout('insight', 'Some closing tags really are optional (`</li>`, `</p>` in many places), so the example above is valid. Others are not: a missing `</div>` or `</a>` quietly swallows everything after it.'),
        callout('mistake', 'Trusting “it looks fine”. Looks are the one thing broken HTML is good at hiding.'),
        keys('Browsers repair HTML silently.', 'DevTools → Elements shows the tree they built; the W3C validator lists errors.'),
      ],
      scene: {
        nodes: {
          file: code(240, 300, `<ul>\n  <li>Sourdough\n  <li>Rye\n</ul>`, { file: 'what you wrote', lang: 'html', w: 300 }),
          live: code(740, 300, `<ul>\n  <li>Sourdough</li>\n  <li>Rye</li>\n</ul>`, { file: 'DevTools → Elements', lang: 'html', w: 320, hl: [2, 3] }),
        },
        links: [link('file', 'live', { label: 'repaired', tone: 'client' })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Write a page, open it, inspect it',
      body: [
        'Make a folder, create **index.html**, type the skeleton (or `!` + Tab in VS Code), add an `<h1>` and a `<p>`, save, and double-click the file — it opens in your browser. Change a word, save, refresh. That loop is web development.',
        'Or open the **Playground** (in the Tools section of the sidebar) and start from *Your first web page*: it redraws as you type.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for “an HTML page for a bakery with a heading, an intro and a list of breads”. Then check it yourself — is there one `<h1>`? Does every `<img>` have an `alt`? Is the viewport line there? AI often skips the last two.' },
      code: { file: 'index.html', lang: 'html', code: `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8">\n    <title>About me</title>\n  </head>\n  <body>\n    <h1>Hi, I'm …</h1>\n    <p>I'm learning to build for the web.</p>\n  </body>\n</html>`, hl: [8, 9] },
      scene: {
        nodes: {
          file: file(`<body>\n  <h1>Hi, I'm Sam</h1>\n  <p>I'm learning to build\n     for the web.</p>\n</body>`, { hl: [2, 3] }),
          page: page([{ t: 'h', text: 'Hi, I’m Sam' }, { t: 'text', text: 'I’m learning to build for the web.' }], { state: 'ok' }),
        },
        links: [link('file', 'page', { label: 'save → refresh', tone: 'ok' })],
        flows: [flow(['file', 'page'], { kind: 'data', label: 'save', every: 3.6 })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'What HTML is',
      body: [
        '{client:HTML} describes a page. [[element|Elements]] — an opening tag, content, a closing tag — say what each piece **is**; [[attribute|attributes]] add details like `href`, `src` and `alt`. Elements nest, and the browser turns the nesting into a tree: the {client:DOM}.',
        'Every page shares one skeleton: the doctype, `<html lang>`, a `<head>` about the page (charset, viewport, title) and a `<body>` with what people see. Browsers repair mistakes silently, so check the real tree in DevTools.',
      ],
      scene: { nodes: { file: file(bakerySrc), page: page(bakery) }, links: [reads] },
    },
  ],
});
