import { box, browser, callout, chip, code, defineLesson, flow, h, keys, link, p, table, walk } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: the CSS on the left, the page on the right ---------- */
const css = (src: string, o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(255, 300, src, { file: 'style.css', lang: 'css', w: 390 }), ...o }) as NodeSpec;
const page = (screen: ScreenLine[], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(770, 300, { w: 300, h: 250, url: 'asha-bakery.com', screen }), ...o }) as NodeSpec;
const styles = (o = {}) => link('css', 'page', { tone: 'client', ...o });
const bakery: ScreenLine[] = [
  { t: 'h', text: 'Asha’s Bakery' },
  { t: 'text', text: 'Fresh bread every morning.' },
  { t: 'item', text: 'Sourdough — ₹180' },
  { t: 'btn', text: 'Order for Saturday' },
];

/* two rules competing for one element */
const contest = (winner: 'a' | 'b' | 'none') => ({
  nodes: {
    a: chip(250, 200, 'p { color: red }', { tone: winner === 'a' ? 'ok' : 'neutral', state: winner === 'b' ? 'dim' : undefined, badge: { text: '0,0,1', tone: 'neutral' } }),
    b: chip(250, 400, '.price { color: green }', { tone: winner === 'b' ? 'ok' : 'neutral', state: winner === 'a' ? 'dim' : undefined, badge: { text: '0,1,0', tone: 'neutral' } }),
    el: box(720, 300, '<p class="price">', { sub: winner === 'none' ? 'red? green?' : winner === 'b' ? 'green — the class wins' : 'red', tone: winner === 'b' ? 'ok' : 'client', icon: 'code', w: 260, state: winner === 'none' ? 'busy' : 'ok' }),
  },
  links: [link('a', 'el', { tone: winner === 'b' ? 'neutral' : 'client', state: winner === 'b' ? 'off' : undefined }), link('b', 'el', { tone: winner === 'b' ? 'ok' : 'client', state: winner === 'b' ? 'active' : undefined })],
});

export default defineLesson({
  goals: [
    { text: 'Read and write a CSS rule', step: 1 },
    { text: 'Choose elements with selectors', step: 3 },
    { text: 'Predict which rule wins (the cascade)', step: 5 },
    { text: 'What children inherit', step: 6 },
    { text: 'Name your values with custom properties', step: 8 },
  ],
  steps: [
    {
      short: 'Rules',
      beat: 'setup',
      title: 'HTML says what it is; CSS says how it looks',
      body: [
        'CSS — Cascading Style Sheets — is a list of [[css-rule|rules]]. Each rule has a **selector** (which elements) and **declarations** (what to change): `h1 { color: #b4441c; }` makes every `<h1>` rust-red.',
        'The HTML doesn’t change at all. That separation is the point: the same content can look completely different — on a phone, in dark mode, printed — just by changing the CSS.',
      ],
      code: { file: 'style.css', lang: 'css', code: `h1 {\n  color: #b4441c;\n  font-size: 2.5rem;\n}\n\nbody {\n  font-family: Georgia, serif;\n  max-width: 40rem;\n  margin: 2rem auto;\n}`, hl: [1, 2, 3] },
      detail: [
        walk(['h1', 'the **selector**: which elements this rule is for'], ['{ … }', 'the **declaration block**'], ['color: #b4441c;', 'one **declaration**: a property, a colon, a value, a semicolon']),
        callout('mistake', 'A missing semicolon or brace. CSS doesn’t show an error — it quietly ignores the broken declaration (sometimes the rest of the rule too). If a style “does nothing”, check the punctuation first.'),
        keys('A rule = selector + declarations.', 'CSS never changes the HTML — only how it looks.'),
      ],
      scene: { nodes: { css: css(`h1 {\n  color: #b4441c;\n  font-size: 2.5rem;\n}`, { hl: [1, 2] }), page: page(bakery) }, links: [styles({ label: 'styles' })], flows: [flow(['css', 'page'], { kind: 'data', label: 'h1 → rust-red', every: 4 })] },
    },
    {
      short: 'Where',
      beat: 'technique',
      title: 'Where CSS lives',
      body: [
        'Three places, one right answer most of the time. A **separate file** linked from the head (`<link rel="stylesheet" href="style.css">`) can style every page of the site, and the browser downloads it once and reuses it.',
        'A `<style>` block in the head works for a single page. An inline `style="…"` attribute on one element is the hardest to maintain and beats almost every other rule — keep it for quick experiments.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<!-- 1. a file: one place, every page -->\n<link rel="stylesheet" href="style.css">\n\n<!-- 2. a style block: this page only -->\n<style> h1 { color: #b4441c; } </style>\n\n<!-- 3. inline: this one element -->\n<h1 style="color: #b4441c">Asha's Bakery</h1>`, hl: [2] },
      scene: {
        nodes: {
          file: chip(240, 300, 'style.css', { tone: 'client', icon: 'file', state: 'active' }),
          p1: chip(720, 160, 'index.html', { tone: 'client', icon: 'file' }),
          p2: chip(720, 300, 'menu.html', { tone: 'client', icon: 'file' }),
          p3: chip(720, 440, 'about.html', { tone: 'client', icon: 'file' }),
        },
        links: [link('file', 'p1', { tone: 'client' }), link('file', 'p2', { tone: 'client' }), link('file', 'p3', { tone: 'client' })],
        flows: [flow(['file', 'p2'], { kind: 'data', label: 'one file, every page', every: 4 })],
      },
    },
    {
      short: 'Selectors',
      beat: 'technique',
      title: 'Selectors pick the elements',
      body: [
        'A [[selector|selector]] can match by tag (`p`), by class (`.price` — any element with `class="price"`), by id (`#hours`), by position (`nav a` — links inside a nav), or by state (`a:hover` — a link under the pointer).',
        'Classes are the everyday tool: put `class="price"` on whatever should look like a price, and style `.price` once. An element can have several classes: `class="price sale"`.',
      ],
      code: { file: 'style.css', lang: 'css', code: `p { line-height: 1.6; }\n.price { font-weight: 700; }\n#hours { border: 2px solid; }\nnav a { text-decoration: none; }\na:hover { text-decoration: underline; }\n.price.sale { color: #c0262d; }`, hl: [2] },
      detail: [
        table(['Selector', 'Matches'], ['`p`', 'every `<p>`'], ['`.price`', 'every element with class `price`'], ['`#hours`', 'the one element with `id="hours"`'], ['`nav a`', '`<a>` anywhere inside a `<nav>`'], ['`ul > li`', '`<li>` directly inside a `<ul>`'], ['`a:hover`', 'a link while the pointer is over it'], ['`input:focus-visible`', 'a field with keyboard focus'], ['`.price.sale`', 'elements with **both** classes']),
        callout('tip', 'Style with classes, not ids. An id can only be used once and beats classes in the cascade, which makes it hard to override later.'),
        keys('Classes are reusable names for styling.', 'Pseudo-classes like `:hover` and `:focus-visible` style states.'),
      ],
      scene: {
        nodes: {
          css: css(`.price {\n  font-weight: 700;\n}`, { hl: [1] }),
          page: page([{ t: 'h', text: 'Asha’s Bakery' }, { t: 'item', text: 'Sourdough — ₹180' }, { t: 'item', text: 'Rye — ₹160' }]),
          m: chip(770, 500, '2 elements match .price', { tone: 'client' }),
        },
        links: [styles({ label: '.price' }), link('page', 'm', { style: 'dashed', arrow: false })],
      },
    },
    {
      short: 'Conflict',
      beat: 'problem',
      title: 'Two rules, one element — which wins?',
      body: [
        'The paragraph `<p class="price">` is matched by two rules. One says red, one says green. The browser can only paint it one colour.',
        'Many beginners assume the rule written **last** wins. Sometimes it does — but not here.',
      ],
      check: {
        q: 'style.css has `.price { color: green; }` first, then `p { color: red; }` below it. What colour is `<p class="price">`?',
        options: ['Red — the last rule wins', 'Green — a class selector beats a tag selector', 'Brown — the colours mix', 'Black — conflicting rules cancel out'],
        answer: 1,
        explain: 'Order only breaks ties. Before that, the browser compares how specific the selectors are, and a class is more specific than a tag — so green wins even though red comes later.',
      },
      code: { file: 'style.css', lang: 'css', code: `.price { color: green; }\n\np { color: red; }`, hl: [1, 3] },
      scene: contest('none'),
    },
    {
      short: 'Cascade',
      beat: 'solution',
      title: 'The cascade decides, in a fixed order',
      body: [
        'When rules conflict, the [[cascade|cascade]] settles it in steps. First, **importance**: a declaration marked `!important` beats normal ones. Then [[specificity|specificity]]: an id beats any number of classes, a class beats any number of tags. Only if those tie does **order** decide: the later rule wins.',
        'Inline `style="…"` attributes beat every selector. That’s why they’re hard to override — and why `!important` gets used to fight them, which starts an arms race. Avoid both.',
      ],
      code: { file: 'style.css', lang: 'css', code: `p { color: red; }              /* 0,0,1 */\n.price { color: green; }       /* 0,1,0  ← wins */\nnav .price { color: blue; }    /* 0,1,1  beats .price */\n#hours { color: purple; }      /* 1,0,0  beats all classes */`, hl: [2] },
      detail: [
        h('Specificity, as three counts'),
        table(['Selector', 'ids, classes, tags'], ['`p`', '0, 0, 1'], ['`.price`', '0, 1, 0'], ['`nav .price`', '0, 1, 1'], ['`.card .price.sale`', '0, 3, 0'], ['`#hours`', '1, 0, 0']),
        p('Two `.price` rules with equal specificity? The one later in the file wins. A rule with an id in it beats any rule made only of classes and tags — however many it has.'),
        callout('picture', 'Compare the counts left to right, like versions or sports scores: 1,0,0 beats 0,9,9.'),
        keys('Importance, then specificity, then order.', 'Keep selectors short (one or two classes) and you’ll rarely fight the cascade.'),
      ],
      scene: contest('b'),
    },
    {
      short: 'Inheritance',
      beat: 'technique',
      title: 'Some properties pass down to children',
      body: [
        'Set `font-family` or `color` on `<body>` and every paragraph, heading and list inside picks it up: text properties are **inherited**. Box properties — `margin`, `padding`, `border`, `background`, `width` — are not; each element starts fresh.',
        'So set the page’s font, colour and line height once, on `body`, and override only where something differs.',
      ],
      code: { file: 'style.css', lang: 'css', code: `body {\n  font-family: system-ui, sans-serif;\n  color: #2b2620;\n  line-height: 1.6;\n  border: 1px solid;   /* not inherited */\n}`, hl: [2, 3, 4], err: [] },
      detail: [table(['Inherited', 'Not inherited'], ['`color`, `font-*`', '`margin`, `padding`'], ['`line-height`, `text-align`', '`border`, `background`'], ['`letter-spacing`, `visibility`', '`width`, `height`, `display`']), keys('Text properties inherit; box properties don’t.', 'Set fonts and colours on `body`, once.')],
      scene: {
        nodes: {
          body: chip(500, 120, 'body { font-family; color }', { tone: 'client', state: 'active' }),
          h1: chip(260, 300, 'h1', { tone: 'client', state: 'ok' }),
          p: chip(500, 300, 'p', { tone: 'client', state: 'ok' }),
          li: chip(740, 300, 'li', { tone: 'client', state: 'ok' }),
          note: box(500, 460, 'same font and colour, inherited', { tone: 'ok', w: 320 }),
        },
        links: [link('body', 'h1'), link('body', 'p'), link('body', 'li'), link('p', 'note', { style: 'dashed', arrow: false })],
        flows: [flow(['body', 'p'], { kind: 'data', label: 'inherit', every: 3.8 })],
      },
    },
    {
      short: 'Values',
      beat: 'technique',
      title: 'Colours, fonts and units',
      body: [
        'Colours can be names (`tomato`), hex (`#b4441c`), `rgb()` or `hsl()`. Fonts are a list to fall back through: `font-family: Inter, system-ui, sans-serif` uses Inter if it has loaded, else the system font.',
        'Sizes need units. `px` is fixed. `rem` is relative to the root font size — 16px by default, but larger if the reader has set their browser to bigger text — so `rem` for font sizes respects their choice. `%` is relative to the parent, `ch` to the width of a character (good for line length).',
      ],
      code: { file: 'style.css', lang: 'css', code: `h1 { font-size: 2.5rem; }        /* 40px at default size */\np { max-width: 65ch; }           /* about 65 characters */\n.card { border: 1px solid #ddd; }\n.btn { background: hsl(16 72% 41%); }`, hl: [1, 2] },
      detail: [table(['Unit', 'Relative to', 'Use for'], ['`px`', 'nothing (fixed)', 'borders, small details'], ['`rem`', 'the root font size', 'font sizes, spacing'], ['`%`', 'the parent', 'widths'], ['`ch`', 'a character’s width', 'line length'], ['`vw` / `vh`', 'the window', 'full-screen sections']), keys('`rem` for type respects the reader’s font size.', 'Lines of 50–75 characters are easiest to read.')],
      scene: { nodes: { css: css(`h1 { font-size: 2.5rem; }\np  { max-width: 65ch; }`, { hl: [1, 2] }), page: page(bakery) }, links: [styles()] },
    },
    {
      short: 'Variables',
      beat: 'insight',
      title: 'Custom properties: name your values once',
      body: [
        '[[custom-property|Custom properties]] (CSS variables) let you name a value and reuse it: declare `--brand: #b4441c;` on `:root`, then write `color: var(--brand)` anywhere. Change the colour in one place and the whole site follows. Swap the values inside a dark-mode rule and you have dark mode.',
        'Modern CSS also nests rules natively — `.card { & h2 { … } }` works in every current browser — so many things that once needed a preprocessor like Sass are now plain CSS.',
      ],
      code: { file: 'style.css', lang: 'css', code: `:root {\n  --brand: #b4441c;\n  --radius: 12px;\n}\n.btn  { background: var(--brand); border-radius: var(--radius); }\nh1    { color: var(--brand); }\n\n@media (prefers-color-scheme: dark) {\n  :root { --brand: #f08a5d; }\n}`, hl: [2, 5, 9] },
      detail: [
        callout('insight', 'Frameworks like Tailwind CSS put small utility classes in the HTML (`class="px-4 font-bold"`), and AI tools often write Tailwind by default. It’s still CSS underneath — the same selectors, cascade and box model — so everything in these lessons still applies when you read it.'),
        keys('`--name: value` on `:root`, `var(--name)` to use it.', 'One change updates every use — themes and dark mode for free.'),
      ],
      scene: {
        nodes: {
          root: chip(250, 300, ':root { --brand }', { tone: 'warn', state: 'active' }),
          b: chip(720, 170, '.btn → var(--brand)', { tone: 'client' }),
          h: chip(720, 300, 'h1 → var(--brand)', { tone: 'client' }),
          l: chip(720, 430, 'a → var(--brand)', { tone: 'client' }),
        },
        links: [link('root', 'b', { tone: 'warn' }), link('root', 'h', { tone: 'warn' }), link('root', 'l', { tone: 'warn' })],
        flows: [flow(['root', 'h'], { kind: 'data', label: '#b4441c', every: 3.8 })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Style the bakery page',
      body: [
        'Link a stylesheet to your page. Set the font, colour and line height on `body`; give the `<h1>` a brand colour from a custom property; style a `.price` class and use it on two elements. Then open DevTools, click an element, and read the **Styles** panel: it lists every rule that matched, with the losers crossed out.',
        'The **Playground** exercise *Style the bakery page* checks each of these for you.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for “CSS for this page using custom properties for the colours”. Then check in DevTools that nothing is fighting — crossed-out rules and `!important` are signs of a mess to clean up.' },
      code: { file: 'style.css', lang: 'css', code: `:root { --brand: #b4441c; }\n\nbody {\n  font-family: system-ui, sans-serif;\n  line-height: 1.6;\n  color: #2b2620;\n}\nh1 { color: var(--brand); }\n.price { font-weight: 700; }`, hl: [1, 8, 9] },
      scene: { nodes: { css: css(`:root { --brand: #b4441c; }\nbody { font-family: system-ui; }\nh1 { color: var(--brand); }\n.price { font-weight: 700; }`), page: page(bakery, { state: 'ok' }) }, links: [styles({ tone: 'ok' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'What CSS is',
      body: [
        'CSS is rules: a {client:selector} and declarations. Keep it in a linked file. Select by tag, `.class`, `#id`, position (`nav a`) or state (`:hover`) — classes are the everyday tool.',
        'When rules conflict, the {warn:cascade} decides: importance, then {warn:specificity} (id > class > tag), then order. Text properties inherit; box properties don’t. Use `rem` for type, `ch` for line length, and {ok:custom properties} to name values once.',
      ],
      scene: { nodes: { css: css(`h1 { color: var(--brand); }\n.price { font-weight: 700; }`), page: page(bakery) }, links: [styles()] },
    },
  ],
});

