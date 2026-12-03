import { box, browser, callout, chip, code, defineLesson, doc, field, flow, h, keys, link, table } from '@/content/dsl';
import type { LinkSpec, NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: the file on the left, the page on the right ---------- */
const file = (src: string, o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(255, 300, src, { file: 'index.html', lang: 'html', w: 400 }), ...o }) as NodeSpec;
const page = (screen: ScreenLine[], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(770, 300, { w: 300, h: 270, url: 'asha-bakery.com', screen }), ...o }) as NodeSpec;
const reads = (o: Partial<LinkSpec> = {}) => link('file', 'page', { tone: 'client', ...o });

/* the heading outline: what a screen reader or a search engine sees */
const outline = (on: Partial<Record<'h1' | 'h2a' | 'h3a' | 'h3b' | 'h2b', NodeSpec['state']>> = {}) => ({
  nodes: {
    h1: chip(500, 100, 'h1 · Asha’s Bakery', { tone: 'client', state: on.h1 }),
    h2a: chip(300, 230, 'h2 · Our breads', { tone: 'client', state: on.h2a }),
    h2b: chip(720, 230, 'h2 · Visit us', { tone: 'client', state: on.h2b }),
    h3a: chip(190, 370, 'h3 · Sourdough', { tone: 'neutral', state: on.h3a }),
    h3b: chip(420, 370, 'h3 · Rye', { tone: 'neutral', state: on.h3b }),
    reader: box(720, 400, 'Screen reader', { sub: '“jump to next heading”', tone: 'neutral', icon: 'user', w: 230 }),
  },
  links: [link('h1', 'h2a'), link('h1', 'h2b'), link('h2a', 'h3a'), link('h2a', 'h3b'), link('reader', 'h2b', { style: 'dashed', tone: 'neutral' })],
});

/* the site's folders, for paths */
type F = 'site' | 'index' | 'about' | 'images' | 'loaf' | 'menu' | 'breads';
const tree = (on: Partial<Record<F, NodeSpec['state']>> = {}, extra: LinkSpec[] = []) => {
  const f = (x: number, y: number, label: string, id: F, folder = false) => chip(x, y, label, { tone: folder ? 'neutral' : 'client', icon: folder ? 'boxes' : 'file', state: on[id] });
  return {
    nodes: {
      site: f(500, 80, 'site/', 'site', true),
      index: f(200, 210, 'index.html', 'index'),
      about: f(400, 210, 'about.html', 'about'),
      images: f(610, 210, 'images/', 'images', true),
      menu: f(830, 210, 'menu/', 'menu', true),
      loaf: f(610, 350, 'loaf.jpg', 'loaf'),
      breads: f(830, 350, 'breads.html', 'breads'),
    },
    links: [link('site', 'index', { arrow: false }), link('site', 'about', { arrow: false }), link('site', 'images', { arrow: false }), link('site', 'menu', { arrow: false }), link('images', 'loaf', { arrow: false }), link('menu', 'breads', { arrow: false }), ...extra],
  };
};

export default defineLesson({
  goals: [
    { text: 'Give a page a heading outline', step: 1 },
    { text: 'Block and inline elements', step: 2 },
    { text: 'Link to pages, sections and other sites', step: 4 },
    { text: 'Write paths that work online', step: 6 },
    { text: 'Add images with useful alt text', step: 7 },
  ],
  steps: [
    {
      short: 'Headings',
      beat: 'setup',
      title: 'Headings give the page an outline',
      body: [
        'HTML has six heading levels, `<h1>` to `<h6>`. Use them like the outline of an essay: one `<h1>` for what the page is about, `<h2>` for its sections, `<h3>` for parts of a section.',
        'People who use [[screen-reader|screen readers]] often move through a page by jumping from heading to heading, and search engines read headings to learn what the page covers. The outline *is* the page’s table of contents.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<h1>Asha's Bakery</h1>\n\n<h2>Our breads</h2>\n<h3>Sourdough</h3>\n<h3>Rye</h3>\n\n<h2>Visit us</h2>`, hl: [1, 3, 7] },
      detail: [
        callout('mistake', 'Choosing a heading level for its size (“I want small text, so `<h5>`”). Pick the level for its place in the outline; CSS changes the size.'),
        callout('tip', 'Don’t skip levels going down — an `<h2>` section’s parts are `<h3>`, not `<h4>`.'),
        keys('One `<h1>` per page, then `<h2>` sections, `<h3>` sub-sections.', 'Headings are navigation for screen readers and search engines.'),
      ],
      scene: { ...outline({ h1: 'active', h2a: 'ok', h2b: 'ok' }), flows: [flow(['reader', 'h2b'], { kind: 'event', label: 'next heading', every: 3.8 })] },
    },
    {
      short: 'Block & inline',
      beat: 'technique',
      title: 'Some elements stack, some flow inside a line',
      body: [
        '[[block-element|Block]] elements — headings, paragraphs, lists — start on a new line and stretch across the page, stacking like bricks. [[inline-element|Inline]] elements — links, `<strong>`, `<em>`, images — sit *inside* a line of text, as wide as their content.',
        '`<strong>` marks text as important, `<em>` as stressed (“I *did* lock the door”). Both change meaning, not just looks: a screen reader may say them differently.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<p>Open <strong>every day</strong> from 7 to 2.</p>\n<p>The rye is <em>really</em> good.</p>\n\n<p>12 Mill Lane<br>Pune</p>`, hl: [1, 2] },
      detail: [
        table(['Block', 'Inline'], ['`<h1>`–`<h6>`, `<p>`', '`<a>`, `<span>`'], ['`<ul>`, `<ol>`, `<li>`', '`<strong>`, `<em>`, `<code>`'], ['`<div>`, `<section>`, `<form>`', '`<img>`, `<button>`, `<input>`']),
        callout('mistake', 'Using `<br><br>` to make space between paragraphs. Use two `<p>` elements, and let CSS set the gap. `<br>` is only for line breaks that belong to the content, like an address or a poem.'),
        keys('Block = new line, full width. Inline = inside a line.', '`<strong>` = important, `<em>` = stressed — meaning, not decoration.'),
      ],
      scene: {
        nodes: {
          file: file(`<p>Open <strong>every day</strong>\n   from 7 to 2.</p>\n<p>The rye is <em>really</em>\n   good.</p>`, { hl: [1, 3] }),
          page: page([{ t: 'text', text: 'Open every day from 7 to 2.' }, { t: 'text', text: 'The rye is really good.' }]),
          blk: chip(770, 480, '2 blocks, stacked', { tone: 'client' }),
          inl: chip(770, 120, 'strong & em: inline', { tone: 'warn' }),
        },
        links: [reads(), link('page', 'blk', { style: 'dashed', arrow: false }), link('inl', 'page', { style: 'dashed', arrow: false })],
      },
    },
    {
      short: 'Lists',
      beat: 'technique',
      title: 'Lists: bullets, numbers, and menus',
      body: [
        '`<ul>` is an unordered list (bullets): breads on offer, features of a product. `<ol>` is an ordered list (numbers), where order matters: steps of a recipe. Either way, every item is an `<li>`, and an item can hold a whole list of its own.',
        'Lists are everywhere once you look: a site’s navigation menu is usually a list of links, styled to sit in a row.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<ol>\n  <li>Mix flour, water and salt</li>\n  <li>Leave overnight</li>\n  <li>Bake at 230 °C</li>\n</ol>\n\n<nav>\n  <ul>\n    <li><a href="/">Home</a></li>\n    <li><a href="/menu">Menu</a></li>\n  </ul>\n</nav>`, hl: [1, 8] },
      scene: {
        nodes: {
          file: file(`<ol>\n  <li>Mix flour, water, salt</li>\n  <li>Leave overnight</li>\n  <li>Bake at 230 °C</li>\n</ol>`, { hl: [1, 2, 3, 4] }),
          page: page([{ t: 'h', text: 'Sourdough, step by step' }, { t: 'item', text: '1. Mix flour, water, salt' }, { t: 'item', text: '2. Leave overnight' }, { t: 'item', text: '3. Bake at 230 °C' }]),
        },
        links: [reads({ label: '<ol> → numbers' })],
      },
    },
    {
      short: 'Links',
      beat: 'technique',
      title: 'Links: the “hyper” in HyperText',
      body: [
        'An `<a>` (anchor) element with an `href` turns its content into a link. The `href` can be a full address on another site, a **path** to another page on yours, `#id` to jump to a part of the same page, or `mailto:` / `tel:` to start an email or a call.',
        'Write link text that makes sense on its own — “See the full menu”, not “click here”. Screen readers can list every link on a page, and a list of ten “click here”s tells nobody anything.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<a href="https://maps.google.com/?q=Mill+Lane">Find us on the map</a>\n<a href="menu/breads.html">See the breads</a>\n<a href="#hours">Opening hours</a>\n<a href="tel:+919800000000">Call us</a>\n\n<h2 id="hours">Opening hours</h2>`, hl: [1, 2, 3, 6] },
      detail: [
        table(['href', 'Goes to'], ['`https://…`', 'another site ([[absolute-url|absolute URL]])'], ['`menu/breads.html`', 'a page on your site (a path)'], ['`#hours`', 'the element with `id="hours"`'], ['`mailto:` / `tel:`', 'a new email / a phone call']),
        callout('tip', '`target="_blank"` opens the link in a new tab. Use it sparingly — people can choose that themselves, and surprise tabs confuse many users. Modern browsers already stop the new tab from controlling yours.'),
        keys('`<a href>` makes a link; the text inside is what people click.', 'Link text should say where it goes.'),
      ],
      scene: {
        nodes: {
          file: file(`<a href="menu/breads.html">\n  See the breads\n</a>\n<a href="#hours">Opening hours</a>`, { hl: [1, 4] }),
          page: page([{ t: 'h', text: 'Asha’s Bakery' }, { t: 'text', text: 'See the breads →' }, { t: 'text', text: 'Opening hours →' }]),
          other: chip(770, 510, 'menu/breads.html', { tone: 'client', icon: 'file' }),
        },
        links: [reads(), link('page', 'other', { label: 'click', tone: 'client', style: 'dashed' })],
        flows: [flow(['page', 'other'], { kind: 'req', label: 'GET', every: 3.6 })],
      },
    },
    {
      short: 'Broken path',
      beat: 'problem',
      title: 'It works on my laptop — and breaks online',
      body: [
        'A page that looks perfect on your computer can show broken images the moment it goes online. Two causes catch almost everyone. First: a path to a file **on your computer**, like `file:///C:/Users/sam/Desktop/loaf.jpg` — your visitors don’t have your Desktop.',
        'Second: **capital letters**. Windows and macOS treat `Loaf.JPG` and `loaf.jpg` as the same file; the Linux servers that host most sites treat them as two different names.',
      ],
      check: {
        q: 'Your page shows the image on your laptop. Online, it’s broken. The tag says `<img src="Images/Loaf.jpg">`; the file is `images/loaf.jpg`. Why?',
        options: ['The server doesn’t allow JPG files', 'The server’s file names are case-sensitive, so “Images/Loaf.jpg” doesn’t exist there', 'Images only work with an absolute URL', 'The alt text is missing'],
        answer: 1,
        explain: 'Your laptop ignored the difference in capitals; the server didn’t. Use lowercase file names with no spaces, and write paths exactly as the files are named.',
      },
      code: { file: 'index.html', lang: 'html', code: `<!-- ❌ only exists on your computer -->\n<img src="file:///C:/Users/sam/Desktop/loaf.jpg" alt="Loaf">\n\n<!-- ❌ wrong case: works on Windows, not on the server -->\n<img src="Images/Loaf.jpg" alt="Loaf">\n\n<!-- ✅ relative to this page, exact name -->\n<img src="images/loaf.jpg" alt="Loaf">`, err: [2, 5], hl: [8] },
      scene: {
        nodes: {
          laptop: box(230, 200, 'Your laptop', { sub: 'Images/Loaf.jpg ✓', tone: 'ok', icon: 'cpu', w: 240, state: 'ok' }),
          server: box(230, 420, 'The server (Linux)', { sub: 'Images/Loaf.jpg ✗', tone: 'danger', icon: 'server', w: 240, state: 'error' }),
          page: page([{ t: 'h', text: 'Asha’s Bakery' }, { t: 'error', text: 'image not found (404)' }, { t: 'text', text: 'Fresh bread every morning.' }], { state: 'error' }),
        },
        links: [link('server', 'page', { tone: 'danger', state: 'error', label: '404' }), link('laptop', 'server', { label: 'upload', style: 'dashed', tone: 'neutral' })],
      },
    },
    {
      short: 'Paths',
      beat: 'technique',
      title: 'Paths are directions from where the page is',
      body: [
        'A [[relative-path|relative path]] is directions starting from the folder the current page is in. From `index.html`, the loaf is `images/loaf.jpg` — “into images, then loaf.jpg”. From `menu/breads.html`, it’s `../images/loaf.jpg`: `..` means “up one folder” first.',
        'A path starting with `/` begins at the **top** of the site instead: `/images/loaf.jpg` works from any page, once the site is served by a web server (not when you double-click the file).',
      ],
      code: { file: 'menu/breads.html', lang: 'html', code: `<!-- from site/menu/breads.html -->\n<img src="../images/loaf.jpg" alt="A sourdough loaf">\n<a href="../index.html">Home</a>\n\n<!-- from the top of the site -->\n<img src="/images/loaf.jpg" alt="A sourdough loaf">`, hl: [2, 6] },
      detail: [
        table(['From', 'To loaf.jpg'], ['`index.html`', '`images/loaf.jpg`'], ['`menu/breads.html`', '`../images/loaf.jpg`'], ['any page (on a server)', '`/images/loaf.jpg`']),
        callout('picture', 'A relative path is like giving directions from where someone is standing: “go up the stairs, second door.” The same directions from a different room lead somewhere else.'),
        keys('Relative paths start from the current page’s folder; `..` goes up one.', 'Lowercase names, no spaces: `loaf-small.jpg`, not `Loaf Small.JPG`.'),
      ],
      scene: { ...tree({ breads: 'active', menu: 'ok', site: 'ok', images: 'ok', loaf: 'ok' }, [link('breads', 'loaf', { route: 'under', tone: 'client', label: '../images/loaf.jpg' })]) },
    },
    {
      short: 'Images',
      beat: 'technique',
      title: 'Images: the file, the words, and the space',
      body: [
        '`<img>` needs a `src` (the file) and an `alt` (what the image *says*, for anyone who can’t see it — a screen reader user, or anyone whose connection failed). Add `width` and `height` too: the browser can then save the right space before the file arrives, so the text doesn’t jump when it loads.',
        'For images far down the page, `loading="lazy"` waits to download them until the reader scrolls near.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<img\n  src="images/loaf.jpg"\n  alt="A round sourdough loaf, cut in half"\n  width="800" height="600"\n  loading="lazy"\n>`, hl: [3, 4] },
      detail: [
        h('Good alt text'),
        table(['Image', 'alt'], ['A product photo', '`A round sourdough loaf, cut in half`'], ['A logo that links home', '`Asha’s Bakery — home`'], ['A decorative swirl', '`""` (empty: screen readers skip it)']),
        table(['Format', 'Use for'], ['JPEG / WebP / AVIF', 'photos (WebP and AVIF are smaller)'], ['PNG', 'screenshots, transparency'], ['SVG', 'logos and icons (sharp at any size)']),
        callout('mistake', 'Leaving `alt` out, or filling it with the file name (`alt="IMG_2041.jpg"`). AI-written pages do both often — check every image.'),
        keys('Every `<img>` gets an `alt`; decorative ones get `alt=""`.', '`width` + `height` stop the page jumping as images load.'),
      ],
      scene: {
        nodes: {
          img: doc(255, 300, '<img>', [field('src', '"images/loaf.jpg"'), field('alt', '"A round sourdough loaf…"', { hl: true }), field('width / height', '800 × 600', { hl: true }), field('loading', '"lazy"')], { w: 360 }),
          page: page([{ t: 'h', text: 'Our breads' }, { t: 'skeleton', n: 3 }, { t: 'text', text: 'Space saved before the photo arrives.' }]),
        },
        links: [link('img', 'page', { tone: 'client', label: 'reserves space' })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Build a small page with all of it',
      body: [
        'Make a two-page site: `index.html` with an `<h1>`, two `<h2>` sections, a list, an image with good alt text, and a link to `about.html`; and `about.html` linking back. Put the image in an `images/` folder and use relative paths.',
        'In the **Playground**, the exercise *Links, lists and images* checks the same things for you.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to add the about page, then check the paths yourself — open each link and image, and make sure no path mentions your own computer (`C:/`, `/Users/`, `file://`).' },
      code: { file: 'index.html', lang: 'html', code: `<h1>Asha's Bakery</h1>\n\n<h2>Our breads</h2>\n<ul>\n  <li>Sourdough</li>\n  <li>Rye</li>\n</ul>\n<img src="images/loaf.jpg" alt="A round sourdough loaf" width="800" height="600">\n\n<h2>About</h2>\n<p><a href="about.html">Meet Asha</a></p>`, hl: [8, 11] },
      scene: { ...tree({ index: 'active', about: 'ok', loaf: 'ok' }, [link('index', 'about', { tone: 'client', label: 'about.html' }), link('index', 'loaf', { route: 'under', tone: 'client', label: 'images/loaf.jpg' })]) },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Text, links and images',
      body: [
        'Headings `<h1>`–`<h6>` give the page an {client:outline} that screen readers and search engines follow. {client:Block} elements stack; {warn:inline} ones flow inside a line. `<ul>` and `<ol>` hold `<li>` items — menus too.',
        '`<a href>` links to other sites, your own pages, or `#id`s on the same page — with text that says where it goes. Paths are directions from the current page: relative, `..` to go up, `/` from the top, exact lowercase names. Every `<img>` gets `alt` text, a `width` and a `height`.',
      ],
      scene: { nodes: { file: file(`<h1>Asha's Bakery</h1>\n<h2>Our breads</h2>\n<ul><li>Sourdough</li></ul>\n<img src="images/loaf.jpg"\n     alt="A sourdough loaf">\n<a href="about.html">About</a>`), page: page([{ t: 'h', text: 'Asha’s Bakery' }, { t: 'text', text: 'Our breads' }, { t: 'item', text: 'Sourdough' }, { t: 'skeleton', n: 2 }, { t: 'text', text: 'About →' }]) }, links: [reads()] },
    },
  ],
});
