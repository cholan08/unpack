import { box, callout, chip, defineLesson, flow, h, item, keys, link, practice, queue, stack, table, walk } from '@/content/dsl';
import type { Item, LinkSpec, NodeSpec, Tone } from '@/engine/types';

/* ---------- layout: the array on top, what you do with it in the middle, the result below ---------- */
type St = 'active' | 'ok' | 'error' | 'dim' | undefined;
const arr = (id: string, label: string, items: [string, St?, Tone?][], y = 130, o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...queue(500, y, label, items.map(([t, state, tone], i): Item => item(`${id}${i}-${t}`, t, { tone: tone ?? 'data', state })), { w: 600, tone: 'data', mono: true }),
    ...o,
  }) as NodeSpec;
const cart = (states: St[] = []) => arr('c', 'cart', ['pen', 'pad', 'ink'].map((t, i) => [`[${i}] ${t}`, states[i]] as [string, St]));
const nums = [3, 5, 7];
const pipe = (src: NodeSpec, op: string, sub: string, out: NodeSpec): { nodes: Record<string, NodeSpec>; links: LinkSpec[] } => ({
  nodes: { src, op: box(500, 300, op, { sub, tone: 'client', w: Math.max(260, 110 + op.length * 8.4) }), out },
  links: [link('src', 'op'), link('op', 'out', { tone: 'ok' })],
});

export default defineLesson({
  goals: [
    { text: 'Indexes, length and reading items', step: 2 },
    { text: 'push, pop and friends change the array', step: 3 },
    { text: 'map, filter, find and reduce', step: 4 },
    { text: 'Which methods mutate', step: 7 },
  ],
  steps: [
    {
      short: 'List',
      beat: 'setup',
      title: 'An array is an ordered list',
      body: [
        'An array holds values in order, in square brackets: `const cart = [\'pen\', \'pad\', \'ink\']`. Each value has a position — its **index** — and the first one is **0**, not 1.',
        'Arrays can hold anything: numbers, strings, objects, even other arrays. A list of products from an API is an array of objects.',
      ],
      code: { file: 'cart.js', lang: 'js', code: `const cart = ['pen', 'pad', 'ink'];\nconst scores = [90, 72, 85];\nconst todos = [\n  { text: 'Buy milk', done: false },\n  { text: 'Call Ada', done: true },\n];`, hl: [1] },
      scene: { nodes: { c: cart(), note1: chip(500, 300, 'index starts at 0 · last index = length − 1', { tone: 'warn', icon: 'signpost' }) }, links: [link('c', 'note1', { style: 'dashed' })] },
    },
    {
      short: 'Read',
      beat: 'technique',
      title: 'Read and change items by index',
      body: [
        '`cart[0]` reads the first item, `cart.length` is how many there are, and `cart.at(-1)` reads the last one (negative counts from the end). Reading an index that doesn’t exist gives `undefined`.',
        'Assigning to an index changes that slot: `cart[1] = \'notebook\'`. A `const` array can still change inside — `const` only stops you replacing the whole array.',
      ],
      code: { file: 'cart.js', lang: 'js', code: `cart[0];          // 'pen'\ncart.length;      // 3\ncart.at(-1);      // 'ink'\ncart[5];          // undefined\ncart[1] = 'notebook'; // allowed, even with const`, hl: [1, 2, 3] },
      scene: {
        nodes: {
          c: cart(['active', undefined, 'ok']),
          r1: chip(260, 300, "cart[0] → 'pen'", { tone: 'data' }),
          r2: chip(500, 300, 'cart.length → 3', { tone: 'data' }),
          r3: chip(760, 300, "cart.at(-1) → 'ink'", { tone: 'data' }),
          r4: chip(500, 420, 'cart[5] → undefined', { tone: 'neutral' }),
        },
        links: [link('c', 'r1'), link('c', 'r2'), link('c', 'r3'), link('c', 'r4', { style: 'dashed' })],
      },
    },
    {
      short: 'Add / remove',
      beat: 'technique',
      title: 'push, pop, shift, unshift, splice — in place',
      body: [
        '`push` adds to the end and `pop` removes the last item. `unshift` and `shift` do the same at the start. `splice(i, n)` removes `n` items from index `i`.',
        'All of them **[[mutate]]** the array: they change it in place, and everyone who holds that array sees the change. In React state you will want versions that return a new array instead.',
      ],
      code: { file: 'cart.js', lang: 'js', code: `cart.push('tape');   // ['pen', 'pad', 'ink', 'tape']\ncart.pop();          // removes 'tape'\ncart.unshift('cap'); // ['cap', 'pen', 'pad', 'ink']\ncart.shift();        // removes 'cap'\ncart.splice(1, 1);   // removes 'pad' → ['pen', 'ink']`, hl: [1, 5] },
      scene: {
        nodes: {
          c: arr('c', 'cart (after push)', [['[0] pen'], ['[1] pad'], ['[2] ink'], ['[3] tape', 'ok', 'ok']]),
          push: chip(200, 300, 'push → end', { tone: 'ok' }),
          pop: chip(400, 300, 'pop ← end', { tone: 'danger' }),
          uns: chip(600, 300, 'unshift → start', { tone: 'ok' }),
          sh: chip(800, 300, 'shift ← start', { tone: 'danger' }),
          mut: chip(500, 420, 'all change the array in place', { tone: 'warn', icon: 'bolt' }),
        },
        links: [link('push', 'c', { tone: 'ok' }), link('pop', 'c'), link('uns', 'c', { tone: 'ok' }), link('sh', 'c')],
      },
    },
    {
      short: 'map',
      beat: 'technique',
      title: 'map: transform every item into a new array',
      body: [
        '`map(fn)` calls `fn` on every item and collects the results into a **new** array of the same length. The original is untouched.',
        'It is the method you will use most: prices with tax, names in capitals, and in React, an array of data into an array of list items.',
      ],
      code: { file: 'map.js', lang: 'js', code: `const prices = [3, 5, 7];\nconst doubled = prices.map((p) => p * 2);\n// doubled: [6, 10, 14]   prices: [3, 5, 7]`, hl: [2] },
      scene: { ...pipe(arr('s', 'prices', nums.map((n) => [String(n)] as [string])), 'map((p) => p * 2)', 'one result per item', arr('o', 'doubled  (new array)', nums.map((n) => [String(n * 2), 'ok', 'ok'] as [string, St, Tone]), 470)), flows: [flow(['src', 'op', 'out'], { kind: 'data', label: ['3', '6'], every: 3.6 })] },
    },
    {
      short: 'filter / find',
      beat: 'technique',
      title: 'filter keeps some, find returns one',
      body: [
        '`filter(fn)` keeps the items for which `fn` returns a truthy value, in a **new** array (maybe shorter, maybe empty). `find(fn)` returns the **first** matching item itself — or `undefined` if none matches.',
        'Pick by what you need back: a list → `filter`, one item → `find`, just yes/no → `some`.',
      ],
      code: { file: 'filter.js', lang: 'js', code: `const products = [\n  { name: 'pen', inStock: true },\n  { name: 'pad', inStock: false },\n  { name: 'ink', inStock: true },\n];\nproducts.filter((p) => p.inStock); // pen, ink\nproducts.find((p) => p.name === 'pad'); // the pad object`, hl: [6, 7] },
      scene: pipe(arr('s', 'products', [['pen ✓'], ['pad ✗', 'dim'], ['ink ✓']]), 'filter((p) => p.inStock)', 'keeps the in-stock items', arr('o', 'in stock  (new array)', [['pen ✓', 'ok', 'ok'], ['ink ✓', 'ok', 'ok']], 470)),
    },
    {
      short: 'reduce',
      beat: 'technique',
      title: 'reduce: many values into one',
      body: [
        '`reduce((acc, item) => …, start)` walks the array carrying an **accumulator**. Each round returns the new accumulator; the last one is the result. Totals, counts and “group by” are all reduces.',
        'Always pass the starting value (`0` here). Without it, `reduce` uses the first item — and throws on an empty array.',
      ],
      check: {
        q: '`[3, 5, 7].reduce((sum, n) => sum + n, 0)` — what is `sum` after the second round?',
        options: ['5', '8', '15', '0'],
        answer: 1,
        explain: 'Round 1: 0 + 3 = 3. Round 2: 3 + 5 = 8. Round 3: 8 + 7 = 15 — the final result.',
      },
      code: { file: 'reduce.js', lang: 'js', code: `const total = [3, 5, 7].reduce(\n  (sum, n) => sum + n,\n  0, // start value\n);\n// total: 15`, hl: [2, 3] },
      detail: [
        h('Trace it'),
        walk(['start', '`sum = 0` (the start value).'], ['round 1', '`n = 3`: returns `0 + 3` → `sum = 3`.'], ['round 2', '`n = 5`: returns `3 + 5` → `sum = 8`.'], ['round 3', '`n = 7`: returns `8 + 7` → `15`, the result.']),
        callout('tip', 'If a `reduce` is hard to read, a `for…of` loop with a running total is perfectly fine — clarity beats cleverness.'),
        keys('The callback returns the next accumulator.', 'Always give a start value.'),
      ],
      scene: {
        nodes: {
          src: arr('s', 'numbers', [['3', 'ok', 'ok'], ['5', 'active'], ['7']]),
          op: box(300, 330, 'reduce((sum, n) => sum + n, 0)', { tone: 'client', w: 360 }),
          acc: stack(780, 330, 'sum, round by round', [item('a0', 'start: 0', { tone: 'neutral' }), item('a1', '0 + 3 = 3', { tone: 'data' }), item('a2', '3 + 5 = 8', { tone: 'data', state: 'active' })], { w: 240, h: 230, from: 'top', mono: true, tone: 'data' }),
        },
        links: [link('src', 'op'), link('op', 'acc', { tone: 'data' })],
      },
    },
    {
      short: 'Mutate?',
      beat: 'problem',
      title: 'Some methods change the original — know which',
      body: [
        '`map`, `filter`, `slice` and `concat` return new arrays. But `sort`, `reverse`, `push` and `splice` change the original — easy to forget with `sort`, which looks like it “returns the sorted list”.',
        '`sort()` also compares as **strings** by default, so `[10, 9, 1].sort()` gives `[1, 10, 9]`. Pass a compare function, and use `toSorted()` (in every modern browser since 2023) when you need a new array.',
      ],
      code: { file: 'sort.js', lang: 'js', code: `const scores = [10, 9, 1];\nscores.sort();               // [1, 10, 9] ❌ as strings\nscores.sort((a, b) => a - b); // [1, 9, 10], scores changed\nconst sorted = scores.toSorted((a, b) => b - a); // new array`, err: [2], hl: [4] },
      detail: [
        table(['Returns a new array', 'Changes the original'], ['`map`, `filter`, `slice`', '`push`, `pop`, `shift`, `unshift`'], ['`concat`, `toSorted`', '`sort`, `reverse`, `splice`'], ['`toReversed`, `with`', '`fill`, `copyWithin`']),
        keys('Know whether a method mutates before using it on shared data.', 'Give `sort` a compare function for numbers: `(a, b) => a - b`.'),
      ],
      scene: {
        nodes: {
          src: arr('s', 'scores', [['10'], ['9'], ['1']]),
          bad: box(270, 310, 'scores.sort()', { sub: 'compares as text', tone: 'danger', w: 240, state: 'error' }),
          badOut: arr('b', 'scores — changed!', [['1', 'error', 'danger'], ['10', 'error', 'danger'], ['9', 'error', 'danger']], 470, { x: 270, w: 300 }),
          good: box(740, 310, 'toSorted((a, b) => a - b)', { sub: 'new array, by number', tone: 'ok', w: 300 }),
          goodOut: arr('g', 'sorted (new)', [['1', 'ok', 'ok'], ['9', 'ok', 'ok'], ['10', 'ok', 'ok']], 470, { x: 740, w: 300 }),
        },
        links: [link('src', 'bad', { state: 'error' }), link('bad', 'badOut', { state: 'error' }), link('src', 'good', { tone: 'ok' }), link('good', 'goodOut', { tone: 'ok' })],
      },
    },
    {
      short: 'Ask',
      beat: 'technique',
      title: 'Ask questions: includes, some, every, indexOf',
      body: [
        '`includes(x)` — is it in there? `some(fn)` — does any item pass? `every(fn)` — do all pass? `indexOf(x)` — where is it (`-1` if missing)? `slice(a, b)` copies part of the array.',
        'These read like the question you are asking, which makes the code easier to review than a hand-written loop.',
      ],
      code: { file: 'ask.js', lang: 'js', code: `cart.includes('ink');               // true\nscores.some((s) => s < 50);         // any failing?\nscores.every((s) => s >= 50);       // all passing?\ncart.indexOf('pad');                // 1 (or -1)\ncart.slice(0, 2);                   // ['pen', 'pad']`, hl: [1, 2, 3] },
      scene: {
        nodes: {
          c: cart(),
          r1: chip(290, 280, "includes('ink') → true", { tone: 'ok' }),
          r2: chip(720, 280, "indexOf('pad') → 1", { tone: 'data' }),
          r3: chip(290, 390, 'some(fn) → any match?', { tone: 'data' }),
          r4: chip(720, 390, 'every(fn) → all match?', { tone: 'data' }),
          r5: chip(500, 490, "slice(0, 2) → ['pen', 'pad']", { tone: 'ok' }),
        },
        links: [link('c', 'r1'), link('c', 'r2'), link('c', 'r5', { tone: 'ok' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: total of what’s in stock',
      body: ['Write `stockValue(items)`: keep only the items with `inStock: true`, and add up `price × qty` for them. `filter` then `reduce` is one way; a `for…of` loop is another.'],
      practice: practice(
        'Return the sum of price * qty for items where inStock is true.',
        `function stockValue(items) {\n  // filter, then reduce (or loop)\n}\n\nconsole.log(stockValue([\n  { price: 2, qty: 3, inStock: true },\n  { price: 5, qty: 1, inStock: false },\n])); // 6`,
        `function stockValue(items) {\n  return items\n    .filter((i) => i.inStock)\n    .reduce((sum, i) => sum + i.price * i.qty, 0);\n}`,
        [
          { label: 'counts only in-stock items', run: 'stockValue([{ price: 2, qty: 3, inStock: true }, { price: 5, qty: 1, inStock: false }]) === 6' },
          { label: 'adds several items', run: 'stockValue([{ price: 1, qty: 1, inStock: true }, { price: 4, qty: 2, inStock: true }]) === 9' },
          { label: 'empty list → 0', run: 'stockValue([]) === 0' },
          { label: 'does not change the input', run: '(() => { const a = [{ price: 1, qty: 1, inStock: false }]; stockValue(a); return a.length === 1; })()' },
        ],
        ['items.filter((i) => i.inStock) keeps the in-stock ones.', 'Then .reduce((sum, i) => sum + i.price * i.qty, 0).', 'Remember the 0 start value so an empty list works.'],
      ),
      scene: pipe(arr('s', 'items', [['pen 2×3 ✓'], ['pad 5×1 ✗', 'dim'], ['ink 4×2 ✓']]), 'filter → reduce', 'price × qty, in stock only', arr('o', 'stock value', [['6 + 8 = 14', 'ok', 'ok']], 470)),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Arrays',
      body: [
        'Arrays are ordered and count from {warn:0}: `arr[i]`, `length`, `at(-1)`. `push`, `pop`, `shift`, `unshift`, `splice`, `sort` and `reverse` {danger:change the array in place}.',
        '{ok:map} transforms every item, {ok:filter} keeps some, `find` returns one, and `reduce` combines them into a single value — all without touching the original. Ask questions with `includes`, `some` and `every`, and sort numbers with a compare function or `toSorted`.',
      ],
      scene: { nodes: { c: cart() } },
    },
  ],
});
