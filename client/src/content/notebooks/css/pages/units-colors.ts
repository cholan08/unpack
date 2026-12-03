import { box, code, definePage, exam, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'px, em, rem, %, vw / vh',
        table(
          ['Unit', 'Relative to', 'Use for'],
          [
            ['`px`', 'nothing (a CSS pixel)', 'borders, small fixed details'],
            ['`rem`', 'the __root__ font size (16px by default)', 'font sizes, spacing'],
            ['`em`', 'the __element’s own__ font size', 'padding that scales with text'],
            ['`%`', 'the parent (usually its width)', 'widths'],
            ['`vw` / `vh`', '1% of the window’s width / height', 'full-screen sections, fluid type'],
            ['`ch`', 'width of the “0” character', 'line length: `max-width: 65ch`'],
          ],
        ),
        box('`rem` respects the reader’s browser font-size setting → use it for text. `em` compounds when nested; `rem` never does.'),
      ),
      sec(
        'Colours: hex, rgb, hsl, oklch',
        pairs(
          ['`tomato`', 'named colour (about 140 of them)'],
          ['`#b4441c`', 'hex: red, green, blue as 00–ff'],
          ['`rgb(180 68 28 / 0.5)`', 'red, green, blue 0–255, optional alpha'],
          ['`hsl(16 73% 41%)`', 'hue (0–360°), saturation, lightness — easy to tweak'],
          ['`oklch(55% 0.15 40)`', 'lightness, chroma, hue — evenly perceived; good for palettes'],
        ),
        code(
          `.btn:hover { background: color-mix(in oklch, var(--brand), black 15%); }`,
          'Mix colours in CSS',
        ),
        p('Check contrast: text needs at least __4.5 : 1__ against its background.'),
      ),
    ),
    row(
      sec(
        'Fonts & Line Height',
        code(
          `body {
             font-family: "Inter", system-ui, sans-serif;  /* fallbacks! */
             font-size: 1rem;          /* 16px */
             line-height: 1.5;         /* no unit: scales with size */
           }
           h1 { font-size: clamp(1.75rem, 4vw, 3rem); line-height: 1.1; }`,
          'Typography basics',
        ),
        ul(
          'A font stack lists __fallbacks__: if “Inter” hasn’t loaded, the system font is used.',
          'Web fonts: `@font-face`, or a service like Google Fonts; use `font-display: swap` so text shows while it loads.',
          '`line-height` without a unit (1.5) is best — it scales with the font size.',
          'Body text ≥ 16px; lines of 50–75 characters.',
        ),
      ),
      sec(
        'Custom Properties (Variables)',
        code(
          `:root {
             --brand: #b4441c;
             --space: 1rem;
             --radius: 12px;
           }
           .btn { background: var(--brand); padding: var(--space); border-radius: var(--radius); }
           @media (prefers-color-scheme: dark) {
             :root { --brand: #f08a5d; }
           }`,
          'Define once, use everywhere',
        ),
        ul('Declared with `--name`, read with `var(--name, fallback)`.', 'They __inherit__ and __cascade__ like other properties — override them on any element.', 'Change one value → the whole theme follows (dark mode, brands).'),
      ),
    ),
    row(
      sec('Quick Conversions', pairs(['`1rem`', '16px (default)'], ['`1.5rem`', '24px'], ['`0.875rem`', '14px'], ['`50vw`', 'half the window width'])),
      exam(
        '`rem` for type and spacing; `px` for borders; `%`/`vw` for widths; `ch` for line length.',
        '`em` = own font size (compounds); `rem` = root (doesn’t).',
        'Colours: hex, `rgb()`, `hsl()`, `oklch()`; contrast ≥ 4.5 : 1.',
        'Font stacks with fallbacks; unitless `line-height`.',
        'Custom properties: `--x` + `var(--x)`; they cascade and inherit.',
      ),
      [1, 1.3],
    ),
  ],
  quote: 'Relative units let your design bend instead of break.',
});
