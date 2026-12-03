import { box, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Main Axis vs Cross Axis',
        ul(
          '`display: flex` on the __parent__ → its direct children become **flex items**.',
          'Items flow along the **main axis**: left → right by default (`flex-direction: row`).',
          'The **cross axis** runs across it (top → bottom for a row).',
          '`flex-direction: column` __swaps__ them: main = top → bottom.',
        ),
        sketch({
          w: 350,
          h: 176,
          nodes: [
            { id: 'box', x: 155, y: 72, w: 290, h: 118, shape: 'note', text: '' },
            { id: 'a', x: 60, y: 72, w: 56, h: 56, text: 'A', tone: 'blue', bold: true },
            { id: 'b', x: 130, y: 72, w: 56, h: 56, text: 'B', tone: 'blue', bold: true },
            { id: 'c', x: 200, y: 72, w: 56, h: 56, text: 'C', tone: 'blue', bold: true },
            { id: 'm1', shape: 'point', x: 14, y: 150 },
            { id: 'm2', shape: 'point', x: 296, y: 150 },
            { id: 'ml', shape: 'text', x: 155, y: 168, text: 'main axis →', size: 13 },
            { id: 'c1', shape: 'point', x: 326, y: 16 },
            { id: 'c2', shape: 'point', x: 326, y: 128 },
            { id: 'cl', shape: 'text', x: 326, y: 146, text: 'cross', size: 13 },
          ],
          edges: [
            { from: 'm1', to: 'm2' },
            { from: 'c1', to: 'c2', dash: true },
          ],
        }),
      ),
      sec(
        'justify-content & align-items',
        table(
          ['Property', 'Works along', 'Common values'],
          [
            ['`justify-content`', '__main__ axis', '`flex-start`, `center`, `space-between`, `space-evenly`'],
            ['`align-items`', '__cross__ axis', '`stretch` (default), `center`, `flex-start`, `baseline`'],
            ['`gap`', 'between items', '`16px`, `1rem`'],
          ],
        ),
        code(
          `.centre {
             display: flex;
             justify-content: center;
             align-items: center;      /* centre anything */
           }`,
          'Centring',
        ),
        p('`align-self` overrides `align-items` for one item.'),
      ),
    ),
    row(
      sec(
        'flex-grow, flex-shrink, flex-basis',
        pairs(
          ['`flex-grow`', 'take a share of __free__ space? (0 = no)'],
          ['`flex-shrink`', 'give up space when it’s tight? (1 = yes)'],
          ['`flex-basis`', 'the starting size before growing/shrinking'],
        ),
        table(
          ['Shorthand', 'Means'],
          [
            ['`flex: 1`', 'grow and shrink from 0 — share free space equally'],
            ['`flex: none`', 'stay at content size'],
            ['`flex: 0 0 240px`', 'exactly 240px, always'],
            ['`flex: 1 1 220px`', 'about 220px, grow, shrink — great with wrap'],
          ],
          { small: true },
        ),
        box('`min-width: 0` on a flex item lets long text shrink instead of overflowing.'),
      ),
      sec(
        'Common Flex Layouts',
        code(
          `/* navbar: logo left, links right */
           .nav { display: flex; justify-content: space-between; align-items: center; }

           /* push the last item to the end */
           .nav .login { margin-left: auto; }

           /* search box fills the row */
           .bar { display: flex; gap: 8px; }
           .bar input { flex: 1; }

           /* tags that wrap */
           .tags { display: flex; flex-wrap: wrap; gap: 8px; }

           /* sticky footer */
           body { min-height: 100vh; display: flex; flex-direction: column; }
           main { flex: 1; }`,
          'Patterns you’ll reuse',
        ),
      ),
    ),
    row(
      sec('When Not to Use It', ul('Rows __and__ columns that must line up → **grid**.', 'Whole page layout → grid (often with flex inside the parts).', 'Flexbox = one direction at a time; items decide their size.')),
      exam(
        '`display: flex` on the parent; children become items.',
        '`justify-content` = main axis; `align-items` = cross axis; `gap` between.',
        '`flex-direction: column` swaps the axes.',
        '`flex: 1` takes free space; `margin-left: auto` pushes to the end.',
        '`flex-wrap: wrap` lets items flow onto new lines.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'Flexbox: one line, shared out fairly.',
});
