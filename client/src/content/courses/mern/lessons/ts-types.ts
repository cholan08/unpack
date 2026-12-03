import { choice, code, defineLesson, defineSandbox, doc, field, flow, keys, link, table } from '@/content/dsl';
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

const src = (s: string, o: { hl?: number[]; err?: number[] } = {}): NodeSpec => code(300, 300, s, { file: 'todo.ts', lang: 'ts', w: 470, hl: o.hl, err: o.err });
const checker = (said: string, ok: boolean, tone?: NodeSpec['tone']): NodeSpec =>
  code(800, 300, wrap(said), { file: 'TypeScript says', lang: 'text', w: 330, tone: tone ?? (ok ? 'ok' : 'danger'), state: ok ? 'ok' : 'error' });
const check = (s: string, said: string, ok: boolean, o: { hl?: number[]; err?: number[]; tone?: NodeSpec['tone'] } = {}): Scene => ({
  nodes: { src: src(s, o), tsc: checker(said, ok, o.tone) },
  links: [link('src', 'tsc', { tone: ok ? 'ok' : 'danger', label: 'checks' })],
  flows: [flow(['src', 'tsc'], { kind: ok ? 'data' : 'err', label: 'type check', every: 4 })],
});

/* ---------- the sandbox: does this value fit this type? (strict mode, tsc's own wording) ---------- */
const TYPES: Record<string, string> = { num: 'number', status: "'draft' | 'paid'", list: 'string[]' };
const VALUES: Record<string, string> = { n: '180', s: "'paid'", a: "['Rye']", z: 'null' };
/** The message tsc gives, or null if the value is allowed. */
function verdict(t: string, v: string): string | null {
  if (t === 'num') return v === 'n' ? null : `Type '${{ s: 'string', a: 'string[]', z: 'null' }[v]}' is not assignable to type 'number'.`;
  if (t === 'status') return v === 's' ? null : `Type '${{ n: '180', a: 'string[]', z: 'null' }[v]}' is not assignable to type '"draft" | "paid"'.`;
  return v === 'a' ? null : `Type '${{ n: 'number', s: 'string', z: 'null' }[v]}' is not assignable to type 'string[]'.`;
}
const sandbox = defineSandbox({
  intro: 'Pick a type for `x` and a value to put in it. The checker’s answer is exactly what `tsc` says in strict mode.',
  controls: [
    choice('t', 'let x:', [
      ['num', 'number'],
      ['status', "'draft' | 'paid'"],
      ['list', 'string[]'],
    ]),
    choice('v', '= ', [
      ['n', '180'],
      ['s', "'paid'"],
      ['a', "['Rye']"],
      ['z', 'null'],
    ]),
  ],
  compute: (v) => {
    const t = String(v.t);
    const val = String(v.v);
    const msg = verdict(t, val);
    const line = `let x: ${TYPES[t]} = ${VALUES[val]};`;
    return {
      scene: check(line, msg ? `TS2322: ${msg}` : 'no errors', !msg, msg ? { err: [1] } : { hl: [1] }),
      metrics: { ok: msg ? 'no' : 'yes' },
      note: msg ? `✗ \`${msg}\`${val === 'z' ? ' — with `strict` on, null must be allowed explicitly: `number | null`.' : ''}` : `✓ \`${VALUES[val]}\` fits \`${TYPES[t]}\`.`,
      tone: msg ? 'danger' : 'ok',
    };
  },
});

const todoSrc = `type Todo = {
  id: number;
  title: string;
  done: boolean;
  due?: string;          // optional
};`;

export default defineLesson({
  metrics: [{ id: 'ok', label: 'Allowed' }],
  goals: [
    { text: 'Describe an object with a type', step: 1 },
    { text: 'Primitives, arrays and tuples', step: 2 },
    { text: 'Optional and readonly fields', step: 3 },
    { text: 'Unions and literal types', step: 5 },
    { text: 'null, undefined, any and unknown', step: 6 },
  ],
  steps: [
    {
      short: 'Shapes',
      beat: 'setup',
      title: 'Describe the shape once',
      body: [
        'Most of an app is data with a shape: a todo has an id, a title, a done flag. Write that shape down once as a **type**, and every place that creates, reads or changes a todo is checked against it.',
        'It also documents the data for the next person — or for you, in a month.',
      ],
      code: { file: 'todo.ts', lang: 'ts', code: `${todoSrc}\n\nconst t: Todo = { id: 1, title: 'Bake', done: false };`, hl: [1, 8] },
      scene: {
        nodes: { src: src(todoSrc), shape: doc(800, 300, 'Todo', [field('id', 'number'), field('title', 'string'), field('done', 'boolean'), field('due?', 'string (optional)', { hl: true })], { w: 300 }) },
        links: [link('src', 'shape', { tone: 'client', label: 'describes' })],
      },
    },
    {
      short: 'Basics',
      beat: 'technique',
      title: 'Primitives, arrays and tuples',
      body: [
        'The basic types are lowercase: `string`, `number`, `boolean`, plus `null` and `undefined`. An array of one type is `string[]` (or `Array<string>`). A **tuple** is an array with a fixed length and a type per position: `[string, number]`.',
      ],
      code: { file: 'todo.ts', lang: 'ts', code: `let title: string = 'Bake';\nlet count: number = 3;\nlet done: boolean = false;\n\nlet tags: string[] = ['bread', 'rye'];\nlet pair: [string, number] = ['Rye', 160];   // a tuple`, hl: [5, 6] },
      detail: [table(['Type', 'Values'], ['`string`', '`\'Rye\'`, `` `Hi ${n}` ``'], ['`number`', '`3`, `180.5` (no separate int type)'], ['`boolean`', '`true`, `false`'], ['`string[]`', '`[\'a\', \'b\']`'], ['`[string, number]`', '`[\'Rye\', 160]`'])],
      scene: check(`let tags: string[] = ['bread', 'rye'];\nlet pair: [string, number] = ['Rye', 160];`, 'no errors', true, { hl: [1, 2] }),
    },
    {
      short: 'Optional',
      beat: 'technique',
      title: 'Optional and readonly fields',
      body: [
        'A `?` after a field name makes it optional: `due?: string` means a todo may have a due date or not — its type is really `string | undefined`. `readonly` means it can be set when created but never changed after.',
        '`type` and `interface` both describe object shapes. They’re nearly interchangeable for objects; pick one style per project (`type` also handles unions, which you’ll see in a moment).',
      ],
      code: { file: 'todo.ts', lang: 'ts', code: `interface Todo {\n  readonly id: number;\n  title: string;\n  due?: string;\n}\n\nconst t: Todo = { id: 1, title: 'Bake' };   // ✓ due is optional\nt.id = 2;   // ✗ Cannot assign to 'id' because it is a read-only property.`, hl: [2, 4], err: [8] },
      scene: check(`const t: Todo = { id: 1, title: 'Bake' };\nt.id = 2;`, 'Cannot assign to ‘id’ — it is read-only', false, { err: [2] }),
    },
    {
      short: 'Missing',
      beat: 'problem',
      title: 'Typos and missing fields, caught',
      body: [
        'With a type in place, an object that misses a required field or spells one wrong is an error where it’s created — not a blank space on screen later. The message names the field and the type.',
      ],
      check: {
        q: '`type Todo = { id: number; title: string; done: boolean }`. What does TypeScript say about `const t: Todo = { id: 1, title: \'Bake\' };`?',
        options: ['Nothing — extra fields are optional', 'Property \'done\' is missing in type … but required in type \'Todo\'', 'It sets done to false', 'Only a warning, at runtime'],
        answer: 1,
        explain: 'Every field without `?` is required. Either add `done: false`, or mark the field optional (`done?: boolean`) if a todo really can lack it.',
      },
      code: { file: 'todo.ts', lang: 'ts', code: `const t: Todo = { id: 1, title: 'Bake' };\n// ✗ Property 'done' is missing in type '{ id: number; title: string; }'\n//   but required in type 'Todo'.`, err: [1] },
      scene: check(`const t: Todo = { id: 1, title: 'Bake' };`, 'Property ‘done’ is missing … but required in type ‘Todo’', false, { err: [1] }),
    },
    {
      short: 'Unions',
      beat: 'technique',
      title: 'Unions: one of several types',
      body: [
        'A [[union-type|union]] `A | B` means “either”. Combined with **literal** types it describes a fixed set of allowed values: `type Status = \'draft\' | \'paid\' | \'shipped\'` — any other string is an error, and your editor autocompletes the three.',
        '`string | null` is the honest type for “a string, or nothing yet”.',
      ],
      code: { file: 'order.ts', lang: 'ts', code: `type Status = 'draft' | 'paid' | 'shipped';\n\nlet status: Status = 'paid';     // ✓\nstatus = 'payed';                // ✗ Type '"payed"' is not assignable to type 'Status'.\n\nlet note: string | null = null;  // ✓`, hl: [1], err: [4] },
      scene: check(`type Status = 'draft' | 'paid' | 'shipped';\nlet status: Status = 'payed';`, 'Type ‘"payed"’ is not assignable to type ‘Status’', false, { hl: [1], err: [2] }),
    },
    {
      short: 'null & any',
      beat: 'technique',
      title: 'null, undefined — and any vs unknown',
      body: [
        'With `strict` on (always turn it on), `null` and `undefined` aren’t allowed unless the type says so — so TypeScript makes you handle “not found” cases: `todos.find(…)` returns `Todo | undefined`, and you must check before using it.',
        '`any` switches checking off for a value: anything goes, and mistakes slip through. `unknown` is the safe opposite: anything can go in, but you must check what it is before using it. Prefer `unknown`.',
      ],
      code: { file: 'todo.ts', lang: 'ts', code: `const t = todos.find((x) => x.id === 3);   // Todo | undefined\nt.title;            // ✗ 't' is possibly 'undefined'.\nif (t) t.title;     // ✓ checked first\n\nlet a: any = 'x';     a.foo.bar();        // no error — and a crash later\nlet u: unknown = 'x'; u.toUpperCase();    // ✗ 'u' is of type 'unknown'.`, err: [2, 5, 6], hl: [3] },
      detail: [table(['Type', 'Put anything in?', 'Use without checking?'], ['`any`', 'yes', '**yes** (unsafe)'], ['`unknown`', 'yes', 'no — narrow first'], ['`never`', 'nothing', '(for impossible cases)']), keys('`strict: true` makes you handle null and undefined.', '`unknown` instead of `any`.')],
      scene: check(`const t = todos.find((x) => x.id === 3);\nt.title;`, '‘t’ is possibly ‘undefined’', false, { err: [2] }),
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Does it fit?',
      body: [
        'Try every value against every type and predict the checker’s answer first. Notice the wording: `tsc`’s messages always say which type was given and which was expected.',
      ],
      callout: { kind: 'tip', text: 'When AI generates types for your data, compare them with real data: an API that can return `null` needs `| null` in the type. Types that are more optimistic than the data are worse than none.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Types for your data',
      body: [
        'Describe shapes once with `type` or `interface`: `string`, `number`, `boolean`, arrays `T[]`, tuples, `?` for optional and `readonly` for fixed fields. Missing and misspelled fields become errors where the object is made.',
        '{client:Unions} (`A | B`) and literal types limit values to a set. With `strict`, null and undefined must be handled; `find` returns `T | undefined`. Prefer {ok:unknown} to {danger:any}.',
      ],
      scene: { nodes: { src: src(todoSrc), shape: doc(800, 300, 'Todo', [field('id', 'number'), field('title', 'string'), field('done', 'boolean'), field('due?', 'string (optional)')], { w: 300 }) }, links: [link('src', 'shape', { tone: 'client' })] },
    },
  ],
});
