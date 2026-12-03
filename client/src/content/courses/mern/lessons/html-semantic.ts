import { box, callout, chip, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: a page drawn as regions, and a screen reader listening to it ---------- */
type R = 'header' | 'nav' | 'main' | 'aside' | 'footer';
const regions = (names: Record<R, string>, on: Partial<Record<R, NodeSpec['state']>> = {}, tone: NodeSpec['tone'] = 'client') => ({
  header: box(400, 90, names.header, { tone, w: 540, h: 56, state: on.header }),
  nav: box(400, 170, names.nav, { tone, w: 540, h: 50, state: on.nav }),
  main: box(310, 320, names.main, { tone, w: 360, h: 190, state: on.main }),
  aside: box(585, 320, names.aside, { tone, w: 170, h: 190, state: on.aside }),
  footer: box(400, 480, names.footer, { tone, w: 540, h: 56, state: on.footer }),
});
const divs = { header: '<div class="top">', nav: '<div class="links">', main: '<div class="content">', aside: '<div class="side">', footer: '<div class="bottom">' };
const tags = { header: '<header>', nav: '<nav>', main: '<main>', aside: '<aside>', footer: '<footer>' };
const reader = (says: string, o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(870, 300, 'Screen reader', { sub: says, tone: 'neutral', icon: 'user', w: 250 }), ...o }) as NodeSpec;

export default defineLesson({
  goals: [
    { text: 'Why “div soup” fails people', step: 1 },
    { text: 'Landmarks: header, nav, main, footer', step: 3 },
    { text: 'Real buttons and links', step: 4 },
    { text: 'When (not) to use ARIA', step: 6 },
    { text: 'Check a page’s accessibility', step: 7 },
  ],
  steps: [
    {
      short: 'Div soup',
      beat: 'problem',
      title: 'A page built only from <div>s',
      body: [
        '`<div>` is a box with no meaning. You can build a whole page from divs and classes, style it beautifully, and it will *look* finished. Many pages are built this way — and much AI-generated code still is.',
        'But to a [[screen-reader|screen reader]], a search engine or a keyboard, it’s a pile of identical boxes: no top, no menu, no main content, nothing to press. They can’t tell what anything is.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<div class="top">Asha's Bakery</div>\n<div class="links">\n  <div onclick="go('/menu')">Menu</div>\n</div>\n<div class="content">…</div>\n<div class="bottom">© 2026</div>`, err: [3] },
      scene: { nodes: { ...regions(divs, {}, 'neutral'), reader: reader('“group… group… group…”', { state: 'error' }) }, links: [link('reader', 'main', { style: 'dashed', tone: 'danger' })] },
    },
    {
      short: 'Meaning',
      beat: 'solution',
      title: 'Use tags that say what each part is',
      body: [
        '[[semantic-html|Semantic HTML]] means choosing the element that describes the content: `<header>` for the top of the page, `<nav>` for the main links, `<main>` for the content only this page has, `<article>` for something that stands alone (a post, a product), `<aside>` for side notes, `<footer>` for the bottom.',
        'Same boxes, same CSS — but now every program that reads the page knows what it’s looking at.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<header>\n  <h1>Asha's Bakery</h1>\n  <nav>\n    <a href="/menu">Menu</a>\n  </nav>\n</header>\n<main>\n  <article>…</article>\n</main>\n<footer>© 2026</footer>`, hl: [1, 3, 7, 10] },
      detail: [
        table(['Element', 'For'], ['`<header>`', 'the top: logo, title, often the nav'], ['`<nav>`', 'a block of main navigation links'], ['`<main>`', 'the page’s own content — once per page'], ['`<article>`', 'a self-contained piece: post, product, comment'], ['`<section>`', 'a themed part of a page, with its own heading'], ['`<aside>`', 'related but secondary: a sidebar, a tip'], ['`<footer>`', 'the bottom: contact, copyright, links']),
        callout('tip', '`<div>` and `<span>` are still fine — for boxes that exist only for styling. Reach for them *after* checking there isn’t an element that means what you want.'),
        keys('Pick the element for what the content **is**.', '`<div>` is the fallback when nothing else fits.'),
      ],
      scene: { nodes: { ...regions(tags, { main: 'active' }), reader: reader('“banner, nav, main…”', { state: 'ok' }) }, links: [link('reader', 'main', { style: 'dashed', tone: 'ok' })] },
    },
    {
      short: 'Landmarks',
      beat: 'technique',
      title: 'Landmarks are the page’s map',
      body: [
        'Screen readers turn `<header>`, `<nav>`, `<main>` and `<footer>` into [[landmark|landmarks]] and let people jump straight to one — the way you glance at a page and look at the middle. With headings, they are how a blind user skims.',
        'A common extra: a “Skip to content” link as the first thing on the page, hidden until it gets keyboard focus, so keyboard users don’t have to Tab through the whole menu on every page.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<a class="skip" href="#main">Skip to content</a>\n<header>…</header>\n<main id="main">…</main>`, hl: [1, 3] },
      detail: [table(['Element', 'Announced as'], ['`<header>` (top level)', 'banner'], ['`<nav>`', 'navigation'], ['`<main>`', 'main'], ['`<footer>` (top level)', 'content info'], ['`<aside>`', 'complementary']), keys('Landmarks + headings = how screen reader users skim.', 'One `<main>` per page.')],
      scene: {
        nodes: { ...regions(tags, { header: 'ok', nav: 'ok', main: 'active', footer: 'ok' }), reader: reader('jump to: main') },
        links: [link('reader', 'main', { tone: 'client', state: 'active' })],
        flows: [flow(['reader', 'main'], { kind: 'event', label: 'next landmark', every: 3.6 })],
      },
    },
    {
      short: 'Buttons',
      beat: 'problem',
      title: 'A clickable <div> is not a button',
      body: [
        'Make a `<div>` clickable with JavaScript and it works with a mouse. Press Tab and the keyboard **skips right past it**; press Enter and nothing happens; a screen reader doesn’t say “button”. Someone who can’t use a mouse can’t order bread.',
        'A real `<button>` gets all of that for free: it can be focused, it responds to Enter and Space, and it announces itself. Links go somewhere (`<a href>`); buttons *do* something (`<button>`).',
      ],
      check: {
        q: 'An “Order” control is a `<div>` with a click handler. A keyboard user presses Tab to reach it. What happens?',
        options: ['It gets focus like a button', 'Focus skips it — a div can’t be focused by default', 'The page scrolls to it and clicks it', 'The browser turns it into a button automatically'],
        answer: 1,
        explain: 'Only interactive elements (links, buttons, inputs…) are in the Tab order by default. A div is invisible to the keyboard unless you add a lot of code — so use `<button>`.',
      },
      code: { file: 'index.html', lang: 'html', code: `<!-- ❌ mouse only -->\n<div class="btn" onclick="order()">Order</div>\n\n<!-- ✅ mouse, keyboard, screen reader -->\n<button type="button" onclick="order()">Order</button>\n\n<!-- link: goes somewhere -->\n<a href="/menu">See the menu</a>`, err: [2], hl: [5, 8] },
      scene: {
        nodes: {
          tab: box(170, 300, 'Tab key', { tone: 'neutral', icon: 'bolt', w: 160 }),
          div: chip(480, 200, '<div onclick>', { tone: 'danger', state: 'error', badge: { text: 'skipped', tone: 'danger' } }),
          btn: chip(480, 400, '<button>', { tone: 'ok', state: 'ok', badge: { text: 'focused', tone: 'ok' } }),
          reader: reader('“Order, button”'),
        },
        links: [link('tab', 'div', { state: 'off', tone: 'neutral' }), link('tab', 'btn', { tone: 'ok' }), link('btn', 'reader', { style: 'dashed', tone: 'neutral' })],
        flows: [flow(['tab', 'btn'], { kind: 'event', label: 'Tab', every: 3.2 })],
      },
    },
    {
      short: 'Keyboard',
      beat: 'technique',
      title: 'Everything must work without a mouse',
      body: [
        'Unplug the mouse and use the page: Tab moves forward, Shift+Tab back, Enter follows links and presses buttons, Space ticks boxes. The order follows the HTML, so put things in the source in the order they should be reached.',
        'The browser draws a [[focus-ring|focus ring]] around whatever has focus. Never remove it (`outline: none`) without drawing a clear one of your own — for a keyboard user, it’s the cursor.',
      ],
      code: { file: 'style.css', lang: 'css', code: `/* ❌ the keyboard user is now lost */\n:focus { outline: none; }\n\n/* ✅ a visible ring, only for keyboard focus */\n:focus-visible {\n  outline: 3px solid #1d55d4;\n  outline-offset: 2px;\n}`, err: [2], hl: [5, 6] },
      detail: [
        walk(['Tab', 'Moves to the next link, button or field.'], ['Shift+Tab', 'Moves back.'], ['Enter', 'Follows a link, presses a button, submits a form.'], ['Space', 'Presses a button, ticks a checkbox.'], ['Arrows', 'Move between radio buttons and inside menus.']),
        keys('Tab order = source order.', 'Keep a visible focus style — `:focus-visible` shows it for keyboard users only.'),
      ],
      scene: {
        nodes: {
          a: chip(220, 300, 'Menu', { tone: 'client', state: 'ok' }),
          b: chip(420, 300, 'Order', { tone: 'client', state: 'active', badge: { text: 'focus', tone: 'client' } }),
          c: chip(620, 300, 'Email', { tone: 'client' }),
          d: chip(820, 300, 'Send', { tone: 'client' }),
        },
        links: [link('a', 'b', { label: 'Tab' }), link('b', 'c', { label: 'Tab' }), link('c', 'd', { label: 'Tab' })],
        flows: [flow(['a', 'b', 'c', 'd'], { kind: 'event', label: 'Tab', every: 4.4 })],
      },
    },
    {
      short: 'ARIA',
      beat: 'technique',
      title: 'ARIA fills gaps — only when HTML can’t',
      body: [
        '[[aria|ARIA]] attributes add meaning that HTML has no tag for: `aria-label` names a button that only shows an icon, `aria-expanded` says whether a menu is open, `aria-live` asks screen readers to announce a message that appears (“Added to basket”).',
        'The first rule of ARIA is: **don’t use ARIA if a real element exists**. `<div role="button" tabindex="0">` plus key handlers is a lot of work to imitate `<button>` badly. Wrong ARIA is worse than none — it tells people something false.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<!-- an icon-only button needs a name -->\n<button aria-label="Close">✕</button>\n\n<!-- a menu toggle says if it's open -->\n<button aria-expanded="false" aria-controls="menu">Menu</button>\n\n<!-- read out messages that appear -->\n<p aria-live="polite">Added to basket</p>`, hl: [2, 5, 8] },
      detail: [callout('mistake', 'Sprinkling `role` and `aria-*` on divs to “make them accessible”. AI tools do this a lot. Swap the div for the real element first; add ARIA only for what’s still missing.'), keys('Native element first, ARIA second.', '`aria-label` for icon buttons, `aria-expanded` for toggles, `aria-live` for messages.')],
      scene: {
        nodes: {
          x: chip(260, 200, '<button aria-label="Close">✕', { tone: 'client' }),
          menu: chip(260, 400, 'aria-expanded="false"', { tone: 'client' }),
          reader: reader('“Close, button”'),
        },
        links: [link('x', 'reader', { tone: 'client', style: 'dashed' }), link('menu', 'reader', { tone: 'client', style: 'dashed' })],
      },
    },
    {
      short: 'Check it',
      beat: 'technique',
      title: 'Test it the way people use it',
      body: [
        'Three checks catch most problems. **One:** use the page with only the keyboard. **Two:** run an automatic audit — Lighthouse is built into Chrome’s DevTools, and the free axe DevTools extension goes deeper. **Three:** listen to it once with a screen reader — VoiceOver is built into Macs and iPhones, NVDA is free on Windows, TalkBack is on Android.',
        'Automatic tools catch only some problems — missing alt text, low contrast, unlabelled inputs. Using the page yourself finds the rest.',
      ],
      code: { file: 'checklist', lang: 'text', code: `☐ One h1, headings in order\n☐ header / nav / main / footer\n☐ Every img has alt (or alt="")\n☐ Every input has a label\n☐ Buttons are <button>, links are <a href>\n☐ Works with Tab, Enter, Space\n☐ Focus is always visible\n☐ Text contrast at least 4.5 : 1\n☐ <html lang="…"> is set`, hl: [5, 6] },
      detail: [callout('insight', 'This is part of what “done” means. About one in six people live with a significant disability — plus everyone with a broken arm, a bright screen in the sun, or a slow phone. In many places it’s also the law: the EU’s European Accessibility Act has applied to many sites and apps since June 2025.'), keys('Keyboard, automated audit, screen reader — all three.', 'Automated tools catch only part of it.')],
      scene: {
        nodes: {
          kb: box(200, 300, 'Keyboard only', { tone: 'client', icon: 'bolt', w: 200 }),
          audit: box(500, 300, 'Lighthouse / axe', { tone: 'client', icon: 'search', w: 200 }),
          sr: box(800, 300, 'Screen reader', { tone: 'client', icon: 'user', w: 200 }),
        },
        links: [link('kb', 'audit', { arrow: false, style: 'dashed' }), link('audit', 'sr', { arrow: false, style: 'dashed' })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Fix the div soup',
      body: [
        'Take a page built from divs and give it meaning: `<header>`, `<nav>`, `<main>`, `<footer>`, a real `<button>`, headings in order. Then Tab through it and run Lighthouse’s accessibility audit.',
        'The **Playground** exercise *Fix the div soup* starts you with exactly that page and checks your changes.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: paste your page and ask “Which elements should be semantic, and what would a keyboard user get stuck on?” Then verify each claim yourself — with Tab, not by trusting the answer.' },
      code: { file: 'index.html', lang: 'html', code: `<header>\n  <h1>Asha's Bakery</h1>\n  <nav><a href="/menu">Menu</a></nav>\n</header>\n<main>\n  <h2>Saturday pre-orders</h2>\n  <button type="button">Order</button>\n</main>\n<footer>© 2026 Asha's Bakery</footer>`, hl: [1, 3, 5, 7, 9] },
      scene: { nodes: { ...regions(tags, { header: 'ok', nav: 'ok', main: 'ok', aside: 'ok', footer: 'ok' }), reader: reader('every part named', { state: 'ok' }) }, links: [link('reader', 'main', { tone: 'ok', style: 'dashed' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Semantic HTML and accessibility',
      body: [
        'Choose elements for what things **are**: `<header>`, `<nav>`, `<main>`, `<article>`, `<footer>` become {client:landmarks} that screen readers jump between; headings give the outline. `<div>` is the fallback.',
        'Links go somewhere, `<button>`s do something — both work with the {client:keyboard} for free; a clickable div doesn’t. Keep focus visible. Use {warn:ARIA} only where no element exists. Test with the keyboard, Lighthouse or axe, and a screen reader.',
      ],
      scene: { nodes: { ...regions(tags, {}), reader: reader('“banner, nav, main…”') }, links: [link('reader', 'main', { style: 'dashed', tone: 'client' })] },
    },
  ],
});
