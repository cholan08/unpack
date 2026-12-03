import { box, chip, code, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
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

const src = (s: string, o: { hl?: number[]; err?: number[]; file?: string; lang?: string } = {}): NodeSpec =>
  code(300, 300, s, { file: o.file ?? 'src/api.ts', lang: o.lang ?? 'ts', w: 480, hl: o.hl, err: o.err });
const checker = (said: string, ok: boolean, tone?: NodeSpec['tone']): NodeSpec =>
  code(810, 300, wrap(said), { file: 'TypeScript says', lang: 'text', w: 330, tone: tone ?? (ok ? 'ok' : 'danger'), state: ok ? 'ok' : 'error' });
const check = (s: string, said: string, ok: boolean, o: { hl?: number[]; err?: number[]; tone?: NodeSpec['tone']; file?: string; lang?: string } = {}): Scene => ({
  nodes: { src: src(s, o), tsc: checker(said, ok, o.tone) },
  links: [link('src', 'tsc', { tone: ok ? 'ok' : 'danger', label: 'checks' })],
  flows: [flow(['src', 'tsc'], { kind: ok ? 'data' : 'err', label: 'type check', every: 4 })],
});

export default defineLesson({
  goals: [
    { text: 'tsconfig and strict mode', step: 1 },
    { text: 'Type-check in the build', step: 2 },
    { text: 'Types for packages, React props and state', step: 4 },
    { text: 'Validate outside data and infer its type', step: 6 },
    { text: 'Spot the escape hatches: any, as, !', step: 7 },
  ],
  steps: [
    {
      short: 'tsconfig',
      beat: 'setup',
      title: 'tsconfig.json — and turn strict on',
      body: [
        'A TypeScript project has a `tsconfig.json`: which files to check, which JavaScript version to target, and how strict to be. Templates write one for you — `npm create vite@latest` and pick *React + TypeScript*.',
        'The setting that matters most is `"strict": true`. It turns on the checks that catch real bugs, null handling above all. Starting strict is easy; adding strict to a big loose project later is painful.',
      ],
      code: { file: 'tsconfig.json', lang: 'json', code: `{\n  "compilerOptions": {\n    "target": "ES2022",\n    "module": "ESNext",\n    "strict": true,\n    "noUncheckedIndexedAccess": true,\n    "jsx": "react-jsx"\n  },\n  "include": ["src"]\n}`, hl: [5, 6] },
      detail: [table(['Option', 'Does'], ['`strict`', 'the full set of safety checks (null, implicit any…)'], ['`noUncheckedIndexedAccess`', '`list[0]` may be undefined — as it really can be'], ['`target`', 'which JavaScript to produce'], ['`include`', 'which files to check']), keys('Always `"strict": true`, from day one.')],
      scene: check(`{\n  "compilerOptions": {\n    "strict": true\n  }\n}`, 'strict: null, any and more are checked', true, { file: 'tsconfig.json', lang: 'json', hl: [3] }),
    },
    {
      short: 'Check it',
      beat: 'technique',
      title: 'Make the build fail on type errors',
      body: [
        'Vite’s dev server strips types for speed and **doesn’t** check them, so a page can run with type errors in it. Put the checker in the scripts: `"build": "tsc -b && vite build"` (what Vite’s template — and this site — does), and `"typecheck": "tsc --noEmit"` to run on demand.',
        'Then CI runs the build on every push, and a type error can’t reach users.',
      ],
      code: { file: 'package.json', lang: 'json', code: `"scripts": {\n  "dev": "vite",\n  "build": "tsc -b && vite build",\n  "typecheck": "tsc --noEmit"\n}`, hl: [3, 4] },
      scene: {
        nodes: {
          a: chip(200, 300, 'git push', { tone: 'neutral', icon: 'waypoints' }),
          b: box(500, 300, 'tsc -b', { sub: '1 error → build fails', icon: 'shield', tone: 'danger', w: 240, state: 'error' }),
          c: chip(800, 300, 'vite build (skipped)', { tone: 'neutral', state: 'dim' }),
        },
        links: [link('a', 'b', { tone: 'neutral' }), link('b', 'c', { state: 'off' })],
        flows: [flow(['a', 'b'], { kind: 'err', label: 'type error', every: 3.8 })],
      },
    },
    {
      short: 'Packages',
      beat: 'technique',
      title: 'Types for the packages you use',
      body: [
        'Most packages ship their own types (React Router, Zod, Mongoose, Vite). Some only have community-written types in a separate package from DefinitelyTyped, named `@types/<package>` — install them as dev dependencies: `npm i -D @types/express @types/node`.',
        'If an import shows “Could not find a declaration file for module …”, look for its `@types` package.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm install express\n$ npm install -D @types/express @types/node typescript`, hl: [2] },
      scene: check(`import express from 'express';\n// with @types/express installed:\n// req and res are fully typed`, 'types from @types/express', true, { file: 'server.ts', hl: [1] }),
    },
    {
      short: 'React',
      beat: 'technique',
      title: 'Typing React components',
      body: [
        'In React, the props are the component’s parameters — describe them with a type, and every place that renders it is checked: a missing prop, a wrong type, a misspelled callback. Give `useState` a type when the starting value doesn’t say enough (an empty array).',
      ],
      code: { file: 'src/TodoItem.tsx', lang: 'tsx', code: `type Props = {\n  todo: Todo;\n  onToggle: (id: number) => void;\n};\n\nexport function TodoItem({ todo, onToggle }: Props) {\n  return <li onClick={() => onToggle(todo.id)}>{todo.title}</li>;\n}\n\nconst [todos, setTodos] = useState<Todo[]>([]);\n\n<TodoItem todo={t} />   // ✗ Property 'onToggle' is missing …`, hl: [1, 6, 10], err: [12] },
      scene: check(`type Props = { todo: Todo; onToggle: (id: number) => void };\n<TodoItem todo={t} />`, 'Property ‘onToggle’ is missing', false, { file: 'src/TodoList.tsx', lang: 'tsx', err: [2] }),
    },
    {
      short: 'as Todo[]',
      beat: 'problem',
      title: 'Data from outside isn’t really typed',
      body: [
        '`await res.json()` returns `any`: TypeScript can’t know what a server will send. The tempting fix is `as Todo[]` — but `as` is a **promise you make to the checker**, not a check. If the API sends `{ "error": "Unauthorized" }`, it compiles fine and crashes later.',
      ],
      check: {
        q: 'You write `const todos = (await res.json()) as Todo[];` and the API actually returns `{ "error": "Unauthorized" }`. What happens?',
        options: ['TypeScript throws when the response arrives', 'It compiles; then `todos.map` crashes at runtime — `as` checked nothing', 'The value becomes an empty array', 'Fetch fails with a type error'],
        answer: 1,
        explain: '`as` tells the compiler to trust you; it adds no runtime check. Anything from outside — APIs, forms, localStorage, files — must be validated at runtime.',
      },
      code: { file: 'src/api.ts', lang: 'ts', code: `const todos = (await res.json()) as Todo[];   // a promise, not a check\ntodos.map((t) => t.title);\n// TypeError: todos.map is not a function`, err: [3] },
      scene: check(`const todos = (await res.json()) as Todo[];\ntodos.map((t) => t.title);`, 'compiles fine · crashes at runtime', false, { tone: 'warn', err: [2] }),
    },
    {
      short: 'Zod',
      beat: 'solution',
      title: 'Validate at the edge — and get the type for free',
      body: [
        'Describe the data once with a schema library like **Zod**: the schema checks real values at runtime, and `z.infer` turns it into the TypeScript type. One source of truth: if the schema and the data disagree, you get a clear error at the edge instead of a crash deep inside.',
        'The same schemas validate request bodies on an Express server — the Validation lesson’s idea, typed.',
      ],
      code: { file: 'src/api.ts', lang: 'ts', code: `import { z } from 'zod';\n\nconst Todo = z.object({\n  id: z.number(),\n  title: z.string(),\n  done: z.boolean(),\n});\ntype Todo = z.infer<typeof Todo>;          // the type, from the schema\n\nconst todos = Todo.array().parse(await res.json());   // checked at runtime`, hl: [8, 10] },
      detail: [walk(['schema', 'what valid data looks like — checked at runtime'], ['z.infer', 'the TypeScript type, derived from the schema'], ['parse', 'returns typed data or throws a clear error']), keys('Validate outside data at runtime; infer the type from the validator.')],
      scene: check(`const Todo = z.object({ id: z.number(), title: z.string() });\ntype Todo = z.infer<typeof Todo>;\nconst todos = Todo.array().parse(data);`, 'typed and checked at runtime', true, { hl: [2, 3] }),
    },
    {
      short: 'Escape hatches',
      beat: 'tradeoff',
      title: 'Escape hatches: any, as, ! and @ts-ignore',
      body: [
        'TypeScript lets you overrule it. `any` turns checking off for a value; `as` asserts a type; `!` asserts “not null”; `// @ts-ignore` hides the next error. Each is occasionally right — a test, a library with wrong types — and each removes the protection you added TypeScript for.',
        'AI assistants reach for them to make errors disappear. In review, treat every one as a question: what real check could replace it?',
      ],
      detail: [table(['Hatch', 'Says', 'Usually better'], ['`any`', '“don’t check this”', '`unknown` + narrowing'], ['`x as Todo`', '“trust me, it’s a Todo”', 'validate (Zod) or narrow'], ['`user!.name`', '“never null”', '`if (!user) return …`'], ['`@ts-ignore`', '“hide the error”', 'fix it, or `@ts-expect-error` with a reason']), keys('Each hatch disables the checker; review every one, especially in AI code.')],
      scene: check(`const data: any = await res.json();\nconst user = data as User;\nuser!.name;   // @ts-ignore`, '4 checks switched off', false, { tone: 'warn', err: [1, 2, 3] }),
    },
    {
      short: 'Server',
      beat: 'technique',
      title: 'TypeScript on the server',
      body: [
        'Node runs JavaScript, so TypeScript on the server needs its types stripped too. Recent Node versions can do it themselves: `node server.ts` runs a `.ts` file directly, as long as it only uses syntax that can simply be erased (no `enum`s, for example). `tsx watch server.ts` is a popular alternative that handles everything and restarts on save.',
        'Either way, type-checking is still `tsc --noEmit` — stripping doesn’t check.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ node server.ts            # recent Node: strips the types itself\n$ npx tsx watch server.ts   # or: tsx, with restart on save\n$ npx tsc --noEmit          # the actual type check`, hl: [1, 2, 3] },
      scene: check(`app.get('/api/todos/:id', (req, res) => {\n  const id = Number(req.params.id);   // params: string\n  …\n});`, 'req.params typed by @types/express', true, { file: 'server.ts', hl: [2] }),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'A strict project of your own',
      body: [
        'Create a project with `npm create vite@latest` → React → TypeScript. Confirm `strict` is on, add a `Todo` type and a typed `TodoItem` component, then break it on purpose (a missing prop, a misspelled field) and run `npm run build` to see the build fail.',
        'Then add Zod, write a `Todo` schema, infer the type from it, and use it to parse a JSON response.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to “find every any, as, ! and @ts-ignore in this file and replace each with a real check”. Review each change — that prompt turns the AI from a source of escape hatches into a remover of them.' },
      scene: check(`npm create vite@latest todo-app\n  → React → TypeScript\nnpm run build   # tsc -b && vite build`, 'strict, checked in the build', true, { file: 'terminal', lang: 'bash' }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'TypeScript in a real project',
      body: [
        '`tsconfig.json` with `"strict": true`; put `tsc` in the build (`tsc -b && vite build`) because Vite and Node only strip types. Packages ship types or have `@types/…`. Type React props with a `Props` type and empty `useState` values with `<T>`.',
        'Outside data is untyped: {ok:validate it with a schema} (Zod) and infer the type from it — `as` checks nothing. {warn:any, as, ! and @ts-ignore} each switch the checker off; replace them with real checks, especially in AI code.',
      ],
      scene: check(`const Todo = z.object({ id: z.number(), title: z.string() });\ntype Todo = z.infer<typeof Todo>;`, 'one source of truth', true),
    },
  ],
});
