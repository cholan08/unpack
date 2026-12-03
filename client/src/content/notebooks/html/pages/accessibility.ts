import { box, cards, checks, code, definePage, exam, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'How Screen Readers Read a Page',
        ul(
          'A **screen reader** (VoiceOver, NVDA, JAWS, TalkBack) reads the page aloud or to a braille display.',
          'It reads the __accessibility tree__: the DOM plus each element’s **role**, **name** and **state** (“Order, button”, “Email, edit text, required”).',
          'Users __skim__ by jumping: headings (H key in NVDA), landmarks, links, form fields.',
          'So the HTML’s meaning __is__ the interface for them.',
        ),
        table(['Element', 'Announced as'], [['`<button>Order</button>`', '“Order, button”'], ['`<a href>`', '“…, link”'], ['`<h2>`', '“heading level 2”'], ['`<nav>`', '“navigation”'], ['`<img alt="…">`', 'the alt text, “image”']], { small: true }),
      ),
      sec(
        'ARIA Roles: When They Are Needed',
        ul(
          '**Rule 1 of ARIA: don’t use ARIA** if a native element does the job.',
          'ARIA changes what is __announced__, not how it __behaves__: `role="button"` on a div still needs focus and key handling.',
          'Wrong ARIA is worse than none.',
        ),
        pairs(
          ['`aria-label="Close"`', 'names an icon-only button'],
          ['`aria-expanded="true"`', 'a toggle says if it’s open'],
          ['`aria-controls="menu"`', 'which element it opens'],
          ['`aria-live="polite"`', 'announce messages that appear'],
          ['`aria-hidden="true"`', 'hide decoration from screen readers'],
          ['`aria-describedby`', 'link a field to its hint or error'],
        ),
      ),
    ),
    row(
      sec(
        'Keyboard Navigation',
        table(
          ['Key', 'Does'],
          [
            ['Tab / Shift+Tab', 'next / previous focusable element'],
            ['Enter', 'follow a link, press a button, submit'],
            ['Space', 'press a button, tick a checkbox'],
            ['Arrow keys', 'radio groups, menus, sliders'],
            ['Esc', 'close a dialog or menu'],
          ],
        ),
        ul(
          'Tab order = __source order__ — arrange the HTML in a sensible order.',
          'Keep a visible focus ring: never `outline: none` without a replacement (`:focus-visible`).',
          'Only use `tabindex="0"` to make a custom widget focusable; avoid positive `tabindex`.',
          'Add a “Skip to content” link first on the page.',
        ),
      ),
      sec(
        'Contrast & alt Text',
        cards(
          { label: 'Contrast', sub: 'WCAG AA', tone: 'blue', points: ['normal text: at least __4.5 : 1__', 'large text (24px, or 18.7px bold): __3 : 1__', 'never colour alone to mean something (add text or an icon)'] },
          { label: 'alt text', sub: 'what the image says', tone: 'green', points: ['describe the content or purpose', 'linked image → where it goes', 'decoration → `alt=""`'] },
        ),
        code(`<img src="chart.png" alt="Orders doubled from 40 in May to 80 in June">`, 'alt for a chart: the point, not “a chart”'),
      ),
    ),
    row(
      sec(
        'Test It',
        checks('Use the page with only the keyboard', 'Run Lighthouse (DevTools) or the axe extension', 'Listen once with a screen reader', 'Zoom to 200% — nothing overlaps or disappears', 'Check contrast of text on its background'),
        p('Automated tools catch only some problems; using the page finds the rest.'),
        box('Standards: **WCAG 2.2** level AA is the usual target — and in many places it’s the law (e.g. the EU’s European Accessibility Act, from June 2025).'),
      ),
      exam(
        'Screen readers read roles, names and states; users jump by headings and landmarks.',
        'Native HTML first; ARIA only to fill gaps — wrong ARIA is worse than none.',
        'Everything works with Tab, Enter, Space; focus is always visible.',
        'Contrast ≥ 4.5 : 1 for text; never colour alone.',
        'alt = what the image says; decorative → `alt=""`.',
      ),
      [1.1, 1],
    ),
  ],
  quote: 'Accessible is part of done — not a feature for later.',
});
