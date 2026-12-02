import { box, browser, callout, chip, code, defineLesson, doc, field, flow, h, item, keys, link, p, practice, stack, table, walk, zone } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the page on the left, the three languages (or the engine) on the right ---------- */
const page = (o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...browser(220, 300, {
      w: 300,
      h: 220,
      url: 'my-first-page.html',
      screen: [
        { t: 'h', text: 'My to-do list' },
        { t: 'item', text: 'Buy milk' },
        { t: 'input', text: 'New task…', placeholder: true },
        { t: 'btn', text: 'Add' },
      ],
    }),
    ...o,
  }) as NodeSpec;
const trio = {
  page: page(),
  html: box(650, 170, 'HTML', { sub: 'what is on the page', tone: 'client', icon: 'file', w: 230 }),
  css: box(650, 300, 'CSS', { sub: 'how it looks', tone: 'client', icon: 'file', w: 230 }),
  js: box(650, 430, 'JavaScript', { sub: 'what it does', tone: 'warn', icon: 'code', w: 230, state: 'active' as const }),
};
const trioLinks = [link('html', 'page'), link('css', 'page'), link('js', 'page', { state: 'active' })];

const consoleOut = (...lines: [string, string, ('error' | undefined)?][]) =>
  stack(730, 280, 'Console', lines.map(([id, text, err]) => item(id, text, err ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), {
    w: 300,
    h: 230,
    from: 'top',
    mono: true,
    icon: 'terminal',
    empty: 'nothing printed yet',
  });

export default defineLesson({
  goals: [
    { text: 'What JavaScript is for', step: 1 },
    { text: 'Where JavaScript runs', step: 2 },
    { text: 'Print with console.log', step: 3 },
    { text: 'Add a script to a page', step: 4 },
    { text: 'Read an error message', step: 7 },
  ],
  steps: [
    {
      short: 'Three jobs',
      beat: 'setup',
      title: 'HTML, CSS and JavaScript each have one job',
      body: [
        'A web page is built from three languages. **HTML** says what is on the page: a heading, a list, a button. **CSS** says how it looks. **JavaScript** says what it *does*: add the task when you click, check the form, load new data.',
        'Without JavaScript the button is a picture of a button. This lesson is about the third language, the only one of the three that is a real programming language.',
      ],
      code: { file: 'app.js', lang: 'js', code: `// JavaScript: what happens on a click\nconst button = document.querySelector('button');\nbutton.addEventListener('click', () => {\n  console.log('Add was clicked');\n});`, hl: [3] },
      scene: { nodes: trio, links: trioLinks, flows: [flow(['js', 'page'], { kind: 'event', label: 'click → add item', every: 3.6 })] },
    },
    {
      short: 'Where it runs',
      beat: 'technique',
      title: 'Every browser has a JavaScript engine — and so does Node',
      body: [
        'JavaScript runs inside a [[js-engine|JavaScript engine]]. Every browser ships one: V8 in Chrome and Edge, SpiderMonkey in Firefox, JavaScriptCore in Safari. Open any page and its engine is ready.',
        'In 2009 **Node.js** took V8 out of the browser so the same language could run on servers. That is why one language covers the whole MERN stack: React in the browser, Express in Node.',
      ],
      detail: [
        h('Same language, different surroundings'),
        table(
          ['', 'In the browser', 'In Node.js'],
          ['Runs', 'your page’s scripts', 'servers, scripts, tools'],
          ['Can use', '`document`, `window`, `fetch`', '`fs`, `process`, `http`'],
          ['Can’t use', 'your files on disk', '`document` (there is no page)'],
        ),
        callout('picture', 'The engine is like an actor who can perform the same script on two stages. The script is identical; what is on the stage around it — a page, or a server — is different.'),
        keys('JavaScript runs in an engine; every browser has one.', 'Node.js runs the same language on a server.', 'The language is the same; the built-in tools around it differ.'),
      ],
      scene: {
        nodes: {
          bz: zone(260, 300, 440, 470, 'In the browser', { tone: 'client', icon: 'browser' }),
          sz: zone(750, 300, 440, 470, 'On a server', { tone: 'server', icon: 'server' }),
          page: browser(260, 230, { w: 300, h: 170, url: 'my-first-page.html', screen: [{ t: 'h', text: 'My to-do list' }, { t: 'item', text: 'Buy milk' }, { t: 'btn', text: 'Add' }] }),
          engB: box(260, 430, 'JS engine', { sub: 'V8 · SpiderMonkey · JSC', tone: 'client', icon: 'cpu', w: 240 }),
          node: box(750, 230, 'Node.js', { sub: 'JS outside the browser', tone: 'server', icon: 'node', w: 260 }),
          engS: box(750, 430, 'JS engine', { sub: 'V8', tone: 'server', icon: 'cpu', w: 240 }),
        },
        links: [link('page', 'engB'), link('node', 'engS')],
        flows: [flow(['page', 'engB'], { kind: 'req', label: 'app.js', every: 4 }), flow(['node', 'engS'], { kind: 'req', label: 'server.js', every: 4, offset: 1.2 })],
      },
    },
    {
      short: 'Console',
      beat: 'technique',
      title: 'Your first line: console.log',
      body: [
        '`console.log(…)` prints whatever you give it to the **console**: in the browser, press F12 (or Cmd + Option + I on a Mac) and open the Console tab. It is the fastest way to see what your code is doing.',
        'Each line here is a [[statement]]. You can type them straight into the console and press Enter — it runs them on the spot.',
      ],
      code: { file: 'app.js', lang: 'js', code: `console.log('Hello!');\nconsole.log(2 + 3);\nconsole.log('Total:', 10);`, hl: [1] },
      scene: {
        nodes: {
          src: code(250, 280, `console.log('Hello!');\nconsole.log(2 + 3);\nconsole.log('Total:', 10);`, { file: 'app.js', w: 330, tone: 'warn' }),
          out: consoleOut(['o1', 'Hello!'], ['o2', '5'], ['o3', 'Total: 10']),
        },
        links: [link('src', 'out')],
        flows: [flow(['src', 'out'], { kind: 'data', label: 'prints', every: 3.4 })],
      },
    },
    {
      short: 'Script tag',
      beat: 'technique',
      title: 'A page loads your JavaScript with a script tag',
      body: [
        'For a page to run your code, the HTML points at it: `<script src="app.js" defer></script>`. The browser downloads `app.js` and hands it to the engine.',
        '`defer` means “run it after the whole HTML has been read”. Without it, a script at the top of the page runs before the button below it even exists.',
      ],
      code: { file: 'index.html', lang: 'html', code: `<!doctype html>\n<html>\n  <head>\n    <script src="app.js" defer></script>\n  </head>\n  <body>\n    <h1>My to-do list</h1>\n    <button>Add</button>\n  </body>\n</html>`, hl: [4] },
      detail: [
        h('Three ways to load a script'),
        table(
          ['Tag', 'Runs when', 'Use it for'],
          ['`<script src>`', 'right away, pausing the HTML', 'almost never'],
          ['`<script src defer>`', 'after the HTML is read, in order', 'your own scripts'],
          ['`<script type="module">`', 'like defer, and allows `import`', 'modern apps'],
        ),
        p('Build tools such as Vite write the script tag for you (as `type="module"`), so in a React app you rarely type one yourself. It is still how every page starts.'),
        keys('HTML loads JavaScript with a `<script>` tag.', 'Use `defer` (or `type="module"`) so the HTML is ready first.'),
      ],
      scene: {
        nodes: {
          html: code(230, 260, `<h1>My to-do list</h1>\n<button>Add</button>\n<script src="app.js" defer>\n</script>`, { file: 'index.html', w: 330, hl: [3] }),
          app: box(560, 260, 'app.js', { sub: 'your code', tone: 'warn', icon: 'file', w: 200 }),
          eng: box(830, 260, 'JS engine', { sub: 'runs it top to bottom', tone: 'client', icon: 'cpu', w: 250 }),
          when: chip(560, 420, 'defer: after the HTML is read', { tone: 'ok', icon: 'clock' }),
        },
        links: [link('html', 'app'), link('app', 'eng')],
        flows: [flow(['html', 'app', 'eng'], { kind: 'req', label: ['download', 'run'], every: 4 })],
      },
    },
    {
      short: 'In order',
      beat: 'problem',
      title: 'Statements run top to bottom — and an error stops the rest',
      body: [
        'The engine runs your statements one at a time, in order. When one of them fails — here a typo, `scroe` instead of `score` — it **throws an error** and stops. Everything below it never runs.',
        'That is why one typo can make a whole page “do nothing”: the error is in the console, and the lines that would have worked were never reached.',
      ],
      check: {
        q: 'Line 3 has a typo. What does the console show after the script runs?',
        options: ['one, two, four', 'one, two, an error — and nothing after it', 'Only the error', 'one, two, undefined, four'],
        answer: 1,
        explain: 'Lines 1 and 2 run and print. Line 3 throws a ReferenceError, and an uncaught error stops the script, so line 4 never runs.',
      },
      code: { file: 'app.js', lang: 'js', code: `const score = 10;\nconsole.log('one');\nconsole.log('two');\nconsole.log(scroe);   // typo!\nconsole.log('four');  // never runs`, err: [4] },
      scene: {
        nodes: {
          src: code(250, 270, `console.log('one');\nconsole.log('two');\nconsole.log(scroe);\nconsole.log('four');`, { file: 'app.js', w: 320, err: [3] }),
          out: consoleOut(['o1', 'one'], ['o2', 'two'], ['o3', 'ReferenceError', 'error']),
          never: chip(250, 420, 'line 4 never runs', { tone: 'danger', icon: 'ban' }),
        },
        links: [link('src', 'out', { state: 'error' })],
        flows: [flow(['src', 'out'], { kind: 'err', label: 'scroe?', every: 3.4 })],
      },
    },
    {
      short: 'Variables',
      beat: 'technique',
      title: 'Variables give values a name',
      body: [
        'A [[variable]] is a name for a value, so you can use it later. `const` makes a name you will **not** point anywhere else; `let` makes one you can change. (You will see an older `var` in old code — avoid it.)',
        'Use `const` by default and switch to `let` only when the value really has to change, like a score that goes up.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const name = 'Ada';   // never reassigned\nlet score = 0;        // will change\nscore = 10;           // ✅ fine with let\nname = 'Grace';       // ❌ TypeError`, hl: [1, 2, 3], err: [4] },
      scene: {
        nodes: {
          n1: chip(250, 190, 'const name', { tone: 'warn', icon: 'lock' }),
          v1: chip(620, 190, "'Ada'", { tone: 'data' }),
          n2: chip(250, 300, 'let score', { tone: 'warn' }),
          v2: chip(620, 300, '10', { tone: 'data', state: 'active' }),
          n3: chip(250, 410, "name = 'Grace'", { tone: 'danger', state: 'error' }),
          v3: chip(620, 410, 'TypeError: assignment to constant', { tone: 'danger' }),
        },
        links: [link('n1', 'v1', { tone: 'data' }), link('n2', 'v2', { tone: 'data', state: 'active' }), link('n3', 'v3', { state: 'error' })],
      },
    },
    {
      short: 'Read errors',
      beat: 'insight',
      title: 'An error message tells you what, where and why',
      body: [
        'Errors look scary but they are just sentences. `Uncaught ReferenceError: scroe is not defined at app.js:4:13` says: the **kind** of error, **what** went wrong, and the **file, line and column**.',
        'Click the `app.js:4` link in the console and the browser opens the exact line. Read the message before you change anything — it is right far more often than a guess.',
      ],
      code: { file: 'console', lang: 'text', code: `Uncaught ReferenceError: scroe is not defined\n    at app.js:4:13`, err: [1] },
      detail: [
        h('Read it left to right'),
        walk(['Uncaught', 'Nothing caught it, so the script stopped (you will learn `try` / `catch` later).'], ['ReferenceError', 'The kind: a name that doesn’t exist. A `TypeError` means you used a value the wrong way.'], ['scroe is not defined', 'The message: which name, and what is wrong with it.'], ['app.js:4:13', 'File, line 4, column 13: where to look.']),
        callout('tip', 'Paste the first line of an error into your AI assistant together with the code around that line. Without the line, it can only guess.'),
        keys('Read the error before changing code.', 'The kind, the message and the location are all in the first lines.'),
      ],
      scene: {
        nodes: {
          src: code(240, 280, `console.log('one');\nconsole.log('two');\nconsole.log(scroe);\nconsole.log('four');`, { file: 'app.js', w: 320, err: [3] }),
          err: doc(680, 280, 'The error, piece by piece', [field('kind', 'ReferenceError', { hl: true }), field('message', 'scroe is not defined'), field('file', 'app.js'), field('line : column', '4 : 13')], { w: 320, state: 'error' }),
        },
        links: [link('err', 'src', { state: 'error', label: 'points here' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: your first function',
      body: [
        'Functions get their own lesson soon. For now: a function is a named piece of work. It takes an input and `return`s an output.',
        'Finish `greet(name)` so `greet("Ada")` gives back `"Hello, Ada!"`. Join strings with `+`.',
      ],
      practice: practice(
        'Make greet(name) return "Hello, " followed by the name and an exclamation mark.',
        `function greet(name) {\n  // return a greeting\n}\n\nconsole.log(greet('Ada'));`,
        `function greet(name) {\n  return 'Hello, ' + name + '!';\n}\n\nconsole.log(greet('Ada'));`,
        [
          { label: 'greet("Ada") is "Hello, Ada!"', run: "greet('Ada') === 'Hello, Ada!'" },
          { label: 'works for any name', run: "greet('Grace') === 'Hello, Grace!'" },
        ],
        ["Use return to give the value back: return 'Hello, ' + …", "Don't forget the '!' at the end."],
      ),
      scene: {
        nodes: {
          src: code(250, 280, `function greet(name) {\n  return 'Hello, ' + name + '!';\n}\nconsole.log(greet('Ada'));`, { file: 'app.js', w: 340, tone: 'warn' }),
          out: consoleOut(['o1', 'Hello, Ada!']),
        },
        links: [link('src', 'out')],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'What JavaScript is',
      body: [
        '{client:HTML} is the content, {client:CSS} the looks, {warn:JavaScript} the behaviour. JavaScript runs in an engine — in every browser, and on servers through {server:Node.js}.',
        'A page loads it with `<script src defer>`. Statements run top to bottom; `console.log` shows you what is happening, and an {danger:uncaught error} stops everything after it — so read the message: kind, what, and where.',
      ],
      scene: { nodes: trio, links: trioLinks },
    },
  ],
});
