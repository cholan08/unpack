import { box, callout, chip, defineLesson, doc, field, flow, keys, link, practice, table } from '@/content/dsl';
import type { Field, NodeSpec } from '@/engine/types';

/* ---------- layout: the object as a document on the left, what you do with it on the right ---------- */
const user = (fields: Field[] = [], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...doc(270, 290, 'user', [field('name', "'Ada'"), field('age', '36'), field('email', "'ada@mail.com'"), ...fields], { w: 290 }), ...o }) as NodeSpec;
const side = (items: [string, NodeSpec['tone']?, NodeSpec['state']?][], x = 720, y0 = 170, gap = 85) =>
  Object.fromEntries(items.map(([t, tone, state], i) => [`r${i}`, chip(x, y0 + i * gap, t, { tone: tone ?? 'data', state })]));
const sideLinks = (n: number, from = 'u') => Array.from({ length: n }, (_, i) => link(from, `r${i}`));

export default defineLesson({
  goals: [
    { text: 'Read and write properties', step: 2 },
    { text: 'Dot vs bracket notation', step: 3 },
    { text: 'Nested data and missing properties', step: 4 },
    { text: 'Methods and this', step: 6 },
    { text: 'Objects ↔ JSON', step: 8 },
  ],
  steps: [
    {
      short: 'Key–value',
      beat: 'setup',
      title: 'An object groups values under names',
      body: [
        'An array is good for a list of similar things. When values **describe one thing** — a user’s name, age and email — an object is better: each value gets a name, its **key**.',
        'Each key–value pair is a [[property]]. Objects are everywhere: a user from an API, a React component’s props, an Express `req`.',
      ],
      code: { file: 'user.js', lang: 'js', code: `const user = {\n  name: 'Ada',\n  age: 36,\n  email: 'ada@mail.com',\n};`, hl: [2, 3, 4] },
      scene: { nodes: { u: user(), k: chip(720, 230, 'key: name', { tone: 'warn' }), v: chip(720, 350, "value: 'Ada'", { tone: 'data' }) }, links: [link('u', 'k', { style: 'dashed' }), link('u', 'v', { style: 'dashed' })] },
    },
    {
      short: 'Read & write',
      beat: 'technique',
      title: 'Read, add, change and delete properties',
      body: [
        'Read with a dot: `user.name`. Assign to add or change: `user.age = 37`, `user.city = \'London\'`. Remove with `delete user.email`.',
        'Like arrays, a `const` object can still change inside: `const` only stops you pointing `user` at a different object.',
      ],
      code: { file: 'user.js', lang: 'js', code: `user.name;              // 'Ada'\nuser.age = 37;          // change\nuser.city = 'London';   // add\ndelete user.email;      // remove`, hl: [2, 3] },
      scene: {
        nodes: {
          u: doc(270, 290, 'user', [field('name', "'Ada'"), field('age', '37', { hl: true }), field('city', "'London'", { hl: true })], { w: 290, state: 'active' }),
          ...side([["user.name → 'Ada'"], ['user.age = 37', 'warn'], ["user.city = 'London'", 'ok'], ['delete user.email', 'danger']]),
        },
        links: sideLinks(4),
      },
    },
    {
      short: 'Brackets',
      beat: 'technique',
      title: 'Brackets when the key is in a variable',
      body: [
        'Dot notation needs the key written out. When the key comes from a variable — a column the user picked, a field name from a form — use **brackets**: `user[key]`.',
        'Brackets also allow keys that aren’t valid names, like `data[\'content-type\']`.',
      ],
      code: { file: 'sort.js', lang: 'js', code: `const key = 'age';\nuser.key;     // undefined — looks for a key called "key"\nuser[key];    // 36 — uses the variable's value\n\nheaders['content-type']; // dashes need brackets`, err: [2], hl: [3] },
      scene: {
        nodes: {
          u: user(),
          kv: chip(720, 170, "key = 'age'", { tone: 'warn' }),
          r0: chip(720, 300, 'user[key] → 36', { tone: 'ok', state: 'ok' }),
          r1: chip(720, 420, 'user.key → undefined', { tone: 'danger' }),
        },
        links: [link('kv', 'r0', { tone: 'warn' }), link('u', 'r0', { tone: 'ok' }), link('u', 'r1', { style: 'dashed' })],
      },
    },
    {
      short: 'Nested',
      beat: 'technique',
      title: 'Objects inside objects, arrays inside objects',
      body: [
        'Real data is nested: a user has an `address` object and a `tags` array. Chain the steps to reach in: `user.address.city`, `user.tags[0]`.',
        'This is exactly the shape of the JSON an API returns, and of a MongoDB document.',
      ],
      code: { file: 'user.js', lang: 'js', code: `const user = {\n  name: 'Ada',\n  address: { city: 'London', zip: 'N1' },\n  tags: ['admin', 'beta'],\n};\nuser.address.city;  // 'London'\nuser.tags[0];       // 'admin'`, hl: [6, 7] },
      scene: {
        nodes: {
          u: doc(270, 290, 'user', [field('name', "'Ada'"), field('address', '{'), field('city', "'London'", { indent: 1, hl: true }), field('zip', "'N1'", { indent: 1 }), field('', '}'), field('tags', "['admin', 'beta']")], { w: 300 }),
          ...side([["user.address.city → 'London'", 'ok'], ["user.tags[0] → 'admin'", 'data']], 730, 230, 140),
        },
        links: sideLinks(2),
      },
    },
    {
      short: 'Missing',
      beat: 'problem',
      title: 'A missing property is undefined — and reading past it throws',
      body: [
        'Reading a key that isn’t there gives `undefined`, silently — including typos like `user.adress`. Reading a property **of** that `undefined` throws: `TypeError: Cannot read properties of undefined (reading \'city\')`.',
        'It is the most common runtime error in JavaScript apps. When data may be missing (an API that sometimes leaves a field out), read it with [[optional-chaining|optional chaining]]: `user.address?.city`.',
      ],
      check: {
        q: '`const user = { name: "Ada" };` What does `user.address.city` do?',
        options: ['Returns undefined', 'Returns null', 'Throws a TypeError', 'Returns an empty string'],
        answer: 2,
        explain: '`user.address` is `undefined`, and reading `.city` of `undefined` throws. `user.address?.city` would return `undefined` instead.',
      },
      code: { file: 'profile.js', lang: 'js', code: `const user = { name: 'Ada' };\nuser.address;          // undefined\nuser.address.city;     // ❌ TypeError\nuser.address?.city;    // undefined ✅`, err: [3], hl: [4] },
      scene: {
        nodes: {
          u: doc(270, 290, 'user', [field('name', "'Ada'")], { w: 290 }),
          ...side([['user.address → undefined', 'neutral'], ['user.address.city → TypeError', 'danger', 'error'], ['user.address?.city → undefined', 'ok', 'ok']], 730),
        },
        links: [link('u', 'r0', { style: 'dashed' }), link('u', 'r1', { state: 'error' }), link('u', 'r2', { tone: 'ok' })],
      },
    },
    {
      short: 'Methods & this',
      beat: 'technique',
      title: 'Methods: functions that belong to an object',
      body: [
        'A property can hold a function — then it is a **method**: `user.greet()`. Inside a method, [[this-keyword|`this`]] is the object it was called on, so `greet` can read `this.name`.',
        '`this` is decided by **how** you call the function: `user.greet()` sets it to `user`. Pull the method out (`const g = user.greet; g()`) and `this` is lost — a common bug when passing methods as callbacks.',
      ],
      code: { file: 'user.js', lang: 'js', code: `const user = {\n  name: 'Ada',\n  greet() {\n    return 'Hi, I am ' + this.name;\n  },\n};\nuser.greet();   // 'Hi, I am Ada'`, hl: [3, 4, 7] },
      scene: {
        nodes: {
          u: doc(270, 290, 'user', [field('name', "'Ada'"), field('greet', 'ƒ greet()', { hl: true })], { w: 290 }),
          call: box(720, 220, 'user.greet()', { sub: 'this = user', tone: 'warn', w: 220, state: 'active' }),
          out: chip(720, 380, "'Hi, I am Ada'", { tone: 'ok' }),
        },
        links: [link('call', 'u', { tone: 'warn', label: 'this' }), link('call', 'out', { tone: 'ok' })],
        flows: [flow(['call', 'u'], { kind: 'data', label: 'this.name', every: 3.6 })],
      },
    },
    {
      short: 'Keys & entries',
      beat: 'technique',
      title: 'Loop over an object with keys, values and entries',
      body: [
        '`Object.keys(user)` gives an array of the keys, `Object.values(user)` the values, and `Object.entries(user)` `[key, value]` pairs. Because they are arrays, every array method works on them.',
        '`for (const [key, value] of Object.entries(obj))` is the tidiest way to walk an object.',
      ],
      code: { file: 'keys.js', lang: 'js', code: `Object.keys(user);     // ['name', 'age', 'email']\nObject.values(user);   // ['Ada', 36, 'ada@mail.com']\nfor (const [key, value] of Object.entries(user)) {\n  console.log(key, value);\n}`, hl: [3] },
      scene: { nodes: { u: user(), ...side([['Object.keys → [name, age, email]'], ['Object.values → [Ada, 36, …]'], ['Object.entries → [[name, Ada], …]', 'ok']], 740, 180, 110) }, links: sideLinks(3) },
    },
    {
      short: 'JSON',
      beat: 'insight',
      title: 'Objects travel as JSON',
      body: [
        'To send an object over the network or save it as text, turn it into a [[json|JSON]] string with `JSON.stringify(obj)`. On the other side, `JSON.parse(text)` turns it back into an object.',
        'JSON is a strict subset of object syntax: keys in double quotes, no functions, no `undefined`, no comments. Methods and `Date` objects don’t survive the trip as themselves.',
      ],
      code: { file: 'json.js', lang: 'js', code: `const text = JSON.stringify({ name: 'Ada', age: 36 });\n// '{"name":"Ada","age":36}'\n\nconst back = JSON.parse(text);\nback.name; // 'Ada'`, hl: [1, 4] },
      detail: [
        table(['In the object', 'After a JSON round trip'], ['`\'Ada\'`, `36`, `true`, `null`', 'kept'], ['arrays, nested objects', 'kept'], ['`undefined`, functions', 'dropped'], ['`new Date()`', 'becomes a string']),
        callout('warn', '`JSON.parse` throws on text that isn’t valid JSON. Text from outside — storage, a file, a server — can be broken, so wrap it in `try`/`catch` (see Error Handling).'),
        keys('`JSON.stringify` turns an object into text; `JSON.parse` turns it back.', 'Only data survives — no functions, no `undefined`.'),
      ],
      scene: {
        nodes: {
          u: doc(180, 290, 'object', [field('name', "'Ada'"), field('age', '36')], { w: 220 }),
          str: chip(520, 290, `'{"name":"Ada","age":36}'`, { tone: 'warn', icon: 'json' }),
          back: doc(850, 290, 'object again', [field('name', "'Ada'"), field('age', '36')], { w: 220 }),
        },
        links: [link('u', 'str', { label: 'JSON.stringify', tone: 'warn' }), link('str', 'back', { label: 'JSON.parse', tone: 'data' })],
        flows: [flow(['u', 'str', 'back'], { kind: 'data', label: ['text', 'object'], every: 4.2 })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: count the words',
      body: ['Write `countWords(words)`: given an array of words, return an object whose keys are the words and whose values are how many times each appears. Use brackets — the key is in a variable.'],
      practice: practice(
        "Return an object like { apple: 2, pear: 1 } for ['apple', 'pear', 'apple'].",
        `function countWords(words) {\n  const counts = {};\n  // your code here\n  return counts;\n}\n\nconsole.log(countWords(['apple', 'pear', 'apple']));`,
        `function countWords(words) {\n  const counts = {};\n  for (const w of words) {\n    counts[w] = (counts[w] ?? 0) + 1;\n  }\n  return counts;\n}`,
        [
          { label: "['a', 'b', 'a'] → { a: 2, b: 1 }", run: "(() => { const c = countWords(['a', 'b', 'a']); return c.a === 2 && c.b === 1; })()" },
          { label: '[] → {}', run: 'Object.keys(countWords([])).length === 0' },
          { label: 'only the words that appear', run: "Object.keys(countWords(['x', 'x', 'x'])).join() === 'x'" },
        ],
        ['Loop with for (const w of words).', 'counts[w] reads the count for that word — undefined the first time.', 'counts[w] = (counts[w] ?? 0) + 1;'],
      ),
      scene: {
        nodes: {
          words: chip(220, 290, "['apple', 'pear', 'apple']", { tone: 'data' }),
          fn: box(520, 290, 'countWords', { tone: 'warn', icon: 'code', w: 200 }),
          out: doc(830, 290, 'counts', [field('apple', '2', { hl: true }), field('pear', '1')], { w: 210, state: 'ok' }),
        },
        links: [link('words', 'fn'), link('fn', 'out', { tone: 'ok' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Objects',
      body: [
        'Objects group {data:named values}. Read and write with a dot, or with {warn:brackets} when the key is in a variable. Nest them freely; a missing property is `undefined`, and reading past it throws — use `?.` when data may be missing.',
        'Methods are functions stored on an object, and `this` is the object they were called on. `Object.entries` turns an object into pairs you can loop over, and {ok:JSON} turns it into text and back.',
      ],
      scene: { nodes: { u: user() } },
    },
  ],
});
