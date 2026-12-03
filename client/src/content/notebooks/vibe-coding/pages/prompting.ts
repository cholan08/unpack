import { box, cards, code, definePage, exam, nums, p, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Give Context and Constraints',
        ul(
          'The assistant knows only what you __give it__ (plus what an editor tool can see).',
          'A good request has four parts: **what**, **where**, the **stack**, and the **limits**.',
          'Say what __not__ to touch — assistants love to “improve” everything around the change.',
        ),
        table(
          ['Part', 'Example'],
          [
            ['What', 'a contact form with name, email, message'],
            ['Where', '`index.html`, inside `<main>`'],
            ['Stack', 'plain HTML + CSS, no frameworks'],
            ['Limits', 'don’t change the header or `style.css`'],
          ],
        ),
      ),
      sec(
        'Weak vs Strong Prompt',
        code(`make a contact form`, '✗ Weak', 'pink'),
        code(
          `In index.html (plain HTML/CSS, no frameworks),
           add a contact form: name, email, message.
           - every input has a <label>
           - email uses type="email"; all are required
           - don't touch the header or style.css
           Then list what I should test.`,
          '✓ Strong',
          'green',
        ),
        box('The second prompt is longer — and saves three rounds of fixing.'),
      ),
    ),
    row(
      sec(
        'Spec Before Code',
        ul(
          'For anything bigger than one function, write a short __spec__ first: what it does, the data, the edge cases.',
          'Ask the AI to __restate__ the plan or ask questions __before__ writing code — misunderstandings are cheapest here.',
          'Keep project rules in a file the tool reads every time (e.g. `CLAUDE.md`, `.cursor/rules`): stack, style, what never to do.',
        ),
        nums('Describe the goal and the constraints', 'Ask: “Ask me questions, then outline a plan”', 'Correct the plan', 'Only then: “Implement step 1”'),
      ),
      sec(
        'Iterate in Small Steps',
        ul(
          'One change → __run it__ → check → next change.',
          'Small steps make mistakes easy to see and easy to undo.',
          'Commit (a Git __checkpoint__) before letting an agent change many files.',
          'When an answer drifts, start a __fresh__ conversation with a clean summary instead of arguing.',
        ),
      ),
    ),
    row(
      sec(
        'Examples and Acceptance Criteria',
        cards(
          { label: 'Example', sub: 'show, don’t tell', tone: 'blue', points: ['Paste a sample input and the output you want', 'Point at an existing file: “follow the style of `routes/todos.js`”'] },
          { label: 'Acceptance criteria', sub: 'how you’ll know it’s done', tone: 'green', points: ['“An empty email shows an error and nothing is sent”', '“Works at 390px wide”', 'Ask the AI to write tests for them'] },
        ),
        p('With errors: paste the __full__ message + the code + what you expected, and ask for the __cause__ before the fix.'),
      ),
      exam(
        'Prompt = what + where + stack + limits.',
        'Spec (and a plan) before code for anything non-trivial.',
        'Small steps; run and check each; checkpoint before big edits.',
        'Give examples and acceptance criteria — “done” must be testable.',
        'Never paste secrets or personal data into a prompt.',
      ),
      [1.15, 1],
    ),
  ],
  quote: 'A clear request is half the code.',
});
