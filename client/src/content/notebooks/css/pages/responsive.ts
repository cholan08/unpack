import { box, code, definePage, exam, nums, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Mobile-first',
        ul(
          'Write the base CSS for the __smallest__ screen: one column, stacked.',
          'Add `min-width` media queries that __build up__ for wider screens.',
          'Small-screen CSS is the simplest, so the base stays simple; phones don’t download a layout only to undo it.',
          'Desktop-first (`max-width` queries) works, but piles up overrides.',
        ),
        nums('The viewport `<meta>` line in the head', 'Fluid containers: `max-width`, not `width`', '`img { max-width: 100%; height: auto; }`', 'Flexible layouts: flex-wrap, grid auto-fill', 'Media queries only where the content breaks'),
      ),
      sec(
        'Media Queries & Breakpoints',
        code(
          `.cards { display: grid; gap: 16px; }          /* 1 column */

           @media (min-width: 640px) {
             .cards { grid-template-columns: 1fr 1fr; }
           }
           @media (min-width: 1024px) {
             .cards { grid-template-columns: repeat(3, 1fr); }
           }`,
          'Mobile-first breakpoints',
        ),
        ul(
          'A **breakpoint** = the width where the layout changes.',
          'Choose them where __your content__ starts to look wrong — not from a list of devices.',
          'Common ranges: ~640px, ~768px, ~1024px, ~1280px.',
        ),
        pairs(['`(hover: hover)`', 'a real pointer — hover-only extras'], ['`(prefers-color-scheme: dark)`', 'dark mode'], ['`(prefers-reduced-motion: reduce)`', 'tone down animation'], ['`(orientation: landscape)`', 'wider than tall']),
      ),
    ),
    row(
      sec(
        'Container Queries',
        code(
          `.slot { container-type: inline-size; }

           @container (min-width: 400px) {
             .card { grid-template-columns: 120px 1fr; }
           }`,
          'Respond to the container, not the window',
        ),
        ul(
          'A component adapts to the width of __its own container__ — the same card in a wide column and a narrow sidebar.',
          'Supported in all current major browsers.',
          'Media queries for the __page__ layout; container queries for __components__.',
        ),
      ),
      sec(
        'Fluid Type with clamp()',
        code(`h1 { font-size: clamp(1.75rem, 4vw, 3rem); }`, 'clamp(min, preferred, max)'),
        table(
          ['Screen', '4vw', 'Result'],
          [
            ['390px', '15.6px', '28px (the minimum)'],
            ['900px', '36px', '36px'],
            ['1440px', '57.6px', '48px (the maximum)'],
          ],
          { small: true },
        ),
        p('Mix a viewport unit with `rem` in the preferred value (e.g. `2vw + 1rem`) so zooming still works.'),
      ),
    ),
    row(
      sec(
        'Touch & Testing',
        pairs(
          ['Tap targets', 'about __44 × 44px__ with space between'],
          ['Inputs', 'font-size ≥ 16px — or iPhone Safari zooms in'],
          ['Hover', 'never hide important things behind `:hover`'],
          ['DevTools', 'device toolbar; drag the width slowly from 320px'],
          ['Real phone', 'same Wi-Fi: `npm run dev -- --host` (Vite)'],
        ),
        box('Bug check: does anything scroll sideways at 320px?'),
      ),
      exam(
        'Mobile-first: base = small screen; `min-width` queries build up.',
        'Viewport line + `max-width` + flexible images before any query.',
        'Breakpoints where the content breaks, not per device.',
        'Container queries for components; media queries for the page.',
        '`clamp()` for fluid type; ~44px tap targets; 16px inputs.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'One page, every screen — design for the smallest first.',
});
