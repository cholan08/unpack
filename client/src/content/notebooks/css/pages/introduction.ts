import { box, cards, code, definePage, exam, nums, p, pairs, row, sec, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Rule Anatomy',
        code(
          `h1 {
             color: #b4441c;
             font-size: 2.5rem;
           }`,
          'One rule',
        ),
        pairs(
          ['Selector', '`h1` — __which__ elements'],
          ['Declaration block', '`{ … }`'],
          ['Declaration', '`color: #b4441c;` — one property, one value'],
          ['Property', '`color` — what to change'],
          ['Value', '`#b4441c` — what to change it to'],
        ),
        box('A missing `;` or `}` breaks silently: CSS skips what it can’t read. If a style “does nothing”, check punctuation first.'),
      ),
      sec(
        'Inline, Internal & External CSS',
        cards(
          { label: 'External', sub: 'a .css file — best', tone: 'green', points: ['`<link rel="stylesheet" href="style.css">`', 'one file styles __every page__', 'downloaded once, cached'] },
          { label: 'Internal', sub: '<style> in the head', tone: 'yellow', points: ['one page only', 'fine for demos and emails'] },
          { label: 'Inline', sub: 'style="…" attribute', tone: 'pink', points: ['one element only', 'beats almost every selector — hard to override', 'quick experiments only'] },
        ),
      ),
    ),
    row(
      sec(
        'How CSS Is Applied',
        nums(
          'The browser builds the DOM from HTML and the CSSOM from all stylesheets.',
          'For each element, it finds every rule whose selector __matches__.',
          'Where rules conflict, the __cascade__ picks the winner (importance → specificity → order).',
          'Properties not set are __inherited__ (text ones) or take their __initial__ value.',
          'The result is the element’s **computed style** — see it in DevTools → Computed.',
        ),
      ),
      sec(
        'Browser Defaults & Resets',
        ul(
          'Every browser has its own __user-agent stylesheet__: margins on `body` and headings, bullets on lists, blue underlined links, Times-like default font.',
          'Defaults differ slightly between browsers, so projects start with a small **reset**.',
          'Modern resets are short and gentle — not “remove everything”.',
        ),
        code(
          `*, *::before, *::after { box-sizing: border-box; }
           body { margin: 0; line-height: 1.5; }
           img, picture, video, svg { display: block; max-width: 100%; }
           input, button, textarea, select { font: inherit; }`,
          'A small modern reset',
        ),
      ),
    ),
    row(
      sec(
        'Where CSS Comes From Today',
        p('Plain `.css` files, **CSS Modules** (class names scoped to one component), **Tailwind** (utility classes in the HTML, e.g. `class="px-4 font-bold"`) or CSS-in-JS. Underneath, all of them produce ordinary CSS — the same selectors, cascade and box model.'),
      ),
      exam(
        'Rule = selector + `{ property: value; }`.',
        'External stylesheet = one file for every page; inline styles are hard to override.',
        'Matching → cascade → inheritance → computed style.',
        'Browsers have default styles; start projects with a small reset.',
        'Broken punctuation fails silently.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'HTML says what it is; CSS says how it looks.',
});
