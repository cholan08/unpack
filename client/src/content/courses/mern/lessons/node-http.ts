import { box, browser, callout, chip, code, defineLesson, doc, field, flow, keys, link, practice, table } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: the browser on the left, the Node server in the middle, the handler's code on the right ---------- */
const page = (screen: ScreenLine[], url = 'localhost:3000/', o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(170, 300, { w: 250, h: 200, url, screen }), ...o }) as NodeSpec;
const server = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(480, 300, 'node server.js', { sub: 'listening on :3000', icon: 'node', tone: 'server', w: 240 }), ...o }) as NodeSpec;
const handler = (src: string, hl: number[] = [], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...code(820, 300, src, { file: '(req, res) => { … }', lang: 'js', w: 330, hl }), ...o }) as NodeSpec;
const wire = (o: { label?: string; back?: string; kind?: 'req' | 'err' } = {}) => ({
  links: [link('page', 'srv', { tone: 'client' }), link('srv', 'h', { tone: 'server', arrow: false })],
  flows: [flow(['page', 'srv', 'h'], { kind: o.kind ?? 'req', label: o.label ?? 'GET /', back: 'res', backLabel: o.back ?? '200', every: 4.4 })],
});

const helloSrc = `import http from 'node:http';

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from Node');
});

server.listen(3000, () => {
  console.log('http://localhost:3000');
});`;

export default defineLesson({
  goals: [
    { text: 'What a server program does', step: 1 },
    { text: 'Read the request: method, url, headers', step: 3 },
    { text: 'Write the response: status, headers, body', step: 4 },
    { text: 'Route and read a JSON body by hand', step: 6 },
    { text: 'See what Express does for you', step: 8 },
  ],
  steps: [
    {
      short: 'A server',
      beat: 'setup',
      title: 'A server is a program that waits',
      body: [
        'A script runs and exits. A [[server|server]] starts, **listens** on a [[port|port]], and then waits — for as long as it runs. Every time a [[request|request]] arrives, it calls your function with two objects: `req` (what was asked) and `res` (the answer you’re writing).',
        'Express hides this, but it’s all Node’s own `http` module underneath. Seeing it bare once makes every Express error easier to read.',
      ],
      code: { file: 'server.js', lang: 'js', code: helloSrc, hl: [3, 8] },
      scene: { nodes: { page: page([{ t: 'text', text: 'Hello from Node' }]), srv: server({ state: 'active' }), h: handler(`res.writeHead(200, …);\nres.end('Hello from Node');`, [2]) }, ...wire({ back: '200 · Hello' }) },
    },
    {
      short: 'listen',
      beat: 'technique',
      title: 'createServer, then listen',
      body: [
        '`http.createServer(handler)` makes a server that will call `handler(req, res)` for every request. `server.listen(3000)` starts listening on port 3000. Run `node server.js`, open `http://localhost:3000` — and the browser shows your text.',
        'The terminal doesn’t return to the prompt: the program is waiting. Ctrl+C stops it. If the port is taken, `listen` fails with `EADDRINUSE`.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ node server.js\nhttp://localhost:3000\n^C`, hl: [1] },
      scene: { nodes: { page: page([{ t: 'text', text: 'Hello from Node' }]), srv: server({ state: 'busy' }), h: handler(`http.createServer((req, res) => {\n  res.writeHead(200, …);\n  res.end('Hello');\n});`, [1]) }, ...wire() },
    },
    {
      short: 'req',
      beat: 'technique',
      title: 'req: what was asked',
      body: [
        '`req.method` is the HTTP method (`GET`, `POST`…), `req.url` the path plus any query string (`/api/todos?done=true`), and `req.headers` an object of the request’s headers, names in lowercase.',
        'That’s all the raw request gives you. The query string isn’t split up, and the body isn’t read yet — you’ll see why in a moment.',
      ],
      code: { file: 'server.js', lang: 'js', code: `http.createServer((req, res) => {\n  console.log(req.method, req.url);\n  // GET /api/todos?done=true\n  const url = new URL(req.url, 'http://localhost');\n  url.pathname;                    // '/api/todos'\n  url.searchParams.get('done');    // 'true'\n});`, hl: [2, 4] },
      scene: {
        nodes: {
          page: page([{ t: 'text', text: '…' }], ':3000/api/todos?done=true'),
          srv: server(),
          h: doc(820, 300, 'req', [field('method', "'GET'", { hl: true }), field('url', "'/api/todos?done=true'", { hl: true }), field('headers.accept', "'application/json'"), field('body', '(not read yet)')], { w: 340 }),
        },
        ...wire({ label: 'GET /api/todos?done=true' }),
      },
    },
    {
      short: 'res',
      beat: 'technique',
      title: 'res: status, headers, then the body',
      body: [
        'You answer in order: a **status code** and **headers** (`res.writeHead(200, {...})`, or `res.statusCode` and `res.setHeader`), then the **body** with `res.end(...)`. Forget `res.end()` and the browser spins until it times out.',
        'Sending JSON is manual: turn the data into a string with `JSON.stringify` and set `Content-Type: application/json` so the client knows what it got.',
      ],
      code: { file: 'server.js', lang: 'js', code: `const todos = [{ id: 1, title: 'Buy flour' }];\n\nres.writeHead(200, { 'Content-Type': 'application/json' });\nres.end(JSON.stringify(todos));`, hl: [3, 4] },
      detail: [callout('mistake', 'Answering twice fails: headers after the response was sent give `ERR_HTTP_HEADERS_SENT`, a second `res.end()` gives a write-after-end error. The cause is almost always a missing `return` after the first answer.'), keys('Status + headers first, then `res.end(body)` — exactly once.')],
      scene: { nodes: { page: page([{ t: 'text', text: '[{"id":1,"title":"Buy flour"}]' }], 'localhost:3000/api/todos'), srv: server(), h: handler(`res.writeHead(200, {\n  'Content-Type': 'application/json'\n});\nres.end(JSON.stringify(todos));`, [1, 4]) }, ...wire({ label: 'GET /api/todos', back: '200 · JSON' }) },
    },
    {
      short: 'Routing',
      beat: 'technique',
      title: 'Routing by hand',
      body: [
        'One handler gets **every** request, so you decide what to do with each yourself: compare `req.method` and the path, and answer accordingly — with a `404` for anything you don’t recognise.',
        'It works, but every route is another `if`, and paths with ids in them (`/api/todos/42`) need string-splitting or regular expressions.',
      ],
      code: { file: 'server.js', lang: 'js', code: `http.createServer((req, res) => {\n  const { pathname } = new URL(req.url, 'http://x');\n  if (req.method === 'GET' && pathname === '/api/todos') {\n    return sendJson(res, 200, todos);\n  }\n  if (req.method === 'GET' && pathname.startsWith('/api/todos/')) {\n    const id = Number(pathname.split('/')[3]);\n    const todo = todos.find((t) => t.id === id);\n    return todo ? sendJson(res, 200, todo) : sendJson(res, 404, { error: 'Not found' });\n  }\n  sendJson(res, 404, { error: 'Not found' });\n});`, hl: [3, 6, 11] },
      scene: {
        nodes: {
          page: page([{ t: 'error', text: '{"error":"Not found"}' }], 'localhost:3000/api/cakes'),
          srv: server(),
          r1: chip(820, 190, 'GET /api/todos → list', { tone: 'server' }),
          r2: chip(820, 300, 'GET /api/todos/:id → one', { tone: 'server' }),
          r3: chip(820, 410, 'anything else → 404', { tone: 'danger', state: 'active' }),
        },
        links: [link('page', 'srv', { tone: 'client' }), link('srv', 'r1', { arrow: false, style: 'dashed' }), link('srv', 'r2', { arrow: false, style: 'dashed' }), link('srv', 'r3', { arrow: false })],
        flows: [flow(['page', 'srv', 'r3'], { kind: 'req', label: 'GET /api/cakes', back: 'res', backLabel: '404', every: 4.4 })],
      },
    },
    {
      short: 'The body',
      beat: 'problem',
      title: 'A POST arrives — where is the body?',
      body: [
        'A form sends `POST /api/todos` with `{"title":"Buy yeast"}`. You write `JSON.parse(req.body)`… and it crashes. There is no `req.body` in plain Node.',
        'The body may be large, so Node doesn’t wait for it: `req` is a **stream**, and the body arrives in chunks after your handler has already started. You have to collect it yourself.',
      ],
      check: {
        q: 'In a plain Node `http` handler for a POST, you write `const data = JSON.parse(req.body)`. What happens?',
        options: ['data is the parsed JSON', 'It throws — req.body is undefined in plain Node; the body has to be read from the stream', 'data is an empty object', 'Node waits for the body automatically'],
        answer: 1,
        explain: '`req.body` doesn’t exist in Node’s `http` module (Express’s `express.json()` creates it). `JSON.parse(undefined)` throws a SyntaxError.',
      },
      code: { file: 'server.js', lang: 'js', code: `if (req.method === 'POST' && pathname === '/api/todos') {\n  const data = JSON.parse(req.body);   // ❌ req.body is undefined\n}`, err: [2] },
      scene: { nodes: { page: page([{ t: 'input', text: 'Buy yeast' }, { t: 'btn', text: 'Add' }]), srv: server({ state: 'error' }), h: handler(`JSON.parse(req.body)\n// SyntaxError: "undefined"\n// is not valid JSON`, [], { state: 'error' }) }, ...wire({ label: 'POST {"title":…}', kind: 'err', back: '500' }) },
    },
    {
      short: 'Read it',
      beat: 'solution',
      title: 'Collect the chunks, then parse',
      body: [
        'Read the stream with `for await`, join the chunks into one string, then `JSON.parse` it — inside a `try`, because a client can send anything. Answer `400` if it isn’t valid JSON, `201` when you’ve created the item.',
        'A real server would also cap the body size, so nobody can send a gigabyte. This is all exactly what `express.json()` does in one line.',
      ],
      code: { file: 'server.js', lang: 'js', code: `async function readJson(req) {\n  let raw = '';\n  for await (const chunk of req) raw += chunk;\n  return JSON.parse(raw);\n}\n\ntry {\n  const data = await readJson(req);\n  todos.push({ id: todos.length + 1, title: data.title });\n  sendJson(res, 201, todos.at(-1));\n} catch {\n  sendJson(res, 400, { error: 'Send valid JSON' });\n}`, hl: [3, 4, 12] },
      scene: { nodes: { page: page([{ t: 'ok', text: 'Added: Buy yeast' }]), srv: server({ state: 'ok' }), h: handler(`for await (const chunk of req)\n  raw += chunk;\nconst data = JSON.parse(raw);`, [1, 3], { state: 'ok' }) }, ...wire({ label: 'POST {"title":…}', back: '201' }) },
    },
    {
      short: 'Express',
      beat: 'insight',
      title: 'What Express does for you',
      body: [
        'Everything in this lesson works — and it’s a lot of code for very little. Express is a thin layer over exactly this `http` server that does the repetitive parts: routes with parameters (`/api/todos/:id`), body parsing, `res.json()`, a chain of [[middleware|middleware]] for things every request needs, and one place to handle errors.',
        'Same `req`, same `res`, same request–response cycle. Next lesson: the same API, in Express.',
      ],
      detail: [table(['By hand (node:http)', 'Express'], ['if (method && path) …', '`app.get(\'/api/todos\', …)`'], ['split the path for ids', '`/api/todos/:id` → `req.params.id`'], ['`new URL(…).searchParams`', '`req.query`'], ['collect chunks + JSON.parse', '`app.use(express.json())` → `req.body`'], ['writeHead + stringify + end', '`res.status(201).json(todo)`'], ['try/catch everywhere', 'one error-handling middleware']), keys('Express = node:http + routing, parsing, helpers and middleware.')],
      scene: {
        nodes: {
          page: page([{ t: 'text', text: '[{"id":1,"title":"Buy flour"}]' }], 'localhost:3000/api/todos'),
          srv: box(480, 300, 'Express', { sub: 'routing · json · middleware', icon: 'express', tone: 'server', w: 310 }),
          h: box(830, 300, 'node:http', { sub: 'the same server underneath', icon: 'node', tone: 'neutral', w: 280 }),
        },
        ...wire({ label: 'GET /api/todos', back: '200 · JSON' }),
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: route requests by hand',
      body: [
        'Write `route(method, path)` — the decision a plain Node server makes for every request. Return `{ status, body }`: `GET /` → 200 with `\'Home\'`; `GET /api/todos` → 200 with the `todos` array; `GET /api/todos/<id>` → 200 with that todo, or 404 if there isn’t one; anything else → 404 with `{ error: \'Not found\' }`.',
      ],
      practice: practice(
        'Return { status, body } for a method and path, like a plain Node server choosing what to answer.',
        `const todos = [{ id: 1, title: 'Buy flour' }, { id: 2, title: 'Bake' }];\n\nfunction route(method, path) {\n  // GET /, GET /api/todos, GET /api/todos/<id>, else 404\n}\n\nconsole.log(route('GET', '/api/todos/2'));`,
        `const todos = [{ id: 1, title: 'Buy flour' }, { id: 2, title: 'Bake' }];\n\nfunction route(method, path) {\n  if (method === 'GET' && path === '/') return { status: 200, body: 'Home' };\n  if (method === 'GET' && path === '/api/todos') return { status: 200, body: todos };\n  const m = path.match(/^\\/api\\/todos\\/(\\d+)$/);\n  if (method === 'GET' && m) {\n    const todo = todos.find((t) => t.id === Number(m[1]));\n    return todo ? { status: 200, body: todo } : { status: 404, body: { error: 'Not found' } };\n  }\n  return { status: 404, body: { error: 'Not found' } };\n}`,
        [
          { label: 'GET / → 200 Home', run: "(() => { const r = route('GET', '/'); return r.status === 200 && r.body === 'Home'; })()" },
          { label: 'GET /api/todos → the list', run: "(() => { const r = route('GET', '/api/todos'); return r.status === 200 && Array.isArray(r.body) && r.body.length === 2; })()" },
          { label: 'GET /api/todos/2 → one todo', run: "(() => { const r = route('GET', '/api/todos/2'); return r.status === 200 && r.body.title === 'Bake'; })()" },
          { label: 'GET /api/todos/9 → 404', run: "route('GET', '/api/todos/9').status === 404" },
          { label: 'POST / → 404', run: "route('POST', '/').status === 404" },
        ],
        ['Check method and path together: method === "GET" && path === "/".', 'For an id, match /^\\/api\\/todos\\/(\\d+)$/ and convert the id with Number().', 'Fall through to { status: 404, body: { error: "Not found" } } at the end.'],
      ),
      scene: { nodes: { page: page([{ t: 'text', text: '{"id":2,"title":"Bake"}' }], 'localhost:3000/api/todos/2'), srv: server(), h: handler(`route('GET', '/api/todos/2')\n// { status: 200, body: {…} }`, [1]) }, ...wire({ label: 'GET /api/todos/2' }) },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'A server without Express',
      body: [
        '`http.createServer((req, res) => …)` plus `listen(port)` is a whole {server:server}: it waits, and runs your handler for every request. `req` has the method, url and headers; the body is a {server:stream} you collect yourself. `res` takes a status and headers, then `end(body)` — exactly once.',
        'Routing, query strings, JSON bodies and errors are all yours to write by hand. Express does those parts for you, on top of this same server.',
      ],
      scene: { nodes: { page: page([{ t: 'text', text: 'Hello from Node' }]), srv: server(), h: handler(`http.createServer((req, res) => {\n  res.writeHead(200, …);\n  res.end('Hello');\n});`) }, ...wire() },
    },
  ],
});
