import { box, callout, choice, defineLesson, defineSandbox, fmt, keys, range, table, zone } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

/* ---------- a grid drawn to scale: 1 world unit ≈ 1.6 CSS px, the container's left edge fixed ---------- */
const SCALE = 0.62;
const X0 = 120;
const Y0 = 110;
const ROW_H = 64;
const GAP_PX = 16;

/** Columns and their width for `repeat(auto-fill, minmax(min, 1fr))` — the browser's own arithmetic. */
function autoFill(widthPx: number, minPx: number, gapPx = GAP_PX) {
  const cols = Math.max(1, Math.floor((widthPx + gapPx) / (minPx + gapPx)));
  const colPx = (widthPx - (cols - 1) * gapPx) / cols;
  return { cols, colPx };
}

function cards(widthPx: number, cols: number, colPx: number, n = 6, label?: string): Scene {
  const wUnits = widthPx * SCALE;
  const colU = colPx * SCALE;
  const gapU = GAP_PX * SCALE;
  const rows = Math.ceil(n / cols);
  const hUnits = rows * ROW_H + (rows - 1) * gapU;
  const nodes: Record<string, NodeSpec> = {
    g: zone(X0 + wUnits / 2, Y0 + hUnits / 2, wUnits + 30, hUnits + 50, label ?? `${fmt(widthPx)}px wide · ${cols} column${cols === 1 ? '' : 's'}`, { tone: 'client' }),
  };
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    nodes[`c${i}`] = box(X0 + c * (colU + gapU) + colU / 2, Y0 + r * (ROW_H + gapU) + ROW_H / 2, `${i + 1}`, { tone: 'client', w: colU, h: ROW_H });
  }
  return { nodes };
}

/* a fixed 3-column grid, and the page layout with named areas */
const three = (span = false): Scene => {
  const colU = 160;
  const gapU = 14;
  const nodes: Record<string, NodeSpec> = { g: zone(X0 + (3 * colU + 2 * gapU) / 2, 260, 3 * colU + 2 * gapU + 30, 300, 'grid-template-columns: repeat(3, 1fr)', { tone: 'client' }) };
  const place = (id: string, col: number, row: number, cspan: number, label: string, tone: NodeSpec['tone'] = 'client') => {
    const w = cspan * colU + (cspan - 1) * gapU;
    nodes[id] = box(X0 + col * (colU + gapU) + w / 2, 160 + row * (ROW_H + gapU) + ROW_H / 2, label, { tone, w, h: ROW_H });
  };
  if (span) {
    place('a', 0, 0, 3, 'grid-column: 1 / -1', 'warn');
    place('b', 0, 1, 2, 'span 2', 'ok');
    place('c', 2, 1, 1, 'C');
    place('d', 0, 2, 1, 'D');
    place('e', 1, 2, 1, 'E');
    place('f', 2, 2, 1, 'F');
  } else ['A', 'B', 'C', 'D', 'E', 'F'].forEach((l, i) => place(l, i % 3, Math.floor(i / 3), 1, l));
  return { nodes };
};

const areas = (): Scene => ({
  nodes: {
    g: zone(430, 300, 640, 440, 'grid-template-areas', { tone: 'client' }),
    header: box(430, 135, 'header', { tone: 'client', w: 590, h: 60 }),
    side: box(205, 300, 'side', { tone: 'neutral', w: 140, h: 230 }),
    main: box(505, 300, 'main', { tone: 'client', w: 440, h: 230 }),
    footer: box(430, 465, 'footer', { tone: 'client', w: 590, h: 60 }),
  },
});

/* ---------- the sandbox ---------- */
const sandbox = defineSandbox({
  intro: 'Resize the container, change the smallest column you’ll allow, and watch auto-fill decide how many columns fit.',
  controls: [
    range('w', 'Container width', { min: 300, max: 1200, value: 700, step: 10, unit: 'px', format: fmt }),
    choice('min', 'minmax( ? , 1fr)', [
      ['160', '160px'],
      ['220', '220px'],
      ['300', '300px'],
    ], '220'),
  ],
  compute: (v) => {
    const w = Number(v.w);
    const min = Number(v.min);
    const { cols, colPx } = autoFill(w, min);
    return {
      scene: cards(w, cols, colPx),
      metrics: { cols, colw: Math.round(colPx) },
      note: `**${cols} column${cols === 1 ? '' : 's'}** of ${Math.round(colPx)}px: \`repeat(auto-fill, minmax(${min}px, 1fr))\` fits as many ${min}px columns as it can (with 16px gaps), then shares the leftover space between them${cols === 1 ? ' — a phone-width layout, with no media query' : ''}.`,
      tone: cols === 1 ? 'warn' : 'ok',
    };
  },
});

export default defineLesson({
  metrics: [
    { id: 'cols', label: 'Columns', better: 'higher' },
    { id: 'colw', label: 'Column width', unit: 'px' },
  ],
  goals: [
    { text: 'Why some layouts need rows and columns', step: 1 },
    { text: 'Columns with fr units', step: 3 },
    { text: 'Span items across columns', step: 4 },
    { text: 'A page layout with named areas', step: 5 },
    { text: 'Responsive columns without media queries', step: 6 },
  ],
  steps: [
    {
      short: 'Two directions',
      beat: 'problem',
      title: 'Flexbox thinks in one line at a time',
      body: [
        'Flexbox is perfect for a row of things. But a gallery of cards is rows **and** columns: with flex-wrap, each row is laid out on its own, so a short last row stretches wide or the columns stop lining up. A page with a header, sidebar, content and footer is two-dimensional too.',
        'CSS Grid is built for exactly this: you describe the columns (and rows) once, and every item snaps into the cells.',
      ],
      scene: cards(700, 3, (700 - 32) / 3, 6, 'what we want: aligned rows and columns'),
    },
    {
      short: 'display: grid',
      beat: 'solution',
      title: 'display: grid and grid-template-columns',
      body: [
        '`display: grid` on the parent, then `grid-template-columns` lists the columns: `200px 200px 200px` for three fixed columns, or `repeat(3, 1fr)` for three equal ones. Items fill the cells in order, left to right, top to bottom, adding rows as needed.',
        '`gap` sets the space between rows and columns — exactly as in flexbox.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.gallery {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 16px;\n}`, hl: [2, 3] },
      detail: [keys('`display: grid` on the parent; describe the columns; items flow into the cells.')],
      scene: three(),
    },
    {
      short: 'fr',
      beat: 'technique',
      title: 'The fr unit: a share of the free space',
      body: [
        '`fr` means a **fraction of the free space**: `1fr 1fr 1fr` gives three equal columns; `2fr 1fr` gives the first twice the second. Mix it with fixed sizes — `240px 1fr` is a fixed sidebar and a main column that takes the rest.',
        '`minmax(min, max)` sets limits: `minmax(200px, 1fr)` means “at least 200px, otherwise an equal share”.',
      ],
      code: { file: 'style.css', lang: 'css', code: `grid-template-columns: 1fr 1fr 1fr;      /* three equal */\ngrid-template-columns: 2fr 1fr;          /* 2 : 1 */\ngrid-template-columns: 240px 1fr;        /* sidebar + main */\ngrid-template-columns: repeat(3, minmax(200px, 1fr));`, hl: [3] },
      detail: [table(['Columns', 'Gives'], ['`1fr 1fr 1fr`', 'three equal'], ['`2fr 1fr`', 'two thirds + one third'], ['`240px 1fr`', 'fixed + the rest'], ['`repeat(4, 1fr)`', 'four equal, shorter to write']), keys('`fr` shares the space left after fixed sizes and gaps.')],
      scene: three(),
    },
    {
      short: 'span',
      beat: 'technique',
      title: 'Items can span several columns',
      body: [
        'An item can take more than one cell. `grid-column: span 2` makes it two columns wide. Grid lines are numbered from 1 at the left edge, and `-1` is the last one, so `grid-column: 1 / -1` stretches an item across the **whole** row — a full-width banner inside a grid of cards.',
        '`grid-row: span 2` does the same vertically.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.banner   { grid-column: 1 / -1; }  /* the whole row */\n.featured { grid-column: span 2; }  /* two columns */`, hl: [1, 2] },
      scene: three(true),
    },
    {
      short: 'Areas',
      beat: 'technique',
      title: 'A whole page layout, drawn in text',
      body: [
        '`grid-template-areas` lets you name regions and draw the layout as text, row by row. Then each element says which area it goes in. The CSS looks like the page.',
        'Change the drawing inside a media query and the same HTML rearranges for phones — everything in one column, say.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.page {\n  display: grid;\n  grid-template-columns: 200px 1fr;\n  grid-template-areas:\n    "header header"\n    "side   main"\n    "footer footer";\n  gap: 16px;\n}\nheader { grid-area: header; }\naside  { grid-area: side; }\nmain   { grid-area: main; }\nfooter { grid-area: footer; }`, hl: [4, 5, 6, 7] },
      scene: areas(),
    },
    {
      short: 'auto-fill',
      beat: 'technique',
      title: 'Responsive columns without a single media query',
      body: [
        '`repeat(auto-fill, minmax(220px, 1fr))` says: “fit as many columns of at least 220px as you can, then share out what’s left”. On a wide screen that’s four or five columns; on a phone it’s one. No breakpoints to maintain.',
        'It’s the most useful line of grid you’ll write — every card gallery, product list and dashboard tile grid uses it.',
      ],
      check: {
        q: 'A container is 700px wide with `grid-template-columns: repeat(auto-fill, minmax(220px, 1fr))` and no gap. How many columns are there?',
        options: ['2', '3', '4', 'It depends on how many items there are'],
        answer: 1,
        explain: '700 ÷ 220 = 3.18, so three 220px columns fit and a fourth doesn’t. The leftover 40px is shared out, making each column about 233px.',
      },
      code: { file: 'style.css', lang: 'css', code: `.cards {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));\n  gap: 16px;\n}`, hl: [3] },
      scene: cards(700, 3, (700 - 32) / 3),
    },
    {
      short: 'Grid or flex?',
      beat: 'tradeoff',
      title: 'Grid or flexbox?',
      body: [
        'Use **flexbox** when things flow in **one direction** and their own size matters: a navbar, a row of buttons, centring one thing, an icon beside text. Use **grid** when you want **rows and columns** to line up, or you’re laying out a whole page.',
        'They work together all the time: a grid for the page, flexbox inside each card.',
      ],
      detail: [table(['', 'Flexbox', 'Grid'], ['Thinks in', 'one line', 'rows and columns'], ['Size comes from', 'the items', 'the container’s tracks'], ['Great for', 'navbars, toolbars, centring', 'galleries, dashboards, page layout']), callout('insight', 'If you find yourself fighting flexbox to make rows line up, switch to grid. If you’re fighting grid to let items size themselves, switch to flex.'), keys('One direction → flexbox. Two directions → grid.')],
      scene: areas(),
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'How many columns fit?',
      body: [
        'Drag the container from phone width to desktop and change the smallest allowed column. Before each change, guess the number of columns — then check.',
        'Then build one in the **Playground** exercise *A card gallery with grid*.',
      ],
      callout: { kind: 'tip', text: 'DevTools has a grid overlay: click the “grid” badge next to the container in the Elements panel and the lines and gaps are drawn on the page.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'CSS Grid',
      body: [
        '`display: grid` on the {client:parent}; `grid-template-columns` describes the columns; items flow into the cells and `gap` spaces them. `fr` is a share of the free space; `minmax()` sets limits.',
        '`grid-column: span 2` or `1 / -1` stretches items; `grid-template-areas` draws a page in text. {ok:repeat(auto-fill, minmax(220px, 1fr))} gives responsive columns with no media queries. Rows and columns → grid; one direction → flexbox.',
      ],
      scene: cards(1000, 4, (1000 - 48) / 4),
    },
  ],
});
