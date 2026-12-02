import { box, browser, callout, chip, defineLesson, doc, field, flow, h, keys, link, practice, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the page on the left, the server on the right, what comes back in the middle ---------- */
type Screen = NonNullable<Parameters<typeof browser>[2]>['screen'];
const page = (screen: Screen, o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(180, 300, { w: 260, h: 230, url: 'shop.app', screen }), ...o }) as NodeSpec;
const loaded: Screen = [{ t: 'h', text: 'Products' }, { t: 'item', text: 'Pen · £2' }, { t: 'item', text: 'Pad · £4' }];
const server = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(830, 300, 'API server', { sub: 'GET /api/products', tone: 'server', icon: 'server', w: 250 }), ...o }) as NodeSpec;
/** The page and the server, with an optional node in the middle that the line runs through. */
const wire = (extra: Record<string, NodeSpec> = {}, screen: Screen = loaded, srv: Partial<NodeSpec> = {}) => {
  const mid = Object.keys(extra)[0];
  return {
    nodes: { page: page(screen), srv: server(srv), ...extra },
    links: mid ? [link('page', mid, { tone: 'net' }), link(mid, 'srv', { tone: 'net' })] : [link('page', 'srv', { tone: 'net' })],
  };
};

export default defineLesson({
  goals: [
    { text: 'fetch, Response and await', step: 2 },
    { text: 'Read the JSON body', step: 3 },
    { text: 'Why a 404 doesn’t throw', step: 4 },
    { text: 'Send JSON with POST', step: 5 },
    { text: 'Network errors, loading states, timeouts', step: 6 },
  ],
  steps: [
    {
      short: 'Talk to a server',
      beat: 'setup',
      title: 'Your page asks a server for data',
      body: [
        'Most pages don’t ship their data inside the HTML. They load it after the page opens: the product list, the user’s orders, search results. JavaScript sends an HTTP [[request]] to an API and gets JSON back.',
        'In the browser (and in Node 18+), the built-in tool for that is [[fetch|`fetch`]].',
      ],
      code: { file: 'products.js', lang: 'js', code: `const res = await fetch('/api/products');\nconst products = await res.json();\nrender(products);`, hl: [1, 2] },
      scene: { ...wire(), flows: [flow(['page', 'srv'], { kind: 'req', label: 'GET /api/products', back: 'res', backLabel: '200 · JSON', every: 4.4 })] },
    },
    {
      short: 'Response',
      beat: 'technique',
      title: 'fetch returns a promise of a Response',
      body: [
        'A request takes time, so `fetch(url)` can’t return the data straight away. It returns a [[promise]] — a placeholder for a value that arrives later — and `await` waits for it without freezing the page. (The Promises & async/await lesson goes deeper.)',
        'What arrives first is a **Response**: the status code and headers. The body is still on its way.',
      ],
      code: { file: 'products.js', lang: 'js', code: `const res = await fetch('/api/products');\nres.status;   // 200\nres.ok;       // true (status 200–299)\nres.headers.get('content-type'); // 'application/json'`, hl: [1, 3] },
      scene: wire({ res: doc(500, 300, 'Response', [field('status', '200'), field('ok', 'true', { hl: true }), field('content-type', 'application/json'), field('body', '…still arriving')], { w: 300 }) }, [{ t: 'h', text: 'Products' }, { t: 'spinner', text: 'Loading…' }]),
    },
    {
      short: 'Body',
      beat: 'technique',
      title: 'Read the body: await res.json()',
      body: [
        '`res.json()` reads the rest of the body and parses it as JSON — and it returns a promise too, hence the **second** `await`. Use `res.text()` for plain text and `res.blob()` for files.',
        'The body can be read only once. Read it into a variable and use that.',
      ],
      code: { file: 'products.js', lang: 'js', code: `const res = await fetch('/api/products');\nconst products = await res.json();   // second await\nproducts[0].name;  // 'Pen'`, hl: [2] },
      scene: { ...wire({ data: doc(500, 300, 'products (parsed)', [field('', "{ name: 'Pen', price: 2 }"), field('', "{ name: 'Pad', price: 4 }")], { w: 300, state: 'ok' }) }), flows: [flow(['srv', 'data', 'page'], { kind: 'data', label: ['JSON body', 'parsed'], every: 3.8 })] },
    },
    {
      short: 'ok?',
      beat: 'problem',
      title: 'A 404 or 500 does not throw',
      body: [
        '`fetch` only rejects when it gets **no response at all**. A `404 Not Found` or `500 Server Error` is still a response, so `await fetch(…)` succeeds — and `res.json()` then tries to parse an error page.',
        'Always check [[response-ok|`res.ok`]] (true for 200–299) and throw if it is false, so a failed request takes the error path in your code.',
      ],
      check: {
        q: 'The server answers `500 Internal Server Error`. What does `await fetch(url)` do?',
        options: ['Throws an error', 'Resolves with a Response whose ok is false', 'Returns null', 'Retries automatically'],
        answer: 1,
        explain: '`fetch` resolves for every HTTP response, whatever the status. Only network failures (offline, DNS, CORS) reject. Check `res.ok` yourself.',
      },
      code: { file: 'products.js', lang: 'js', code: `const res = await fetch('/api/products');\nif (!res.ok) {\n  throw new Error(\`Request failed: \${res.status}\`);\n}\nconst products = await res.json();`, hl: [2, 3] },
      scene: {
        ...wire({ res: doc(500, 300, 'Response', [field('status', '500', { hl: true }), field('ok', 'false', { hl: true })], { w: 230, state: 'error' }) }, [{ t: 'h', text: 'Products' }, { t: 'error', text: 'Request failed: 500' }], { state: 'error' }),
        flows: [flow(['page', 'res', 'srv'], { kind: 'req', label: 'GET', back: 'err', backLabel: '500 — still resolves', every: 4.4 })],
      },
    },
    {
      short: 'POST',
      beat: 'technique',
      title: 'Send data: method, headers, body',
      body: [
        'To create or change something, pass an options object: `method: \'POST\'`, a `Content-Type: application/json` header, and the body as a JSON **string** (`fetch` won’t convert objects for you).',
        'Same rule on the way back: check `res.ok`, then read the JSON the server returns — usually the created item with its new id.',
      ],
      code: { file: 'orders.js', lang: 'js', code: `const res = await fetch('/api/orders', {\n  method: 'POST',\n  headers: { 'Content-Type': 'application/json' },\n  body: JSON.stringify({ productId: 7, qty: 2 }),\n});\nif (!res.ok) throw new Error(\`Order failed: \${res.status}\`);\nconst order = await res.json();   // { id: 'o_81', … }`, hl: [2, 3, 4] },
      scene: {
        nodes: {
          page: page([{ t: 'h', text: 'Checkout' }, { t: 'item', text: 'Pen × 2' }, { t: 'btn', text: 'Place order', state: 'active' }]),
          req: doc(500, 300, 'request', [field('method', "'POST'", { hl: true }), field('Content-Type', 'application/json'), field('body', '{"productId":7,"qty":2}')], { w: 300 }),
          srv: server({ sub: 'POST /api/orders' }),
        },
        links: [link('page', 'req', { tone: 'net' }), link('req', 'srv', { tone: 'net' })],
        flows: [flow(['page', 'req', 'srv'], { kind: 'req', label: 'POST /api/orders', back: 'res', backLabel: "201 · { id: 'o_81' }", every: 4.4 })],
      },
    },
    {
      short: 'Network errors',
      beat: 'technique',
      title: 'No response at all: fetch rejects',
      body: [
        'When there is **no** response — the user is offline, the domain doesn’t resolve, CORS blocks it — the promise rejects with a `TypeError` (“Failed to fetch”). With `await`, that lands in your `catch`.',
        'So one `try`/`catch` covers both: network failures (rejected) and HTTP errors (which you turned into a throw by checking `res.ok`).',
      ],
      code: { file: 'products.js', lang: 'js', code: `async function loadProducts() {\n  try {\n    const res = await fetch('/api/products');\n    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n    return await res.json();\n  } catch (err) {\n    showError('Could not load products. Check your connection.');\n    return [];\n  }\n}`, hl: [2, 6] },
      scene: {
        ...wire({ off: chip(500, 300, 'offline · DNS · CORS', { tone: 'danger', icon: 'ban', state: 'error' }) }, [{ t: 'h', text: 'Products' }, { t: 'error', text: 'Could not load products' }], { state: 'dim' }),
        flows: [flow(['page', 'off'], { kind: 'err', label: 'TypeError: Failed to fetch', every: 3.6, fail: true })],
      },
    },
    {
      short: 'UI states',
      beat: 'insight',
      title: 'Every request has three outcomes to show',
      body: [
        'While the request is in flight, show that something is happening. When it fails, say so in words the user understands, with a way to retry. When it succeeds, show the data — or an empty state if there is none.',
        'A page that shows nothing while loading and nothing on error looks broken even when it isn’t.',
      ],
      detail: [
        h('One function, every state'),
        walk(['before', 'Show a spinner (or skeleton) and disable the button.'], ['success', 'Render the data; if the list is empty, say so.'], ['failure', 'Show a message and a Retry button; log the details.'], ['finally', 'Hide the spinner and re-enable the button either way.']),
        callout('tip', 'In React, libraries such as TanStack Query handle loading, errors, caching and retries for you — the Fetching Data in React lesson shows how. Underneath, it is still `fetch` and `res.ok`.'),
        keys('Loading, error and success all need something on screen.', 'Re-enable buttons in `finally`.'),
      ],
      code: { file: 'products.js', lang: 'js', code: `list.replaceChildren(spinner());\ntry {\n  const products = await loadProducts();\n  render(products.length ? products : emptyState());\n} catch {\n  list.replaceChildren(errorWithRetry());\n}`, hl: [1, 4, 6] },
      scene: {
        nodes: {
          l: browser(180, 300, { w: 240, h: 170, url: 'loading', screen: [{ t: 'h', text: 'Products' }, { t: 'spinner', text: 'Loading…' }] }),
          e: browser(500, 300, { w: 240, h: 170, url: 'error', screen: [{ t: 'h', text: 'Products' }, { t: 'error', text: 'Could not load' }, { t: 'btn', text: 'Retry' }] }),
          s: browser(820, 300, { w: 240, h: 170, url: 'success', screen: [{ t: 'h', text: 'Products' }, { t: 'item', text: 'Pen · £2' }, { t: 'item', text: 'Pad · £4' }] }),
        },
      },
    },
    {
      short: 'Timeouts',
      beat: 'tradeoff',
      title: 'fetch waits a long time — set a timeout',
      body: [
        'A hanging server can keep a `fetch` waiting for a very long time. Pass `signal: AbortSignal.timeout(8000)` to give up after 8 seconds; the promise rejects with a `TimeoutError` you can catch.',
        'An `AbortController` cancels a request you no longer need — the user typed another letter in a search box, or left the page. Calls to another domain also need the server to allow them with [[cors|CORS]] headers.',
      ],
      code: { file: 'search.js', lang: 'js', code: `const res = await fetch(url, { signal: AbortSignal.timeout(8000) });\n\nlet controller;\nasync function search(q) {\n  controller?.abort();                 // cancel the previous search\n  controller = new AbortController();\n  const res = await fetch(\`/api/search?q=\${q}\`, { signal: controller.signal });\n}`, hl: [1, 5] },
      detail: [
        table(['Problem', 'Tool'], ['server never answers', '`AbortSignal.timeout(ms)`'], ['request no longer needed', '`AbortController.abort()`'], ['another domain refuses', 'CORS headers on the **server**'], ['flaky network', 'retry with a back-off']),
        keys('Give every request a timeout.', 'Abort requests whose answer you no longer need.'),
      ],
      scene: {
        ...wire({ t: chip(500, 300, 'AbortSignal.timeout(8000)', { tone: 'warn', icon: 'timer' }) }, [{ t: 'h', text: 'Search' }, { t: 'spinner', text: 'Searching…' }], { state: 'busy' }),
        flows: [flow(['page', 't', 'srv'], { kind: 'req', label: '…no answer', every: 4, fail: true })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: a getJSON helper',
      body: [
        'Write `async function getJSON(url, fetchFn)`: call `fetchFn(url)`, throw an `Error` whose message contains the status when `res.ok` is false, and otherwise return the parsed JSON. (`fetchFn` is passed in so the tests can use a fake server.)',
      ],
      practice: practice(
        'Await fetchFn(url); throw if !res.ok (include the status); return await res.json().',
        `async function getJSON(url, fetchFn) {\n  // const res = await fetchFn(url) …\n}`,
        `async function getJSON(url, fetchFn) {\n  const res = await fetchFn(url);\n  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n  return await res.json();\n}`,
        [
          { label: 'returns the parsed data', run: "(async () => { const f = async () => ({ ok: true, status: 200, json: async () => ({ name: 'Pen' }) }); const d = await getJSON('/x', f); return d.name === 'Pen'; })()" },
          { label: 'throws on 404, with the status', run: "(async () => { const f = async () => ({ ok: false, status: 404, json: async () => ({}) }); try { await getJSON('/x', f); return false; } catch (e) { return String(e.message).includes('404'); } })()" },
          { label: 'passes the url to fetch', run: "(async () => { let seen; const f = async (u) => { seen = u; return { ok: true, status: 200, json: async () => [] }; }; await getJSON('/api/items', f); return seen === '/api/items'; })()" },
        ],
        ['const res = await fetchFn(url);', 'if (!res.ok) throw new Error(`HTTP ${res.status}`);', 'return await res.json();'],
      ),
      scene: wire({ fn: box(500, 300, 'getJSON(url)', { sub: 'checks ok · parses', tone: 'ok', icon: 'code', w: 230, state: 'ok' }) }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'The Fetch API',
      body: [
        '`await fetch(url)` gives a {net:Response}; `await res.json()` gives the data. {danger:HTTP errors don’t reject}: check `res.ok` and throw. Send data with `method`, a JSON `Content-Type` header and a `JSON.stringify` body.',
        'Network failures reject, so one `try`/`catch` handles both. Show loading, error and success states, give requests a timeout with `AbortSignal.timeout`, and cancel stale ones with `AbortController`.',
      ],
      scene: wire(),
    },
  ],
});
