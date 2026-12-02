import { box, callout, chip, defineLesson, flow, h, item, keys, link, practice, queue, table, walk } from '@/content/dsl';
import type { Item, LinkSpec, NodeSpec, Tone } from '@/engine/types';

/* ---------- layout: the list on top, the loop's four parts as a cycle below ----------
   init (left) → condition (middle) → body (right) → update (below) → back to the condition */
type St = 'active' | 'ok' | 'error' | 'dim' | undefined;
const list = (items: [string, St?, Tone?][], label = 'fruits', w = 520) =>
  queue(500, 120, label, items.map(([t, state, tone]): Item => item(`it-${t}`, t, { tone: tone ?? 'data', state: state === 'dim' ? 'dim' : state })), {
    w,
    tone: 'data',
    mono: true,
  });
function cycle(parts: { init: string; cond: string; body: string; update: string }, on: Partial<Record<'init' | 'cond' | 'body' | 'update', St>> = {}) {
  const nodes: Record<string, NodeSpec> = {
    init: chip(165, 300, parts.init, { tone: 'warn', state: on.init }),
    cond: box(470, 300, parts.cond, { tone: 'warn', icon: 'signpost', w: 270, state: on.cond }),
    body: box(800, 300, parts.body, { tone: 'client', w: 250, state: on.body }),
    update: chip(470, 450, parts.update, { tone: 'warn', state: on.update }),
  };
  const links: LinkSpec[] = [
    link('init', 'cond'),
    link('cond', 'body', { label: 'true', tone: 'ok' }),
    link('body', 'update', { route: 'vh' }),
    link('update', 'cond'),
  ];
  return { nodes, links };
}
const forParts = { init: 'let i = 0', cond: 'i < fruits.length ?', body: 'log(fruits[i])', update: 'i++' };
const fruits3 = (active = -1, state: St = 'active') => list(['apple', 'banana', 'cherry'].map((f, i) => [f, i === active ? state : undefined] as [string, St]));

export default defineLesson({
  goals: [
    { text: 'The four parts of a for loop', step: 2 },
    { text: 'Avoid off-by-one errors', step: 3 },
    { text: 'while, and how loops freeze a page', step: 5 },
    { text: 'for…of vs for…in', step: 6 },
    { text: 'break and continue', step: 7 },
  ],
  steps: [
    {
      short: 'Repeat',
      beat: 'setup',
      title: 'Doing the same thing for every item',
      body: [
        'Print every fruit in a list. With three fruits you could write three lines — with three thousand you can’t. A **loop** writes the work once and runs it for every item.',
        'Every loop answers four questions: where do I **start**, when do I **stop**, what do I **do** each time, and how do I **move on**.',
      ],
      code: { file: 'loops.js', lang: 'js', code: `const fruits = ['apple', 'banana', 'cherry'];\n\n// without a loop\nconsole.log(fruits[0]);\nconsole.log(fruits[1]);\nconsole.log(fruits[2]);\n\n// with a loop\nfor (let i = 0; i < fruits.length; i++) {\n  console.log(fruits[i]);\n}`, hl: [9, 10] },
      scene: { ...cycle(forParts), nodes: { ...cycle(forParts).nodes, arr: fruits3() } },
    },
    {
      short: 'for',
      beat: 'technique',
      title: 'The for loop: start, check, do, move on',
      body: [
        '`for (let i = 0; i < fruits.length; i++)` packs all four answers into one line: **start** with `i = 0`, **check** `i < fruits.length` before each round, **do** the block, then **move on** with `i++`.',
        'Arrays count from 0, so the indexes of three fruits are 0, 1 and 2. When `i` reaches 3, the check is false and the loop ends.',
      ],
      code: { file: 'loops.js', lang: 'js', code: `for (let i = 0; i < fruits.length; i++) {\n  console.log(fruits[i]);\n}\n// apple, banana, cherry`, hl: [1] },
      detail: [
        h('Trace it'),
        walk(['start', '`i = 0`.'], ['round 1', '`0 < 3` true → print `fruits[0]`, “apple”. Then `i++` → 1.'], ['round 2', '`1 < 3` true → print “banana”. `i` → 2.'], ['round 3', '`2 < 3` true → print “cherry”. `i` → 3.'], ['end', '`3 < 3` is false → the loop stops.']),
        keys('The condition is checked **before** every round.', 'The update runs **after** every round.', 'Indexes go from 0 to `length - 1`.'),
      ],
      scene: { ...cycle(forParts, { cond: 'active', body: 'active' }), nodes: { ...cycle(forParts, { cond: 'active', body: 'active' }).nodes, arr: fruits3(1) } },
    },
    {
      short: 'Off by one',
      beat: 'problem',
      title: 'Off by one: <= reads past the end',
      body: [
        'Write `i <= fruits.length` and the loop runs once more: `i` becomes 3, and `fruits[3]` doesn’t exist, so it gives `undefined`. This [[off-by-one|off-by-one error]] is one of the most common bugs there is.',
        'Rule of thumb: start at 0, stop with `<` (not `<=`) the length.',
      ],
      code: { file: 'loops.js', lang: 'js', code: `for (let i = 0; i <= fruits.length; i++) {\n  console.log(fruits[i]);\n}\n// apple, banana, cherry, undefined ❌`, err: [1, 4] },
      scene: (() => {
        const c = cycle({ ...forParts, cond: 'i <= fruits.length ?' }, { cond: 'error' });
        return { ...c, nodes: { ...c.nodes, arr: list([['apple'], ['banana'], ['cherry'], ['undefined', 'error', 'danger']]) } };
      })(),
    },
    {
      short: 'while',
      beat: 'technique',
      title: 'while: repeat until something changes',
      body: [
        'When you don’t know how many rounds you need, use `while (condition)`: it keeps going as long as the condition is true. The start and the move-on step are up to you, outside and inside the block.',
        'Typical uses: retry until it works, read until the input ends, keep halving until a number is small enough.',
      ],
      code: { file: 'retry.js', lang: 'js', code: `let tries = 0;\nlet ok = false;\n\nwhile (!ok && tries < 3) {\n  ok = tryToConnect();\n  tries++;\n}`, hl: [4] },
      scene: cycle({ init: 'let tries = 0', cond: '!ok && tries < 3 ?', body: 'ok = tryToConnect()', update: 'tries++' }, { cond: 'active', update: 'active' }),
    },
    {
      short: 'Infinite',
      beat: 'problem',
      title: 'Forget to move on and the loop never ends',
      body: [
        'If nothing inside the loop ever makes the condition false, it runs **forever**. JavaScript has one thread, so an infinite loop freezes the whole tab: no clicks, no scrolling, no repaint.',
        'Before running a `while`, point at the line that will eventually make its condition false. If there isn’t one, you have found the bug.',
      ],
      code: { file: 'retry.js', lang: 'js', code: `let tries = 0;\nwhile (tries < 3) {\n  tryToConnect();\n  // forgot tries++ — runs forever ❌\n}`, err: [4] },
      scene: (() => {
        const c = cycle({ init: 'let tries = 0', cond: 'tries < 3 ?', body: 'tryToConnect()', update: '(no tries++)' }, { cond: 'error', body: 'error', update: 'dim' });
        return {
          ...c,
          nodes: { ...c.nodes, cond: { ...c.nodes.cond, badge: { text: 'always true', tone: 'danger' as const } }, frozen: chip(800, 450, 'tab frozen', { tone: 'danger', icon: 'ban' }) },
          flows: [flow(['cond', 'body'], { kind: 'err', label: 'again', every: 1.6 })],
        };
      })(),
    },
    {
      short: 'for…of / in',
      beat: 'technique',
      title: 'for…of for values, for…in for keys',
      body: [
        '`for (const fruit of fruits)` hands you each **value** directly — no index to get wrong. It is the loop to reach for with arrays, strings and other lists.',
        '`for (const key in object)` walks an object’s **keys**. Don’t use it on arrays: it gives you the indexes as strings (`\'0\'`, `\'1\'`…).',
      ],
      check: {
        q: "What does `for (const x in ['a', 'b']) console.log(x)` print?",
        options: ["'a' then 'b'", "'0' then '1'", '0 then 1 (numbers)', 'Nothing — in only works on objects'],
        answer: 1,
        explain: '`for…in` loops over keys, and an array’s keys are its indexes as strings. Use `for…of` to get the values.',
      },
      code: { file: 'loops.js', lang: 'js', code: `for (const fruit of fruits) {\n  console.log(fruit);     // 'apple', 'banana', …\n}\n\nconst prices = { apple: 1, banana: 2 };\nfor (const name in prices) {\n  console.log(name, prices[name]); // 'apple' 1 …\n}`, hl: [1, 6] },
      scene: {
        nodes: {
          arr: fruits3(0, 'ok'),
          of: box(290, 300, 'for…of fruits', { sub: 'gives the values', tone: 'ok', w: 230 }),
          ofv: chip(290, 430, "'apple', 'banana', 'cherry'", { tone: 'ok' }),
          inn: box(720, 300, 'for…in prices', { sub: 'gives the keys', tone: 'warn', w: 230 }),
          inv: chip(720, 430, "'apple', 'banana'", { tone: 'warn' }),
        },
        links: [link('arr', 'of', { tone: 'ok' }), link('of', 'ofv', { tone: 'ok' }), link('inn', 'inv', { tone: 'warn' })],
      },
    },
    {
      short: 'break / continue',
      beat: 'technique',
      title: 'continue skips a round, break leaves the loop',
      body: [
        '`continue` jumps straight to the next round — handy for “skip the ones that don’t apply”. `break` stops the loop completely — handy once you have found what you were looking for.',
        'Both work in `for`, `for…of` and `while`.',
      ],
      code: { file: 'search.js', lang: 'js', code: `for (const order of orders) {\n  if (order.cancelled) continue; // skip it\n  if (order.id === wanted) {\n    found = order;\n    break;                       // stop looking\n  }\n}`, hl: [2, 5] },
      scene: {
        nodes: {
          arr: list([['#1', 'ok', 'ok'], ['#2 cancelled', 'dim'], ['#3 wanted', 'active', 'warn'], ['#4', 'dim'], ['#5', 'dim']], 'orders', 680),
          skip: chip(330, 300, 'continue → skip #2', { tone: 'neutral', icon: 'filter' }),
          stop: chip(680, 300, 'break → found #3, stop', { tone: 'ok', icon: 'ban' }),
        },
        links: [link('arr', 'skip', { style: 'dashed' }), link('arr', 'stop', { tone: 'ok' })],
      },
    },
    {
      short: 'Array methods',
      beat: 'insight',
      title: 'Most loops over arrays have a name',
      body: [
        'Many loops are one of a few patterns: do something with each item, transform each item, keep some of them, find one, add them up. Arrays have a method for each — `forEach`, `map`, `filter`, `find`, `reduce` — and you will meet them in the Arrays lesson.',
        'Use `for…of` when you need `break`, `await` inside the loop, or plain step-by-step control. Use the methods when the pattern fits — they say *what* you are doing, not just *how*.',
      ],
      detail: [
        table(['You want to…', 'Loop', 'Method'], ['do something with each', '`for…of`', '`forEach`'], ['make a new list from each', 'push in a loop', '`map`'], ['keep some items', '`if` + push', '`filter`'], ['find the first match', '`break` when found', '`find`'], ['combine into one value', 'a running total', '`reduce`']),
        callout('tip', 'AI assistants often produce `forEach` with `await` inside — which does not wait. When each round must finish before the next, use `for…of` with `await`.'),
        keys('Plain loops give you full control: `break`, `continue`, `await`.', 'Array methods name the pattern and return new arrays.'),
      ],
      code: { file: 'loops.js', lang: 'js', code: `const upper = [];\nfor (const f of fruits) upper.push(f.toUpperCase());\n\n// the same, as a method\nconst upper2 = fruits.map((f) => f.toUpperCase());`, hl: [5] },
      scene: {
        nodes: {
          arr: fruits3(),
          m: box(500, 300, 'fruits.map(toUpperCase)', { tone: 'client', w: 280 }),
          out: queue(500, 460, 'upper', [item('A', 'APPLE', { tone: 'ok' }), item('B', 'BANANA', { tone: 'ok' }), item('C', 'CHERRY', { tone: 'ok' })], { w: 520, tone: 'ok', mono: true }),
        },
        links: [link('arr', 'm'), link('m', 'out', { tone: 'ok' })],
        flows: [flow(['arr', 'm', 'out'], { kind: 'data', label: ['each item', 'new array'], every: 4 })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: add up the even numbers',
      body: ['Write `sumEven(numbers)`: loop over the array and add up only the even numbers. `n % 2 === 0` tells you a number is even. An empty array sums to 0.'],
      practice: practice(
        'Return the sum of the even numbers in the array.',
        `function sumEven(numbers) {\n  let total = 0;\n  // loop and add the even ones\n  return total;\n}\n\nconsole.log(sumEven([1, 2, 3, 4])); // 6`,
        `function sumEven(numbers) {\n  let total = 0;\n  for (const n of numbers) {\n    if (n % 2 === 0) total += n;\n  }\n  return total;\n}`,
        [
          { label: '[1, 2, 3, 4] → 6', run: 'sumEven([1, 2, 3, 4]) === 6' },
          { label: '[] → 0', run: 'sumEven([]) === 0' },
          { label: '[1, 3, 5] → 0', run: 'sumEven([1, 3, 5]) === 0' },
          { label: '[10, -2, 7] → 8', run: 'sumEven([10, -2, 7]) === 8' },
        ],
        ['for (const n of numbers) { … } gives you each number.', 'Inside, if (n % 2 === 0) total += n;'],
      ),
      scene: {
        nodes: {
          arr: list([['1', 'dim'], ['2', 'ok', 'ok'], ['3', 'dim'], ['4', 'ok', 'ok']], 'numbers'),
          sum: chip(500, 300, 'total = 2 + 4 = 6', { tone: 'ok', state: 'ok' }),
        },
        links: [link('arr', 'sum', { tone: 'ok' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Loops',
      body: [
        'A loop answers four questions: start, stop, do, move on. `for` packs them into one line; `while` repeats until a condition changes. Stop with `<` the length to avoid {danger:off-by-one}, and make sure something always moves the loop towards its end — an infinite loop freezes the tab.',
        'Use {ok:for…of} for an array’s values and `for…in` for an object’s keys; `continue` skips a round and `break` leaves. For common patterns, the array methods are waiting in the Arrays lesson.',
      ],
      scene: { ...cycle(forParts), nodes: { ...cycle(forParts).nodes, arr: fruits3() } },
    },
  ],
});
