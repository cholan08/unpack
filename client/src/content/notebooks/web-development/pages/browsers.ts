import { box, code, definePage, exam, nums, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'HTML → DOM, CSS → CSSOM',
        ul(
          'The browser __parses__ HTML top to bottom into the **DOM**: a tree of element nodes.',
          'It parses CSS into the **CSSOM**: every rule, ready to match against elements.',
          'Both are needed before anything can be drawn: CSS is __render-blocking__.',
        ),
        sketch({
          w: 440,
          h: 170,
          nodes: [
            { id: 'h', x: 60, y: 34, w: 96, h: 34, text: 'HTML', bold: true, tone: 'orange' },
            { id: 'c', x: 60, y: 134, w: 96, h: 34, text: 'CSS', bold: true, tone: 'blue' },
            { id: 'dom', x: 200, y: 34, w: 90, h: 34, text: 'DOM', tone: 'orange' },
            { id: 'cssom', x: 200, y: 134, w: 90, h: 34, text: 'CSSOM', tone: 'blue' },
            { id: 'rt', x: 330, y: 84, w: 100, h: 40, text: 'Render\ntree', bold: true, tone: 'green' },
          ],
          edges: [
            { from: 'h', to: 'dom', label: 'parse', ly: -10 },
            { from: 'c', to: 'cssom', label: 'parse', ly: -10 },
            { from: 'dom', to: 'rt' },
            { from: 'cssom', to: 'rt' },
          ],
        }),
      ),
      sec(
        'Render Tree → Layout → Paint',
        nums(
          '**Render tree**: only visible elements, each with its computed styles (`display: none` is left out).',
          '**Layout** (reflow): work out every box’s exact size and position.',
          '**Paint**: fill in pixels — text, colours, borders, images — in layers.',
          '**Composite**: stack the layers onto the screen (the GPU helps).',
        ),
        table(
          ['Change', 'Re-runs'],
          [
            ['`width`, `top`, font size', 'layout + paint + composite (costly)'],
            ['`color`, `background`', 'paint + composite'],
            ['`transform`, `opacity`', 'composite only (__cheapest__ — animate these)'],
          ],
          { small: true },
        ),
      ),
    ),
    row(
      sec(
        'Why JavaScript Can Block Rendering',
        ul(
          'A plain `<script>` __stops__ HTML parsing: download it, run it, then continue — because the script might change the page.',
          'Scripts in the `<head>` without `defer` delay the whole page, and can’t see elements below them yet.',
          'Long-running JavaScript blocks the main thread: no clicks, no scrolling, no painting until it finishes.',
        ),
        table(
          ['Tag', 'Download', 'Runs'],
          [
            ['`<script>`', 'pauses parsing', 'immediately'],
            ['`<script defer>`', 'in parallel', 'after parsing, in order'],
            ['`<script async>`', 'in parallel', 'when ready, any order'],
            ['`type="module"`', 'in parallel', 'like defer'],
          ],
          { small: true },
        ),
      ),
      sec(
        'A Tour of DevTools',
        p('F12 / Ctrl+Shift+I (⌘⌥I on Mac), or right-click → __Inspect__.'),
        pairs(
          ['Elements', 'the live DOM; Styles shows every matching rule (losers crossed out)'],
          ['Console', 'errors, `console.log`, run JS (`$0` = selected element)'],
          ['Network', 'every request: status, size, timing, headers'],
          ['Sources', 'set __breakpoints__, step through code'],
          ['Performance', 'record a slow interaction, see what took the time'],
          ['Application', 'cookies, localStorage, service workers'],
          ['Lighthouse', 'audit: performance, accessibility, SEO'],
        ),
      ),
    ),
    row(
      sec(
        'Speed Tips That Follow From This',
        ul(
          'Keep CSS small and in the `<head>`; scripts with `defer` or `type="module"`.',
          'Give images `width` and `height` so layout doesn’t jump (layout shift).',
          'Animate `transform` and `opacity`, not `top` / `width`.',
          'Avoid reading layout (`offsetHeight`) right after changing styles in a loop (__layout thrashing__).',
        ),
        box('Check with Lighthouse and the Performance panel — measure, don’t guess.'),
      ),
      exam(
        'HTML → DOM; CSS → CSSOM; together → render tree.',
        'Then layout (sizes, positions) → paint (pixels) → composite (layers).',
        'CSS blocks rendering; plain scripts block parsing — use `defer`.',
        '`transform` / `opacity` changes are cheapest to animate.',
        'DevTools: Elements, Console, Network, Sources, Performance, Application.',
      ),
      [1, 1.15],
    ),
    row(sec('One Line to Try', code(`// in the Console: what is slowing this page?\nperformance.getEntriesByType('navigation')[0].domContentLoadedEventEnd`, 'Console')), sec('Remember', p('The browser is a pipeline. Know its stages and every “why is this slow / why does it jump” question points at one of them.')), [1.3, 1]),
  ],
  quote: 'Bytes in, pixels out — five stages in between.',
});
