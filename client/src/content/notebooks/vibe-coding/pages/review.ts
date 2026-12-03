import { box, checks, code, definePage, exam, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Read Every Diff',
        ul(
          'Treat AI code like a pull request from a __fast, eager new teammate__: mostly right, sometimes subtly wrong, never merged unread.',
          'Read the __diff__ (what changed), not just the result — agents often touch files you didn’t ask about.',
          'Rule: if you __can’t explain__ a line, ask until you can — or don’t keep it.',
        ),
        checks('It does what I asked — nothing more', 'I can explain every line', 'No files changed that I didn’t expect', 'It runs, and the edge cases work'),
      ),
      sec(
        'Spotting Invented APIs',
        ul(
          'Models predict __likely-looking__ code, so they sometimes invent functions, options or whole packages (__hallucination__).',
          'Signs: a method you’ve never seen, an option that sounds too convenient, a package name with few downloads.',
          'Check in the __official docs__ — not by asking the AI “are you sure?”.',
        ),
        code(`import validate from 'express-validate-pro'; // exists?`, 'Check before you install', 'pink'),
        box('Look up every new package on npmjs.com / pypi.org: right name, publisher, downloads, last update. Attackers register names AI tools tend to invent.'),
      ),
    ),
    row(
      sec(
        'Security Red Flags',
        table(
          ['You see', 'Why it’s a problem'],
          [
            ['an API key written in the code', 'anyone who sees the code (or the browser) has it'],
            ['`eval(...)` / building HTML from user input', 'opens the door to injection and XSS'],
            ['SQL built with `+` and user input', 'SQL injection — use parameters'],
            ['validation only in the browser', 'the server must check again'],
            ['`cors({ origin: "*" })` with cookies', 'any site can call your API'],
            ['`chmod 777`, `sudo` to “fix” errors', 'hides the real problem, opens holes'],
            ['catching an error and doing nothing', 'bugs disappear instead of getting fixed'],
          ],
        ),
      ),
      [
        sec(
          'Tests as the Safety Net',
          ul(
            'Tests turn “I think it works” into “it works, and keeps working”.',
            'Ask the AI to write tests __from your acceptance criteria__ — then read them: a test that checks nothing passes forever.',
            'Run tests after every AI change; a red test is the AI’s mistake caught __before__ users see it.',
          ),
        ),
        sec('Common AI Misses', pairs(['Old syntax', 'patterns replaced years ago'], ['Missing pieces', 'error handling, loading states, `alt` text'], ['Over-building', 'a framework for a one-page site'], ['Hidden bugs', '“fixed” by swallowing the error'])),
      ],
    ),
    row(
      sec('If a Secret Leaked', p('A key pasted into a chat or committed to Git is __public__. **Rotate it**: create a new key, switch to it, delete the old one. Deleting the message isn’t enough.')),
      exam(
        'Read the diff; explain every line; nothing unexpected changed.',
        'Verify new APIs and packages in the __official docs__ and registry.',
        'Red flags: secrets in code, `eval`, string-built SQL, browser-only validation.',
        'Tests from acceptance criteria — and read the tests too.',
        'Leaked secret → rotate it.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'The AI writes the first draft; you sign the last one.',
});
