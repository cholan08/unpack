import { box, browser, callout, chip, choice, defineLesson, defineSandbox, fmt, keys, link, range, table, walk, zone } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

/* ---------- a screen drawn to scale (1 world unit = 1.6 CSS px), and the page inside it ---------- */
const S = 0.625;
const CX = 500;
const TOP = 70;
const CARD_H = 70;
const GAP = 12;

type Approach = 'fixed' | 'responsive';

/** Columns a mobile-first page uses at a given width: 1, then 2 from 640px, then 3 from 1024px. */
const colsAt = (px: number) => (px >= 1024 ? 3 : px >= 640 ? 2 : 1);

function screen(px: number, approach: Approach): Scene {
  const wU = px * S;
  const left = CX - wU / 2;
  const contentPx = approach === 'fixed' ? 960 : px;
  const cU = contentPx * S - 24;
  const cols = approach === 'fixed' ? 3 : colsAt(px);
  const colU = (cU - (cols - 1) * GAP) / cols;
  const nodes: Record<string, NodeSpec> = {
    win: zone(CX, TOP + 230, wU + 10, 470, `screen · ${fmt(px)}px`, { tone: approach === 'fixed' && px < 960 ? 'danger' : 'neutral' }),
    head: box(left + 12 + cU / 2, TOP + 50, approach === 'fixed' ? 'header · 960px' : 'header', { tone: 'client', w: cU, h: 48 }),
  };
  for (let i = 0; i < 3; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    nodes[`card${i}`] = box(left + 12 + c * (colU + GAP) + colU / 2, TOP + 120 + r * (CARD_H + GAP) + CARD_H / 2, `card ${i + 1}`, { tone: 'client', w: colU, h: CARD_H });
  }
  return { nodes };
}

const sandbox = defineSandbox({
  intro: 'Drag the screen from a phone to a big monitor, and compare a fixed-width page with a mobile-first one.',
  controls: [
    range('w', 'Screen width', { min: 320, max: 1440, value: 390, step: 10, unit: 'px', format: fmt }),
    choice('approach', 'The page’s CSS', [
      ['fixed', 'fixed 960px'],
      ['responsive', 'mobile-first'],
    ], 'fixed'),
  ],
  compute: (v) => {
    const px = Number(v.w);
    const approach = v.approach as Approach;
    const scroll = approach === 'fixed' && px < 960;
    const cols = approach === 'fixed' ? 3 : colsAt(px);
    return {
      scene: screen(px, approach),
      metrics: { cols, scroll: scroll ? 'yes' : 'no' },
      note:
        approach === 'fixed'
          ? scroll
            ? `The page is **960px** wide but the screen is ${fmt(px)}px: it **scrolls sideways** (or, without the viewport line, gets shrunk until it’s unreadable).`
            : `${fmt(px)}px is wide enough for the 960px page — but on anything smaller it breaks.`
          : `**${cols} column${cols === 1 ? '' : 's'}**: one by default, \`@media (min-width: 640px)\` switches to two, \`@media (min-width: 1024px)\` to three. Nothing ever scrolls sideways.`,
      tone: scroll ? 'danger' : 'ok',
    };
  },
});

const phone = (o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...browser(230, 300, { w: 220, h: 300, url: 'asha-bakery.com', screen: [{ t: 'h', text: 'Asha’s Bakery' }, { t: 'item', text: 'Sourdough' }, { t: 'item', text: 'Rye' }, { t: 'btn', text: 'Order' }] }), ...o }) as NodeSpec;
const desk = (o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...browser(690, 300, { w: 420, h: 300, url: 'asha-bakery.com', screen: [{ t: 'h', text: 'Asha’s Bakery' }, { t: 'text', text: 'Sourdough · Rye · Seeded — three columns' }, { t: 'skeleton', n: 3 }, { t: 'btn', text: 'Order' }] }), ...o }) as NodeSpec;

export default defineLesson({
  metrics: [
    { id: 'cols', label: 'Columns' },
    { id: 'scroll', label: 'Scrolls sideways' },
  ],
  goals: [
    { text: 'Fluid widths and relative units', step: 2 },
    { text: 'Media queries and breakpoints', step: 4 },
    { text: 'Mobile-first, and why', step: 5 },
    { text: 'Container queries', step: 6 },
    { text: 'Touch, tap targets and real devices', step: 7 },
  ],
  steps: [
    {
      short: 'One size',
      beat: 'problem',
      title: 'One layout doesn’t fit every screen',
      body: [
        'More than half of web visits come from phones. A layout designed at 1280px — three columns, a fixed 960px container — either scrolls sideways on a 390px phone or gets shrunk until nothing is readable.',
        '[[responsive-design|Responsive design]] means one page, one set of HTML, whose CSS adapts to the space it gets.',
      ],
      scene: screen(390, 'fixed'),
    },
    {
      short: 'Fluid',
      beat: 'technique',
      title: 'Start fluid: the viewport line, max-width, no fixed widths',
      body: [
        'Three habits remove most problems before you write a single media query. Keep the **viewport** line in the head. Use `max-width` instead of `width` for containers, so they shrink. Make media flexible: `img { max-width: 100%; height: auto; }`.',
        'Layouts built from flexbox with `flex-wrap`, or grid with `auto-fill`, already adapt on their own.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.container {\n  max-width: 1100px;   /* not width */\n  margin: 0 auto;\n  padding: 0 16px;\n}\nimg, video { max-width: 100%; height: auto; }`, hl: [2, 6] },
      scene: { nodes: { phone: phone({ state: 'ok' }), desk: desk({ state: 'ok' }) }, links: [link('phone', 'desk', { style: 'dashed', label: 'same HTML', tone: 'neutral' })] },
    },
    {
      short: 'Units',
      beat: 'technique',
      title: 'Relative units — and clamp() for fluid type',
      body: [
        '`rem` sizes follow the reader’s chosen font size. `%` follows the parent; `vw` is a percentage of the window’s width; `ch` is about one character, ideal for line length.',
        '`clamp(min, preferred, max)` makes a value grow with the screen between two limits: `font-size: clamp(1.75rem, 4vw, 3rem)` is a heading that’s 1.75rem on a phone, 3rem on a big screen, and smooth in between — no breakpoints.',
      ],
      code: { file: 'style.css', lang: 'css', code: `h1 { font-size: clamp(1.75rem, 4vw, 3rem); }\np  { max-width: 65ch; }\n.hero { min-height: 60vh; }`, hl: [1] },
      detail: [table(['Unit', 'Relative to', 'Good for'], ['`rem`', 'the root font size', 'type, spacing'], ['`%`', 'the parent', 'widths'], ['`vw` / `vh`', 'the window', 'hero sections, fluid type'], ['`ch`', 'one character', 'line length']), keys('`clamp(min, ideal, max)` = fluid with limits.')],
      scene: { nodes: { small: chip(230, 300, 'h1 at 390px → 28px', { tone: 'client' }), big: chip(690, 300, 'h1 at 1440px → 48px', { tone: 'client' }) }, links: [link('small', 'big', { label: 'clamp(1.75rem, 4vw, 3rem)', tone: 'client' })] },
    },
    {
      short: 'Media queries',
      beat: 'solution',
      title: 'Media queries: different CSS for different widths',
      body: [
        'A [[media-query|media query]] wraps rules that apply only when a condition is true: `@media (min-width: 640px) { … }` applies from 640px wide and up. Inside, change only what needs to change — usually the number of columns, some spacing, the size of type.',
        'The widths where you switch are **breakpoints**. Pick them where *your content* starts to look wrong as you widen the window — not from a list of phone models.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.cards { display: grid; gap: 16px; }\n\n@media (min-width: 640px) {\n  .cards { grid-template-columns: 1fr 1fr; }\n}\n@media (min-width: 1024px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}`, hl: [3, 6] },
      scene: screen(800, 'responsive'),
    },
    {
      short: 'Mobile-first',
      beat: 'technique',
      title: 'Mobile-first: small screens are the default',
      body: [
        'Write the base CSS for the **smallest** screen — one column, everything stacked — then add `min-width` media queries that build up for bigger ones. Small-screen CSS is the simplest, so the base stays simple, and phones never download a layout only to undo it.',
        'The opposite (desktop first, `max-width` queries to undo it) works, but tends to pile up overrides.',
      ],
      check: {
        q: 'Mobile-first CSS: `.cards { grid-template-columns: 1fr; }` then `@media (min-width: 800px) { .cards { grid-template-columns: repeat(3, 1fr); } }`. How many columns at a 600px-wide window?',
        options: ['1', '2', '3', 'It scrolls sideways'],
        answer: 0,
        explain: 'The media query only applies from 800px up. At 600px only the base rule applies: one column. Widen the window past 800px and it switches to three.',
      },
      code: { file: 'style.css', lang: 'css', code: `/* base: phones */\n.cards { grid-template-columns: 1fr; }\n\n/* then build up */\n@media (min-width: 800px) {\n  .cards { grid-template-columns: repeat(3, 1fr); }\n}`, hl: [2, 5] },
      scene: screen(600, 'responsive'),
    },
    {
      short: 'Containers',
      beat: 'technique',
      title: 'Container queries: components that adapt to their space',
      body: [
        'Media queries look at the **window**. But a card might sit in a wide main column on one page and a narrow sidebar on another. [[container-query|Container queries]] let a component respond to the width of **its own container** instead.',
        'Mark the parent with `container-type: inline-size`, then use `@container (min-width: 400px) { … }`. They work in every current major browser.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.card-slot { container-type: inline-size; }\n\n.card { display: grid; gap: 12px; }\n\n@container (min-width: 400px) {\n  .card { grid-template-columns: 120px 1fr; }  /* image beside text */\n}`, hl: [1, 5] },
      scene: {
        nodes: {
          main: zone(330, 300, 480, 300, 'main · 480px', { tone: 'client' }),
          side: zone(790, 300, 260, 300, 'sidebar · 260px', { tone: 'neutral' }),
          wide: box(330, 300, 'card: image beside text', { tone: 'client', w: 400, h: 90 }),
          narrow: box(790, 300, 'card: stacked', { tone: 'client', w: 200, h: 140 }),
        },
      },
    },
    {
      short: 'Touch',
      beat: 'technique',
      title: 'Fingers, not pointers',
      body: [
        'Phones are used with thumbs. Make anything tappable at least about **44 × 44px** (Apple and Google both recommend about that) with space between targets. Hover effects don’t exist on touch — never hide something important behind `:hover`. Use `@media (hover: hover)` for hover-only extras.',
        'Inputs with text smaller than **16px** make iPhone Safari zoom in when tapped — keep form text at 16px or more.',
      ],
      code: { file: 'style.css', lang: 'css', code: `.btn { min-height: 44px; padding: 10px 18px; }\ninput, select, textarea { font-size: 1rem; }  /* 16px: no zoom */\n\n@media (hover: hover) {\n  .card:hover { transform: translateY(-2px); }\n}`, hl: [1, 2, 4] },
      detail: [walk(['Tap targets', '≈44 × 44px, with gaps between them'], ['Text', '16px or more for body and inputs'], ['Hover', 'extras only, inside `@media (hover: hover)`'], ['Thumb reach', 'important actions low on the screen are easier to tap']), keys('Big targets, 16px inputs, nothing important behind hover.')],
      scene: { nodes: { phone: phone(), t: chip(620, 220, 'tap target ≥ 44 × 44px', { tone: 'ok' }), f: chip(620, 380, 'input text ≥ 16px', { tone: 'ok' }) }, links: [link('t', 'phone', { style: 'dashed', tone: 'ok' }), link('f', 'phone', { style: 'dashed', tone: 'ok' })] },
    },
    {
      short: 'Test it',
      beat: 'insight',
      title: 'Test on real sizes — and a real phone',
      body: [
        'DevTools’ **device toolbar** (Ctrl+Shift+M inside DevTools) shows the page at phone sizes; drag its edge slowly from 320px to wide and watch for the moment something looks wrong — that’s where a breakpoint belongs.',
        'Then open it on a real phone: emulators don’t show how thumbs, glare and slow networks feel. Dev servers can be opened from a phone on the same Wi-Fi (Vite: `npm run dev -- --host`, then the network address it prints).',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm run dev -- --host\n  ➜ Local:   http://localhost:5173/\n  ➜ Network: http://192.168.1.23:5173/   ← open this on your phone`, hl: [3] },
      detail: [callout('tip', 'The quickest bug check: at 320px, does the page scroll sideways? In the Console, `document.documentElement.scrollWidth > innerWidth` is `true` if it does.'), keys('Drag the width slowly; put breakpoints where it breaks.', 'Check on a real phone before you ship.')],
      scene: { nodes: { phone: phone({ state: 'ok' }), desk: desk() }, links: [link('desk', 'phone', { label: 'same Wi-Fi', tone: 'ok' })] },
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Drag the screen',
      body: [
        'Start at phone width with the fixed 960px page, then switch to mobile-first. Drag the width up slowly and watch the columns change at 640px and 1024px.',
        'Then make a page responsive yourself in the **Playground** exercise *Make it work on a phone*.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for “mobile-first CSS with min-width media queries”. AI often writes desktop-first `max-width` queries, fixed pixel widths, or forgets the viewport line — check for all three.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Responsive design',
      body: [
        'Start fluid: the viewport line, `max-width` containers, flexible images, `rem`/`%`/`vw`/`ch`, and `clamp()` for type. Add {client:media queries} only where the content breaks — {ok:mobile-first}, with `min-width` queries building up from one column.',
        '{client:Container queries} let components adapt to their own space. Design for thumbs — ~44px targets, 16px inputs, nothing important behind hover — and test by dragging the width and on a real phone.',
      ],
      scene: screen(1100, 'responsive'),
    },
  ],
});
