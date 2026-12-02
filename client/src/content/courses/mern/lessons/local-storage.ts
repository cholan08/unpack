import { box, browser, callout, chip, db, defineLesson, flow, h, keys, link, practice, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the page on the left, the browser's storage on the right ---------- */
const page = (todos: string[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...browser(200, 300, {
      w: 270,
      h: 250,
      url: 'todos.app',
      screen: [{ t: 'h', text: 'My todos' }, ...(todos.length ? todos.map((text) => ({ t: 'item' as const, text })) : [{ t: 'text' as const, text: 'Nothing yet' }]), { t: 'btn', text: 'Add' }],
    }),
    ...o,
  }) as NodeSpec;
const store = (items: string[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...db(790, 300, 'localStorage', { items, w: 300, h: 200, tone: 'data', sub: 'this site only' }), ...o }) as NodeSpec;
const two = ['Buy milk', 'Call Ada'];

export default defineLesson({
  goals: [
    { text: 'Why page data disappears on reload', step: 1 },
    { text: 'setItem, getItem, removeItem', step: 2 },
    { text: 'Store objects as JSON', step: 4 },
    { text: 'Load safely: null and broken data', step: 5 },
    { text: 'What never to store there', step: 7 },
  ],
  steps: [
    {
      short: 'Gone',
      beat: 'setup',
      title: 'Refresh the page and everything is gone',
      body: [
        'Your todos live in a JavaScript variable, and variables live in the page’s memory. Reload the tab and that memory is thrown away — the list starts empty again.',
        'To keep small things between visits — a theme, a draft, a list for a demo app — the browser gives every website a little persistent box: [[local-storage|localStorage]].',
      ],
      code: { file: 'app.js', lang: 'js', code: `let todos = [];          // lives in memory\naddTodo('Buy milk');\n// … press reload …\n// todos is [] again ❌`, err: [4] },
      scene: {
        nodes: {
          before: page(two),
          mem: chip(510, 300, 'todos (in memory)', { tone: 'warn', icon: 'cpu' }),
          after: page([], { x: 800, state: 'error' }),
        },
        links: [link('before', 'mem'), link('mem', 'after', { state: 'error', label: 'reload' })],
      },
    },
    {
      short: 'API',
      beat: 'technique',
      title: 'setItem, getItem, removeItem',
      body: [
        '`localStorage.setItem(key, value)` saves a value under a key; `getItem(key)` reads it back — after a reload, after closing the browser, next week. `removeItem(key)` deletes one entry.',
        'The data belongs to your site’s [[origin]] (scheme + domain + port) and stays on that device, in that browser. The server never sees it.',
      ],
      code: { file: 'theme.js', lang: 'js', code: `localStorage.setItem('theme', 'dark');\nlocalStorage.getItem('theme');     // 'dark' — even after a reload\nlocalStorage.removeItem('theme');\nlocalStorage.getItem('theme');     // null`, hl: [1, 2] },
      scene: {
        nodes: { p: page(two), s: store(["theme: 'dark'"]) },
        links: [link('p', 's', { tone: 'data' })],
        flows: [flow(['p', 's'], { kind: 'data', label: 'setItem', back: 'res', backLabel: 'getItem', every: 4 })],
      },
    },
    {
      short: 'Strings only',
      beat: 'problem',
      title: 'It only stores strings',
      body: [
        'Every value is converted to a **string** on the way in. Numbers come back as `\'3\'`, `true` as `\'true\'` — and an array of objects becomes the useless string `\'[object Object]\'`.',
        'No error, no warning: you only find out when you read it back.',
      ],
      check: {
        q: "`localStorage.setItem('todos', [{ text: 'Buy milk' }])` — what does `getItem('todos')` return?",
        options: ["The array [{ text: 'Buy milk' }]", "'[object Object]'", 'null', 'It throws a TypeError'],
        answer: 1,
        explain: 'Values are turned into strings with `String(value)`, and an array of objects stringifies to `"[object Object]"`. Use `JSON.stringify` to keep the structure.',
      },
      code: { file: 'app.js', lang: 'js', code: `localStorage.setItem('count', 3);\nlocalStorage.getItem('count');   // '3' — a string\n\nlocalStorage.setItem('todos', todos);\nlocalStorage.getItem('todos');   // '[object Object]' ❌`, err: [5] },
      scene: {
        nodes: { p: page(two), s: store(["count: '3'", "todos: '[object Object]'"], { state: 'error' }) },
        links: [link('p', 's', { state: 'error' })],
        flows: [flow(['p', 's'], { kind: 'err', label: 'String(todos)', every: 3.6 })],
      },
    },
    {
      short: 'JSON',
      beat: 'solution',
      title: 'Save as JSON, read with JSON.parse',
      body: [
        'Turn the data into a [[json|JSON]] string before saving with `JSON.stringify`, and back into real arrays and objects after reading with `JSON.parse`.',
        'Save whenever the data changes — right after adding or deleting a todo — and load once when the page starts.',
      ],
      code: { file: 'store.js', lang: 'js', code: `function saveTodos(todos) {\n  localStorage.setItem('todos', JSON.stringify(todos));\n}\nfunction loadTodos() {\n  return JSON.parse(localStorage.getItem('todos'));\n}`, hl: [2, 5] },
      scene: {
        nodes: {
          p: page(two),
          enc: box(490, 210, 'JSON.stringify', { tone: 'warn', w: 190 }),
          dec: box(490, 400, 'JSON.parse', { tone: 'warn', w: 190 }),
          s: store([`todos: '[{"text":"Buy milk"},…]'`], { state: 'ok' }),
        },
        links: [link('p', 'enc', { tone: 'warn' }), link('enc', 's', { tone: 'data' }), link('s', 'dec', { tone: 'data' }), link('dec', 'p', { tone: 'warn' })],
        flows: [flow(['p', 'enc', 's'], { kind: 'data', label: ['array', 'text'], every: 4.4 }), flow(['s', 'dec', 'p'], { kind: 'res', label: ['text', 'array'], every: 4.4, offset: 2.2 })],
      },
    },
    {
      short: 'Load safely',
      beat: 'problem',
      title: 'First visit: null. Broken data: an exception',
      body: [
        'On a first visit there is nothing saved: `getItem` returns `null`, and `JSON.parse(null)` gives `null` — not the empty array your code expects. And if the stored text is broken (an old format, a manual edit), `JSON.parse` **throws** and the app won’t start.',
        'Load with a default and a `try`/`catch`, and check the shape before trusting it.',
      ],
      code: { file: 'store.js', lang: 'js', code: `function loadTodos() {\n  try {\n    const data = JSON.parse(localStorage.getItem('todos'));\n    return Array.isArray(data) ? data : [];\n  } catch {\n    return [];        // broken JSON → start fresh\n  }\n}`, hl: [4, 6] },
      detail: [
        h('Three situations, one function'),
        walk(['first visit', '`getItem` → `null`; `JSON.parse(null)` → `null`; not an array → `[]`.'], ['saved list', 'parses to an array → returned as is.'], ['broken text', '`JSON.parse` throws → `catch` → `[]`.']),
        callout('tip', 'Put a version in the key (`todos:v2`) when you change the shape of what you save. Old data under the old key is simply ignored.'),
        keys('`getItem` returns `null` for a missing key.', 'Wrap `JSON.parse` in `try`/`catch` and check the shape.'),
      ],
      scene: {
        nodes: {
          p: page([]),
          fn: box(500, 300, 'loadTodos()', { sub: 'try · check · default', tone: 'ok', icon: 'shield', w: 230, state: 'ok' }),
          s: store(["todos: 'oops{'"], { state: 'error' }),
          out: chip(500, 440, 'broken → [] (app still starts)', { tone: 'ok' }),
        },
        links: [link('s', 'fn', { state: 'error' }), link('fn', 'p', { tone: 'ok' }), link('fn', 'out', { tone: 'ok' })],
      },
    },
    {
      short: 'Scope & size',
      beat: 'technique',
      title: 'Per site, per browser, about 5 MB, synchronous',
      body: [
        'Each origin gets its own storage — other sites can’t read yours. It is usually around **5 MB** per origin, and every call is **synchronous**: reading or writing a big value pauses your page while it happens.',
        '`sessionStorage` has the same API but lasts only for that tab: close it and the data is gone.',
      ],
      detail: [
        table(['', '`localStorage`', '`sessionStorage`', 'a cookie'], ['Lasts', 'until cleared', 'until the tab closes', 'until it expires'], ['Shared', 'all tabs of the site', 'one tab', 'sent to the server too'], ['Size', '~5 MB', '~5 MB', '~4 KB'], ['Readable by JS', 'yes', 'yes', 'unless `HttpOnly`']),
        keys('Storage belongs to one origin on one device.', 'Keep values small: calls block the page.'),
      ],
      code: { file: 'app.js', lang: 'js', code: `sessionStorage.setItem('step', '2');  // this tab only\nlocalStorage.length;                  // how many keys\nlocalStorage.clear();                 // remove everything for this site`, hl: [1] },
      scene: {
        nodes: {
          a: box(260, 200, 'todos.app', { sub: 'its own storage', tone: 'client', icon: 'globe', w: 230 }),
          sa: chip(260, 330, "todos: '[…]'", { tone: 'data' }),
          b: box(740, 200, 'other-site.com', { sub: 'can’t read todos.app', tone: 'neutral', icon: 'globe', w: 260 }),
          sb: chip(740, 330, "cart: '[…]'", { tone: 'data' }),
          lim: chip(500, 460, '≈ 5 MB per site · synchronous', { tone: 'warn', icon: 'gauge' }),
        },
        links: [link('a', 'sa', { tone: 'data' }), link('b', 'sb', { tone: 'data' }), link('a', 'b', { style: 'dashed', state: 'error', label: 'blocked' })],
      },
    },
    {
      short: 'Never store',
      beat: 'tradeoff',
      title: 'Anything on the page can read it',
      body: [
        'Every script running on your page — yours, a library’s, or an attacker’s injected through [[xss|XSS]] — can read all of localStorage. So it is the **wrong** place for passwords, session tokens and personal data.',
        'Keep login sessions in `HttpOnly` cookies that JavaScript can’t read (the Auth part of this course shows how), keep real data on your server, and use **IndexedDB** when you need lots of structured data offline.',
      ],
      code: { file: 'app.js', lang: 'js', code: `localStorage.setItem('theme', 'dark');      // ✅ a preference\nlocalStorage.setItem('draft', text);        // ✅ unsaved work\nlocalStorage.setItem('token', jwt);         // ❌ readable by any script`, hl: [1, 2], err: [3] },
      scene: {
        nodes: {
          ok: box(260, 210, 'theme · draft · filters', { sub: 'fine in localStorage', tone: 'ok', w: 270, state: 'ok' }),
          bad: box(260, 400, 'tokens · passwords', { sub: 'never here', tone: 'danger', w: 270, state: 'error' }),
          s: store(["theme: 'dark'", "token: 'eyJhbGci…'"], { state: 'error' }),
          xss: chip(790, 480, 'injected script reads it all', { tone: 'danger', icon: 'bug' }),
        },
        links: [link('ok', 's', { tone: 'ok' }), link('bad', 's', { state: 'error' }), link('xss', 's', { state: 'error' })],
        flows: [flow(['s', 'xss'], { kind: 'err', label: 'token', every: 3.6 })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: save and load safely',
      body: [
        'Write `saveTodos(storage, todos)` and `loadTodos(storage)`. They take the storage as a parameter (the runner has no real `localStorage`; the tests pass in a fake with `getItem` and `setItem`). `loadTodos` must return `[]` when nothing is saved, when the JSON is broken, or when it isn’t an array.',
      ],
      practice: practice(
        "Save todos as JSON under 'todos'; load them back, falling back to [].",
        `function saveTodos(storage, todos) {\n  // storage.setItem(…)\n}\n\nfunction loadTodos(storage) {\n  // storage.getItem(…), JSON.parse, try / catch\n}`,
        `function saveTodos(storage, todos) {\n  storage.setItem('todos', JSON.stringify(todos));\n}\n\nfunction loadTodos(storage) {\n  try {\n    const data = JSON.parse(storage.getItem('todos'));\n    return Array.isArray(data) ? data : [];\n  } catch {\n    return [];\n  }\n}`,
        [
          { label: 'round trip keeps the data', run: "(() => { const m = {}; const s = { setItem: (k, v) => (m[k] = String(v)), getItem: (k) => (k in m ? m[k] : null) }; saveTodos(s, [{ text: 'Buy milk' }]); const t = loadTodos(s); return t.length === 1 && t[0].text === 'Buy milk'; })()" },
          { label: 'nothing saved → []', run: '(() => { const s = { getItem: () => null, setItem() {} }; const t = loadTodos(s); return Array.isArray(t) && t.length === 0; })()' },
          { label: 'broken JSON → []', run: "(() => { const s = { getItem: () => 'oops{', setItem() {} }; const t = loadTodos(s); return Array.isArray(t) && t.length === 0; })()" },
          { label: 'not an array → []', run: "(() => { const s = { getItem: () => '{\"a\":1}', setItem() {} }; const t = loadTodos(s); return Array.isArray(t) && t.length === 0; })()" },
        ],
        ["saveTodos: storage.setItem('todos', JSON.stringify(todos));", 'loadTodos: try { const data = JSON.parse(storage.getItem(\'todos\')); … } catch { return []; }', 'Return data only if Array.isArray(data).'],
      ),
      scene: {
        nodes: { p: page(two), s: store([`todos: '[{"text":"Buy milk"}]'`], { state: 'ok' }) },
        links: [link('p', 's', { tone: 'data' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Saving in the browser',
      body: [
        '{data:localStorage} keeps small values per site, per browser, across reloads: `setItem`, `getItem`, `removeItem`. It stores {warn:strings only}, so save with `JSON.stringify` and load with `JSON.parse` — inside `try`/`catch`, with a default for the first visit.',
        'It holds about 5 MB and blocks while it works. Any script on the page can read it, so {danger:never store tokens or secrets} there; use `HttpOnly` cookies for sessions and your server for real data.',
      ],
      scene: { nodes: { p: page(two), s: store(["theme: 'dark'", `todos: '[…]'`]) }, links: [link('p', 's', { tone: 'data' })] },
    },
  ],
});
