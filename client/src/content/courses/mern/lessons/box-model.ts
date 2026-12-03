import { box, callout, chip, defineLesson, doc, field, keys, link, table, walk, zone } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the box as four nested layers on the left, the numbers on the right ---------- */
type L = 'margin' | 'border' | 'padding' | 'content';
const layers = (on: Partial<Record<L, boolean>> = {}, content = 'content · 300 × 120') => ({
  margin: zone(330, 300, 560, 420, 'margin — space outside', { tone: on.margin ? 'warn' : 'neutral' }),
  border: zone(330, 310, 470, 320, 'border', { tone: on.border ? 'danger' : 'neutral' }),
  padding: zone(330, 320, 400, 230, 'padding — space inside', { tone: on.padding ? 'ok' : 'neutral' }),
  content: box(330, 335, content, { tone: 'client', w: 300, h: 110, state: on.content ? 'active' : undefined }),
});
const sizes = (rows: [string, string, boolean?][], label = '.card', o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...doc(830, 300, label, rows.map(([k, v, hl]) => field(k, v, { hl })), { w: 270 }), ...o }) as NodeSpec;

/* ---------- two blocks with margins, for collapsing ---------- */
const stackOf = (gap: number, collapsed: boolean) => ({
  a: box(330, 170, 'h2 { margin-bottom: 24px }', { tone: 'client', w: 360 }),
  gap: chip(330, 170 + 60 + gap / 2, collapsed ? `${gap}px — not 56px` : `${gap}px`, { tone: collapsed ? 'warn' : 'ok' }),
  b: box(330, 170 + 120 + gap, 'p { margin-top: 32px }', { tone: 'client', w: 360 }),
});

export default defineLesson({
  goals: [
    { text: 'The four layers of every box', step: 1 },
    { text: 'Padding vs margin', step: 2 },
    { text: 'Why width: 300px can be 350px wide', step: 3 },
    { text: 'Block, inline and inline-block', step: 5 },
    { text: 'Margins that collapse', step: 6 },
  ],
  steps: [
    {
      short: 'A box',
      beat: 'setup',
      title: 'Every element is a box',
      body: [
        'To CSS, every element — a heading, a paragraph, a button, even a single word in a `<span>` — is a rectangle made of four layers, the [[box-model|box model]]. In the middle is the **content**. Around it, **padding**; around that, the **border**; outside it all, the **margin**.',
        'Every “why is there a gap here?” and “why is this wider than I said?” question is answered by one of these four layers.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.card {\n  width: 300px;          /* the content */\n  padding: 20px;         /* inside the border */\n  border: 5px solid #333;\n  margin: 24px;          /* outside the border */\n}`, hl: [2, 3, 4, 5] },
      detail: [
        table(['Layer', 'What it is', 'Background shows?'], ['content', 'the text or image itself', 'yes'], ['padding', 'space between content and border', '**yes**'], ['border', 'the line around it', 'its own colour'], ['margin', 'space between this box and others', '**no** — always transparent']),
        callout('picture', 'A framed photo: the photo is the content, the mount around it is padding, the frame is the border, and the space on the wall between frames is the margin.'),
        keys('content → padding → border → margin, inside to outside.'),
      ],
      scene: { nodes: { ...layers({ content: true, padding: true, border: true, margin: true }), sz: sizes([['width', '300px'], ['padding', '20px'], ['border', '5px'], ['margin', '24px']]) } },
    },
    {
      short: 'Padding vs margin',
      beat: 'technique',
      title: 'Padding is space inside; margin is space outside',
      body: [
        '**Padding** pushes the content away from the border, and the background fills it — use it for breathing room *inside* a card or button. **Margin** pushes other boxes away, and is always transparent — use it for space *between* things.',
        'Both take one to four values, going clockwise from the top: `padding: 8px 16px` is 8 top and bottom, 16 left and right.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.btn {\n  padding: 8px 16px;     /* top/bottom 8, left/right 16 */\n  background: #b4441c;   /* fills the padding too */\n}\n.card + .card {\n  margin-top: 24px;      /* space between two cards */\n}\n/* four values: top right bottom left */\nmargin: 0 auto 16px 0;`, hl: [2, 6] },
      detail: [walk(['1 value', '`padding: 16px` — all four sides'], ['2 values', '`padding: 8px 16px` — vertical, horizontal'], ['4 values', '`padding: 1px 2px 3px 4px` — top, right, bottom, left (clockwise)']), keys('Inside the border: padding (coloured by the background).', 'Between boxes: margin (always see-through).')],
      scene: { nodes: { ...layers({ padding: true, margin: true }), sz: sizes([['padding', '8px 16px', true], ['margin-top', '24px', true], ['background', 'fills padding']], '.btn') } },
    },
    {
      short: '350px?',
      beat: 'problem',
      title: '“width: 300px” — and it’s 350px wide',
      body: [
        'You give a card `width: 300px`, add some padding and a border, and DevTools measures it at **350** pixels. It now overflows the 300px column you built for it.',
        'By default, `width` sets only the **content** box. Padding and border are added on top, on both sides.',
      ],
      check: {
        q: '`.card { width: 300px; padding: 20px; border: 5px solid; }` — with the browser’s default settings, how wide is the card on screen?',
        options: ['300px', '320px', '350px', '340px'],
        answer: 2,
        explain: 'By default (`box-sizing: content-box`) width is the content only: 300 + 20 + 20 (padding) + 5 + 5 (border) = 350px. Margin isn’t part of the box’s own width.',
      },
      scene: { nodes: { ...layers({ padding: true, border: true }), sz: sizes([['width (content)', '300px'], ['+ padding × 2', '40px'], ['+ border × 2', '10px'], ['= on screen', '350px', true]], '.card', { state: 'error' }) } },
    },
    {
      short: 'border-box',
      beat: 'solution',
      title: 'box-sizing: border-box — width means the whole box',
      body: [
        'Set `box-sizing: border-box` and `width` includes the padding and the border. Now `width: 300px` really is 300 pixels on screen; the content shrinks to make room (250px here).',
        'It’s so much easier to reason about that almost every project sets it for every element in its first lines of CSS.',
      ],
      code: { file: 'style.css', lang: 'css', code: `*,\n*::before,\n*::after {\n  box-sizing: border-box;\n}`, hl: [4] },
      detail: [table(['box-sizing', '`width: 300px` means', 'On screen (20px padding, 5px border)'], ['`content-box` (default)', 'the content', '350px'], ['`border-box`', 'content + padding + border', '**300px**']), keys('Put `box-sizing: border-box` on everything, first thing.', 'Then width and height mean what they say.')],
      scene: { nodes: { ...layers({ padding: true, border: true }, 'content · 250 × 110'), sz: sizes([['box-sizing', 'border-box', true], ['width', '300px'], ['content', '250px'], ['= on screen', '300px', true]], '.card', { state: 'ok' }) } },
    },
    {
      short: 'display',
      beat: 'technique',
      title: 'Block, inline and inline-block',
      body: [
        'The `display` property decides how a box sits among its neighbours. **block** boxes start on a new line and fill the width (`div`, `p`, `h1`). **inline** boxes flow inside text, and **ignore** `width`, `height` and top/bottom margins (`span`, `a`, `strong`). **inline-block** flows like text but respects sizes — useful for buttons and badges.',
        '`display: none` removes the box completely; `visibility: hidden` hides it but keeps its space.',
      ],
      code: { file: 'style.css', lang: 'css', code: `a.btn {\n  display: inline-block;  /* so padding and width work */\n  padding: 8px 16px;\n}\n.hidden { display: none; }        /* gone, no space */\n.ghost  { visibility: hidden; }   /* invisible, space kept */`, hl: [2, 5] },
      detail: [table(['display', 'New line?', 'width / height?'], ['`block`', 'yes', 'yes'], ['`inline`', 'no', '**ignored**'], ['`inline-block`', 'no', 'yes'], ['`none`', 'not drawn at all', '—']), callout('mistake', 'Setting `width` or `margin-top` on a link or `<span>` and wondering why nothing happens: it’s inline. Make it `inline-block` (or block).'), keys('block = own line, full width. inline = in the text, ignores size. inline-block = both.')],
      scene: {
        nodes: {
          b1: box(330, 140, 'block · full width', { tone: 'client', w: 560 }),
          i1: chip(150, 260, 'inline', { tone: 'warn' }),
          i2: chip(300, 260, 'inline', { tone: 'warn' }),
          ib: box(500, 260, 'inline-block', { tone: 'ok', w: 200, h: 70 }),
          b2: box(330, 400, 'block · new line', { tone: 'client', w: 560 }),
        },
        links: [],
      },
    },
    {
      short: 'Collapse',
      beat: 'insight',
      title: 'Vertical margins collapse',
      body: [
        'A heading has `margin-bottom: 24px`; the paragraph under it has `margin-top: 32px`. The gap between them is not 56px — it’s **32px**. When two vertical margins of normal blocks meet, they **collapse** into the larger one.',
        'It only happens vertically, and only between ordinary blocks — not inside flexbox or grid. A common modern habit: give the parent `display: flex` or `grid` with a `gap`, and skip margins between children altogether.',
      ],
      code: { file: 'style.css', lang: 'css', code: `h2 { margin-bottom: 24px; }\np  { margin-top: 32px; }   /* gap = 32px, not 56px */\n\n.stack {                   /* or: no margins, just gap */\n  display: flex;\n  flex-direction: column;\n  gap: 16px;\n}`, hl: [2, 7] },
      scene: { nodes: { ...stackOf(32, true), sz: sizes([['margin-bottom (h2)', '24px'], ['margin-top (p)', '32px'], ['gap you get', '32px', true]], 'collapsing') } },
    },
    {
      short: 'Sizing',
      beat: 'technique',
      title: 'Sizes that adapt: max-width, auto margins and overflow',
      body: [
        'Fixed sizes break on small screens. Prefer `max-width` (“never wider than…”) so a box shrinks when space is short. `max-width: 65ch` keeps lines of text readable; `img { max-width: 100%; height: auto; }` stops images bursting out of their column.',
        'A block with a width and `margin: 0 auto` is **centred** horizontally. Avoid fixed heights on anything holding text — the text will overflow. If something must scroll inside its box, `overflow: auto` adds a scrollbar only when needed.',
      ],
      code: { file: 'style.css', lang: 'css', code: `main {\n  max-width: 65ch;\n  margin: 0 auto;      /* centred */\n  padding: 0 16px;\n}\nimg { max-width: 100%; height: auto; }\n.log { max-height: 300px; overflow: auto; }`, hl: [2, 3, 6] },
      detail: [keys('`max-width` over `width`; `margin: 0 auto` centres a block.', 'Text boxes grow with their content — don’t fix their height.')],
      scene: { nodes: { mz: zone(500, 300, 860, 380, 'the window', { tone: 'neutral' }), main: box(500, 300, 'main · max-width 65ch', { sub: 'margin: 0 auto → centred', tone: 'client', w: 420, h: 220 }), l: chip(180, 300, 'auto', { tone: 'warn' }), r: chip(820, 300, 'auto', { tone: 'warn' }) }, links: [link('l', 'main', { style: 'dashed', arrow: false }), link('main', 'r', { style: 'dashed', arrow: false })] },
    },
    {
      short: 'DevTools',
      beat: 'technique',
      title: 'See every box in DevTools',
      body: [
        'Right-click → **Inspect**, then hover any element: Chrome and Edge tint the content blue, padding green and margin orange, right on the page. The **Computed** tab draws the element’s box model with every number in it — click a number to change it live.',
        'When spacing looks wrong, this answers “whose margin is that?” in seconds.',
      ],
      detail: [walk(['1', 'Inspect the element with the odd gap.'], ['2', 'Hover it: which colour is the gap — margin (orange) or padding (green)?'], ['3', 'Computed tab → the box diagram → which side, how many pixels.'], ['4', 'Styles tab → find the rule that set it (click to jump to the file).']), keys('Orange = margin, green = padding, blue = content.')],
      scene: { nodes: { ...layers({ content: true, padding: true, margin: true }), sz: sizes([['Computed', ''], ['margin', '24 / 24 / 24 / 24'], ['border', '5'], ['padding', '20'], ['content', '300 × 120', true]], 'DevTools › Computed') } },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Size the card',
      body: [
        'Make a card that is exactly 320px wide on screen, with 24px of padding, a 2px border and centred on the page. Add the `border-box` reset first, then check the result in DevTools’ Computed tab.',
        'The **Playground** exercise *Size the card* checks it for you.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask why a box is wider than its `width`, and check that the answer mentions `box-sizing`. If it suggests `overflow: hidden` to hide the problem instead, that’s a cover-up, not a fix.' },
      code: { file: 'style.css', lang: 'css', code: `*, *::before, *::after { box-sizing: border-box; }\n\n.card {\n  width: 320px;\n  padding: 24px;\n  border: 2px solid #ddd5c8;\n  margin: 40px auto;\n}`, hl: [1, 4, 7] },
      scene: { nodes: { ...layers({ content: true, padding: true, border: true }, 'content · 268 wide'), sz: sizes([['box-sizing', 'border-box'], ['width', '320px', true], ['padding', '24px'], ['margin', '40px auto', true]], '.card', { state: 'ok' }) } },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'The box model',
      body: [
        'Every element is a box: {client:content}, {ok:padding} (inside, coloured by the background), border, and {warn:margin} (outside, transparent). By default `width` is just the content — set `box-sizing: border-box` on everything so it means the whole box.',
        '`display` decides block, inline (ignores sizes) or inline-block. Vertical margins between blocks collapse into the larger one — or use `gap` in flex and grid. Prefer `max-width`, centre with `margin: 0 auto`, and read the boxes in DevTools.',
      ],
      scene: { nodes: { ...layers({ content: true, padding: true, border: true, margin: true }), sz: sizes([['box-sizing', 'border-box'], ['width', '300px'], ['padding', '20px'], ['margin', '24px']]) } },
    },
  ],
});
