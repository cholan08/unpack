import { box, code, definePage, exam, mini, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Type, Class, Id & Attribute Selectors',
        table(
          ['Selector', 'Matches', 'Example'],
          [
            ['type', 'every element of that tag', '`p`, `h1`, `button`'],
            ['class', 'elements with that class', '`.price`, `.card.featured`'],
            ['id', 'the one element with that id', '`#hours`'],
            ['attribute', 'by attribute or its value', '`[disabled]`, `[type="email"]`, `a[href^="https"]`'],
            ['universal', 'everything', '`*`'],
            ['group', 'several selectors, one rule', '`h1, h2, h3`'],
          ],
        ),
        box('Style with __classes__. Ids are unique and very specific — hard to override later.'),
      ),
      sec(
        'Combinators',
        pairs(
          ['`nav a`', 'descendant: an `a` __anywhere__ inside `nav`'],
          ['`ul > li`', 'child: `li` __directly__ inside `ul`'],
          ['`h2 + p`', 'adjacent sibling: the `p` right after an `h2`'],
          ['`h2 ~ p`', 'general sibling: every `p` after an `h2` (same parent)'],
        ),
        code(
          `.card > h2 { margin-top: 0; }
           label + input { margin-top: 4px; }`,
          'Combinators in use',
        ),
      ),
    ),
    row(
      sec(
        'Pseudo-classes & Pseudo-elements',
        mini('Pseudo-classes: a state', ['Selector', 'When'], [['`:hover`', 'pointer is over it'], ['`:focus-visible`', 'keyboard focus'], ['`:checked`, `:disabled`', 'form states'], ['`:first-child`, `:nth-child(2n)`', 'position'], ['`:not(.done)`', 'everything except'], ['`:has(img)`', 'contains something (parent selector)']], 'blue'),
        mini('Pseudo-elements: a part', ['Selector', 'Targets'], [['`::before` / `::after`', 'generated content (needs `content`)'], ['`::placeholder`', 'an input’s hint text'], ['`::first-line`', 'the first line of text'], ['`::marker`', 'a list bullet or number']], 'green'),
        p('One colon = a __state__; two colons = a __part__.'),
      ),
      sec(
        'Specificity Scoring',
        ul('When two rules set the same property, the more **specific** selector wins — whatever the order.', 'Count three columns: __ids, classes (incl. attributes & pseudo-classes), types (incl. pseudo-elements)__.', 'Compare left to right: `1,0,0` beats `0,9,9`.'),
        table(
          ['Selector', 'Score'],
          [
            ['`p`', '0, 0, 1'],
            ['`.price`', '0, 1, 0'],
            ['`nav .price`', '0, 1, 1'],
            ['`.card .price.sale`', '0, 3, 0'],
            ['`#hours`', '1, 0, 0'],
            ['`style="…"`', 'beats all selectors'],
          ],
          { small: true },
        ),
      ),
    ),
    row(
      sec(
        '!important — and Why to Avoid It',
        ul(
          '`color: red !important;` jumps above all normal declarations.',
          'Then the only way to override it is __another__ `!important` → an arms race.',
          'Legitimate uses: utility classes meant to always win, overriding third-party inline styles.',
          '`:where(…)` has specificity __0__; `:is(…)` takes its most specific argument — handy for keeping scores low.',
        ),
      ),
      exam(
        'Type `p`, class `.x`, id `#x`, attribute `[type="email"]`.',
        'Combinators: space (descendant), `>` (child), `+` (next sibling), `~` (later siblings).',
        '`:` = state (`:hover`, `:focus-visible`); `::` = part (`::before`).',
        'Specificity = (ids, classes, types); higher wins, ties → later rule.',
        'Keep selectors short; avoid ids and `!important` for styling.',
      ),
      [1.1, 1],
    ),
  ],
  quote: 'A good selector is as simple as it can be — and no simpler.',
});
