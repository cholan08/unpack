import { box, callout, chip, choice, defineLesson, defineSandbox, keys, table, zone } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

/* ---------- a flex container drawn to scale: inner area 600 × 300 world units ---------- */
const L = 200;
const T = 150;
const W = 600;
const H = 300;
const IW = 120; // an item's natural width
const IH = 80; // and height
const GAP = 20;

type Dir = 'row' | 'column';
type Justify = 'start' | 'center' | 'space-between';
type Align = 'stretch' | 'center' | 'start';

/** Where three items land, the way the browser works it out: main axis first, then the cross axis. */
function layout(dir: Dir, justify: Justify, align: Align, n = 3) {
  const main = dir === 'row' ? W : H;
  const size = dir === 'row' ? IW : IH;
  const used = n * size + (n - 1) * GAP;
  let start = 0;
  let step = size + GAP;
  if (justify === 'center') start = (main - used) / 2;
  if (justify === 'space-between') step = size + (main - n * size) / (n - 1);
  const cross = dir === 'row' ? H : W;
  const crossSize = dir === 'row' ? IH : IW;
  const c = align === 'stretch' ? cross : crossSize;
  const crossStart = align === 'center' ? (cross - c) / 2 : 0;
  return Array.from({ length: n }, (_, i) => {
    const m = start + i * step;
    return dir === 'row' ? { x: L + m + size / 2, y: T + crossStart + c / 2, w: size, h: c } : { x: L + crossStart + c / 2, y: T + m + size / 2, w: c, h: size };
  });
}

function flexScene(dir: Dir, justify: Justify, align: Align, o: { label?: string; grow?: boolean } = {}): Scene {
  const items = layout(dir, justify, align);
  if (o.grow && dir === 'row') {
    // the middle item takes all the free space (flex: 1)
    const free = W - 3 * IW - 2 * GAP;
    items[1] = { ...items[1], w: IW + free, x: L + IW + GAP + (IW + free) / 2 };
    items[2] = { ...items[2], x: L + W - IW / 2 };
  }
  const nodes: Record<string, NodeSpec> = {
    c: zone(L + W / 2, T + H / 2, W + 40, H + 60, o.label ?? `display: flex · ${dir}`, { tone: 'client' }),
  };
  ['A', 'B', 'C'].forEach((name, i) => {
    const it = items[i];
    nodes[name] = box(it.x, it.y, o.grow && i === 1 ? 'B · flex: 1' : name, { tone: i === 1 && o.grow ? 'ok' : 'client', w: it.w, h: it.h });
  });
  return { nodes };
}

/* ---------- the sandbox ---------- */
const sandbox = defineSandbox({
  intro: 'Change the three properties and watch where the boxes go. The CSS is written out under the controls.',
  controls: [
    choice('dir', 'flex-direction', [
      ['row', 'row'],
      ['column', 'column'],
    ]),
    choice('justify', 'justify-content', [
      ['start', 'start'],
      ['center', 'center'],
      ['space-between', 'space-between'],
    ]),
    choice('align', 'align-items', [
      ['stretch', 'stretch'],
      ['center', 'center'],
      ['start', 'start'],
    ]),
  ],
  compute: (v) => {
    const dir = v.dir as Dir;
    const justify = v.justify as Justify;
    const align = v.align as Align;
    const mainAxis = dir === 'row' ? 'left → right' : 'top → bottom';
    const crossAxis = dir === 'row' ? 'up and down' : 'left and right';
    return {
      scene: flexScene(dir, justify, align),
      note: `\`flex-direction: ${dir}\` — the main axis runs **${mainAxis}**. \`justify-content: ${justify}\` places the boxes along it; \`align-items: ${align}\` places them across it (${crossAxis})${align === 'stretch' ? ', stretched to fill' : ''}.`,
      tone: 'neutral',
    };
  },
});

export default defineLesson({
  goals: [
    { text: 'Turn on flexbox: container and items', step: 2 },
    { text: 'justify-content: along the main axis', step: 4 },
    { text: 'align-items: across it — and centring', step: 5 },
    { text: 'Which item takes the free space', step: 7 },
    { text: 'Wrap items onto new lines', step: 8 },
  ],
  steps: [
    {
      short: 'Side by side',
      beat: 'problem',
      title: 'Block boxes stack — but layouts need rows',
      body: [
        'Block elements stack on top of each other, each on its own line. But most interfaces are rows: a logo and links in a navbar, an icon beside a label, three cards side by side, two buttons at the bottom of a form.',
        'For years this took hacks (floats, `inline-block` and negative margins). Today one property does it.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<div class="row">\n  <div>A</div>\n  <div>B</div>\n  <div>C</div>\n</div>`, hl: [1] },
      scene: {
        nodes: {
          c: zone(500, 300, 640, 360, 'display: block (the default)', { tone: 'neutral' }),
          A: box(260, 190, 'A', { tone: 'client', w: 120, h: 60 }),
          B: box(260, 290, 'B', { tone: 'client', w: 120, h: 60 }),
          C: box(260, 390, 'C', { tone: 'client', w: 120, h: 60 }),
        },
      },
    },
    {
      short: 'display: flex',
      beat: 'solution',
      title: 'display: flex — the children line up',
      body: [
        'Put `display: flex` on the **parent** and it becomes a [[flex-container|flex container]]: its direct children become **flex items** and line up in a row. Nothing changes on the children themselves.',
        'Flexbox lays things out along one line at a time. That line is the **main axis** — left to right by default. The direction across it is the **cross axis**.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.row {\n  display: flex;   /* on the parent */\n}`, hl: [2] },
      detail: [callout('mistake', 'Putting `display: flex` on the items instead of their parent. The property goes on the box whose **children** you want to arrange.'), keys('`display: flex` goes on the parent.', 'Main axis = the direction items flow; cross axis = across it.')],
      scene: flexScene('row', 'start', 'start'),
    },
    {
      short: 'gap',
      beat: 'technique',
      title: 'gap: space between items, nowhere else',
      body: [
        '`gap` puts space **between** items — not before the first or after the last, so there are no margins to cancel. It works the same in flexbox and grid.',
        'This is the one spacing tool most layouts need.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.row {\n  display: flex;\n  gap: 20px;\n}`, hl: [3] },
      scene: { ...flexScene('row', 'start', 'start'), links: [] },
    },
    {
      short: 'justify',
      beat: 'technique',
      title: 'justify-content: where items sit along the main axis',
      body: [
        '`justify-content` shares out the free space **along** the main axis. `flex-start` (the default) packs items at the start; `center` puts them in the middle; `space-between` puts the first at the start, the last at the end, and spreads the rest; `space-around` and `space-evenly` add space at the ends too.',
        '`space-between` is the classic navbar: logo on the left, links on the right.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.nav {\n  display: flex;\n  justify-content: space-between;\n}`, hl: [3] },
      detail: [table(['justify-content', 'Free space goes'], ['`flex-start`', 'all at the end'], ['`center`', 'half before, half after'], ['`space-between`', 'between items only'], ['`space-evenly`', 'equally between and at both ends'])],
      scene: flexScene('row', 'space-between', 'start'),
    },
    {
      short: 'align',
      beat: 'technique',
      title: 'align-items: where items sit across it — and centring',
      body: [
        '`align-items` places items on the **cross** axis. The default, `stretch`, makes them as tall as the container. `center` centres them; `flex-start` / `flex-end` push them to one side; `baseline` lines up their text.',
        'Together, `justify-content: center` and `align-items: center` put something in the exact middle of a box — the famous “how do I centre a div?”, solved in three lines.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.hero {\n  display: flex;\n  justify-content: center;   /* along */\n  align-items: center;       /* across */\n  min-height: 60vh;\n}`, hl: [3, 4] },
      scene: flexScene('row', 'center', 'center'),
    },
    {
      short: 'column',
      beat: 'technique',
      title: 'flex-direction: column turns the axes',
      body: [
        '`flex-direction: column` makes the main axis run **top to bottom**. The items stack again — but now you control them with flexbox: `gap` between them, `justify-content` for vertical placement, `align-items` for horizontal.',
        'The property names don’t change; what they control does. That’s the one thing that trips everyone up.',
      ],
      check: {
        q: 'A container has `display: flex; flex-direction: column; justify-content: center;` and a fixed height. Which way do its items move to the centre?',
        options: ['Horizontally — justify-content is always horizontal', 'Vertically — in a column the main axis runs top to bottom', 'Both ways', 'Neither: justify-content does nothing in a column'],
        answer: 1,
        explain: '`justify-content` always works along the main axis, and `flex-direction: column` makes that axis vertical. To centre horizontally in a column, use `align-items: center`.',
      },
      code: { file: 'style.css', lang: 'css', code: `.stack {\n  display: flex;\n  flex-direction: column;\n  justify-content: center;  /* now vertical */\n  align-items: center;      /* now horizontal */\n  gap: 20px;\n}`, hl: [3, 4, 5] },
      scene: flexScene('column', 'center', 'center'),
    },
    {
      short: 'flex: 1',
      beat: 'technique',
      title: 'Who takes the free space: flex-grow, shrink, basis',
      body: [
        'By default items are as wide as their content. Give one `flex: 1` and it **grows** to take all the free space — a search box that fills the navbar, a main column beside a fixed sidebar. Give several `flex: 1` and they share it equally.',
        '`flex` is short for three values: `flex-grow` (take free space?), `flex-shrink` (give space up when it’s short?) and `flex-basis` (the starting size). A neat trick: `margin-left: auto` on an item pushes it, and everything after it, to the far end.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.search { flex: 1; }          /* fills what's left */\n.sidebar { flex: 0 0 240px; } /* never grow or shrink */\n.nav .login { margin-left: auto; }  /* push to the end */`, hl: [1, 3] },
      detail: [table(['Shorthand', 'Means'], ['`flex: 1`', 'grow, shrink, start from 0 — share free space'], ['`flex: none`', 'stay at content size'], ['`flex: 0 0 240px`', 'exactly 240px, always']), keys('`flex: 1` = take the free space.', '`margin-left: auto` pushes an item to the end.')],
      scene: flexScene('row', 'start', 'center', { grow: true, label: 'display: flex · B has flex: 1' }),
    },
    {
      short: 'wrap',
      beat: 'technique',
      title: 'flex-wrap: rows that break onto new lines',
      body: [
        'Flex items stay on one line by default, squeezing smaller and smaller. `flex-wrap: wrap` lets them move onto a new line when they run out of room — a row of tags, a set of cards.',
        'Combine it with a starting size: `flex: 1 1 220px` means “about 220px, grow to fill, wrap when there isn’t room for another”. For true rows *and* columns that line up, though, grid is the better tool (next lesson).',
      ],
      code: { file: 'style.css', lang: 'css', code: `.tags {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.cards > * { flex: 1 1 220px; }`, hl: [3, 6] },
      scene: {
        nodes: {
          c: zone(500, 300, 640, 360, 'display: flex · flex-wrap: wrap', { tone: 'client' }),
          t1: chip(260, 200, 'html', { tone: 'client' }),
          t2: chip(380, 200, 'css', { tone: 'client' }),
          t3: chip(520, 200, 'javascript', { tone: 'client' }),
          t4: chip(690, 200, 'accessibility', { tone: 'client' }),
          t5: chip(275, 280, 'flexbox', { tone: 'ok', badge: { text: 'wrapped', tone: 'ok' } }),
          t6: chip(420, 280, 'grid', { tone: 'ok' }),
        },
      },
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Move the boxes yourself',
      body: [
        'Three boxes in a flex container, drawn to scale. Switch the direction, then try each `justify-content` and `align-items` — and predict where the boxes will go before you click.',
        'Then build a real navbar in the **Playground** exercise *A navbar with flexbox*: logo on the left, links on the right, all vertically centred.',
      ],
      callout: { kind: 'tip', text: 'Chrome and Edge DevTools show a small “flex” badge next to flex containers in the Elements panel; click it to see the axes and gaps drawn on the page.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Flexbox',
      body: [
        '`display: flex` on the {client:parent} lines its children up along the {client:main axis} (a row by default). `gap` spaces them. `justify-content` shares out space along the main axis; `align-items` places items across it — both `center` centres anything.',
        '`flex-direction: column` turns the axes. `flex: 1` makes an item take the free space; `margin-left: auto` pushes to the end; `flex-wrap: wrap` lets items flow onto new lines. One direction at a time is flexbox’s job — rows *and* columns is grid’s.',
      ],
      scene: flexScene('row', 'space-between', 'center'),
    },
  ],
});
