import { box, cards, code, definePage, exam, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Rows, Columns & the fr Unit',
        code(
          `.gallery {
             display: grid;
             grid-template-columns: repeat(3, 1fr);
             gap: 16px;
           }`,
          'Three equal columns',
        ),
        ul(
          '`display: grid` on the parent; items fill the cells in order, adding rows as needed.',
          '**fr** = a fraction of the __free__ space (after fixed sizes and gaps).',
          '`grid-template-rows` sets rows; usually let them size to content.',
        ),
        table(
          ['Columns', 'Gives'],
          [
            ['`1fr 1fr 1fr`', 'three equal'],
            ['`2fr 1fr`', '⅔ + ⅓'],
            ['`240px 1fr`', 'fixed sidebar + the rest'],
            ['`repeat(4, 1fr)`', 'four equal'],
            ['`minmax(200px, 1fr)`', 'at least 200px, else a share'],
          ],
          { small: true },
        ),
      ),
      sec(
        'Placing Items',
        pairs(
          ['`grid-column: span 2`', 'two columns wide'],
          ['`grid-column: 1 / -1`', 'from the first line to the __last__: full width'],
          ['`grid-column: 2 / 4`', 'between lines 2 and 4'],
          ['`grid-row: span 2`', 'two rows tall'],
        ),
        p('Grid __lines__ are numbered from 1 at the start edge; `-1` is the last line.'),
        box('Items can be placed out of source order — but screen readers and Tab still follow the HTML order. Keep them matching.'),
      ),
    ),
    row(
      sec(
        'Grid Areas',
        code(
          `.page {
             display: grid;
             grid-template-columns: 200px 1fr;
             grid-template-areas:
               "header header"
               "side   main"
               "footer footer";
           }
           header { grid-area: header; }
           aside  { grid-area: side; }
           main   { grid-area: main; }
           footer { grid-area: footer; }`,
          'The CSS looks like the page',
        ),
        p('Redraw the areas inside a media query to rearrange the page for phones.'),
      ),
      sec(
        'auto-fit and minmax()',
        code(`grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));`, 'Responsive columns, no media query'),
        ul(
          'Fits as many columns of __at least 220px__ as the container allows, then shares the leftover.',
          'Columns = ⌊(width + gap) ÷ (220 + gap)⌋ → 700px, no gap → __3__ columns of ~233px.',
          '`auto-fill` keeps empty tracks if there are few items; `auto-fit` collapses them so items stretch.',
        ),
      ),
    ),
    row(
      sec(
        'Grid vs Flexbox',
        cards(
          { label: 'Flexbox', sub: 'one direction', tone: 'blue', points: ['items decide their size', 'navbars, toolbars, centring, tags'] },
          { label: 'Grid', sub: 'two directions', tone: 'green', points: ['the container decides the tracks', 'galleries, dashboards, page layout'] },
        ),
        p('Use both: a grid for the page, flexbox inside each card.'),
      ),
      exam(
        '`display: grid` + `grid-template-columns`; `gap` between cells.',
        '`fr` = share of free space; `minmax(min, max)` sets limits.',
        '`span 2`, `1 / -1` (full row); lines start at 1, `-1` is the last.',
        '`grid-template-areas` draws the layout in text.',
        '`repeat(auto-fill, minmax(220px, 1fr))` = responsive without media queries.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'Describe the tracks once; let every item snap into place.',
});
