import { box, browser, callout, chip, defineLesson, doc, field, flow, item, keys, link, practice, stack, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the terminal on the left, Node in the middle, what it can reach on the right ---------- */
type Line = [id: string, text: string, err?: boolean];
const term = (lines: Line[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...stack(240, 300, 'Terminal', lines.map(([id, text, err]) => item(id, text, err ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), {
      w: 380,
      h: 280,
      from: 'top',
      mono: true,
      icon: 'terminal',
      empty: 'type a command…',
    }),
    ...o,
  }) as NodeSpec;
const node = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(640, 300, 'Node.js', { sub: 'V8 + system APIs', icon: 'node', tone: 'server', w: 220 }), ...o }) as NodeSpec;
type Api = 'fs' | 'net' | 'proc';
const apis = (on: Partial<Record<Api, NodeSpec['state']>> = {}) => ({
  fs: chip(890, 170, 'files (fs)', { tone: 'server', icon: 'disk', state: on.fs }),
  net: chip(890, 300, 'network (http)', { tone: 'server', icon: 'network', state: on.net }),
  proc: chip(890, 430, 'process, env', { tone: 'server', icon: 'cpu', state: on.proc }),
});
const apiLinks = [link('node', 'fs', { arrow: false }), link('node', 'net', { arrow: false }), link('node', 'proc', { arrow: false })];
const base = (lines: Line[], on: Partial<Record<Api, NodeSpec['state']>> = {}, nodeO: Partial<NodeSpec> = {}) => ({
  nodes: { term: term(lines), node: node(nodeO), ...apis(on) },
  links: [link('term', 'node', { tone: 'server' }), ...apiLinks],
});

export default defineLesson({
  goals: [
    { text: 'What Node is — and isn’t', step: 1 },
    { text: 'Run a file, and try code in the REPL', step: 2 },
    { text: 'Arguments and environment variables', step: 5 },
    { text: 'Read and write files', step: 6 },
    { text: 'import, require and node: modules', step: 7 },
  ],
  steps: [
    {
      short: 'Outside the browser',
      beat: 'setup',
      title: 'JavaScript outside the browser',
      body: [
        '[[runtime|Node.js]] runs JavaScript on your own computer — or a server — instead of in a web page. It’s the same [[v8|V8]] engine Chrome uses, plus everything a program on a computer needs: reading and writing **files**, talking over the **network**, reading **settings** from the environment.',
        'What it doesn’t have is a page: no `document`, no `window`, no DOM. It’s JavaScript for scripts, tools and servers — including every build tool you’ll use and the Express servers you’ll write.',
      ],
      detail: [table(['', 'Browser', 'Node.js'], ['Engine', 'V8 (Chrome), others', 'V8'], ['Has', '`document`, `window`, `fetch`', '`fs`, `http`, `process`, `fetch`'], ['Can’t', 'read your files', 'touch a web page'], ['Used for', 'pages and apps', 'servers, scripts, build tools']), keys('Node = JavaScript + files, network and process, minus the page.')],
      scene: base([['1', '$ node hello.js'], ['2', 'Hello from Node!']], { fs: 'ok', net: 'ok', proc: 'ok' }),
    },
    {
      short: 'Run a file',
      beat: 'technique',
      title: 'Install Node, then run a file',
      body: [
        'Download the **LTS** version (long-term support) from nodejs.org, or use a version manager like `nvm` or `fnm` so you can switch versions per project. Installing Node also installs **npm**, its package manager.',
        'Write some JavaScript in a file, then `node hello.js` runs it, top to bottom, and exits. `console.log` prints to the terminal.',
      ],
      code: { file: 'hello.js', lang: 'js', code: `const name = 'Sam';\nconsole.log(\`Hello, \${name}! Node \${process.version}\`);` },
      detail: [walk(['node -v', 'which version is installed'], ['node hello.js', 'run a file'], ['node', 'open the REPL (next step)'])],
      scene: base([['1', '$ node -v'], ['2', 'v24.11.1'], ['3', '$ node hello.js'], ['4', 'Hello, Sam! Node v24.11.1']], { proc: 'ok' }, { state: 'active' }),
    },
    {
      short: 'REPL',
      beat: 'technique',
      title: 'The REPL: try JavaScript line by line',
      body: [
        'Type `node` on its own and you get the [[repl|REPL]] (Read–Eval–Print Loop): type an expression, press Enter, see the result. It’s the quickest way to check how something behaves — `[1, 2, 3].map(…)`, a date format, a regular expression.',
        'Leave with `.exit` or Ctrl+D (or Ctrl+C twice).',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ node\n> 0.1 + 0.2\n0.30000000000000004\n> [3, 1, 2].sort()\n[ 1, 2, 3 ]\n> .exit`, hl: [1, 6] },
      scene: base([['1', '$ node'], ['2', '> 0.1 + 0.2'], ['3', '0.30000000000000004'], ['4', '> .exit']], {}, { state: 'active' }),
    },
    {
      short: 'No document',
      beat: 'problem',
      title: '“document is not defined”',
      body: [
        'You copy some browser code into a file and run it with Node. It crashes on the first line that touches the page: `ReferenceError: document is not defined`.',
        'There is no page in Node, so there is no `document` or `window`. Code that changes the DOM belongs in the browser; Node code reads files, serves requests and runs tools.',
      ],
      check: {
        q: 'You run `node app.js`, and app.js starts with `document.querySelector(\'h1\')`. What happens?',
        options: ['It finds nothing and returns null', 'ReferenceError: document is not defined — Node has no page', 'Node opens a browser to run it', 'It works, but more slowly'],
        answer: 1,
        explain: '`document` is part of the browser, not of JavaScript itself. Node doesn’t create it, so the name simply doesn’t exist.',
      },
      code: { file: 'app.js', lang: 'js', code: `document.querySelector('h1');\n// ReferenceError: document is not defined`, err: [1] },
      scene: {
        nodes: {
          term: term([['1', '$ node app.js'], ['2', 'ReferenceError: document is not defined', true]]),
          node: node({ state: 'error' }),
          page: browser(890, 300, { w: 200, h: 170, url: '(no page in Node)', screen: [{ t: 'skeleton', n: 3 }], state: 'dim' }),
        },
        links: [link('term', 'node', { tone: 'danger' }), link('node', 'page', { state: 'off', tone: 'danger' })],
      },
    },
    {
      short: 'process',
      beat: 'technique',
      title: 'process: arguments and environment variables',
      body: [
        '`process` tells a script about its run. `process.argv` is the command line as an array: the path to `node`, the path to your file, then whatever you typed after it. `process.env` holds [[env-var|environment variables]] — settings like `PORT` or `DATABASE_URL` that live outside your code.',
        '`process.exit(1)` stops the script with an error code — 0 means success, anything else tells the shell (and CI) something went wrong.',
      ],
      code: { file: 'greet.js', lang: 'js', code: `// $ PORT=4000 node greet.js Sam\nconst name = process.argv[2] ?? 'stranger';\nconst port = process.env.PORT ?? 3000;\nconsole.log(\`Hi \${name}, port \${port}\`);\n// Hi Sam, port 4000`, hl: [2, 3] },
      detail: [walk(['argv[0]', 'the path to node'], ['argv[1]', 'the path to greet.js'], ['argv[2]…', 'your arguments: `Sam`']), callout('tip', 'Node 20.6+ can load a `.env` file for you: `node --env-file=.env server.js`. Keep `.env` in `.gitignore`.'), keys('argv = command-line arguments; env = settings from outside.')],
      scene: {
        nodes: {
          term: term([['1', '$ PORT=4000 node greet.js Sam'], ['2', 'Hi Sam, port 4000']]),
          node: node(),
          ...apis({ proc: 'active' }),
          p: doc(640, 480, 'process', [field('argv[2]', "'Sam'", { hl: true }), field('env.PORT', "'4000'", { hl: true })], { w: 240 }),
        },
        links: [link('term', 'node', { tone: 'server' }), ...apiLinks, link('node', 'p', { style: 'dashed', arrow: false })],
      },
    },
    {
      short: 'Files',
      beat: 'technique',
      title: 'Read and write files',
      body: [
        'Node’s `fs` module works with files. Use the promise version, `node:fs/promises`, with `await`: `readFile` gives you the contents, `writeFile` saves new ones. To store data, write it as JSON and parse it back.',
        'Build paths with `path.join` instead of gluing strings with `/`, so they work on Windows too. `import.meta.dirname` is the folder of the current file (in older code, `__dirname`).',
      ],
      code: { file: 'notes.js', lang: 'js', code: `import { readFile, writeFile } from 'node:fs/promises';\nimport path from 'node:path';\n\nconst file = path.join(import.meta.dirname, 'notes.json');\nconst notes = JSON.parse(await readFile(file, 'utf8'));\nnotes.push({ text: process.argv[2], at: Date.now() });\nawait writeFile(file, JSON.stringify(notes, null, 2));`, hl: [5, 7] },
      detail: [callout('mistake', 'Reading a file that doesn’t exist throws `ENOENT` (“no such file or directory”). Check the path — relative paths start from where you *ran* `node`, not where the file is. `path.join(import.meta.dirname, …)` avoids that surprise.'), keys('`node:fs/promises` + `await` for files.', 'Build paths with `path.join`.')],
      scene: {
        ...base([['1', '$ node notes.js "buy flour"'], ['2', '(notes.json updated)']], { fs: 'active' }),
        flows: [flow(['node', 'fs'], { kind: 'data', label: 'readFile → writeFile', back: 'res', every: 4 })],
      },
    },
    {
      short: 'Modules',
      beat: 'technique',
      title: 'import, require — and the node: prefix',
      body: [
        'Node supports two module systems. Modern code uses **ES modules**: `import` / `export`, switched on by `"type": "module"` in `package.json` (or a `.mjs` file). Older code and many tutorials use **CommonJS**: `require()` and `module.exports`. You’ll read both.',
        'Built-in modules can be written with a `node:` prefix — `node:fs`, `node:path`, `node:http` — which makes it obvious they come with Node, not from npm.',
      ],
      code: { file: 'package.json', lang: 'json', code: `{\n  "name": "notes-cli",\n  "type": "module"\n}`, hl: [3] },
      detail: [table(['', 'ES modules', 'CommonJS'], ['Import', '`import fs from \'node:fs\'`', '`const fs = require(\'node:fs\')`'], ['Export', '`export function add()`', '`module.exports = { add }`'], ['Switch on', '`"type": "module"` or `.mjs`', 'the default, or `.cjs`'], ['Top-level await', 'yes', 'no']), keys('New projects: ES modules (`"type": "module"`).', '`node:` marks a built-in.')],
      scene: base([['1', '$ node notes.js'], ['2', 'import { readFile } from …']], { fs: 'ok', net: 'ok', proc: 'ok' }),
    },
    {
      short: '--watch',
      beat: 'technique',
      title: 'Restart on save, built in',
      body: [
        'While building a server, you’ll change code constantly. `node --watch server.js` restarts the program every time a file it uses changes — no extra tool needed (older tutorials install `nodemon` for this).',
        'Put the commands in `package.json` scripts so nobody has to remember them: `npm run dev`. You’ll set that up in the next lesson.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ node --watch --env-file=.env server.js\nListening on http://localhost:3000\nRestarting 'server.js'\nListening on http://localhost:3000`, hl: [1, 3] },
      scene: base([['1', '$ node --watch server.js'], ['2', 'Listening on :3000'], ['3', "Restarting 'server.js'"], ['4', 'Listening on :3000']], { net: 'active' }, { state: 'busy' }),
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: read command-line arguments',
      body: [
        'Scripts often take options like `--name Sam --loud`. Write `parseArgs(argv)`: given an array like `process.argv`, skip the first two items, and return an object — `--name Sam` becomes `{ name: \'Sam\' }`, and a flag with no value after it (`--loud`) becomes `true`.',
        '(Node has a built-in `util.parseArgs` for real scripts — but writing one shows you exactly what `argv` looks like.)',
      ],
      practice: practice(
        'Return an object of options from an argv array: skip the first two items; --key value → { key: value }; a --flag with no value → true.',
        `function parseArgs(argv) {\n  const args = argv.slice(2);\n  const out = {};\n  // walk through args\n  return out;\n}\n\nconsole.log(parseArgs(['node', 'greet.js', '--name', 'Sam', '--loud']));`,
        `function parseArgs(argv) {\n  const args = argv.slice(2);\n  const out = {};\n  for (let i = 0; i < args.length; i++) {\n    if (!args[i].startsWith('--')) continue;\n    const key = args[i].slice(2);\n    const next = args[i + 1];\n    if (next === undefined || next.startsWith('--')) out[key] = true;\n    else { out[key] = next; i++; }\n  }\n  return out;\n}`,
        [
          { label: 'reads --name Sam', run: "parseArgs(['node', 'x.js', '--name', 'Sam']).name === 'Sam'" },
          { label: 'a flag on its own is true', run: "parseArgs(['node', 'x.js', '--loud']).loud === true" },
          { label: 'mixes both', run: "(() => { const o = parseArgs(['node', 'x.js', '--loud', '--name', 'Ada']); return o.loud === true && o.name === 'Ada'; })()" },
          { label: 'ignores node and the file', run: "Object.keys(parseArgs(['node', 'x.js'])).length === 0" },
        ],
        ['argv.slice(2) drops node and the file path.', 'If args[i] starts with "--", the key is args[i].slice(2).', 'Look at args[i + 1]: missing or another --flag → true; otherwise it is the value (and skip it with i++).'],
      ),
      scene: base([['1', '$ node greet.js --name Sam --loud'], ['2', "{ name: 'Sam', loud: true }"]], { proc: 'active' }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Running JavaScript with Node',
      body: [
        '{server:Node.js} is JavaScript outside the browser: V8 plus files, network and process — and no `document`. Install the LTS, run files with `node file.js`, try things in the REPL.',
        '`process.argv` holds arguments, `process.env` settings (load a `.env` with `--env-file`). Read and write files with `node:fs/promises` and `path.join`. New projects use ES modules (`"type": "module"`); `node --watch` restarts on save.',
      ],
      scene: base([['1', '$ node --watch server.js'], ['2', 'Listening on :3000']], { fs: 'ok', net: 'ok', proc: 'ok' }),
    },
  ],
});
