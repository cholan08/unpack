import { box, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'The Semantic Elements',
        pairs(
          ['`<header>`', 'the top of the page (or of an article): logo, title, often the nav'],
          ['`<nav>`', 'a block of __main__ navigation links'],
          ['`<main>`', 'the content only this page has — __once__ per page'],
          ['`<article>`', 'a self-contained piece: a post, a product, a comment'],
          ['`<section>`', 'a themed part of a page, with its own heading'],
          ['`<aside>`', 'related but secondary: sidebar, tip, ads'],
          ['`<footer>`', 'the bottom: contact, copyright, links'],
          ['`<figure>` + `<figcaption>`', 'an image or chart with its caption'],
          ['`<time datetime>`', 'a date machines can read'],
        ),
      ),
      sec(
        'A Typical Page',
        sketch({
          w: 340,
          h: 230,
          nodes: [
            { id: 'h', x: 170, y: 22, w: 320, h: 34, text: '<header>  logo · <nav>', tone: 'blue' },
            { id: 'm', x: 120, y: 120, w: 220, h: 130, text: '<main>\n<article> … </article>', tone: 'yellow' },
            { id: 'a', x: 290, y: 120, w: 80, h: 130, text: '<aside>' },
            { id: 'f', x: 170, y: 210, w: 320, h: 30, text: '<footer>', tone: 'green' },
          ],
          edges: [],
        }),
        code(
          `<header>
             <h1>Asha's Bakery</h1>
             <nav><a href="/menu">Menu</a></nav>
           </header>
           <main>
             <article><h2>Sourdough</h2>…</article>
           </main>
           <footer>© 2026</footer>`,
          'The same page in HTML',
        ),
      ),
    ),
    row(
      sec(
        'div vs Semantic Tags',
        table(
          ['', '`<div>` soup', 'Semantic HTML'],
          [
            ['Looks', 'can look identical', 'can look identical'],
            ['Screen reader hears', '“group, group, group…”', '“banner, navigation, main…”'],
            ['Keyboard', 'clickable divs are __skipped__', '`<button>`, `<a>` work with Tab + Enter'],
            ['Search engines', 'guess the main content', 'know what’s what'],
            ['Your future self', 'reads class names', 'reads the tags'],
          ],
        ),
        p('`<div>` and `<span>` are fine — as the __fallback__ for boxes that exist only for styling.'),
      ),
      sec(
        'Why Semantics Matter',
        ul(
          '**Accessibility**: landmarks and headings are how screen reader users find their way.',
          '**Keyboard**: real buttons and links are focusable and work with Enter / Space for free.',
          '**SEO**: search engines understand structure and main content.',
          '**Maintenance**: the code says what things are.',
          '**Reader modes and AI tools** extract the main content more reliably.',
        ),
        box('Links __go somewhere__ (`<a href>`); buttons __do something__ (`<button>`). Never a clickable `<div>`.'),
      ),
    ),
    row(
      sec(
        'The Document Outline',
        ul(
          'The outline comes from the __heading levels__: `h1` → `h2` → `h3`.',
          'Sectioning elements (`section`, `article`) do __not__ reset heading levels in browsers or screen readers — keep the levels honest yourself.',
          'Every `<section>` should have a heading; if it doesn’t, it’s probably just a `<div>`.',
          'Check it: the HeadingsMap extension or a screen reader’s headings list.',
        ),
      ),
      exam(
        '`header`, `nav`, `main` (once), `article`, `section`, `aside`, `footer`.',
        'Choose the element for what the content __is__; `div`/`span` are the fallback.',
        'Semantic tags become landmarks for screen readers.',
        'Real `<button>` and `<a href>` are keyboard-ready; clickable divs are not.',
        'The outline = heading levels; sections don’t reset them.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'Say what it is, and every reader — human or machine — understands it.',
});
