import { box, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Content, Padding, Border, Margin',
        sketch({
          w: 330,
          h: 210,
          nodes: [
            { id: 'm', x: 165, y: 105, w: 320, h: 200, shape: 'note', text: '' },
            { id: 'b', x: 165, y: 108, w: 250, h: 150, text: '', tone: 'pink' },
            { id: 'pd', x: 165, y: 112, w: 200, h: 106, text: '', tone: 'green' },
            { id: 'c', x: 165, y: 116, w: 130, h: 52, text: 'content', bold: true, tone: 'blue' },
            { id: 'lm', shape: 'text', x: 40, y: 18, text: 'margin', size: 12 },
            { id: 'lb', shape: 'text', x: 70, y: 44, text: 'border', size: 12 },
            { id: 'lp', shape: 'text', x: 100, y: 70, text: 'padding', size: 12 },
          ],
          edges: [],
        }),
        pairs(
          ['Content', 'the text or image'],
          ['Padding', 'inside the border; __background fills it__'],
          ['Border', 'the line around'],
          ['Margin', 'outside; __always transparent__; space between boxes'],
        ),
      ),
      sec(
        'box-sizing: border-box',
        code(
          `.card { width: 300px; padding: 20px; border: 5px solid; }`,
          'Same rule, two results',
        ),
        table(
          ['box-sizing', '`width` means', 'Width on screen'],
          [
            ['`content-box` (default)', 'content only', '300 + 40 + 10 = __350px__'],
            ['`border-box`', 'content + padding + border', '__300px__ (content 250)'],
          ],
        ),
        code(
          `*, *::before, *::after {
             box-sizing: border-box;
           }`,
          'Put this first in every project',
        ),
      ),
    ),
    row(
      sec(
        'Margin Collapsing',
        ul(
          'Vertical margins of two __block__ boxes that touch __collapse__ into the larger one.',
          '`h2 { margin-bottom: 24px }` + `p { margin-top: 32px }` → gap = __32px__, not 56px.',
          'Also between a parent and its first/last child (if no padding or border separates them).',
          'Never happens horizontally, or inside **flex** and **grid** containers.',
        ),
        box('Modern habit: `display: flex` (column) or `grid` with `gap` on the parent — no margins between children.'),
      ),
      sec(
        'display: block, inline, inline-block',
        table(
          ['display', 'New line?', 'width / height?', 'Vertical margin?'],
          [
            ['`block`', 'yes', 'yes', 'yes'],
            ['`inline`', 'no', '__ignored__', '__ignored__'],
            ['`inline-block`', 'no', 'yes', 'yes'],
            ['`none`', 'removed — takes no space', '—', '—'],
          ],
        ),
        p('`visibility: hidden` hides an element but __keeps its space__; `display: none` removes it.'),
      ),
    ),
    row(
      sec(
        'Shorthands & Sizing',
        pairs(
          ['`margin: 16px`', 'all four sides'],
          ['`margin: 8px 16px`', 'vertical, horizontal'],
          ['`margin: 1px 2px 3px 4px`', 'top, right, bottom, left (clockwise)'],
          ['`margin: 0 auto`', '__centres__ a block that has a width'],
          ['`max-width: 65ch`', 'readable line length'],
          ['`overflow: auto`', 'scroll only when content is too big'],
        ),
      ),
      exam(
        'Box = content → padding → border → margin.',
        'Background fills content + padding; margin is transparent.',
        'Default `content-box` adds padding + border to `width`; use `border-box`.',
        'Vertical margins collapse between blocks (not in flex/grid).',
        'Inline ignores width/height; inline-block respects them.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'Every layout problem is a box problem first.',
});
