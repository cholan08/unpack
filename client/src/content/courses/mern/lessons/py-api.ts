import { box, browser, chip, code, defineLesson, doc, field, flow, keys, link, table } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: a client on the left, the FastAPI app in the middle, the code on the right ---------- */
const client = (screen: ScreenLine[], url = 'localhost:8000/api/todos', o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(160, 300, { w: 260, h: 200, url, screen }), ...o }) as NodeSpec;
const api = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(480, 300, 'FastAPI app', { sub: 'fastapi dev main.py', icon: 'server', tone: 'warn', w: 240 }), ...o }) as NodeSpec;
const src = (s: string, hl: number[] = [], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(820, 300, s, { file: 'main.py', lang: 'python', w: 340, hl }), ...o }) as NodeSpec;
const wire = (label: string, back: string, kind: 'req' | 'err' = 'req') => ({
  links: [link('client', 'api', { tone: 'client' }), link('api', 'src', { arrow: false, tone: 'warn' })],
  flows: [flow(['client', 'api'], { kind, label, back: 'res', backLabel: back, every: 4.2 })],
});

const mainPy = `from fastapi import FastAPI

app = FastAPI()
todos = [{"id": 1, "title": "Buy flour"}]

@app.get("/api/todos")
def list_todos():
    return todos`;

export default defineLesson({
  goals: [
    { text: 'The same API in Python', step: 1 },
    { text: 'Run FastAPI and its automatic docs', step: 2 },
    { text: 'Typed path parameters', step: 3 },
    { text: 'Validated bodies with Pydantic', step: 4 },
    { text: 'Why Python leads in AI and data', step: 7 },
  ],
  steps: [
    {
      short: 'Same API',
      beat: 'setup',
      title: 'The todo API, in Python',
      body: [
        'Everything you built with Express exists in Python too. **FastAPI** is a popular modern choice: a function decorated with `@app.get("/api/todos")` handles that route, and whatever it returns is sent back as JSON. (Django and Flask are the other well-known Python web frameworks.)',
        'Same HTTP, same routes, same status codes — new spelling.',
      ],
      code: { file: 'main.py', lang: 'python', code: mainPy, hl: [6, 7, 8] },
      detail: [table(['Express', 'FastAPI'], ['`app.get(\'/api/todos\', (req, res) => …)`', '`@app.get("/api/todos")` + `def`'], ['`res.json(todos)`', '`return todos`'], ['`req.params.id` (a string)', '`todo_id: int` (converted for you)'], ['`express.json()` + checks', 'a Pydantic model'], ['`node --watch server.js`', '`fastapi dev main.py`']), keys('A decorated function = a route; return a value = JSON.')],
      scene: { nodes: { client: client([{ t: 'text', text: '[{"id":1,"title":"Buy flour"}]' }]), api: api({ state: 'active' }), src: src(`@app.get("/api/todos")\ndef list_todos():\n    return todos`, [1, 3]) }, ...wire('GET /api/todos', '200 · JSON') },
    },
    {
      short: 'Run it',
      beat: 'technique',
      title: 'Run it — and get API docs for free',
      body: [
        'In a virtual environment: `pip install "fastapi[standard]"`, then `fastapi dev main.py`. It serves on `http://localhost:8000` and reloads when you save.',
        'Open `http://localhost:8000/docs`: FastAPI generates **interactive documentation** from your code — every route, its parameters and its body — where you can send real requests. No curl needed.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `(.venv) $ pip install "fastapi[standard]"\n(.venv) $ fastapi dev main.py\n   Serving at: http://127.0.0.1:8000\n   API docs:   http://127.0.0.1:8000/docs`, hl: [2, 4] },
      scene: {
        nodes: {
          client: client([{ t: 'h', text: 'FastAPI · /docs' }, { t: 'item', text: 'GET /api/todos' }, { t: 'item', text: 'GET /api/todos/{todo_id}' }, { t: 'btn', text: 'Try it out' }], 'localhost:8000/docs'),
          api: api({ state: 'busy' }),
          src: src(mainPy.split('\n').slice(5).join('\n'), [1]),
        },
        ...wire('GET /docs', '200 · HTML'),
      },
    },
    {
      short: 'Typed params',
      beat: 'technique',
      title: 'Path parameters with types',
      body: [
        'A route can have `{todo_id}` in its path; the function receives it as an argument. Give the argument a **type hint** — `todo_id: int` — and FastAPI converts it for you. Send `/api/todos/abc` and it answers `422` with a clear message, before your code even runs.',
        'Compare Express, where `req.params.id` is always a string you must convert and check yourself.',
      ],
      code: { file: 'main.py', lang: 'python', code: `from fastapi import HTTPException\n\n@app.get("/api/todos/{todo_id}")\ndef get_todo(todo_id: int):\n    for todo in todos:\n        if todo["id"] == todo_id:\n            return todo\n    raise HTTPException(status_code=404, detail="Not found")`, hl: [3, 4, 8] },
      scene: { nodes: { client: client([{ t: 'error', text: '422: todo_id must be an integer' }], 'localhost:8000/api/todos/abc'), api: api(), src: src(`@app.get("/api/todos/{todo_id}")\ndef get_todo(todo_id: int):\n    …`, [2]) }, ...wire('GET /api/todos/abc', '422', 'err') },
    },
    {
      short: 'Bodies',
      beat: 'technique',
      title: 'Request bodies, validated by a model',
      body: [
        'Describe the body you expect as a **Pydantic model** — a class listing fields and types. Use it as a parameter, and FastAPI parses the JSON, checks every field and gives you an object. A missing or wrong field gets a `422` listing exactly what’s wrong.',
        'It’s the Validation lesson’s “check at the edge, with a schema” — built in.',
      ],
      code: { file: 'main.py', lang: 'python', code: `from pydantic import BaseModel, Field\n\nclass TodoIn(BaseModel):\n    title: str = Field(min_length=1, max_length=200)\n\n@app.post("/api/todos", status_code=201)\ndef create_todo(body: TodoIn):\n    todo = {"id": len(todos) + 1, "title": body.title}\n    todos.append(todo)\n    return todo`, hl: [3, 4, 6, 7] },
      scene: {
        nodes: {
          client: client([{ t: 'ok', text: '201 {"id":2,"title":"Bake"}' }]),
          api: api({ state: 'ok' }),
          src: doc(820, 300, 'TodoIn (Pydantic)', [field('title', 'str, 1–200 chars', { hl: true }), field('missing title', '→ 422'), field('extra fields', '→ ignored')], { w: 300 }),
        },
        ...wire('POST {"title":"Bake"}', '201'),
      },
    },
    {
      short: 'Status, errors',
      beat: 'technique',
      title: 'Status codes and errors',
      body: [
        'Set the success status in the decorator (`status_code=201` for creates). For errors, `raise HTTPException(status_code=404, detail="Not found")` — FastAPI turns it into the response, `{"detail": "Not found"}`. Unexpected exceptions become a `500`, without leaking the traceback to the client.',
      ],
      detail: [table(['Express', 'FastAPI'], ['`res.status(201).json(x)`', '`@app.post(…, status_code=201)` + `return x`'], ['`res.status(404).json({ error })`', '`raise HTTPException(404, "…")`'], ['error-handling middleware', 'exception handlers (`@app.exception_handler`)']), keys('Decorator for the success status; `HTTPException` for errors.')],
      scene: { nodes: { client: client([{ t: 'error', text: '404 {"detail":"Not found"}' }], 'localhost:8000/api/todos/9'), api: api(), src: src(`raise HTTPException(\n    status_code=404,\n    detail="Not found",\n)`, [2]) }, ...wire('GET /api/todos/9', '404', 'err') },
    },
    {
      short: 'Call APIs',
      beat: 'technique',
      title: 'Calling other APIs with httpx',
      body: [
        'Python calls APIs as easily as `fetch`. **httpx** (or the older, very popular **requests**) sends a request and gives you the JSON. FastAPI routes can be `async def`, and then `await` an async httpx call — just like `async`/`await` in Node.',
        'Same rules as in JavaScript: check the status, set a timeout, keep API keys in environment variables.',
      ],
      code: { file: 'weather.py', lang: 'python', code: `import os\nimport httpx\n\n@app.get("/api/forecast")\nasync def forecast():\n    async with httpx.AsyncClient(timeout=10) as client:\n        r = await client.get(\n            "https://api.example.com/forecast",\n            headers={"Authorization": f"Bearer {os.environ['WEATHER_KEY']}"},\n        )\n    r.raise_for_status()      # raises on 4xx / 5xx\n    return r.json()`, hl: [5, 7, 11] },
      scene: {
        nodes: {
          client: client([{ t: 'text', text: '{"temp": 24, "rain": false}' }], 'localhost:8000/api/forecast'),
          api: api(),
          src: box(820, 300, 'api.example.com', { sub: 'another service', icon: 'cloud', tone: 'net', w: 240 }),
        },
        links: [link('client', 'api', { tone: 'client' }), link('api', 'src', { tone: 'net', label: 'httpx' })],
        flows: [flow(['client', 'api', 'src'], { kind: 'req', label: ['GET /api/forecast', 'GET /forecast'], back: 'res', every: 4.6 })],
      },
    },
    {
      short: 'AI & data',
      beat: 'insight',
      title: 'Why Python is the language of AI and data',
      body: [
        'Python became the home of data science and machine learning — **NumPy**, **pandas**, **scikit-learn**, **PyTorch**, Jupyter notebooks — and most AI research code is written in it. AI model providers publish official Python SDKs (most also have TypeScript ones), and many AI tutorials, evaluation tools and agent frameworks show Python first.',
        'So even in a JavaScript product, a Python script or service often appears: a data clean-up job, a notebook exploring user data, an AI pipeline.',
      ],
      detail: [table(['Job', 'Python tools'], ['Analyse a CSV', 'pandas, Jupyter'], ['Machine learning', 'scikit-learn, PyTorch'], ['Call an AI model', 'the provider’s official SDK'], ['Automate a chore', 'the standard library + httpx']), keys('Python’s strength is its libraries for AI, data and automation.')],
      scene: {
        nodes: {
          py: box(500, 300, 'Python', { sub: 'one language, many shelves', icon: 'code', tone: 'warn', w: 260 }),
          a: chip(180, 160, 'AI SDKs, agents', { tone: 'ai' }),
          b: chip(820, 160, 'pandas, notebooks', { tone: 'data' }),
          c: chip(180, 440, 'scripts, automation', { tone: 'neutral' }),
          d: chip(820, 440, 'FastAPI, Django', { tone: 'server' }),
        },
        links: [link('py', 'a', { arrow: false }), link('py', 'b', { arrow: false }), link('py', 'c', { arrow: false }), link('py', 'd', { arrow: false })],
      },
    },
    {
      short: 'Python or Node?',
      beat: 'tradeoff',
      title: 'Python or Node for your backend?',
      body: [
        'Both are fine for most web APIs. **Node** lets a whole product share one language (TypeScript) from the screen to the server — the reason this course’s home stack uses it. **Python** wins when the backend is mostly AI, data or heavy number-crunching, or when the team already knows it.',
        'Many products use both: the main API in Node, a Python service for the AI or data work, talking over HTTP.',
      ],
      detail: [table(['', 'Node + Express', 'Python + FastAPI'], ['Language', 'same as the frontend', 'a second language'], ['Validation', 'add Zod', 'built in (Pydantic)'], ['API docs', 'add a tool', 'built in (/docs)'], ['Best at', 'web apps, real-time', 'AI, data, ML']), keys('Pick by what the backend mostly does and who builds it.')],
      scene: {
        nodes: {
          web: box(160, 300, 'React app', { icon: 'react', tone: 'client', w: 180 }),
          node: box(480, 210, 'Node API', { sub: 'users, orders', icon: 'node', tone: 'server', w: 220 }),
          pyapi: box(480, 410, 'Python service', { sub: 'AI, data', icon: 'code', tone: 'warn', w: 220 }),
        },
        links: [link('web', 'node', { tone: 'client' }), link('node', 'pyapi', { tone: 'warn', label: 'HTTP' })],
        flows: [flow(['web', 'node', 'pyapi'], { kind: 'req', label: ['POST /api/ask', 'summarise'], back: 'res', every: 4.6 })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Rebuild the todo API in FastAPI',
      body: [
        'In a new folder with a virtual environment: install `"fastapi[standard]"` and rebuild the Express todo API — `GET /api/todos`, `GET /api/todos/{todo_id}` with a 404, and `POST /api/todos` with a Pydantic model and a 201. Run `fastapi dev main.py` and test every route from `/docs`. Send a bad id and an empty title, and read the 422s.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to translate your Express routes into FastAPI, then compare behaviour route by route in `/docs`. Check status codes especially — generated code often returns 200 for creates.' },
      scene: { nodes: { client: client([{ t: 'h', text: 'FastAPI · /docs' }, { t: 'ok', text: 'POST /api/todos → 201' }, { t: 'ok', text: 'GET /api/todos/9 → 404' }], 'localhost:8000/docs'), api: api({ state: 'ok' }), src: src(mainPy.split('\n').slice(5).join('\n')) }, ...wire('POST /api/todos', '201') },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Python on the server',
      body: [
        '{warn:FastAPI}: `@app.get(path)` on a function makes a route; returning a value sends JSON; `fastapi dev main.py` runs it with automatic docs at `/docs`. Type hints convert parameters (`todo_id: int`), Pydantic models validate bodies — bad input gets a 422. `status_code=201` and `HTTPException` set statuses.',
        '`httpx` calls other APIs (async too). Python leads in AI, data and automation; Node keeps one language across a web product — and many products use both.',
      ],
      scene: { nodes: { client: client([{ t: 'text', text: '[{"id":1,"title":"Buy flour"}]' }]), api: api(), src: src(mainPy.split('\n').slice(5).join('\n')) }, ...wire('GET /api/todos', '200 · JSON') },
    },
  ],
});
