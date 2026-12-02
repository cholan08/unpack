import { box, callout, chip, defineLesson, doc, field, flow, keys, link, practice, table } from '@/content/dsl';
import type { Field, NodeSpec } from '@/engine/types';

/* ---------- layout: the source on the left, the variables or the new value on the right ---------- */
const userFields = (hl: string[] = []): Field[] => [
  field('name', "'Ada'", { hl: hl.includes('name') }),
  field('age', '36', { hl: hl.includes('age') }),
  field('email', "'ada@mail.com'", { hl: hl.includes('email') }),
  field('password', "'••••••'", { hl: hl.includes('password') }),
];
const user = (hl: string[] = [], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...doc(240, 290, 'user', userFields(hl), { w: 280 }), ...o }) as NodeSpec;
const vars = (list: [string, NodeSpec['tone']?, NodeSpec['state']?][], x = 740, y0 = 170, gap = 90) =>
  Object.fromEntries(list.map(([t, tone, state], i) => [`v${i}`, chip(x, y0 + i * gap, t, { tone: tone ?? 'data', state })]));
const fanOut = (n: number, from = 'u') => Array.from({ length: n }, (_, i) => link(from, `v${i}`, { tone: 'data' }));

export default defineLesson({
  goals: [
    { text: 'Destructure objects and arrays', step: 2 },
    { text: 'Destructure function parameters', step: 4 },
    { text: 'Copy and merge with spread', step: 5 },
    { text: 'Why spread is shallow', step: 6 },
    { text: 'Collect the rest', step: 7 },
  ],
  steps: [
    {
      short: 'By hand',
      beat: 'setup',
      title: 'Taking values out one by one is noisy',
      body: [
        'Code constantly pulls a few values out of an object: `const name = user.name; const age = user.age;` — the name of each value written twice.',
        'ES2015 added two shorthand tools: [[destructuring]] to unpack values into variables, and the three dots `...` to copy, merge and collect. You will see both in nearly every React component.',
      ],
      code: { file: 'profile.js', lang: 'js', code: `const name = user.name;\nconst age = user.age;\nconst email = user.email;\n\n// the same, destructured\nconst { name, age, email } = user;`, hl: [6] },
      scene: { nodes: { u: user(), ...vars([["const name = user.name", 'neutral'], ['const age = user.age', 'neutral'], ['const email = user.email', 'neutral']]) }, links: fanOut(3) },
    },
    {
      short: 'Objects',
      beat: 'technique',
      title: 'Object destructuring: unpack by name',
      body: [
        '`const { name, age } = user` creates two variables from the properties with those names. The order doesn’t matter — the **names** do.',
        'Rename with a colon (`{ name: userName }`), and give a default for missing properties with `=` (`{ role = \'reader\' }`).',
      ],
      code: { file: 'profile.js', lang: 'js', code: `const { name, age } = user;          // 'Ada', 36\nconst { name: userName } = user;     // rename\nconst { role = 'reader' } = user;    // default if missing`, hl: [1] },
      scene: { nodes: { u: user(['name', 'age']), ...vars([["name = 'Ada'", 'ok', 'ok'], ['age = 36', 'ok', 'ok'], ["role = 'reader'  (default)", 'warn']]) }, links: fanOut(3) },
    },
    {
      short: 'Arrays',
      beat: 'technique',
      title: 'Array destructuring: unpack by position',
      body: [
        'Square brackets unpack an array by **position**: `const [first, second] = list`. Skip a slot with an empty comma, and swap two variables in one line.',
        'You already use this in React: `const [count, setCount] = useState(0)` unpacks the two-item array `useState` returns.',
      ],
      code: { file: 'arrays.js', lang: 'js', code: `const [first, second] = ['gold', 'silver', 'bronze'];\nconst [, , third] = ['gold', 'silver', 'bronze'];\n[a, b] = [b, a];                       // swap\nconst [count, setCount] = useState(0); // React`, hl: [1, 4] },
      scene: {
        nodes: {
          u: doc(240, 290, 'podium', [field('0', "'gold'", { hl: true }), field('1', "'silver'", { hl: true }), field('2', "'bronze'")], { w: 240 }),
          ...vars([["first = 'gold'", 'ok'], ["second = 'silver'", 'ok'], ['[count, setCount] = useState(0)', 'client']]),
        },
        links: [link('u', 'v0', { tone: 'data' }), link('u', 'v1', { tone: 'data' })],
      },
    },
    {
      short: 'Parameters',
      beat: 'technique',
      title: 'Destructure right in the parameter list',
      body: [
        'A function that receives an object can unpack it in its parameters: `function Card({ title, price })`. Callers pass one object, and the function names exactly what it uses.',
        'This is how React components receive props, and a good habit for any function with more than two or three inputs — the call site reads like named arguments.',
      ],
      code: { file: 'Card.jsx', lang: 'jsx', code: `function Card({ title, price, onBuy }) {\n  return <button onClick={onBuy}>{title}: {price}</button>;\n}\n\n<Card title="Pen" price={2} onBuy={buy} />`, hl: [1] },
      scene: {
        nodes: {
          u: doc(240, 290, 'props', [field('title', "'Pen'", { hl: true }), field('price', '2', { hl: true }), field('onBuy', 'ƒ buy()')], { w: 250 }),
          fn: box(720, 290, 'Card({ title, price })', { sub: 'unpacked on the way in', tone: 'client', w: 280, state: 'active' }),
        },
        links: [link('u', 'fn', { tone: 'data' })],
        flows: [flow(['u', 'fn'], { kind: 'data', label: 'props', every: 3.6 })],
      },
    },
    {
      short: 'Spread',
      beat: 'technique',
      title: 'Spread copies and merges',
      body: [
        '[[spread-syntax|Spread]] `...` pours the contents of an array or object into a new one: `[...a, ...b]` joins arrays, `{ ...user, age: 37 }` makes a **new** object with one property changed.',
        'When two sides have the same key, the **later one wins** — so put your changes after the spread.',
      ],
      check: {
        q: "`const a = { x: 1, y: 2 };` What is `{ ...a, x: 9 }`?",
        options: ['{ x: 1, y: 2 }', '{ x: 9, y: 2 }', '{ x: 9 }', '{ x: [1, 9], y: 2 }'],
        answer: 1,
        explain: 'The spread copies `x: 1, y: 2`, then `x: 9` comes later and overwrites `x`. The original `a` is unchanged.',
      },
      code: { file: 'spread.js', lang: 'js', code: `const all = [...fruits, ...veg];           // join arrays\nconst older = { ...user, age: 37 };        // new object\nconst merged = { ...defaults, ...options }; // options win`, hl: [2] },
      scene: {
        nodes: {
          u: user(),
          fn: box(500, 470, '{ ...user, age: 37 }', { tone: 'warn', w: 230 }),
          out: doc(760, 290, 'older (new object)', [field('name', "'Ada'"), field('age', '37', { hl: true }), field('email', "'ada@mail.com'"), field('password', "'••••••'")], { w: 280, state: 'ok' }),
        },
        links: [link('u', 'fn', { route: 'vh' }), link('fn', 'out', { tone: 'ok', route: 'hv' })],
      },
    },
    {
      short: 'Shallow',
      beat: 'problem',
      title: 'Spread copies one level deep',
      body: [
        'Spread copies the top-level properties. If one of them is an object or array, the copy gets the **same** inner object — so changing `copy.address.city` changes the original too.',
        'Spread the inner object as well (`{ ...user, address: { ...user.address, city: \'Paris\' } }`), or use `structuredClone` for a full copy. The Values vs References lesson draws exactly why.',
      ],
      code: { file: 'shallow.js', lang: 'js', code: `const copy = { ...user };\ncopy.address.city = 'Paris';\nuser.address.city;   // 'Paris' 😱 — shared\n\nconst fixed = { ...user, address: { ...user.address, city: 'Paris' } };`, err: [3], hl: [5] },
      scene: {
        nodes: {
          u: doc(220, 190, 'user', [field('name', "'Ada'"), field('address', '→ shared')], { w: 230 }),
          c: doc(220, 410, 'copy', [field('name', "'Ada'"), field('address', '→ shared')], { w: 230, state: 'active' }),
          addr: doc(720, 300, 'address object', [field('city', "'Paris'", { hl: true })], { w: 250, state: 'error', badge: { text: 'one object, two owners', tone: 'danger' } }),
        },
        links: [link('u', 'addr', { tone: 'data', style: 'dashed' }), link('c', 'addr', { tone: 'data', style: 'dashed' })],
        flows: [flow(['c', 'addr'], { kind: 'err', label: "city = 'Paris'", every: 3.6 })],
      },
    },
    {
      short: 'Rest',
      beat: 'technique',
      title: 'Rest collects whatever is left',
      body: [
        'On the **receiving** side, the same three dots mean [[rest-parameters|rest]]: “put everything else here”. In a destructuring, `const { password, ...safe } = user` pulls `password` out and collects every other property into `safe`.',
        'In a parameter list, `function sum(...numbers)` collects all the arguments into an array, however many there are.',
      ],
      code: { file: 'rest.js', lang: 'js', code: `const { password, ...safe } = user;\n// safe: { name, age, email } — no password\n\nfunction sum(...numbers) {\n  return numbers.reduce((a, n) => a + n, 0);\n}\nsum(1, 2, 3); // 6`, hl: [1, 4] },
      scene: {
        nodes: {
          u: user(['password']),
          v0: chip(740, 170, "password = '••••••'", { tone: 'danger' }),
          safe: doc(740, 370, 'safe (the rest)', [field('name', "'Ada'"), field('age', '36'), field('email', "'ada@mail.com'")], { w: 270, state: 'ok' }),
        },
        links: [link('u', 'v0', { tone: 'danger' }), link('u', 'safe', { tone: 'ok' })],
      },
    },
    {
      short: 'Spread vs rest',
      beat: 'insight',
      title: 'Same dots, two jobs',
      body: [
        'Tell them apart by **which side** they are on. Where a value is being *built* — an array literal, an object literal, a function call — `...` is **spread**: it pours values out. Where values are being *received* — a destructuring or a parameter list — `...` is **rest**: it gathers them up.',
      ],
      detail: [
        table(['Where', 'Name', 'Example'], ['array / object literal', 'spread', '`[...a, 4]`, `{ ...u, age: 37 }`'], ['function call', 'spread', '`Math.max(...nums)`'], ['destructuring', 'rest', '`const [head, ...tail] = list`'], ['parameter list', 'rest', '`function log(...args)`']),
        callout('tip', 'Rest must come **last**: `const { ...rest, id } = obj` is a syntax error.'),
        keys('Building a value: spread pours out.', 'Receiving values: rest gathers up.'),
      ],
      code: { file: 'dots.js', lang: 'js', code: `const nums = [5, 1, 9];\nMath.max(...nums);              // spread: 9\nconst [first, ...others] = nums; // rest: others = [1, 9]`, hl: [2, 3] },
      scene: {
        nodes: {
          sp: box(280, 290, 'spread', { sub: 'pours values out', tone: 'warn', w: 220 }),
          spx: chip(280, 430, 'Math.max(...nums)', { tone: 'warn' }),
          re: box(720, 290, 'rest', { sub: 'gathers values up', tone: 'data', w: 220 }),
          rex: chip(720, 430, 'const [first, ...others]', { tone: 'data' }),
        },
        links: [link('sp', 'spx', { tone: 'warn' }), link('re', 'rex', { tone: 'data' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: never send the password',
      body: ['Write `publicUser(user)`: return a **new** object with every property except `password`, and add `isPublic: true`. Use rest to drop the password and spread to build the result. Don’t change `user`.'],
      practice: practice(
        'Return a new object without password and with isPublic: true.',
        `function publicUser(user) {\n  // rest + spread\n}\n\nconsole.log(publicUser({ name: 'Ada', password: 'x' }));`,
        `function publicUser(user) {\n  const { password, ...rest } = user;\n  return { ...rest, isPublic: true };\n}`,
        [
          { label: 'drops the password', run: "!('password' in publicUser({ name: 'Ada', password: 'x' }))" },
          { label: 'keeps the other properties', run: "(() => { const p = publicUser({ name: 'Ada', age: 36, password: 'x' }); return p.name === 'Ada' && p.age === 36; })()" },
          { label: 'adds isPublic: true', run: "publicUser({ name: 'Ada', password: 'x' }).isPublic === true" },
          { label: 'does not change the input', run: "(() => { const u = { name: 'Ada', password: 'x' }; publicUser(u); return u.password === 'x'; })()" },
        ],
        ['const { password, ...rest } = user;', 'return { ...rest, isPublic: true };'],
      ),
      scene: {
        nodes: {
          u: user(['password']),
          safe: doc(740, 290, 'publicUser(user)', [field('name', "'Ada'"), field('age', '36'), field('email', "'ada@mail.com'"), field('isPublic', 'true', { hl: true })], { w: 280, state: 'ok' }),
        },
        links: [link('u', 'safe', { tone: 'ok' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Destructuring, spread and rest',
      body: [
        '{data:Destructuring} unpacks objects by name (`{ name, age }`) and arrays by position (`[first, second]`), with renames and defaults — right in a parameter list, too.',
        '{warn:Spread} pours values into a new array or object — later keys win, and it only copies one level deep. {ok:Rest} gathers what is left, in destructuring or in parameters. Same dots: building means spread, receiving means rest.',
      ],
      scene: { nodes: { u: user(['name', 'age']), ...vars([["name = 'Ada'", 'ok'], ['age = 36', 'ok']], 740, 220, 140) }, links: fanOut(2) },
    },
  ],
});
