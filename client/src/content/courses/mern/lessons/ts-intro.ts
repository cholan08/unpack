import { browser, chip, code, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

/** Wrap a checker message onto short lines, like an editor's Problems panel. */
const wrap = (t: string, n = 34) =>
  t
    .split(' ')
    .reduce<string[]>((lines, w) => {
      const last = lines[lines.length - 1] ?? '';
      if (last && (last + ' ' + w).length > n) lines.push(w);
      else lines[lines.length ? lines.length - 1 : 0] = (last ? last + ' ' : '') + w;
      return lines;
    }, [])
    .join('\n');

/* ---------- layout: the code on the left, what the TypeScript checker says on the right ---------- */
const src = (s: string, o: { hl?: number[]; err?: number[]; file?: string; lang?: string } = {}): NodeSpec =>
  code(300, 300, s, { file: o.file ?? 'cart.ts', lang: o.lang ?? 'ts', w: 470, hl: o.hl, err: o.err });
const checker = (said: string, tone: NodeSpec['tone'] = 'danger', state?: NodeSpec['state']): NodeSpec =>
  code(800, 300, wrap(said), { file: 'TypeScript says', lang: 'text', w: 330, tone, state: state ?? (tone === 'danger' ? 'error' : 'ok') });
const check = (s: string, said: string, o: { hl?: number[]; err?: number[]; tone?: NodeSpec['tone']; file?: string; lang?: string } = {}): Scene => ({
  nodes: { src: src(s, o), tsc: checker(said, o.tone ?? 'danger') },
  links: [link('src', 'tsc', { tone: o.tone === 'ok' ? 'ok' : 'danger', label: 'checks' })],
  flows: [flow(['src', 'tsc'], { kind: o.tone === 'ok' ? 'data' : 'err', label: 'before it runs', every: 4 })],
});

export default defineLesson({
  goals: [
    { text: 'The bugs plain JavaScript lets through', step: 1 },
    { text: 'Type annotations', step: 3 },
    { text: 'Type inference', step: 4 },
    { text: 'Types vanish when the code runs', step: 6 },
    { text: 'What TypeScript costs', step: 8 },
  ],
  steps: [
    {
      short: 'Runtime bugs',
      beat: 'problem',
      title: 'Mistakes JavaScript only finds while running',
      body: [
        'A typo in a property name gives `undefined`, silently. A string where a number was meant turns `2 + 1` into `"21"`. A missing field crashes three screens later with `Cannot read properties of undefined`. JavaScript finds all of these only when that exact line runs — often in front of a user.',
        'The bigger the project (and the more of it an AI wrote), the more of these slip through.',
      ],
      code: { file: 'cart.js', lang: 'js', code: `const todo = { id: 1, title: 'Bake' };\nconsole.log(todo.titel);          // undefined — no error\n\nfunction total(qty, price) { return qty * price; }\ntotal('2', 180);                  // 360… by luck\nconst sum = '2' + 1;              // '21'`, err: [2, 6] },
      scene: {
        nodes: {
          src: src(`console.log(todo.titel);\n// undefined, silently\n\nconst sum = qty + 1;\n// "21" when qty is "2"`, { file: 'cart.js', lang: 'js', err: [1, 4] }),
          user: browser(800, 300, { w: 280, h: 200, url: 'shop.example.com', screen: [{ t: 'h', text: 'Your basket' }, { t: 'error', text: 'Total: ₹NaN' }] }),
        },
        links: [link('src', 'user', { tone: 'danger', label: 'found by a user' })],
      },
    },
    {
      short: 'A checker',
      beat: 'solution',
      title: 'TypeScript checks your code before it runs',
      body: [
        '[[typescript|TypeScript]] is JavaScript plus **types**: notes saying what kind of value each thing holds. A checker reads your whole project and reports every place where the code doesn’t match — while you type, before anything runs.',
        'All JavaScript is valid TypeScript, so you can rename `.js` to `.ts` and add types gradually. Most new web projects — and most code AI writes for them — use TypeScript.',
      ],
      code: { file: 'cart.ts', lang: 'ts', code: `type Todo = { id: number; title: string };\nconst todo: Todo = { id: 1, title: 'Bake' };\n\ntodo.titel;\n// Property 'titel' does not exist on type 'Todo'. Did you mean 'title'?`, err: [4], hl: [1] },
      scene: check(`type Todo = { id: number; title: string };\nconst todo: Todo = { id: 1, title: 'Bake' };\ntodo.titel;`, 'Property ‘titel’ does not exist. Did you mean ‘title’?', { err: [3], hl: [1] }),
    },
    {
      short: 'Annotations',
      beat: 'technique',
      title: 'Annotations: say what something is',
      body: [
        'A [[type-annotation|type annotation]] is a colon and a type after a name: `price: number`, `title: string`, `done: boolean`. On a function, annotate each parameter and, if you like, what it returns.',
        'Now a wrong call is an error **at the call**, with a message that says exactly what’s wrong — instead of a strange result much later.',
      ],
      code: { file: 'cart.ts', lang: 'ts', code: `function total(qty: number, price: number): number {\n  return qty * price;\n}\n\ntotal(2, 180);      // ✓\ntotal('2', 180);    // ✗ Argument of type 'string' is not\n                    //   assignable to parameter of type 'number'.`, hl: [1], err: [6] },
      scene: check(`function total(qty: number, price: number) {\n  return qty * price;\n}\ntotal('2', 180);`, '‘string’ is not assignable to parameter of type ‘number’', { hl: [1], err: [4] }),
    },
    {
      short: 'Inference',
      beat: 'technique',
      title: 'Inference: you rarely have to write types',
      body: [
        'TypeScript works out most types itself — [[type-inference|inference]]. `let name = \'Rye\'` is a `string`; `[180, 160]` is `number[]`; `total` above returns a `number` because `qty * price` does. Hover any name in VS Code to see what it inferred.',
        'So you mostly annotate the **edges**: function parameters, and the shapes of your data. Everything inside follows.',
      ],
      code: { file: 'cart.ts', lang: 'ts', code: `let name = 'Rye';                    // string\nconst prices = [180, 160];           // number[]\nconst first = prices[0];             // number\nconst cheap = prices.filter((p) => p < 170);  // number[]\n\nprices.push('Seeded');   // ✗ Argument of type 'string' is not\n                         //   assignable to parameter of type 'number'.`, hl: [1, 2], err: [6] },
      scene: check(`const prices = [180, 160];\nconst cheap = prices.filter((p) => p < 170);\n// prices: number[], p: number`, 'inferred: number[] — no annotations needed', { hl: [1, 2], tone: 'ok' }),
    },
    {
      short: 'Runtime?',
      beat: 'problem',
      title: 'What does TypeScript check while the app runs?',
      body: [
        'Your code declares that an API returns todos. One day the server sends `{ "error": "Unauthorized" }` instead. TypeScript was happy at build time — will it stop the bad data now?',
      ],
      check: {
        q: 'Your code says a fetch returns `Todo[]`. At runtime the server sends `{ "error": "Unauthorized" }`. What does TypeScript do?',
        options: ['Throws a type error at runtime', 'Nothing — types are removed before the code runs, so `todos.map` crashes later', 'Converts the response into Todo[]', 'Refuses to run the app'],
        answer: 1,
        explain: 'TypeScript only checks code before it runs. The JavaScript that actually runs has no types, so data from outside (APIs, forms, files) must still be checked at runtime — the “TypeScript in a real project” lesson shows how.',
      },
      scene: check(`const todos: Todo[] = await res.json();\ntodos.map((t) => t.title);\n// at runtime: { error: 'Unauthorized' }`, 'build: fine · runtime: todos.map is not a function', { err: [2] }),
    },
    {
      short: 'Erased',
      beat: 'technique',
      title: 'Types vanish when the code runs',
      body: [
        'Browsers and Node run JavaScript, so the types are **removed** before running: Vite does it for front-ends, and recent Node versions can run `.ts` files directly by stripping the types. What runs is the same JavaScript you’d have written by hand.',
        'Stripping is not checking, though: Vite and Node don’t stop on type errors. The checker is `tsc` — run `tsc --noEmit` (or a build script like `tsc -b && vite build`) so errors fail the build.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npx tsc --noEmit\ncart.ts:6:7 - error TS2345: Argument of type 'string' is not\n  assignable to parameter of type 'number'.\n\nFound 1 error.`, hl: [1], err: [2] },
      detail: [walk(['You write', '`cart.ts` with types'], ['tsc --noEmit', 'checks every file, reports errors, writes nothing'], ['Vite / Node', 'strip the types and run the JavaScript']), keys('Types are checked before running, then erased.', 'Make `tsc` part of the build so errors can’t ship.')],
      scene: {
        nodes: {
          ts: code(220, 300, `function total(qty: number,\n               price: number) {\n  return qty * price;\n}`, { file: 'cart.ts', lang: 'ts', w: 330 }),
          strip: chip(500, 300, 'strip types', { tone: 'client', icon: 'filter' }),
          js: code(780, 300, `function total(qty,\n               price) {\n  return qty * price;\n}`, { file: 'what runs (JS)', lang: 'js', w: 300 }),
        },
        links: [link('ts', 'strip', { tone: 'client' }), link('strip', 'js', { tone: 'client' })],
        flows: [flow(['ts', 'strip', 'js'], { kind: 'data', label: ['code', 'plain JS'], every: 4 })],
      },
    },
    {
      short: 'Your editor',
      beat: 'technique',
      title: 'Your editor becomes the checker — and a guide',
      body: [
        'VS Code understands TypeScript out of the box: red squiggles on errors, the full message on hover, autocomplete that knows every property of every object, and **Rename Symbol** (F2) that renames something everywhere it’s used, safely.',
        'Types also document the code: hover over a function and you see exactly what it takes and returns — no guessing, no digging.',
      ],
      scene: check(`function total(qty: number, price: number): number\n\ntodo.  ← id, title, done`, 'autocomplete + inline errors, as you type', { tone: 'ok' }),
    },
    {
      short: 'The cost',
      beat: 'tradeoff',
      title: 'What TypeScript costs',
      body: [
        'More to learn and type, a config file, and sometimes a fight with the checker over something you know is fine. Types can also lie: `any` and `as` tell the checker to trust you, and then it can’t help.',
        'For anything bigger than a small script, it pays for itself quickly — especially with AI-written code, where the checker catches invented properties and wrong arguments before you run anything.',
      ],
      detail: [table(['Plain JavaScript', 'TypeScript'], ['no setup', 'a tsconfig, a type-check step'], ['errors at runtime', 'many errors in the editor'], ['guess what a function takes', 'hover and see'], ['fast for tiny scripts', 'safer for apps and teams']), keys('The checker catches a whole class of bugs — including AI’s.')],
      scene: check(`const todo = (await res.json()) as Todo;\n// "as": trust me — no check`, '`as` and `any` switch the checker off', { tone: 'warn' }),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Meet the checker',
      body: [
        'Open the official TypeScript Playground (typescriptlang.org/play) or a `.ts` file in VS Code. Type the `Todo` type and `total` function from this lesson, then make mistakes on purpose — misspell a property, pass a string to `total` — and read each error message.',
        'Code Manual’s own **Playground** has a TypeScript example too, *Types for your data*; it runs your code (types removed) but doesn’t check them.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: paste a TypeScript error you don’t understand and ask what it means *in plain words*. Then fix it yourself — and be wary of answers that add `any` or `as` to make the error go away.' },
      scene: check(`type Todo = { id: number; title: string };\nconst t: Todo = { id: 1, title: 'Bake' };\nt.titel;`, 'Did you mean ‘title’?', { err: [3] }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Why TypeScript',
      body: [
        '{client:TypeScript} is JavaScript with types: a checker finds typos, wrong arguments and missing fields before the code runs, right in the editor. Annotate parameters and data shapes; inference fills in the rest.',
        'Types are {warn:erased} before running — data from outside still needs runtime checks — and stripping isn’t checking, so run `tsc` in the build. `any` and `as` switch the checker off: use them rarely, and question them in AI code.',
      ],
      scene: check(`function total(qty: number, price: number) {\n  return qty * price;\n}`, 'no errors', { tone: 'ok', hl: [1] }),
    },
  ],
});
