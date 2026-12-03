import { box, cards, code, definePage, exam, nums, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'form, action & method',
        code(
          `<form action="/orders" method="post">
             <label for="name">Your name</label>
             <input id="name" name="name" required>
             <button>Order</button>
           </form>`,
          'A form',
        ),
        pairs(['`action`', 'where the data is sent (a URL)'], ['`method`', '`get` or `post` — how it is sent'], ['`name` on each field', 'the __key__ its value travels under']),
        cards(
          { label: 'GET', sub: 'data in the URL', tone: 'blue', points: ['`/search?q=rye`', 'search, filters — bookmarkable'] },
          { label: 'POST', sub: 'data in the body', tone: 'green', points: ['not in the address bar or history', 'anything that changes data or is private'] },
        ),
      ),
      sec(
        'What Submit Does',
        nums(
          'Checks the built-in rules (`required`, `type`, `min`…). Any fail → stops and shows a message.',
          'Collects every field __that has a `name`__ as `name=value`.',
          'Sends an HTTP request to `action` with `method`.',
          'Loads whatever the server sends back.',
        ),
        box('A field without a `name` is __never sent__ — even if it has a label and an `id`.'),
        p('In React apps JavaScript usually takes over (`event.preventDefault()` + `fetch`) — the HTML underneath still matters.'),
      ),
    ),
    row(
      sec(
        'Input Types',
        table(
          ['Type / element', 'For', 'Bonus'],
          [
            ['`text`', 'short free text', 'the default'],
            ['`email`', 'email address', '@ check, @ keyboard on phones'],
            ['`tel`', 'phone number', 'number pad'],
            ['`number`', 'numbers', '`min`, `max`, `step`'],
            ['`date`', 'a date', 'date picker'],
            ['`password`', 'secrets', 'hidden as typed'],
            ['`checkbox`', 'yes/no, several of many', '`checked`'],
            ['`radio`', 'one of a few', 'same `name` = one group'],
            ['`<select>`', 'one of many', '`<option value>`'],
            ['`<textarea>`', 'long text', 'several lines'],
          ],
        ),
      ),
      sec(
        'Labels & Accessibility',
        ul(
          'Every input needs a `<label>`: `for` = the input’s `id`, or wrap the input inside the label.',
          'Clicking the label focuses the field; screen readers read the label aloud.',
          '__Placeholder ≠ label__: it vanishes when typing and is often too faint.',
          'Group related fields with `<fieldset>` + `<legend>` (e.g. a radio group).',
          'Buttons in a form __submit by default__ → use `type="button"` for the others.',
        ),
        code(
          `<fieldset>
             <legend>Sliced?</legend>
             <label><input type="radio" name="slice" value="yes"> Yes</label>
             <label><input type="radio" name="slice" value="no"> No</label>
           </fieldset>`,
          'A radio group',
        ),
      ),
    ),
    row(
      sec(
        'Built-in Validation',
        pairs(
          ['`required`', 'can’t be empty'],
          ['`type="email"` / `url`', 'must look right'],
          ['`min` / `max` / `step`', 'numbers and dates in range'],
          ['`minlength` / `maxlength`', 'text length'],
          ['`pattern="[0-9]{6}"`', 'must match a pattern (+ `title` to explain)'],
        ),
        p('CSS can style it: `input:invalid`, `input:user-invalid` (only after the user has interacted).'),
        box('Browser checks = __convenience__. Anyone can skip them (DevTools, `curl`) → the __server must validate again__.'),
      ),
      exam(
        '`action` = where, `method` = GET (URL) or POST (body).',
        'Only fields with a `name` are sent.',
        'Label every input (`for`/`id` or wrapping); placeholder is not a label.',
        'Pick the right `type`; radios share a `name`.',
        'Buttons submit by default; validation in HTML is never enough on its own.',
      ),
      [1, 1.1],
    ),
  ],
  quote: 'A form is a conversation — label every question.',
});
