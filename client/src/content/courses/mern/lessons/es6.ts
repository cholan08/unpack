import { box, callout, chip, defineLesson, doc, dot, field, flow, keys, link, practice, table } from '@/content/dsl';
import type { LinkSpec, NodeSpec, Tone } from '@/engine/types';

/* ---------- layout: a timeline of editions, or "old way → new way" rows ---------- */
const editions: [string, string, string][] = [
  ['es5', 'ES5 · 2009', 'the old baseline'],
  ['es15', 'ES2015', 'let · => · class'],
  ['es17', 'ES2017', 'async / await'],
  ['es20', 'ES2020', '?. and ??'],
  ['es23', 'ES2023', 'toSorted'],
];
const timeline = (on: string) => {
  const nodes: Record<string, NodeSpec> = {};
  const links: LinkSpec[] = [];
  editions.forEach(([id, label, sub], i) => {
    nodes[id] = dot(130 + i * 185, 300, label, { sub, tone: id === on ? 'warn' : 'neutral', state: id === on ? 'active' : undefined });
    if (i) links.push(link(editions[i - 1][0], id));
  });
  return { nodes, links };
};
type Row = [string, string, Tone?, ('error' | 'ok' | 'active')?];
function rows(list: Row[], y0 = 160, gap = 95, lx = 280, rx = 730): { nodes: Record<string, NodeSpec>; links: LinkSpec[] } {
  const nodes: Record<string, NodeSpec> = {};
  const links: LinkSpec[] = [];
  list.forEach(([a, b, tone = 'ok', state], i) => {
    nodes[`a${i}`] = chip(lx, y0 + i * gap, a, { tone: tone === 'ok' ? 'neutral' : 'warn' });
    nodes[`b${i}`] = chip(rx, y0 + i * gap, b, { tone, state });
    links.push(link(`a${i}`, `b${i}`, { tone, state: state === 'error' ? 'error' : undefined }));
  });
  return { nodes, links };
}

export default defineLesson({
  goals: [
    { text: 'What ES6 / ES2015 means', step: 1 },
    { text: 'let and const, template literals, arrows', step: 2 },
    { text: 'Classes', step: 5 },
    { text: 'Optional chaining and nullish coalescing', step: 6 },
    { text: 'Modules', step: 7 },
  ],
  steps: [
    {
      short: 'Editions',
      beat: 'setup',
      title: 'JavaScript gets a new edition every year',
      body: [
        'JavaScript follows a standard called [[ecmascript|ECMAScript]]. After ES5 in 2009, the huge **ES2015** edition — nicknamed **ES6** — added most of what modern code looks like: `let`/`const`, arrow functions, classes, modules, template literals, destructuring and promises.',
        'Since then there has been a small edition every year. “ES6+” or “modern JavaScript” just means: the features from 2015 onwards. Every current browser and Node.js supports them.',
      ],
      code: { file: 'then-and-now.js', lang: 'js', code: `// ES5 (2009)\nvar name = user && user.name ? user.name : 'guest';\n\n// modern\nconst name = user?.name ?? 'guest';`, hl: [5] },
      scene: timeline('es15'),
    },
    {
      short: 'let / const',
      beat: 'technique',
      title: 'let and const replace var',
      body: [
        '`var` is scoped to the whole function and can be redeclared, which leaks loop counters and hides typos. `let` and `const` are scoped to the nearest `{ }` **block**, and can’t be redeclared.',
        'Use `const` for almost everything, `let` when you must reassign, and `var` never. The Scope & Closures and Hoisting lessons show what happens under the hood.',
      ],
      code: { file: 'scope.js', lang: 'js', code: `for (var i = 0; i < 3; i++) {}\nconsole.log(i);   // 3 — var leaked out of the loop\n\nfor (let j = 0; j < 3; j++) {}\nconsole.log(j);   // ReferenceError — j stays inside`, err: [2], hl: [4] },
      scene: rows([
        ['var', 'function-scoped, leaks out of blocks', 'danger', 'error'],
        ['let', 'block-scoped, can be reassigned'],
        ['const', 'block-scoped, no reassignment', 'ok', 'ok'],
      ]),
    },
    {
      short: 'Templates',
      beat: 'technique',
      title: 'Template literals: strings with holes',
      body: [
        'Backtick strings are [[template-literal|template literals]]. `${…}` drops in any expression, and the string can span several lines — no more `\'Hi, \' + name + \'!\'`.',
        'You will see them everywhere: messages, URLs (`/api/users/${id}`), and multi-line HTML or SQL.',
      ],
      code: { file: 'templates.js', lang: 'js', code: "const name = 'Ada';\nconst items = 3;\n\n'Hi, ' + name + ', you have ' + items + ' items';\n`Hi, ${name}, you have ${items} items`;\n`/api/users/${user.id}/orders`;", hl: [5, 6] },
      scene: rows([
        ["'Hi, ' + name + '!'", '`Hi, ${name}!`'],
        ["'/api/users/' + id", '`/api/users/${id}`'],
        ['a + b inside', '`Total: ${a + b}`'],
      ]),
    },
    {
      short: 'Arrows & this',
      beat: 'technique',
      title: 'Arrow functions keep the this around them',
      body: [
        '[[arrow-function|Arrow functions]] are shorter, and they don’t have their own `this` — they use the `this` of the code they are written in. That is exactly what you want in callbacks inside methods.',
        'With a regular `function` as the callback, `this` would be lost (it isn’t called *on* the object). Arrow functions fixed a whole category of bugs.',
      ],
      code: { file: 'timer.js', lang: 'js', code: `const timer = {\n  seconds: 0,\n  start() {\n    setInterval(() => {\n      this.seconds++;   // this = timer ✅\n    }, 1000);\n  },\n};`, hl: [4, 5] },
      scene: {
        nodes: {
          t: doc(270, 290, 'timer', [field('seconds', '0 → 1 → 2', { hl: true }), field('start', 'ƒ start()')], { w: 280 }),
          arrow: box(720, 210, 'setInterval(() => …)', { sub: 'arrow: uses timer’s this', tone: 'ok', w: 290, state: 'ok' }),
          fn: box(720, 390, 'setInterval(function …)', { sub: 'own this — not timer', tone: 'danger', w: 290 }),
        },
        links: [link('arrow', 't', { tone: 'ok', label: 'this' }), link('fn', 't', { style: 'dashed', state: 'error' })],
        flows: [flow(['arrow', 't'], { kind: 'data', label: 'this.seconds++', every: 2.4 })],
      },
    },
    {
      short: 'Classes',
      beat: 'technique',
      title: 'Classes: a blueprint for similar objects',
      body: [
        'A `class` describes objects that share the same shape and methods. `new Cart()` builds one from the blueprint, running the `constructor` to set its starting values.',
        'Classes are common in libraries (errors, Mongoose models, test tools). In React you write functions instead, so you will mostly *use* classes rather than write them — but `class MyError extends Error` is worth knowing.',
      ],
      code: { file: 'cart.js', lang: 'js', code: `class Cart {\n  constructor(owner) {\n    this.owner = owner;\n    this.items = [];\n  }\n  add(item) {\n    this.items.push(item);\n  }\n}\nconst cart = new Cart('Ada');\ncart.add('pen');`, hl: [1, 10] },
      scene: {
        nodes: {
          cls: box(250, 290, 'class Cart', { sub: 'constructor · add()', tone: 'warn', icon: 'component', w: 230 }),
          c1: doc(720, 190, "new Cart('Ada')", [field('owner', "'Ada'"), field('items', "['pen']")], { w: 260 }),
          c2: doc(720, 410, "new Cart('Grace')", [field('owner', "'Grace'"), field('items', '[]')], { w: 260 }),
        },
        links: [link('cls', 'c1', { tone: 'warn', label: 'new' }), link('cls', 'c2', { tone: 'warn', label: 'new' })],
      },
    },
    {
      short: '?. and ??',
      beat: 'technique',
      title: 'Optional chaining and nullish coalescing',
      body: [
        '[[optional-chaining|`?.`]] reads a property only if the thing before it exists, otherwise it gives `undefined` instead of throwing. [[nullish-coalescing|`??`]] picks a fallback only for `null` or `undefined`.',
        'Together they handle “this data might be missing” in one line: `user?.address?.city ?? \'unknown\'`.',
      ],
      check: {
        q: "`const settings = { volume: 0 };` What is `settings.volume ?? 50`?",
        options: ['50', '0', 'undefined', 'null'],
        answer: 1,
        explain: '`??` only falls back for `null` or `undefined`. `0` is a real value, so it is kept. `settings.volume || 50` would have given 50.',
      },
      code: { file: 'profile.js', lang: 'js', code: `const city = user?.address?.city ?? 'unknown';\nconst count = response.data?.items?.length ?? 0;\nonSave?.();   // call it only if it was passed in`, hl: [1] },
      scene: rows(
        [
          ['user.address.city  (no address)', 'TypeError', 'danger', 'error'],
          ['user.address?.city', 'undefined', 'neutral'],
          ["user.address?.city ?? 'unknown'", "'unknown'", 'ok', 'ok'],
          ['settings.volume ?? 50  (volume 0)', '0  — kept', 'ok'],
        ],
        150,
        90,
        300,
        760,
      ),
    },
    {
      short: 'Modules',
      beat: 'technique',
      title: 'Modules: one file, one job',
      body: [
        'ES modules let each file `export` what it offers and `import` what it needs. Every file has its own scope, so names don’t collide across a big app.',
        'This is how every React and Node project is organised. The Modules & Bundlers lesson covers how a bundler joins the files back together for the browser.',
      ],
      code: { file: 'price.js · app.js', lang: 'js', code: `// price.js\nexport function withTax(p) { return p * 1.2; }\nexport default function format(p) { return '£' + p; }\n\n// app.js\nimport format, { withTax } from './price.js';\nformat(withTax(10)); // '£12'`, hl: [2, 6] },
      scene: {
        nodes: {
          price: box(250, 290, 'price.js', { sub: 'export withTax, format', tone: 'warn', icon: 'file', w: 260 }),
          app: box(750, 290, 'app.js', { sub: 'import { withTax }', tone: 'client', icon: 'file', w: 240 }),
        },
        links: [link('price', 'app', { tone: 'warn', label: 'import' })],
        flows: [flow(['price', 'app'], { kind: 'data', label: 'withTax', every: 3.6 })],
      },
    },
    {
      short: 'Can I use it?',
      beat: 'insight',
      title: 'Is it safe to use a new feature?',
      body: [
        'Everything in this lesson works in every current browser and in Node.js 20 and later. For features newer than that, MDN marks each one with a **Baseline** badge: “Widely available” means it is safe to use without a fallback.',
        'Build tools like Vite can also translate newer syntax for older browsers. AI assistants sometimes write old-style code (`var`, string concatenation, `.then` chains) because of old training examples — ask for modern JavaScript and check it uses `const`, `?.` and `async`/`await`.',
      ],
      detail: [
        table(['Feature', 'Edition'], ['`let`, `const`, arrows, classes, modules', 'ES2015'], ['`async` / `await`', 'ES2017'], ['`?.`, `??`', 'ES2020'], ['`at()`, class fields', 'ES2022'], ['`toSorted()`, `findLast()`', 'ES2023']),
        callout('tip', 'Read a feature’s MDN page before relying on it: the compatibility table and Baseline badge at the top tell you where it works.'),
        keys('“ES6+” means the yearly editions from ES2015 on.', 'Check MDN’s Baseline badge for anything newer.'),
      ],
      scene: timeline('es23'),
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: modernise a label',
      body: ['Write `label(user)` with a template literal, `?.` and `??`: it returns `"Ada (London)"`, or `"Ada (unknown)"` when the user has no address or no city.'],
      practice: practice(
        "Return `${name} (${city})`, using 'unknown' when there is no city.",
        `function label(user) {\n  // template literal + ?. + ??\n}\n\nconsole.log(label({ name: 'Ada', address: { city: 'London' } }));`,
        "function label(user) {\n  return `${user.name} (${user.address?.city ?? 'unknown'})`;\n}",
        [
          { label: 'with a city', run: "label({ name: 'Ada', address: { city: 'London' } }) === 'Ada (London)'" },
          { label: 'no address', run: "label({ name: 'Ada' }) === 'Ada (unknown)'" },
          { label: 'address without a city', run: "label({ name: 'Grace', address: {} }) === 'Grace (unknown)'" },
        ],
        ['Use backticks and ${…} for the string.', "user.address?.city ?? 'unknown' handles both missing cases."],
      ),
      scene: rows([
        ["label({ name: 'Ada', address: { city: 'London' } })", "'Ada (London)'"],
        ["label({ name: 'Ada' })", "'Ada (unknown)'"],
      ], 220, 140, 300, 780),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Modern JavaScript',
      body: [
        '{warn:ES2015 (ES6)} and the yearly editions after it gave us `const`/`let` instead of `var`, template literals, arrow functions that keep the surrounding `this`, classes and modules.',
        'Later editions added `async`/`await`, {ok:`?.` and `??`} for missing data, and non-mutating array methods. All of it runs in current browsers and Node; for anything newer, check MDN’s Baseline badge.',
      ],
      scene: timeline('es20'),
    },
  ],
});
