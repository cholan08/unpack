import { box, code, definePage, exam, nums, p, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Origin & Order',
        p('When several declarations set the same property on one element, the **cascade** picks one, checking in this order:'),
        nums(
          '**Origin & importance**: browser defaults < your styles < your `!important` (and a few special cases: user styles, animations, transitions).',
          '**Cascade layers** (`@layer`): later layers beat earlier ones.',
          '**Specificity**: ids > classes > types.',
          '**Order of appearance**: the __later__ one wins.',
        ),
        box('Order only breaks __ties__. A more specific selector wins even if it comes first.'),
      ),
      sec(
        'An Example',
        code(
          `/* style.css */
           .price { color: green; }     /* 0,1,0 */
           p      { color: red;   }     /* 0,0,1 */`,
          '<p class="price">₹180</p>',
        ),
        table(
          ['Step', 'Result'],
          [
            ['Origin', 'both from your stylesheet → tie'],
            ['Specificity', '`.price` (0,1,0) > `p` (0,0,1)'],
            ['Winner', '__green__ — even though red comes later'],
          ],
          { small: true },
        ),
      ),
    ),
    row(
      sec(
        'Inherited vs Non-inherited Properties',
        table(
          ['Inherited (pass down to children)', 'Not inherited (each element starts fresh)'],
          [
            ['`color`, `font-family`, `font-size`', '`margin`, `padding`, `border`'],
            ['`line-height`, `letter-spacing`', '`background`, `width`, `height`'],
            ['`text-align`, `visibility`, `cursor`', '`display`, `position`, `box-shadow`'],
          ],
        ),
        p('Mostly: __text__ properties inherit, __box__ properties don’t. So set fonts and colours once on `body`.'),
      ),
      sec(
        'inherit, initial, unset',
        table(
          ['Keyword', 'Means'],
          [
            ['`inherit`', 'take the parent’s value (even for box properties)'],
            ['`initial`', 'the property’s default from the CSS spec (not the browser’s style)'],
            ['`unset`', '`inherit` if it’s an inherited property, else `initial`'],
            ['`revert`', 'back to the browser’s default style'],
          ],
          { small: true },
        ),
        code(
          `button { font: inherit; }     /* use the page's font */
           .reset  { all: revert; }      /* forget your styles */`,
          'Useful in practice',
        ),
      ),
    ),
    row(
      sec(
        'Cascade Layers',
        ul(
          '`@layer` groups rules; the __order of layers__ decides before specificity does.',
          'Lets you put resets and libraries “underneath” your own CSS without fighting specificity.',
          'Unlayered styles beat all layered ones.',
        ),
        code(
          `@layer reset, base, components;
           @layer reset { * { margin: 0; } }
           @layer components { .card { padding: 16px; } }`,
          '@layer',
        ),
      ),
      exam(
        'Cascade order: origin/importance → layers → specificity → order.',
        'Order only breaks ties.',
        'Text properties inherit; box properties don’t.',
        '`inherit`, `initial`, `unset`, `revert` control inheritance explicitly.',
        'DevTools → Styles shows every matching rule; losers are crossed out.',
      ),
      [1.1, 1],
    ),
  ],
  quote: 'The cascade is not random — it is a short list, checked in order.',
});
