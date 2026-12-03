import { code, defineLesson, flow, keys, link, table } from '@/content/dsl';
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

const src = (s: string, o: { hl?: number[]; err?: number[] } = {}): NodeSpec => code(300, 300, s, { file: 'orders.ts', lang: 'ts', w: 480, hl: o.hl, err: o.err });
const checker = (said: string, ok: boolean, tone?: NodeSpec['tone']): NodeSpec =>
  code(810, 300, wrap(said), { file: 'TypeScript says', lang: 'text', w: 330, tone: tone ?? (ok ? 'ok' : 'danger'), state: ok ? 'ok' : 'error' });
const check = (s: string, said: string, ok: boolean, o: { hl?: number[]; err?: number[]; tone?: NodeSpec['tone'] } = {}): Scene => ({
  nodes: { src: src(s, o), tsc: checker(said, ok, o.tone) },
  links: [link('src', 'tsc', { tone: ok ? 'ok' : 'danger', label: 'checks' })],
  flows: [flow(['src', 'tsc'], { kind: ok ? 'data' : 'err', label: 'type check', every: 4 })],
});

export default defineLesson({
  goals: [
    { text: 'Type parameters and return values', step: 1 },
    { text: 'Narrow a union before using it', step: 3 },
    { text: 'Discriminated unions', step: 5 },
    { text: 'Type callbacks and functions', step: 6 },
    { text: 'Generics: one function, many types', step: 7 },
  ],
  steps: [
    {
      short: 'Signatures',
      beat: 'technique',
      title: 'Parameters, return types, optional and default',
      body: [
        'Annotate every parameter; the return type is usually inferred, but writing it on exported functions catches the mistake where a branch forgets to return. `?` makes a parameter optional; a default value (`price = 180`) makes it optional *and* typed. `void` means “returns nothing useful”.',
      ],
      code: { file: 'orders.ts', lang: 'ts', code: `function total(qty: number, price = 180, coupon?: string): number {\n  const sum = qty * price;\n  return coupon === 'BREAD10' ? sum * 0.9 : sum;\n}\n\nfunction log(message: string): void {\n  console.log(message);\n}`, hl: [1, 6] },
      scene: check(`function total(qty: number, price = 180,\n               coupon?: string): number {\n  …\n}\ntotal(2);            // ✓\ntotal(2, 160, 'X');  // ✓`, 'no errors', true, { hl: [1, 2] }),
    },
    {
      short: 'Union problem',
      beat: 'problem',
      title: 'A union — and a method that only one side has',
      body: [
        'Order ids come from two systems: some are numbers, some strings. `formatId(id: string | number)` calls `id.toUpperCase()`… and TypeScript refuses: numbers don’t have `toUpperCase`, and right now `id` might be a number.',
        'The checker won’t let you use a value as one type while it might still be another.',
      ],
      check: {
        q: '`function show(id: string | number) { return id.toUpperCase(); }` — what does TypeScript say?',
        options: ['Nothing — it works for strings', 'Property \'toUpperCase\' does not exist on type \'string | number\'', 'It converts the number to a string first', 'It only errors at runtime'],
        answer: 1,
        explain: 'On a union you may only use what every member has. Check which one you have first (`typeof id === \'string\'`) — that’s narrowing.',
      },
      code: { file: 'orders.ts', lang: 'ts', code: `function formatId(id: string | number) {\n  return id.toUpperCase();\n  // ✗ Property 'toUpperCase' does not exist on type 'string | number'.\n  //   Property 'toUpperCase' does not exist on type 'number'.\n}`, err: [2] },
      scene: check(`function formatId(id: string | number) {\n  return id.toUpperCase();\n}`, '‘toUpperCase’ does not exist on type ‘string | number’', false, { err: [2] }),
    },
    {
      short: 'Narrowing',
      beat: 'solution',
      title: 'Narrowing: check, and the type follows',
      body: [
        'Inside `if (typeof id === \'string\') { … }`, TypeScript knows `id` is a string; after it, a number. This is [[type-narrowing|narrowing]]: ordinary JavaScript checks that the checker understands.',
        'No special syntax, no casts — just the checks you’d write anyway, and the types follow them.',
      ],
      code: { file: 'orders.ts', lang: 'ts', code: `function formatId(id: string | number) {\n  if (typeof id === 'string') {\n    return id.toUpperCase();        // id: string here\n  }\n  return \`#\${id.toFixed(0)}\`;        // id: number here\n}`, hl: [2, 3, 5] },
      scene: check(`if (typeof id === 'string') {\n  return id.toUpperCase();   // string\n}\nreturn id.toFixed(0);        // number`, 'no errors — id narrowed in each branch', true, { hl: [1] }),
    },
    {
      short: 'More checks',
      beat: 'technique',
      title: 'Every check narrows',
      body: [
        'Narrowing works with all the usual checks: a truthiness check (`if (todo)`) removes `undefined` and `null`; `Array.isArray(x)` picks the array side; `\'error\' in res` checks for a property; `x instanceof Date` for classes; an early `return` narrows everything after it.',
      ],
      code: { file: 'orders.ts', lang: 'ts', code: `function title(todo?: Todo) {\n  if (!todo) return 'Untitled';     // after this: todo is Todo\n  return todo.title;\n}\n\nfunction tags(t: string | string[]) {\n  return Array.isArray(t) ? t.join(', ') : t;\n}`, hl: [2, 7] },
      detail: [table(['Check', 'Narrows to'], ['`typeof x === \'string\'`', 'string'], ['`if (x)` / `if (!x) return`', 'not null / undefined'], ['`Array.isArray(x)`', 'the array type'], ['`\'error\' in x`', 'members with an `error` field'], ['`x instanceof Date`', 'Date']), keys('Write the check you’d write anyway; TypeScript follows it.')],
      scene: check(`function title(todo?: Todo) {\n  if (!todo) return 'Untitled';\n  return todo.title;   // Todo\n}`, 'no errors', true, { hl: [2] }),
    },
    {
      short: 'Tagged unions',
      beat: 'technique',
      title: 'Discriminated unions: shapes with a tag',
      body: [
        'Give each shape in a union a shared field with a different literal value — a **tag** — and checking the tag narrows the whole object. `type Result = { ok: true; data: Todo[] } | { ok: false; error: string }`: after `if (res.ok)`, TypeScript knows `data` is there; otherwise `error` is.',
        'It’s the cleanest way to model things that are in one of several states: loading / error / success, paid / unpaid.',
      ],
      code: { file: 'orders.ts', lang: 'ts', code: `type Result =\n  | { ok: true; data: Todo[] }\n  | { ok: false; error: string };\n\nfunction show(res: Result) {\n  if (res.ok) return res.data.length;   // data exists here\n  return res.error;                    // error exists here\n}`, hl: [2, 3, 6, 7] },
      scene: check(`type Result =\n  | { ok: true; data: Todo[] }\n  | { ok: false; error: string };\nif (res.ok) res.data; else res.error;`, 'no errors — the tag picks the shape', true, { hl: [4] }),
    },
    {
      short: 'Callbacks',
      beat: 'technique',
      title: 'Function types and callbacks',
      body: [
        'Functions are values, so they have types too: `(todo: Todo) => boolean` is “a function that takes a Todo and returns a boolean” — a filter. Pass one as a parameter, and callers get checked.',
        'For callbacks you pass to array methods, you rarely annotate anything: `todos.filter((t) => t.done)` already knows `t` is a `Todo`.',
      ],
      code: { file: 'orders.ts', lang: 'ts', code: `type Filter = (todo: Todo) => boolean;\n\nfunction pick(todos: Todo[], keep: Filter) {\n  return todos.filter(keep);\n}\n\npick(todos, (t) => !t.done);    // t: Todo — inferred`, hl: [1, 7] },
      scene: check(`type Filter = (todo: Todo) => boolean;\npick(todos, (t) => !t.done);`, 'no errors — t inferred as Todo', true, { hl: [1, 2] }),
    },
    {
      short: 'Generics',
      beat: 'technique',
      title: 'Generics: one function, many types',
      body: [
        'A function like `first(items)` should work for a list of anything — and still know what it returns. A [[generic|generic]] adds a type parameter, written in angle brackets: `function first<T>(items: T[]): T | undefined`. Call it with `Todo[]` and it returns `Todo | undefined`; with `number[]`, a `number | undefined`.',
        'You’ve already used generics: `Array<string>`, `Promise<Todo[]>`, React’s `useState<Todo[]>([])`.',
      ],
      code: { file: 'orders.ts', lang: 'ts', code: `function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\n\nconst t = first(todos);       // Todo | undefined\nconst n = first([3, 1, 2]);   // number | undefined\n\nconst [list, setList] = useState<Todo[]>([]);`, hl: [1, 5, 6] },
      detail: [table(['You write', 'T becomes'], ['`first(todos)`', '`Todo`'], ['`first([3, 1])`', '`number`'], ['`useState<Todo[]>([])`', '`Todo[]` (given explicitly)']), keys('Generics keep the type flowing through reusable code.')],
      scene: check(`function first<T>(items: T[]): T | undefined {\n  return items[0];\n}\nconst t = first(todos);   // Todo | undefined`, 'T = Todo for this call', true, { hl: [1, 4] }),
    },
    {
      short: 'Annotate less',
      beat: 'insight',
      title: 'Annotate the edges, let inference do the rest',
      body: [
        'Good TypeScript has fewer type annotations than you’d expect: the parameters of functions, the shapes of shared data, and the returns of exported functions. Inside a function, local variables and callbacks are inferred.',
        'Over-annotating (`const n: number = 3`) adds noise; annotating with a wrong, wider type (`any`, `object`) throws information away.',
      ],
      scene: check(`export function total(qty: number, price: number): number {\n  const sum = qty * price;          // inferred\n  return sum;\n}`, 'annotated at the edges only', true, { hl: [1] }),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Narrow it yourself',
      body: [
        'In the TypeScript Playground (typescriptlang.org/play) or VS Code: write `formatId(id: string | number)` and make it compile with a `typeof` check. Then model a fetch result as `{ status: \'loading\' } | { status: \'error\'; message: string } | { status: \'done\'; todos: Todo[] }` and write a function that returns a different string for each status.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: when it fixes a type error, look at *how*. Narrowing with a real check is a fix; `as string` or `!` usually just hides the problem.' },
      scene: check(`type State =\n  | { status: 'loading' }\n  | { status: 'error'; message: string }\n  | { status: 'done'; todos: Todo[] };`, 'one tag, three shapes', true, { hl: [2, 3, 4] }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Typed functions and narrowing',
      body: [
        'Annotate parameters (optional `?`, defaults, `void`); returns are inferred. On a union you may only use what every member has — {client:narrow} first with `typeof`, truthiness, `Array.isArray`, `in`, `instanceof` or an early return.',
        '{client:Discriminated unions} model states with a tag. Functions have types like `(t: Todo) => boolean`. {client:Generics} (`<T>`) keep types flowing through reusable code. Annotate the edges; let inference do the rest.',
      ],
      scene: check(`function first<T>(items: T[]): T | undefined {\n  return items[0];\n}`, 'no errors', true),
    },
  ],
});
