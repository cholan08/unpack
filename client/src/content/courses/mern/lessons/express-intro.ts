import { browser, callout, chip, defineLesson, doc, field, flow, keys, link, table, zone } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: a client on the left, the Express app (its routes) in the middle, the data on the right ---------- */
const client = (screen: ScreenLine[], url = 'localhost:3000/api/todos', o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(150, 300, { w: 270, h: 200, url, screen }), ...o }) as NodeSpec;
const app = zone(530, 300, 360, 470, 'Express app · server.js', { tone: 'server', icon: 'express' });
type R = 'list' | 'one' | 'create' | 'miss';
const routes = (on?: R, o: { body?: boolean } = {}) => ({
  json: chip(530, 130, o.body === false ? '(no express.json())' : 'app.use(express.json())', { tone: o.body === false ? 'danger' : 'server', state: o.body === false ? 'error' : undefined }),
  list: chip(530, 220, 'GET /api/todos', { tone: 'server', state: on === 'list' ? 'active' : undefined }),
  one: chip(530, 300, 'GET /api/todos/:id', { tone: 'server', state: on === 'one' ? 'active' : undefined }),
  create: chip(530, 380, 'POST /api/todos', { tone: 'server', state: on === 'create' ? 'active' : undefined }),
  miss: chip(530, 470, '(no match) → 404', { tone: 'neutral', state: on === 'miss' ? 'active' : undefined }),
});
const data = (o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...doc(870, 300, 'todos (in memory)', [field('', '{ id: 1, title: "Buy flour" }'), field('', '{ id: 2, title: "Bake" }')], { w: 260 }), ...o }) as NodeSpec;
const scene = (on: R | undefined, label: string, back: string, o: { body?: boolean; screen?: ScreenLine[]; url?: string; kind?: 'req' | 'err' } = {}) => ({
  nodes: { app, client: client(o.screen ?? [{ t: 'text', text: '[{"id":1,…},{"id":2,…}]' }], o.url), ...routes(on, o), data: data() },
  links: [link('client', 'json', { tone: 'client' }), link('json', on ?? 'list', { arrow: false, tone: 'server' }), link(on ?? 'list', 'data', { style: 'dashed', tone: 'data' })],
  flows: on ? [flow(['client', 'json', on], { kind: o.kind ?? 'req', label, back: 'res', backLabel: back, every: 4.4 })] : [],
});

const serverSrc = `import express from 'express';

const app = express();
app.use(express.json());

const todos = [{ id: 1, title: 'Buy flour' }, { id: 2, title: 'Bake' }];

app.get('/api/todos', (req, res) => {
  res.json(todos);
});

app.listen(3000, () => console.log('http://localhost:3000'));`;

export default defineLesson({
  goals: [
    { text: 'Install Express and start a server', step: 1 },
    { text: 'Routes: a method plus a path', step: 2 },
    { text: 'Route parameters and the query string', step: 4 },
    { text: 'Read a JSON body with express.json()', step: 6 },
    { text: 'Split routes into routers', step: 9 },
  ],
  steps: [
    {
      short: 'Hello',
      beat: 'setup',
      title: 'The same server, in a few lines',
      body: [
        '`npm install express`, then: create an `app`, describe its routes, and `listen` on a port. Express is the most widely used web framework for Node — and underneath, it’s the same `http` server you wrote by hand in the last lesson.',
        'The code below is a complete JSON API for a list of todos. Run it with `node --watch server.js` and open `http://localhost:3000/api/todos`.',
      ],
      code: { file: 'server.js', lang: 'js', code: serverSrc, hl: [3, 8, 9, 12] },
      detail: [callout('tip', 'This course uses **Express 5**, the current major version (it’s what `npm install express` gives you today). Many tutorials still show Express 4; the basics in this lesson are the same in both.'), keys('`express()` → app; `app.get(path, handler)` → a route; `app.listen(port)` → start.')],
      scene: scene('list', 'GET /api/todos', '200 · JSON'),
    },
    {
      short: 'Routes',
      beat: 'technique',
      title: 'A route is a method plus a path',
      body: [
        'A [[route|route]] says: when a request with **this method** and **this path** arrives, run **this function**. `app.get`, `app.post`, `app.put`, `app.patch` and `app.delete` match the HTTP methods. Express checks routes top to bottom and runs the first that matches.',
        'If nothing matches, Express answers `404 Cannot GET /whatever` for you.',
      ],
      code: { file: 'server.js', lang: 'js', code: `app.get('/api/todos', listTodos);\napp.get('/api/todos/:id', getTodo);\napp.post('/api/todos', createTodo);\napp.patch('/api/todos/:id', updateTodo);\napp.delete('/api/todos/:id', deleteTodo);`, hl: [1, 3] },
      scene: scene('miss', 'GET /api/cakes', '404'),
    },
    {
      short: 'req & res',
      beat: 'technique',
      title: 'req and res, with helpers',
      body: [
        'Handlers get the same `req` and `res` as plain Node, with helpers added. `res.json(data)` sets the JSON header and sends the data in one call; `res.status(201)` sets the status and can be chained; `res.send(\'text\')` sends text or HTML; `res.sendStatus(204)` sends just a status.',
        'Send **one** response per request, and `return` after it so the code below doesn’t try to answer again.',
      ],
      code: { file: 'server.js', lang: 'js', code: `app.get('/api/todos', (req, res) => {\n  res.json(todos);                          // 200 + JSON\n});\n\napp.delete('/api/todos/:id', (req, res) => {\n  // …remove it…\n  res.sendStatus(204);                      // no content\n});`, hl: [2, 7] },
      detail: [table(['Helper', 'Sends'], ['`res.json(x)`', 'x as JSON (200 unless set)'], ['`res.status(404).json({…})`', 'a status + JSON'], ['`res.send(\'Hi\')`', 'text or HTML'], ['`res.sendStatus(204)`', 'a status, no body'], ['`res.redirect(\'/login\')`', 'a 302 redirect'])],
      scene: scene('list', 'GET /api/todos', '200 · JSON'),
    },
    {
      short: ':id',
      beat: 'technique',
      title: 'Route parameters and the query string',
      body: [
        'A path segment starting with `:` is a **parameter**: `/api/todos/:id` matches `/api/todos/2`, and `req.params.id` is `\'2\'`. Parameters are always **strings** — convert before comparing with a number.',
        'The [[query-string|query string]] (`?done=true&limit=10`) is already parsed into `req.query` — also strings.',
      ],
      code: { file: 'server.js', lang: 'js', code: `app.get('/api/todos/:id', (req, res) => {\n  const id = Number(req.params.id);        // '2' → 2\n  const todo = todos.find((t) => t.id === id);\n  if (!todo) return res.status(404).json({ error: 'Not found' });\n  res.json(todo);\n});\n\n// GET /api/todos?done=true  →  req.query.done === 'true'`, hl: [2, 4] },
      detail: [callout('mistake', '`todos.find((t) => t.id === req.params.id)` never finds anything: `2 === \'2\'` is false. Convert the parameter first.'), keys('`req.params` from `:name` in the path; `req.query` from `?a=b`. Both are strings.')],
      scene: scene('one', 'GET /api/todos/2', '200', { screen: [{ t: 'text', text: '{"id":2,"title":"Bake"}' }], url: 'localhost:3000/api/todos/2' }),
    },
    {
      short: 'No body',
      beat: 'problem',
      title: 'POST /api/todos — and req.body is undefined',
      body: [
        'You add a `POST` route that reads `req.body.title` and test it with a JSON body. It crashes: `Cannot read properties of undefined (reading \'title\')`.',
        'Express doesn’t read request bodies unless you ask. As in plain Node, the body is a stream; something has to collect and parse it.',
      ],
      check: {
        q: 'An Express app has `app.post(\'/api/todos\', (req, res) => res.json(req.body.title))` and no `app.use(express.json())`. A client POSTs `{"title":"Bake"}`. What happens?',
        options: ['It answers "Bake"', 'req.body is undefined, so reading .title throws', 'Express parses JSON automatically', 'It answers an empty object'],
        answer: 1,
        explain: 'Without a body-parsing middleware, Express leaves `req.body` undefined. `express.json()` reads JSON bodies (with Content-Type: application/json) and sets `req.body`.',
      },
      code: { file: 'server.js', lang: 'js', code: `const app = express();\n// app.use(express.json());   ← missing\n\napp.post('/api/todos', (req, res) => {\n  const title = req.body.title;    // ❌ req.body is undefined\n});`, err: [5] },
      scene: scene('create', 'POST {"title":"Bake"}', '500', { body: false, kind: 'err', screen: [{ t: 'error', text: 'TypeError: …reading \'title\'' }] }),
    },
    {
      short: 'express.json',
      beat: 'solution',
      title: 'express.json(): bodies, parsed',
      body: [
        '`app.use(express.json())` near the top adds a [[middleware|middleware]] that runs before your routes: for requests with `Content-Type: application/json`, it collects the body, parses it and puts the result on `req.body`. Invalid JSON gets a `400` automatically.',
        'Then a create route is short: read the body, **check it** (never trust a client — the Validation lesson goes further), add the item, answer `201 Created` with it.',
      ],
      code: { file: 'server.js', lang: 'js', code: `app.use(express.json());\n\napp.post('/api/todos', (req, res) => {\n  const title = String(req.body?.title ?? '').trim();\n  if (!title) return res.status(400).json({ error: 'title is required' });\n  const todo = { id: todos.length + 1, title };\n  todos.push(todo);\n  res.status(201).json(todo);\n});`, hl: [1, 5, 8] },
      scene: scene('create', 'POST {"title":"Bake"}', '201', { screen: [{ t: 'ok', text: '{"id":3,"title":"Bake"}' }] }),
    },
    {
      short: 'Status codes',
      beat: 'technique',
      title: 'Answer with the right status',
      body: [
        'The [[status-code|status code]] is the first thing a client checks. `200` OK, `201` Created (after a POST), `204` No Content (after a DELETE), `400` the request is wrong, `404` it doesn’t exist, `500` the server broke.',
        'Pair errors with a small JSON body — `{ "error": "title is required" }` — so the frontend can show a useful message.',
      ],
      detail: [table(['Code', 'When'], ['200', 'here’s what you asked for'], ['201', 'created — send the new item'], ['204', 'done, nothing to send'], ['400', 'bad input (missing title…)'], ['404', 'no such item or route'], ['500', 'our bug']), keys('Status for machines, `{ error }` for people.')],
      scene: scene('one', 'GET /api/todos/9', '404', { screen: [{ t: 'error', text: '{"error":"Not found"}' }], url: 'localhost:3000/api/todos/9' }),
    },
    {
      short: 'Try requests',
      beat: 'technique',
      title: 'Test your API without a frontend',
      body: [
        'A browser address bar only sends `GET`. To try `POST`, `PATCH` and `DELETE`, use `curl` in a terminal, a REST client in your editor (VS Code’s REST Client or Thunder Client), or a tool like Postman or Bruno. Or the **Playground**, whose Express runtime has a request panel.',
        'Keep the terminal running the server visible: `console.log` and errors appear there, not in the browser.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ curl http://localhost:3000/api/todos\n\n$ curl -X POST http://localhost:3000/api/todos \\\n    -H "Content-Type: application/json" \\\n    -d '{"title":"Bake"}'\n{"id":3,"title":"Bake"}`, hl: [3, 4, 5] },
      scene: scene('create', 'curl -X POST …', '201', { screen: [{ t: 'ok', text: '{"id":3,"title":"Bake"}' }] }),
    },
    {
      short: 'Routers',
      beat: 'technique',
      title: 'Routers: one file per resource',
      body: [
        'One `server.js` with fifty routes gets hard to read. `express.Router()` is a mini-app with its own routes; mount it on a path with `app.use(\'/api/todos\', todosRouter)`, and inside it paths are relative: `router.get(\'/\')`, `router.get(\'/:id\')`.',
        'A common layout: `routes/todos.js`, `routes/users.js`, and a short `server.js` that wires them together.',
      ],
      code: { file: 'routes/todos.js', lang: 'js', code: `import { Router } from 'express';\nconst router = Router();\n\nrouter.get('/', listTodos);          // GET /api/todos\nrouter.get('/:id', getTodo);         // GET /api/todos/:id\nrouter.post('/', createTodo);        // POST /api/todos\n\nexport default router;\n\n// server.js\napp.use('/api/todos', router);`, hl: [2, 11] },
      scene: scene('list', 'GET /api/todos', '200 · JSON'),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Build the todo API',
      body: [
        'In a new folder: `npm init -y`, set `"type": "module"`, `npm install express`, and add `"dev": "node --watch server.js"` to scripts. Build `GET /api/todos`, `GET /api/todos/:id` (with a 404) and `POST /api/todos` (with a 400 for a missing title). Test them with curl.',
        'No setup at all? The **Playground** examples *Your first server* and *A JSON API* run Express right in the browser, with a request panel to try each route.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for “an Express 5 JSON API for todos”. Check for: `express.json()`, parameters converted with `Number()`, a `return` after every early response, `201` on create, and a `404` when the id doesn’t exist.' },
      scene: scene('create', 'POST {"title":"Bake"}', '201', { screen: [{ t: 'ok', text: '{"id":3,"title":"Bake"}' }] }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Your first Express server',
      body: [
        '`express()` makes an app; `app.get/post/patch/delete(path, handler)` add {server:routes}, matched top to bottom; `app.listen(port)` starts it. `req.params` (from `:id`) and `req.query` are strings; `app.use(express.json())` fills `req.body`.',
        'Answer once with `res.json`, `res.status(…).json`, `res.sendStatus` — with the right status code and an `{ error }` body when things go wrong. Test with curl or a REST client, and split big apps into `express.Router()`s.',
      ],
      scene: scene('list', 'GET /api/todos', '200 · JSON'),
    },
  ],
});
