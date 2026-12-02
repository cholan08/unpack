import { box, callout, chip, code, defineLesson, doc, field, flow, h, keys, link, practice, table, walk } from '@/content/dsl';
import type { Field, NodeSpec } from '@/engine/types';

/* ---------- layout: the code on the left, what the engine set up before running it on the right ---------- */
const src = (text: string, o: Partial<NodeSpec> = {}) => ({ ...code(250, 290, text, { file: 'app.js', w: 360 }), ...o }) as NodeSpec;
const memory = (fields: Field[], o: Partial<NodeSpec> = {}) => ({ ...doc(740, 290, 'Set up before line 1 runs', fields, { w: 330 }), ...o }) as NodeSpec;
const program = `greet();\nconsole.log(count);\nconsole.log(total);\n\nfunction greet() { … }\nvar count = 1;\nlet total = 0;`;

export default defineLesson({
  goals: [
    { text: 'The two passes: set up, then run', step: 1 },
    { text: 'Function declarations are hoisted whole', step: 2 },
    { text: 'var is hoisted as undefined', step: 3 },
    { text: 'let, const and class: the temporal dead zone', step: 4 },
    { text: 'Rules of thumb', step: 7 },
  ],
  steps: [
    {
      short: 'Two passes',
      beat: 'setup',
      title: 'The engine reads your code twice',
      body: [
        'Before running a script or a function, the engine first **scans** it and registers every declaration in that scope: functions, `var`, `let`, `const` and classes. Only then does it run the code, line by line.',
        'Because names are registered before any line runs, they behave as if they had been moved — *hoisted* — to the top. [[hoisting|Hoisting]] is not the code moving; it is this set-up pass. What you can **do** with a name before its line depends on how it was declared.',
      ],
      code: { file: 'app.js', lang: 'js', code: program, hl: [5, 6, 7] },
      scene: {
        nodes: {
          s: src(program, { hl: [5, 6, 7] }),
          m: memory([field('greet', 'ƒ — ready to call', { hl: true }), field('count', 'undefined'), field('total', 'not initialised (TDZ)')]),
        },
        links: [link('s', 'm', { label: 'pass 1: register names', tone: 'warn' })],
        flows: [flow(['s', 'm'], { kind: 'data', label: 'declarations', every: 4 })],
      },
    },
    {
      short: 'Functions',
      beat: 'technique',
      title: 'Function declarations are hoisted whole',
      body: [
        'A `function name() { … }` declaration is registered **with its body**, so you can call it above the line that defines it. Many files put the main code first and the helper functions at the bottom for exactly this reason.',
      ],
      code: { file: 'app.js', lang: 'js', code: `greet('Ada');   // ✅ works: 'Hi, Ada'\n\nfunction greet(name) {\n  return 'Hi, ' + name;\n}`, hl: [1, 3] },
      scene: {
        nodes: {
          s: src(`greet('Ada');\n\nfunction greet(name) {\n  return 'Hi, ' + name;\n}`, { hl: [1] }),
          m: memory([field('greet', 'ƒ greet(name) — ready', { hl: true })], { state: 'ok' }),
          out: chip(740, 450, "greet('Ada') → 'Hi, Ada'", { tone: 'ok' }),
        },
        links: [link('s', 'm', { tone: 'ok' }), link('m', 'out', { tone: 'ok' })],
      },
    },
    {
      short: 'var',
      beat: 'problem',
      title: 'var is hoisted — as undefined',
      body: [
        'A `var` is registered too, but only the **name**: it starts as `undefined`, and gets its value when its line runs. Reading it early doesn’t throw; it quietly gives `undefined`.',
        'That silence is the problem. A bug that should be a loud error becomes a wrong value somewhere later. It is one more reason `var` is retired.',
      ],
      code: { file: 'app.js', lang: 'js', code: `console.log(count);  // undefined — no error!\nvar count = 1;\nconsole.log(count);  // 1`, hl: [1] },
      scene: {
        nodes: {
          s: src(`console.log(count);\nvar count = 1;\nconsole.log(count);`, { hl: [1] }),
          m: memory([field('count', 'undefined → 1 on line 2', { hl: true })], { state: 'active' }),
          out: chip(740, 450, 'line 1 prints undefined, silently', { tone: 'warn', icon: 'bug' }),
        },
        links: [link('s', 'm', { tone: 'warn' }), link('m', 'out', { tone: 'warn' })],
      },
    },
    {
      short: 'TDZ',
      beat: 'technique',
      title: 'let, const and class: hoisted, but locked until their line',
      body: [
        '`let`, `const` and `class` names are registered too — but **not initialised**. From the start of the scope until their line runs, they sit in the [[tdz|temporal dead zone]], and any use throws `ReferenceError: Cannot access \'total\' before initialization`.',
        'That error is a feature: you find out immediately, at the exact line, instead of getting a silent `undefined`.',
      ],
      check: {
        q: '`console.log(total); let total = 0;` — what happens on the first line?',
        options: ['It prints undefined', 'It prints 0', "ReferenceError: Cannot access 'total' before initialization", "ReferenceError: total is not defined"],
        answer: 2,
        explain: '`total` is registered in the set-up pass, so the engine knows the name (that is why the message differs from “not defined”) — but it is in the temporal dead zone until line 2 runs.',
      },
      code: { file: 'app.js', lang: 'js', code: `console.log(total);   // ❌ ReferenceError\nlet total = 0;\nconsole.log(total);   // 0`, err: [1] },
      detail: [
        h('Trace it'),
        walk(['pass 1', '`total` is registered in this scope, marked *not initialised*.'], ['line 1', 'Reading `total` while it is not initialised → `ReferenceError`. The script stops here.'], ['line 2', '(If line 1 weren’t there) `total` is initialised to `0` and the zone ends.']),
        keys('`let`/`const`/`class` are hoisted but locked until their line.', 'Using them early throws — which is better than a silent `undefined`.'),
      ],
      scene: {
        nodes: {
          s: src(`console.log(total);\nlet total = 0;\nconsole.log(total);`, { err: [1] }),
          m: memory([field('total', 'not initialised (TDZ)', { hl: true })], { state: 'error' }),
          out: chip(740, 450, "ReferenceError: Cannot access 'total'", { tone: 'danger', icon: 'ban' }),
        },
        links: [link('s', 'm', { state: 'error' }), link('m', 'out', { state: 'error' })],
        flows: [flow(['s', 'm', 'out'], { kind: 'err', label: ['read total', 'locked'], every: 3.8 })],
      },
    },
    {
      short: 'Expressions',
      beat: 'problem',
      title: 'Function expressions and arrows follow their variable',
      body: [
        'Only function **declarations** are hoisted with their body. `const add = () => …` is a variable that happens to hold a function, so it follows the variable’s rule: with `const` or `let` it is in the TDZ until its line; with `var` it is `undefined`, and calling it throws `TypeError: add is not a function`.',
        'So you can call `function` helpers from anywhere in the file, but arrow-function helpers must be defined before the code that calls them runs.',
      ],
      code: { file: 'app.js', lang: 'js', code: `add(1, 2);   // ❌ ReferenceError (TDZ)\nconst add = (a, b) => a + b;\n\nsub(3, 1);   // ❌ TypeError: sub is not a function\nvar sub = (a, b) => a - b;`, err: [1, 4] },
      scene: {
        nodes: {
          s: src(`add(1, 2);\nconst add = (a, b) => a + b;\n\nsub(3, 1);\nvar sub = (a, b) => a - b;`, { err: [1, 4] }),
          m: memory([field('add', 'not initialised (TDZ)', { hl: true }), field('sub', 'undefined', { hl: true })], { state: 'error' }),
          o1: chip(740, 440, 'add → ReferenceError', { tone: 'danger' }),
          o2: chip(740, 510, 'sub → TypeError: not a function', { tone: 'danger' }),
        },
        links: [link('s', 'm', { state: 'error' }), link('m', 'o1', { state: 'error' }), link('m', 'o2', { state: 'error' })],
      },
    },
    {
      short: 'Inside functions',
      beat: 'technique',
      title: 'Using a name inside a function is fine — calling it early is not',
      body: [
        'The TDZ is about **when code runs**, not where it is written. A function may mention a `const` declared below it, as long as the function isn’t *called* until after that line has run.',
        'That is why helpers that call each other work regardless of order — by the time anything calls them, the whole file has been set up.',
      ],
      code: { file: 'app.js', lang: 'js', code: `function showTotal() {\n  console.log(TAX);  // fine: read when called\n}\n\nconst TAX = 0.2;\nshowTotal();         // ✅ TAX is initialised by now`, hl: [2, 6] },
      scene: {
        nodes: {
          s: src(`function showTotal() {\n  console.log(TAX);\n}\n\nconst TAX = 0.2;\nshowTotal();`, { hl: [6] }),
          m: memory([field('showTotal', 'ƒ — ready'), field('TAX', '0.2 (initialised on line 5)', { hl: true })], { state: 'ok' }),
          out: chip(740, 450, 'showTotal() prints 0.2', { tone: 'ok' }),
        },
        links: [link('s', 'm', { tone: 'ok' }), link('m', 'out', { tone: 'ok' })],
      },
    },
    {
      short: 'Rules',
      beat: 'insight',
      title: 'The rules of thumb',
      body: [
        'You rarely need to think about hoisting if you follow three habits: use `const` and `let` (never `var`), declare things before the code that runs them, and let the `ReferenceError` tell you when you didn’t.',
      ],
      detail: [
        h('What each declaration looks like before its line'),
        table(['Declared with', 'Before its line', 'Using it early'], ['`function f() {}`', 'ready, with its body', 'works'], ['`var x`', '`undefined`', 'silent `undefined`'], ['`let` / `const`', 'not initialised (TDZ)', '`ReferenceError`'], ['`class C {}`', 'not initialised (TDZ)', '`ReferenceError`'], ['`const f = () => {}`', 'TDZ (it is a `const`)', '`ReferenceError`']),
        callout('tip', 'Interview favourite: “What is hoisting?” A good answer: declarations are registered before the code runs; function declarations get their body, `var` gets `undefined`, and `let`/`const`/`class` stay in the temporal dead zone until their line.'),
        keys('Hoisting is the set-up pass, not code moving.', 'Use `const`/`let`; define before you call.'),
      ],
      scene: {
        nodes: {
          f: box(200, 230, 'function', { sub: 'ready early', tone: 'ok', w: 180 }),
          v: box(500, 230, 'var', { sub: 'undefined early', tone: 'warn', w: 180 }),
          l: box(800, 230, 'let · const · class', { sub: 'locked (TDZ)', tone: 'danger', w: 220 }),
          r: chip(500, 420, 'habit: const / let, define before you call', { tone: 'ok', icon: 'signpost' }),
        },
        links: [link('f', 'r', { style: 'dashed' }), link('v', 'r', { style: 'dashed' }), link('l', 'r', { style: 'dashed' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: fix the order',
      body: ['This file crashes with a `ReferenceError` before it does anything. Reorder the lines (don’t change them) so `result` ends up as `15`.'],
      practice: practice(
        'Reorder the lines so the code runs and result is 15.',
        `const result = sum([1, 2, 3, 4, 5]);\nconst sum = (nums) => nums.reduce((a, n) => a + n, 0);\n\nconsole.log(result);`,
        `const sum = (nums) => nums.reduce((a, n) => a + n, 0);\nconst result = sum([1, 2, 3, 4, 5]);\n\nconsole.log(result);`,
        [
          { label: 'result is 15', run: 'result === 15' },
          { label: 'sum still works', run: 'sum([2, 2]) === 4' },
        ],
        ['sum is a const holding an arrow function — it is in the TDZ until its line.', 'Move the line that defines sum above the line that calls it.'],
      ),
      scene: {
        nodes: {
          s: src(`const sum = (nums) => …;\nconst result = sum([1, 2, 3, 4, 5]);`, { hl: [1] }),
          m: memory([field('sum', 'ƒ — initialised first', { hl: true }), field('result', '15')], { state: 'ok' }),
        },
        links: [link('s', 'm', { tone: 'ok' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Hoisting',
      body: [
        'Before running a scope, the engine registers every declaration in it — that set-up pass is “hoisting”. {ok:Function declarations} are ready with their body; {warn:var} starts as `undefined`; {danger:let, const and class} are locked in the temporal dead zone until their line runs.',
        'Arrow functions and function expressions follow their variable. Use `const`/`let`, define before you call, and treat a `ReferenceError` about initialization as a pointer to the line that runs too early.',
      ],
      scene: {
        nodes: {
          s: src(program, { hl: [5, 6, 7] }),
          m: memory([field('greet', 'ƒ — ready to call', { hl: true }), field('count', 'undefined'), field('total', 'not initialised (TDZ)')]),
        },
        links: [link('s', 'm', { tone: 'warn' })],
      },
    },
  ],
});
