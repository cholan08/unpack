import { box, browser, callout, chip, code, defineLesson, flow, keys, link, table } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';
import type { IconName } from '@/engine/icons';

/* ---------- layout: the <head> in the middle, the things that read it around it ---------- */
const head = (hl: number[] = [], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...code(
      300,
      300,
      `<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="…">\n  <title>Sourdough – Asha's</title>\n  <meta name="description" content="…">\n  <link rel="icon" href="/favicon.svg">\n  <link rel="stylesheet" href="/style.css">\n  <script src="/app.js" defer></script>\n</head>`,
      { file: 'index.html', lang: 'html', w: 470, hl },
    ),
    ...o,
  }) as NodeSpec;
const reader = (id: string, y: number, label: string, sub: string, icon: IconName, o: Partial<NodeSpec> = {}) =>
  [id, { ...box(820, y, label, { sub, tone: 'neutral', icon, w: 240 }), ...o } as NodeSpec] as const;

export default defineLesson({
  goals: [
    { text: 'What the head is for', step: 1 },
    { text: 'The viewport line, and why phones need it', step: 4 },
    { text: 'Search results and share previews', step: 5 },
    { text: 'Load CSS and JavaScript the right way', step: 7 },
    { text: 'What SEO really needs', step: 8 },
  ],
  steps: [
    {
      short: 'About the page',
      beat: 'setup',
      title: 'The head is about the page, not on it',
      body: [
        'Nothing in `<head>` is drawn on the page. It holds facts **about** the page, for the programs that read it before anyone sees it: the browser (the tab title, the text encoding, which CSS and JavaScript to load), phones (how wide to draw), search engines (what to show in results) and chat apps (the preview card when someone shares a link).',
        'Each line serves one reader. This lesson goes through them.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Sourdough – Asha's Bakery</title>\n  <meta name="description" content="Fresh sourdough every morning in Pune.">\n  <link rel="icon" href="/favicon.svg">\n  <link rel="stylesheet" href="/style.css">\n  <script src="/app.js" defer></script>\n</head>` },
      scene: {
        nodes: Object.fromEntries([['head', head()], reader('tab', 120, 'Browser', 'tab, encoding, files', 'browser'), reader('phone', 250, 'Phone', 'how wide to draw', 'phone'), reader('search', 380, 'Search engine', 'the result snippet', 'search'), reader('chat', 510, 'Chat app', 'the share preview', 'mail')]),
        links: [link('head', 'tab', { style: 'dashed', tone: 'neutral' }), link('head', 'phone', { style: 'dashed', tone: 'neutral' }), link('head', 'search', { style: 'dashed', tone: 'neutral' }), link('head', 'chat', { style: 'dashed', tone: 'neutral' })],
      },
    },
    {
      short: 'Title',
      beat: 'technique',
      title: 'The title names the page everywhere but the page',
      body: [
        '`<title>` is the text on the browser tab, the name of a bookmark, and usually the blue headline of a search result. It is the single most-read line you write.',
        'Give every page its own title, most specific part first: “Sourdough – Asha’s Bakery”, then “Rye – Asha’s Bakery”. Ten tabs that all say “Home” help nobody.',
      ],
      code: { file: 'breads/sourdough.html', lang: 'html', code: `<title>Sourdough – Asha's Bakery</title>`, hl: [1] },
      scene: {
        nodes: Object.fromEntries([['head', head([4])], reader('tab', 200, 'Browser tab', '“Sourdough – Asha’s…”', 'browser', { state: 'active' }), reader('search', 400, 'Search result', 'blue headline', 'search', { state: 'active' })]),
        links: [link('head', 'tab', { tone: 'client' }), link('head', 'search', { tone: 'client' })],
      },
    },
    {
      short: 'Tiny page',
      beat: 'problem',
      title: 'On a phone, the page shows up tiny',
      body: [
        'You open your page on a phone and it looks like a postage stamp: the whole desktop layout, shrunk until the text is unreadable. Your CSS is fine. One line is missing.',
        'For historical reasons, a mobile browser that sees no instructions assumes the page was made for a desktop screen — about 980 pixels wide — draws it at that width, and zooms out to fit.',
      ],
      check: {
        q: 'A page has no viewport `<meta>` tag. What does a phone browser do with it?',
        options: ['Draws it at the phone’s width, like normal', 'Draws it at desktop width (~980px) and zooms out until it fits', 'Refuses to show it', 'Shows only the first screen'],
        answer: 1,
        explain: 'Without the viewport line, mobile browsers pretend to be a desktop-width screen and shrink the result. With it, they use the phone’s real width, and your responsive CSS works.',
      },
      code: { file: 'index.html', lang: 'html', code: `<head>\n  <meta charset="utf-8">\n  <!-- no viewport line -->\n  <title>Asha's Bakery</title>\n</head>`, err: [3] },
      scene: {
        nodes: {
          phone: browser(300, 300, { w: 220, h: 300, url: 'asha-bakery.com', screen: [{ t: 'text', text: 'Asha’s Bakery · Fresh bread · Menu · Visit · Order now · Saturday pre-orders' }, { t: 'skeleton', n: 4 }], state: 'error' }),
          why: box(720, 300, 'Pretends to be 980px wide', { sub: 'then shrinks to fit the phone', tone: 'danger', icon: 'phone', w: 290 }),
        },
        links: [link('why', 'phone', { tone: 'danger', state: 'error' })],
      },
    },
    {
      short: 'Viewport',
      beat: 'solution',
      title: 'The viewport line: use the screen’s real width',
      body: [
        '`<meta name="viewport" content="width=device-width, initial-scale=1">` tells the phone: draw the page at your actual width, at normal zoom. Now text is readable and your CSS can adapt the layout to the screen — the subject of the Responsive Design lesson.',
        'It belongs in every page you make. (Don’t add `maximum-scale=1` or `user-scalable=no`: they stop people zooming in to read.)',
      ],
      code: { file: 'index.html', lang: 'html', code: `<meta name="viewport" content="width=device-width, initial-scale=1">`, hl: [1] },
      scene: {
        nodes: Object.fromEntries([
          ['head', head([3])],
          ['phone', browser(820, 300, { w: 220, h: 300, url: 'asha-bakery.com', screen: [{ t: 'h', text: 'Asha’s Bakery' }, { t: 'text', text: 'Fresh bread every morning.' }, { t: 'btn', text: 'Order for Saturday' }], state: 'ok' }) as NodeSpec],
        ]),
        links: [link('head', 'phone', { tone: 'ok', label: 'real width' })],
      },
    },
    {
      short: 'Previews',
      beat: 'technique',
      title: 'Search snippets and share previews',
      body: [
        'The `description` is often the grey text under your title in search results — write a sentence a person would want to click. When someone pastes your link into WhatsApp, Slack or LinkedIn, the card they see comes from [[open-graph|Open Graph]] tags: `og:title`, `og:description` and `og:image`.',
        'The favicon — the little icon on the tab — comes from `<link rel="icon">`. An SVG icon stays sharp at every size.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<meta name="description" content="Fresh sourdough every morning in Pune. Pre-order for Saturday.">\n\n<meta property="og:title" content="Asha's Bakery">\n<meta property="og:description" content="Pre-order fresh bread for Saturday.">\n<meta property="og:image" content="https://asha-bakery.com/share.jpg">\n\n<link rel="icon" href="/favicon.svg" type="image/svg+xml">`, hl: [1, 3, 4, 5] },
      detail: [
        callout('tip', '`og:image` must be a full `https://` address — chat apps fetch it from their own servers, so a relative path won’t work. About 1200 × 630 pixels suits most apps.'),
        callout('tip', 'To see your preview, send the link to yourself in a chat app after it’s online. Apps cache previews, so a change may take a while to show.'),
        keys('`description` → the search snippet.', '`og:` tags → the card when a link is shared.'),
      ],
      scene: {
        nodes: Object.fromEntries([['head', head([5, 6])], reader('search', 200, 'Search result', 'title + description', 'search', { state: 'active' }), reader('chat', 400, 'Shared link card', 'og:title, og:image', 'mail', { state: 'active' })]),
        links: [link('head', 'search', { tone: 'client' }), link('head', 'chat', { tone: 'client' })],
      },
    },
    {
      short: 'CSS',
      beat: 'technique',
      title: 'Linking a stylesheet',
      body: [
        'Your CSS lives in its own file, pulled in with `<link rel="stylesheet" href="/style.css">` in the head. The browser waits for it before drawing the page — on purpose, so people never see a flash of unstyled content.',
        'One file can style every page of the site: change the colour once, and it changes everywhere.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<link rel="stylesheet" href="/style.css">`, hl: [1] },
      scene: {
        nodes: Object.fromEntries([['head', head([7])], ['css', chip(820, 300, 'style.css', { tone: 'client', icon: 'file', state: 'active' }) as NodeSpec]]),
        links: [link('head', 'css', { tone: 'client', label: 'download, then draw' })],
        flows: [flow(['head', 'css'], { kind: 'req', label: 'GET /style.css', back: 'res', backLabel: 'CSS', every: 4 })],
      },
    },
    {
      short: 'Scripts',
      beat: 'technique',
      title: 'Loading JavaScript without blocking the page',
      body: [
        'A plain `<script src="app.js">` stops the browser: it pauses reading the HTML, downloads the script, runs it, and only then carries on. In the head, that makes the page slow to appear — and the script runs before the elements it wants to use exist.',
        'Add `defer`: the script downloads in the background while the HTML is read, and runs once the page is fully parsed. `type="module"` scripts are deferred automatically.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<!-- ❌ blocks the page while it loads and runs -->\n<script src="/app.js"></script>\n\n<!-- ✅ downloads in parallel, runs after the HTML -->\n<script src="/app.js" defer></script>\n\n<!-- ✅ modules are deferred by default -->\n<script type="module" src="/main.js"></script>`, err: [2], hl: [5, 8] },
      detail: [
        table(['How', 'Downloads', 'Runs'], ['`<script>`', 'pauses the page', 'immediately'], ['`<script defer>`', 'in parallel', 'after parsing, in order'], ['`<script async>`', 'in parallel', 'as soon as it arrives (any order)'], ['`type="module"`', 'in parallel', 'like `defer`']),
        callout('tip', 'Tools like Vite (which React projects use) write these tags for you. It still helps to know why the page you build has `type="module"` in it.'),
        keys('Use `defer` (or `type="module"`) for scripts in the head.', 'A plain script blocks the HTML until it has downloaded and run.'),
      ],
      scene: {
        nodes: {
          html: box(180, 200, 'Read HTML', { tone: 'client', icon: 'file', w: 180 }),
          block: box(500, 200, 'plain <script>', { sub: 'reading stops', tone: 'danger', icon: 'clock', w: 240, state: 'error' }),
          more: box(820, 200, 'Read the rest', { tone: 'client', icon: 'file', w: 220, state: 'dim' }),
          html2: box(180, 420, 'Read HTML', { tone: 'client', icon: 'file', w: 180, state: 'ok' }),
          dl: box(500, 420, '<script defer>', { sub: 'downloads alongside', tone: 'ok', icon: 'bolt', w: 240, state: 'ok' }),
          run: box(820, 420, 'Run when parsed', { tone: 'ok', icon: 'code', w: 220, state: 'ok' }),
        },
        links: [link('html', 'block', { state: 'error' }), link('block', 'more', { style: 'dashed' }), link('html2', 'dl', { tone: 'ok' }), link('dl', 'run', { tone: 'ok' })],
      },
    },
    {
      short: 'SEO',
      beat: 'insight',
      title: 'What search engines actually reward',
      body: [
        '[[seo|SEO]] is not a trick in the head. Search engines rank pages that answer people’s questions, load fast and work on phones — and they understand pages through the same things this course has taught: a clear `<title>`, one `<h1>`, headings in order, descriptive link text, alt text, real text instead of text inside images.',
        'Old tricks don’t work: Google has ignored `<meta name="keywords">` for years, and stuffing words into a page gets it ranked lower, not higher.',
      ],
      code: { file: 'checklist', lang: 'text', code: `☐ Unique <title> on every page\n☐ A description worth clicking\n☐ One h1, headings in order\n☐ Link text that says where it goes\n☐ alt text on images\n☐ Viewport line: works on phones\n☐ Loads fast (small images, defer)`, hl: [1, 3] },
      detail: [callout('insight', 'Semantic, accessible HTML and good SEO are mostly the same work. A page a screen reader understands is a page a search engine understands.'), keys('Good content + clear structure + fast + mobile = SEO.', 'Meta keywords do nothing.')],
      scene: {
        nodes: Object.fromEntries([['head', head([4, 5])], reader('search', 300, 'Search engine', 'title, headings, links', 'search', { state: 'active' })]),
        links: [link('head', 'search', { tone: 'client' })],
        flows: [flow(['search', 'head'], { kind: 'req', label: 'crawl', every: 4 })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Write a complete head',
      body: [
        'Give your page a full head: charset, viewport, a specific title, a description, a favicon, your stylesheet and a deferred script. Open it on your phone (or DevTools’ device toolbar, Ctrl+Shift+M) and check it’s drawn at full width.',
        'Then run Lighthouse in DevTools: its SEO section checks most of this list for you.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for “a complete <head> for this page with Open Graph tags”. Check that `og:image` is a full https:// address and that the description is a real sentence about *your* page — not a placeholder.' },
      code: { file: 'index.html', lang: 'html', code: `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="utf-8">\n  <meta name="viewport" content="width=device-width, initial-scale=1">\n  <title>Sourdough – Asha's Bakery</title>\n  <meta name="description" content="Fresh sourdough every morning in Pune.">\n  <meta property="og:image" content="https://asha-bakery.com/share.jpg">\n  <link rel="icon" href="/favicon.svg">\n  <link rel="stylesheet" href="/style.css">\n  <script src="/app.js" defer></script>\n</head>`, hl: [5, 6, 11] },
      scene: { nodes: Object.fromEntries([['head', head([3, 4, 8], { state: 'ok' })], reader('lh', 300, 'Lighthouse', 'SEO: passed', 'gauge', { state: 'ok' })]), links: [link('head', 'lh', { tone: 'ok' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'The head',
      body: [
        'The `<head>` speaks to the programs that read a page before people do. `charset` and the {client:viewport} line come first — without the viewport, phones shrink the page. The `<title>` names the page on tabs and in search results; the `description` and {client:Open Graph} tags shape search snippets and share cards.',
        '`<link rel="stylesheet">` pulls in CSS; scripts load with {ok:defer} or `type="module"` so they don’t block the page. SEO is mostly what you already know: good content, clear structure, fast, works on phones.',
      ],
      scene: {
        nodes: Object.fromEntries([['head', head()], reader('tab', 120, 'Browser', 'tab, encoding, files', 'browser'), reader('phone', 250, 'Phone', 'how wide to draw', 'phone'), reader('search', 380, 'Search engine', 'the result snippet', 'search'), reader('chat', 510, 'Chat app', 'the share preview', 'mail')]),
        links: [link('head', 'tab', { style: 'dashed', tone: 'neutral' }), link('head', 'phone', { style: 'dashed', tone: 'neutral' }), link('head', 'search', { style: 'dashed', tone: 'neutral' }), link('head', 'chat', { style: 'dashed', tone: 'neutral' })],
      },
    },
  ],
});
