import { box, callout, chip, code, defineLesson, flow, h, item, keys, link, practice, queue, stack, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: inputs on the left → the function in the middle → the output on the right ---------- */
const machine = (fn: string, ins: string[], out: string, o: { fnState?: NodeSpec['state']; outState?: NodeSpec['state']; outTone?: NodeSpec['tone']; sub?: string } = {}) => {
  const nodes: Record<string, NodeSpec> = {
    fn: box(500, 300, fn, { sub: o.sub ?? 'function', tone: 'warn', icon: 'code', w: Math.max(300, Math.round(110 + 8.4 * fn.length)), state: o.fnState }),
    out: chip(850, 300, out, { tone: o.outTone ?? 'ok', state: o.outState }),
  };
  ins.forEach((t, i) => (nodes[`in${i}`] = chip(160, 300 + (i - (ins.length - 1) / 2) * 90, t, { tone: 'data' })));
  const links = [...ins.map((_, i) => link(`in${i}`, 'fn', { tone: 'data' })), link('fn', 'out', { tone: o.outTone ?? 'ok', state: o.outState === 'error' ? ('error' as const) : undefined })];
  return { nodes, links };
};
const discount = machine('applyDiscount(price, percent)', ['price = 100', 'percent = 20'], '80', { sub: 'price − price × percent / 100' });

export default defineLesson({
  goals: [
    { text: 'Declare and call a function', step: 2 },
    { text: 'Return a value (and what happens if you don’t)', step: 3 },
    { text: 'Arrow functions and default parameters', step: 4 },
    { text: 'Pass functions around as values', step: 6 },
    { text: 'What makes a function pure', step: 8 },
  ],
  steps: [
    {
      short: 'Recipe',
      beat: 'setup',
      title: 'A function is a named recipe',
      body: [
        'A function packages a piece of work under a name. You write it **once**, then run it — *call* it — as often as you like, with different inputs.',
        'Think of a machine: inputs go in, it does its work, and one result comes out. `applyDiscount(100, 20)` takes a price and a percentage and gives back `80`.',
      ],
      code: { file: 'shop.js', lang: 'js', code: `function applyDiscount(price, percent) {\n  return price - (price * percent) / 100;\n}\n\napplyDiscount(100, 20); // 80\napplyDiscount(50, 10);  // 45`, hl: [1, 5] },
      scene: { ...discount, flows: [flow(['in0', 'fn', 'out'], { kind: 'data', label: ['100', '80'], every: 4 })] },
    },
    {
      short: 'Declare & call',
      beat: 'technique',
      title: 'Parameters in the definition, arguments in the call',
      body: [
        'The names in the definition — `price`, `percent` — are [[parameter|parameters]]: placeholders. The values in a call — `100`, `20` — are **arguments**. Calling the function fills each parameter with its argument, in order.',
        'Inside, parameters are ordinary variables that exist only during that call. Each call gets fresh ones.',
      ],
      code: { file: 'shop.js', lang: 'js', code: `function applyDiscount(price, percent) { … }\n//                     ↑ parameters\n\napplyDiscount(100, 20);\n//            ↑ arguments: price = 100, percent = 20`, hl: [1, 4] },
      scene: { ...discount, nodes: { ...discount.nodes, fn: { ...discount.nodes.fn, state: 'active' } }, flows: [flow(['in0', 'fn'], { kind: 'req', label: 'price = 100', every: 3.6 }), flow(['in1', 'fn'], { kind: 'req', label: 'percent = 20', every: 3.6, offset: 0.4 })] },
    },
    {
      short: 'return',
      beat: 'problem',
      title: 'No return, no result',
      body: [
        '`return` hands a value back to the caller and **ends** the function. Forget it and the function still runs — but gives back `undefined`.',
        'This is the classic first bug: the maths is right, the console shows the right number inside the function, and the caller still gets `undefined`.',
      ],
      check: {
        q: 'Given `function double(n) { n * 2; }`, what does `const total = double(4);` store in `total`?',
        options: ['8', '4', 'undefined', 'It throws an error'],
        answer: 2,
        explain: '`n * 2` is calculated and thrown away. Without `return`, a function gives back `undefined`.',
      },
      code: { file: 'double.js', lang: 'js', code: `function double(n) {\n  n * 2;          // computed… and lost\n}\ndouble(4);        // undefined ❌\n\nfunction double2(n) {\n  return n * 2;\n}\ndouble2(4);       // 8 ✅`, err: [2, 4], hl: [7] },
      scene: machine('double(n)', ['n = 4'], 'undefined', { sub: 'n * 2   (no return)', outTone: 'danger', outState: 'error', fnState: 'error' }),
    },
    {
      short: 'Arrows',
      beat: 'technique',
      title: 'Three ways to write a function',
      body: [
        'A **declaration** (`function add(a, b) { … }`) is the classic form. A **function expression** stores a function in a variable. An [[arrow-function|arrow function]] is the short modern form: `(a, b) => a + b`.',
        'With a single expression, an arrow returns it automatically — no braces, no `return`. Add braces and you need `return` again.',
      ],
      code: { file: 'forms.js', lang: 'js', code: `function add(a, b) { return a + b; }      // declaration\nconst add2 = function (a, b) { return a + b; }; // expression\nconst add3 = (a, b) => a + b;             // arrow\nconst add4 = (a, b) => { return a + b; }; // arrow + braces`, hl: [3] },
      detail: [
        table(['Form', 'Hoisted?', 'Own `this`?', 'Use for'], ['declaration', 'yes', 'yes', 'named helpers'], ['expression', 'no', 'yes', 'rare today'], ['arrow', 'no', 'no', 'callbacks, short helpers']),
        callout('mistake', '`const make = () => { name: \'Ada\' };` returns `undefined`: the braces are read as a function body. To return an object, wrap it in parentheses: `() => ({ name: \'Ada\' })`.'),
        keys('Arrow functions with one expression return it automatically.', 'With braces, write `return`.', 'Hoisting and `this` are explained in their own lessons.'),
      ],
      scene: {
        nodes: {
          src: code(500, 290, `function add(a, b) {\n  return a + b;\n}\n\nconst add = (a, b) => a + b;`, { file: 'forms.js', w: 380, tone: 'warn', hl: [5] }),
          same: chip(500, 470, 'same result: add(2, 3) → 5', { tone: 'ok' }),
        },
        links: [link('src', 'same', { tone: 'ok' })],
      },
    },
    {
      short: 'Defaults',
      beat: 'technique',
      title: 'Default parameters fill the gaps',
      body: [
        'Call a function with fewer arguments than parameters and the missing ones are `undefined`. A **default** gives them a value instead: `function applyDiscount(price, percent = 10)`.',
        'Defaults only kick in for missing (`undefined`) arguments — passing `0` keeps the `0`.',
      ],
      code: { file: 'shop.js', lang: 'js', code: `function applyDiscount(price, percent = 10) {\n  return price - (price * percent) / 100;\n}\napplyDiscount(100);     // 90 — percent defaulted to 10\napplyDiscount(100, 0);  // 100 — 0 is kept`, hl: [1, 4] },
      scene: machine('applyDiscount(price, percent = 10)', ['price = 100', 'percent: (missing) → 10'], '90', { sub: 'default fills the gap', fnState: 'active' }),
    },
    {
      short: 'Callbacks',
      beat: 'technique',
      title: 'Functions are values: pass them around',
      body: [
        'A function is a value, like a number. You can store it in a variable and **pass it to another function**, which calls it later. The passed-in function is a [[callback]].',
        'You will do this constantly: `addEventListener(\'click\', handleClick)`, `setTimeout(save, 1000)`, `prices.map(addTax)`. Functions that take functions are called [[higher-order-function|higher-order functions]].',
      ],
      code: { file: 'callbacks.js', lang: 'js', code: `const addTax = (price) => price * 1.2;\n\n[10, 20, 30].map(addTax);       // [12, 24, 36]\nbutton.addEventListener('click', save); // save, not save()\nsetTimeout(() => console.log('later'), 1000);`, hl: [3, 4] },
      detail: [
        callout('mistake', '`addEventListener(\'click\', save())` calls `save` immediately and passes its **result**. Pass the function itself: `save` — or wrap it, `() => save(id)`, when it needs arguments.'),
        keys('Functions can be stored, passed and returned like any value.', 'Pass `fn`, not `fn()`, when someone else should call it later.'),
      ],
      scene: {
        nodes: {
          arr: queue(160, 300, 'prices', [item('a', '10'), item('b', '20'), item('c', '30')], { w: 230, tone: 'data', mono: true }),
          cb: chip(500, 160, 'addTax  (a function)', { tone: 'warn', icon: 'code' }),
          map: box(500, 300, 'map(addTax)', { sub: 'calls addTax on each', tone: 'client', w: 240 }),
          out: queue(850, 300, 'result', [item('x', '12', { tone: 'ok' }), item('y', '24', { tone: 'ok' }), item('z', '36', { tone: 'ok' })], { w: 230, tone: 'ok', mono: true }),
        },
        links: [link('cb', 'map', { tone: 'warn', label: 'passed in' }), link('arr', 'map'), link('map', 'out', { tone: 'ok' })],
        flows: [flow(['arr', 'map', 'out'], { kind: 'data', label: ['10', '12'], every: 3.6 })],
      },
    },
    {
      short: 'Call stack',
      beat: 'technique',
      title: 'Calls stack up, returns unwind',
      body: [
        'When one function calls another, JavaScript pauses the first, runs the second, and comes back with its result. It keeps track on the [[call-stack|call stack]]: each call is pushed on top, and each `return` pops it off.',
        'This is also what an error’s “stack trace” shows: the pile of calls that led to the line that failed.',
      ],
      code: { file: 'checkout.js', lang: 'js', code: `function checkout(cart) {\n  const sum = total(cart);   // pauses checkout\n  return sum + shipping(sum);\n}\nfunction total(cart) {\n  return cart.reduce((s, i) => s + i.price, 0);\n}`, hl: [2] },
      detail: [
        h('Trace it'),
        walk(['L1', '`checkout(cart)` is called: pushed onto the stack.'], ['L2', 'It calls `total(cart)`: pushed on top. `checkout` waits.'], ['L6', '`total` returns the sum and is popped. `checkout` continues with the value.'], ['L3', '`shipping` is pushed, returns, popped. Then `checkout` returns and the stack is empty.']),
        keys('Each call is pushed on the stack; each return pops it.', 'A stack trace is a snapshot of this pile when an error happened.'),
      ],
      scene: {
        nodes: {
          st: stack(320, 300, 'Call stack', [item('main', 'main script', { tone: 'neutral', state: 'dim' }), item('co', 'checkout(cart)', { tone: 'client' }), item('tot', 'total(cart)', { tone: 'warn', state: 'active' })], { w: 260, h: 300, tone: 'client', icon: 'layers', mono: true }),
          ret: chip(720, 220, 'total returns 120 → popped', { tone: 'ok' }),
          wait: chip(720, 360, 'checkout waits, then continues', { tone: 'neutral' }),
        },
        links: [link('st', 'ret', { tone: 'ok' }), link('st', 'wait', { style: 'dashed' })],
      },
    },
    {
      short: 'Pure',
      beat: 'insight',
      title: 'Pure functions are the easy ones',
      body: [
        'A [[pure]] function only uses its inputs and only gives back a result: same inputs, same output, nothing else changed. `applyDiscount` is pure.',
        'An impure function also reaches outside — changes a global, writes to the page, saves to a database. Those effects are often the point, but keep them few and obvious: pure functions are trivial to test and to reuse, and React components are expected to be pure.',
      ],
      code: { file: 'pure.js', lang: 'js', code: `// pure: depends only on its inputs\nconst withTax = (price) => price * 1.2;\n\n// impure: changes something outside\nlet total = 0;\nfunction addToTotal(price) {\n  total += price;\n}`, hl: [2], err: [7] },
      scene: {
        nodes: {
          pure: box(290, 230, 'withTax(price)', { sub: 'same input → same output', tone: 'ok', w: 260 }),
          pin: chip(290, 380, 'withTax(10) → 12, always', { tone: 'ok' }),
          imp: box(720, 230, 'addToTotal(price)', { sub: 'changes total outside', tone: 'danger', w: 260 }),
          glob: chip(720, 380, 'total: 0 → 10 → 20 …', { tone: 'danger' }),
        },
        links: [link('pure', 'pin', { tone: 'ok' }), link('imp', 'glob', { state: 'error' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: a discount with a default',
      body: ['Write `applyDiscount(price, percent)` so that `percent` defaults to 10 when it isn’t passed, and the function returns the discounted price.'],
      practice: practice(
        'Return price minus percent% of price. percent defaults to 10.',
        `function applyDiscount(price, percent) {\n  // your code here\n}\n\nconsole.log(applyDiscount(100));     // 90\nconsole.log(applyDiscount(100, 20)); // 80`,
        `function applyDiscount(price, percent = 10) {\n  return price - (price * percent) / 100;\n}`,
        [
          { label: 'applyDiscount(100, 20) → 80', run: 'applyDiscount(100, 20) === 80' },
          { label: 'applyDiscount(100) → 90 (default 10%)', run: 'applyDiscount(100) === 90' },
          { label: 'applyDiscount(50, 0) → 50 (0 is kept)', run: 'applyDiscount(50, 0) === 50' },
        ],
        ['Give the parameter a default: percent = 10.', 'return price - (price * percent) / 100;'],
      ),
      scene: discount,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Functions',
      body: [
        'A function names a piece of work. {data:Arguments} fill its {warn:parameters}; `return` hands back the result — without it you get `undefined`. Arrow functions are the short form, and defaults fill missing arguments.',
        'Functions are values: pass them as callbacks (`fn`, not `fn()`). Calls stack up and unwind on the call stack, and {ok:pure} functions — inputs in, result out, nothing else touched — are the easiest to test and reuse.',
      ],
      scene: discount,
    },
  ],
});
