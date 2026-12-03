import { box, cards, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'h1–h6 Hierarchy',
        ul(
          'Six heading levels: `<h1>` (most important) to `<h6>`.',
          'Use them like an essay outline: __one__ `<h1>` per page, `<h2>` for sections, `<h3>` inside those.',
          'Choose the level for its __place in the outline__, not its size — CSS sets the size.',
          'Don’t skip levels going down (`h2` → `h4`).',
          'Screen reader users jump from heading to heading; search engines read them to understand the page.',
        ),
        sketch({
          w: 330,
          h: 150,
          nodes: [
            { id: 'h1', x: 165, y: 20, w: 170, h: 28, text: 'h1 · Asha’s Bakery', tone: 'blue', bold: true },
            { id: 'a', x: 85, y: 78, w: 140, h: 28, text: 'h2 · Our breads' },
            { id: 'b', x: 250, y: 78, w: 120, h: 28, text: 'h2 · Visit us' },
            { id: 'c', x: 50, y: 134, w: 96, h: 26, text: 'h3 · Rye', size: 12 },
            { id: 'd', x: 150, y: 134, w: 96, h: 26, text: 'h3 · Seeded', size: 12 },
          ],
          edges: [
            { from: 'h1', to: 'a', arrow: 'none' },
            { from: 'h1', to: 'b', arrow: 'none' },
            { from: 'a', to: 'c', arrow: 'none' },
            { from: 'a', to: 'd', arrow: 'none' },
          ],
        }),
      ),
      sec(
        'Paragraphs, Breaks & Emphasis',
        pairs(
          ['`<p>`', 'a paragraph (block)'],
          ['`<br>`', 'a line break __inside__ content: addresses, poems'],
          ['`<strong>`', '__important__ (bold by default)'],
          ['`<em>`', '__stressed__ (“I *did* lock it”, italic by default)'],
          ['`<b>`, `<i>`', 'bold / italic with no extra meaning'],
          ['`<code>`', 'a piece of code'],
          ['`<hr>`', 'a change of topic'],
        ),
        box('Never `<br><br>` for spacing — use separate `<p>`s and CSS margins.'),
      ),
    ),
    row(
      sec(
        'Lists',
        cards(
          { label: '`<ul>`', sub: 'unordered', tone: 'blue', points: ['bullets; order doesn’t matter', 'features, ingredients, nav menus'] },
          { label: '`<ol>`', sub: 'ordered', tone: 'green', points: ['numbers; order matters', 'steps, rankings · `start`, `reversed`'] },
          { label: '`<dl>`', sub: 'description', tone: 'yellow', points: ['term `<dt>` + description `<dd>`', 'glossaries, key–value facts'] },
        ),
        code(
          `<ol>
             <li>Mix</li>
             <li>Rest overnight
               <ul><li>at room temperature</li></ul>
             </li>
             <li>Bake</li>
           </ol>`,
          'Lists nest inside <li>',
        ),
      ),
      sec(
        'Block vs Inline Elements',
        table(
          ['', 'Block', 'Inline'],
          [
            ['Starts on', 'a __new line__', 'the same line'],
            ['Width', 'full width of its parent', 'just its content'],
            ['Holds', 'blocks and inline elements', 'text and other inline elements'],
            ['Examples', '`h1`–`h6`, `p`, `ul`, `li`, `div`, `section`', '`a`, `span`, `strong`, `em`, `img`, `code`'],
          ],
        ),
        p('`<div>` and `<span>` are the generic block / inline boxes, with no meaning — for styling only. CSS `display` can change any element’s behaviour.'),
      ),
    ),
    row(
      sec('Whitespace', ul('Spaces, tabs and line breaks in the file collapse to __one space__.', 'Indent children for __you__ — the browser ignores it.', '`&nbsp;` = a space that never breaks a line (e.g. `10&nbsp;km`).')),
      exam(
        'One `h1`; `h2` sections; `h3` inside — pick by outline, not size.',
        '`strong` = important, `em` = stressed: meaning, not just style.',
        '`ul` bullets, `ol` numbered steps, `dl` term–description; every item is an `li` (or `dt`/`dd`).',
        'Block = new line, full width; inline = inside the line.',
        '`<br>` for line breaks in content only; spacing comes from CSS.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'Headings are the page’s table of contents.',
});
