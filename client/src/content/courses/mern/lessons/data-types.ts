import { callout, chip, defineLesson, doc, field, h, keys, link, p, practice, table, zone } from '@/content/dsl';
import type { LinkSpec, NodeSpec, Tone } from '@/engine/types';

/* ---------- layout: an expression on the left, what it gives on the right ---------- */
const L = 290;
const R = 720;
type Row = [string, string, Tone?, ('error' | 'ok' | 'active')?];
/** Rows of "expression → result" chips, evenly spaced from y0. */
function rows(list: Row[], y0 = 150, gap = 78): { nodes: Record<string, NodeSpec>; links: LinkSpec[] } {
  const nodes: Record<string, NodeSpec> = {};
  const links: LinkSpec[] = [];
  list.forEach(([expr, res, tone = 'data', state], i) => {
    const y = y0 + i * gap;
    nodes[`e${i}`] = chip(L, y, expr, { tone: 'warn' });
    nodes[`r${i}`] = chip(R, y, res, { tone, state });
    links.push(link(`e${i}`, `r${i}`, { tone, state: state === 'error' ? 'error' : undefined }));
  });
  return { nodes, links };
}

const kinds = {
  pz: zone(290, 300, 470, 500, 'Primitives · one plain value', { tone: 'warn' }),
  oz: zone(760, 300, 380, 500, 'Objects · many values', { tone: 'data' }),
  s: chip(290, 140, "'Ada'  ·  string", { tone: 'warn' }),
  n: chip(290, 210, '42  ·  number', { tone: 'warn' }),
  b: chip(290, 280, 'true  ·  boolean', { tone: 'warn' }),
  u: chip(290, 350, 'undefined', { tone: 'neutral' }),
  nl: chip(290, 420, 'null', { tone: 'neutral' }),
  more: chip(290, 490, 'bigint · symbol (rare)', { tone: 'neutral', state: 'dim' }),
  obj: doc(760, 220, 'object', [field('name', "'Ada'"), field('age', '36')], { w: 250 }),
  arr: chip(760, 400, '[1, 2, 3]  ·  array', { tone: 'data' }),
};

export default defineLesson({
  goals: [
    { text: 'The kinds of values JavaScript has', step: 1 },
    { text: 'Strings and numbers, and their quirks', step: 2 },
    { text: 'null vs undefined', step: 5 },
    { text: 'Check a type with typeof', step: 6 },
    { text: 'Spot type coercion', step: 7 },
  ],
  steps: [
    {
      short: 'Kinds',
      beat: 'setup',
      title: 'Every value has a type',
      body: [
        'Each value in JavaScript is of one **type**. Most are [[primitive|primitives]] — one plain value: text (**string**), a **number**, `true`/`false` (**boolean**), and the two “nothing” values `undefined` and `null`.',
        'Everything else is an **object**: a value that groups many values, like `{ name: "Ada", age: 36 }`. Arrays and functions are objects too.',
      ],
      code: { file: 'types.js', lang: 'js', code: `const name = 'Ada';        // string\nconst age = 36;            // number\nconst isAdmin = false;     // boolean\nlet nickname;              // undefined\nconst middleName = null;   // null\nconst user = { name, age };  // object\nconst tags = ['a', 'b'];   // array (an object)`, hl: [1, 2, 3] },
      scene: { nodes: kinds },
    },
    {
      short: 'Strings',
      beat: 'technique',
      title: 'Strings: text, in quotes',
      body: [
        'A string is text in quotes: `\'single\'`, `"double"` or `` `backticks` ``. Backticks make a [[template-literal|template literal]] that drops values in with `${…}`.',
        'Strings never change in place. `name.toUpperCase()` gives you a **new** string; `name` itself is still `\'Ada\'`. Every string method works this way.',
      ],
      code: { file: 'strings.js', lang: 'js', code: "const name = 'Ada';\nname.length;           // 3\nname.toUpperCase();    // 'ADA' — a new string\nname;                  // still 'Ada'\n`Hi, ${name}!`;        // 'Hi, Ada!'\n'a,b,c'.split(',');    // ['a', 'b', 'c']", hl: [3, 4] },
      scene: rows([
        ["name = 'Ada'", 'string, length 3'],
        ['name.toUpperCase()', "'ADA' (a new string)", 'ok', 'ok'],
        ['name  (afterwards)', "'Ada' — unchanged"],
        ['`Hi, ${name}!`', "'Hi, Ada!'"],
      ]),
    },
    {
      short: 'Numbers',
      beat: 'technique',
      title: 'Numbers: one type for all of them',
      body: [
        'JavaScript has one number type for whole numbers and decimals. Decimals are stored in binary, so `0.1 + 0.2` is `0.30000000000000004` — round before you show money, or count in cents.',
        'A calculation that makes no sense gives [[nan|NaN]] (“not a number”), and dividing by zero gives `Infinity`. Neither throws an error, so they slip through quietly.',
      ],
      code: { file: 'numbers.js', lang: 'js', code: "0.1 + 0.2;            // 0.30000000000000004\n(0.1 + 0.2).toFixed(2); // '0.30'\nNumber('42');         // 42\nNumber('abc');        // NaN\nNumber.isNaN(NaN);    // true\n10 / 0;               // Infinity", hl: [1, 4] },
      scene: rows([
        ['0.1 + 0.2', '0.30000000000000004', 'warn'],
        ["Number('42')", '42'],
        ["Number('abc')", 'NaN — not a number', 'danger', 'error'],
        ['10 / 0', 'Infinity', 'warn'],
      ]),
    },
    {
      short: 'Booleans',
      beat: 'technique',
      title: 'Booleans: the answers to yes/no questions',
      body: [
        'A boolean is `true` or `false`. You rarely type them — they come from **comparisons**: `age >= 18`, `name === \'Ada\'`, `cart.length > 0`.',
        'Booleans are what `if` statements and loops run on, so the next lesson is all about them.',
      ],
      code: { file: 'booleans.js', lang: 'js', code: "const age = 20;\nage >= 18;          // true\nage === 21;         // false\n'Ada' !== 'Grace';  // true\nconst canVote = age >= 18;", hl: [5] },
      scene: rows([
        ['age >= 18', 'true', 'ok', 'ok'],
        ['age === 21', 'false', 'danger'],
        ["'Ada' !== 'Grace'", 'true', 'ok', 'ok'],
      ]),
    },
    {
      short: 'null vs undefined',
      beat: 'problem',
      title: 'Two kinds of “nothing”: undefined and null',
      body: [
        '`undefined` means **never given a value**: a `let` you didn’t set, a property that doesn’t exist, a function that returns nothing. JavaScript produces it for you.',
        '`null` means **empty on purpose**: you set it to say “no value here”. Reading a property *of* either one throws: `user.address.city` fails when `address` is `undefined`.',
      ],
      code: { file: 'nothing.js', lang: 'js', code: "const user = { name: 'Ada', middleName: null };\nuser.middleName;     // null — empty on purpose\nuser.age;            // undefined — no such property\nuser.address.city;   // ❌ TypeError: Cannot read\n                     //    properties of undefined", hl: [2, 3], err: [4] },
      detail: [
        h('Which one to use'),
        table(['', '`undefined`', '`null`'], ['Means', 'not set (yet)', 'empty on purpose'], ['Who sets it', 'JavaScript', 'you'], ['typeof', "`'undefined'`", "`'object'` (an old bug)"]),
        p('Use `null` when **you** want to say “nothing”, and let JavaScript use `undefined`. To check for either at once, write `value == null` — the one place a double `==` is handy — or use `??` and `?.`, which you will meet in Modern JavaScript.'),
        keys('`undefined`: not set. `null`: set to empty.', 'Reading a property of either throws a TypeError.'),
      ],
      scene: {
        nodes: {
          user: doc(290, 260, 'user', [field('name', "'Ada'"), field('middleName', 'null', { hl: true })], { w: 260 }),
          r1: chip(720, 170, 'user.middleName → null', { tone: 'neutral' }),
          r2: chip(720, 260, 'user.age → undefined', { tone: 'neutral' }),
          r3: chip(720, 350, 'user.address.city → TypeError', { tone: 'danger', state: 'error' }),
        },
        links: [link('user', 'r1'), link('user', 'r2'), link('user', 'r3', { state: 'error' })],
      },
    },
    {
      short: 'typeof',
      beat: 'technique',
      title: 'Ask a value its type with typeof',
      body: [
        '`typeof value` returns the type as a string: `\'string\'`, `\'number\'`, `\'boolean\'`, `\'undefined\'`, `\'object\'`, `\'function\'`.',
        'Two answers surprise everyone: arrays say `\'object\'` (use `Array.isArray`), and `null` says `\'object\'` too — a bug from 1995 that can never be fixed without breaking old websites.',
      ],
      check: {
        q: 'What does `typeof null` return?',
        options: ["'null'", "'undefined'", "'object'", 'It throws an error'],
        answer: 2,
        explain: "`typeof null` is `'object'` — a mistake from JavaScript’s first version that was kept for compatibility. Check for null with `value === null`.",
      },
      code: { file: 'typeof.js', lang: 'js', code: "typeof 'Ada';       // 'string'\ntypeof 42;          // 'number'\ntypeof undefined;   // 'undefined'\ntypeof [1, 2];      // 'object'  ← use Array.isArray\ntypeof null;        // 'object'  ← famous bug\nArray.isArray([1]); // true", hl: [4, 5] },
      scene: rows(
        [
          ["typeof 'Ada'", "'string'"],
          ['typeof 42', "'number'"],
          ['typeof [1, 2]', "'object' (use Array.isArray)", 'warn'],
          ['typeof null', "'object' (a bug)", 'danger', 'error'],
        ],
        150,
        80,
      ),
    },
    {
      short: 'Coercion',
      beat: 'problem',
      title: 'When types mix, JavaScript converts — quietly',
      body: [
        'Mix types in one operation and JavaScript converts one of them to make it work: [[coercion|type coercion]]. `+` prefers strings, so `\'5\' + 1` is `\'51\'`. The other maths operators prefer numbers, so `\'5\' - 1` is `4`.',
        'This bites hardest with form inputs: whatever the user types arrives as a **string**. Convert it yourself with `Number(…)` before doing maths.',
      ],
      code: { file: 'cart.js', lang: 'js', code: "const qty = input.value;   // '2' — always a string\nqty + 1;                   // '21' ❌\nNumber(qty) + 1;           // 3  ✅\n'5' - 1;                   // 4\n'5' * '2';                 // 10", err: [2], hl: [3] },
      detail: [
        callout('mistake', 'Adding up prices read from inputs with `+` builds a long string (“1020” instead of 30). Convert with `Number()` once, as soon as you read the input, and keep numbers as numbers from then on.'),
        callout('tip', 'TypeScript catches many of these mix-ups before the code runs: it would flag `qty + 1` when `qty` is a string and the result is used as a number.'),
        keys('`+` with a string joins text; other operators turn strings into numbers.', 'Input values are strings: convert them with `Number()`.'),
      ],
      scene: rows([
        ["'5' + 1", "'51'  (joined as text)", 'danger', 'error'],
        ["'5' - 1", '4  (converted to number)', 'warn'],
        ["'5' * '2'", '10', 'warn'],
        ["Number('5') + 1", '6  ✓', 'ok', 'ok'],
      ]),
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: a better typeof',
      body: [
        'Write `describe(value)`, a `typeof` that tells the truth: it returns `\'null\'` for `null`, `\'array\'` for arrays, and the normal `typeof` answer for everything else.',
      ],
      practice: practice(
        "Return 'null' for null, 'array' for arrays, otherwise typeof value.",
        `function describe(value) {\n  // your code here\n}\n\nconsole.log(describe(null));    // 'null'\nconsole.log(describe([1, 2]));  // 'array'\nconsole.log(describe('hi'));    // 'string'`,
        `function describe(value) {\n  if (value === null) return 'null';\n  if (Array.isArray(value)) return 'array';\n  return typeof value;\n}`,
        [
          { label: "null → 'null'", run: "describe(null) === 'null'" },
          { label: "[1, 2] → 'array'", run: "describe([1, 2]) === 'array'" },
          { label: "'hi' → 'string', 3 → 'number'", run: "describe('hi') === 'string' && describe(3) === 'number'" },
          { label: "{} → 'object', undefined → 'undefined'", run: "describe({}) === 'object' && describe(undefined) === 'undefined'" },
        ],
        ['Check null first with value === null.', 'Array.isArray(value) is true only for arrays.', 'Otherwise return typeof value.'],
      ),
      scene: rows([
        ['describe(null)', "'null'", 'ok', 'ok'],
        ['describe([1, 2])', "'array'", 'ok', 'ok'],
        ["describe('hi')", "'string'"],
      ]),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Data types',
      body: [
        '{warn:Primitives} hold one value: string, number, boolean, `undefined`, `null`. {data:Objects} — including arrays — group many. `typeof` tells them apart, except arrays and `null` (use `Array.isArray` and `=== null`).',
        'Watch the quirks: decimals are approximate, bad maths gives `NaN`, `undefined` means “not set” and `null` “empty on purpose”, and `+` with a string {danger:joins text} — convert inputs with `Number()`.',
      ],
      scene: { nodes: kinds },
    },
  ],
});
