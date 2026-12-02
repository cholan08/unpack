import { box, callout, chip, defineLesson, doc, field, flow, keys, link, practice, table } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- layout: the <ul> on top, its <li> items in a row, a Delete button under each ---------- */
type St = NodeSpec['state'];
const X = [200, 400, 600, 800];
function list(o: { n?: number; perItem?: boolean; onList?: boolean; newItem?: boolean; hit?: number; liState?: (i: number) => St; btnLabel?: string } = {}) {
  const n = o.n ?? 3;
  const nodes: Record<string, NodeSpec> = {
    ul: chip(500, 110, '<ul id="todos">', { tone: 'client', state: o.onList ? 'active' : undefined }),
  };
  const links: LinkSpec[] = [];
  for (let i = 0; i < n; i++) {
    const isNew = o.newItem && i === n - 1;
    nodes[`li${i}`] = chip(X[i], 240, isNew ? '<li> new!' : `<li data-id="${i + 1}">`, { tone: 'client', state: o.liState?.(i) ?? (isNew ? 'active' : undefined) });
    nodes[`b${i}`] = chip(X[i], 350, o.btnLabel ?? '<button> Delete', { tone: 'client', state: o.hit === i ? 'active' : undefined });
    links.push(link('ul', `li${i}`), link(`li${i}`, `b${i}`));
    if (o.perItem) {
      nodes[`h${i}`] = chip(X[i], 460, isNew ? 'no listener ✗' : 'listener', { tone: isNew ? 'danger' : 'warn', state: isNew ? 'error' : undefined });
      links.push(link(`b${i}`, `h${i}`, { style: 'dashed', state: isNew ? 'error' : undefined }));
    }
  }
  if (o.onList) {
    nodes.h = box(860, 110, 'one listener on <ul>', { sub: 'handles every item', tone: 'warn', icon: 'code', w: 270, state: 'ok' });
    links.push(link('ul', 'h', { tone: 'warn' }));
  }
  return { nodes, links };
}

export default defineLesson({
  goals: [
    { text: 'Why one listener per item hurts', step: 2 },
    { text: 'Listen on the parent instead', step: 4 },
    { text: 'Find the item with closest()', step: 5 },
    { text: 'Know which item with data-* attributes', step: 6 },
    { text: 'When delegation doesn’t work', step: 7 },
  ],
  steps: [
    {
      short: 'Many buttons',
      beat: 'setup',
      title: 'A list where every item has a button',
      body: [
        'A to-do list: each item has a **Delete** button. Items come and go — loaded from the server, added by the user, removed again. How do you handle clicks on buttons that may not even exist yet?',
      ],
      code: { file: 'todos.html', lang: 'html', code: `<ul id="todos">\n  <li data-id="1">Buy milk <button>Delete</button></li>\n  <li data-id="2">Call Ada <button>Delete</button></li>\n  <li data-id="3">Pay rent <button>Delete</button></li>\n</ul>`, hl: [2] },
      scene: list(),
    },
    {
      short: 'Per item',
      beat: 'problem',
      title: 'One listener per button: more work, and new items miss out',
      body: [
        'The obvious way loops over the buttons and adds a listener to each. It works — until you add a new item: its button was created **after** the loop ran, so it has no listener and does nothing.',
        'You end up re-adding listeners after every change, and a list of 1,000 items holds 1,000 functions.',
      ],
      code: { file: 'app.js', lang: 'js', code: `for (const button of document.querySelectorAll('#todos button')) {\n  button.addEventListener('click', handleDelete);\n}\n// later: a new <li> is added — its button does nothing ❌`, err: [4] },
      scene: list({ n: 4, perItem: true, newItem: true }),
    },
    {
      short: 'Bubbling',
      beat: 'technique',
      title: 'Remember: clicks bubble up to the list',
      body: [
        'From the Events lesson: after a click fires on the button, it [[event-bubbling|bubbles]] up — to the `<li>`, then to the `<ul>`, and on up to `document`.',
        'So the `<ul>` hears **every** click on any of its buttons, including buttons added later. That is the whole trick.',
      ],
      code: { file: 'app.js', lang: 'js', code: `list.addEventListener('click', (event) => {\n  console.log('the list heard a click on', event.target);\n});`, hl: [1] },
      scene: { ...list({ hit: 1, liState: (i) => (i === 1 ? 'ok' : undefined) }), flows: [flow(['b1', 'li1', 'ul'], { kind: 'event', label: 'click', every: 3.6, dwell: 0.2 })] },
    },
    {
      short: 'Delegate',
      beat: 'solution',
      title: 'One listener on the parent, for all the items',
      body: [
        '[[event-delegation|Event delegation]]: put **one** listener on the container, and inside it ask “was this click on a Delete button?” `event.target` is the element actually clicked.',
        'Items added tomorrow are covered automatically — their clicks bubble to the same listener.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const list = document.querySelector('#todos');\n\nlist.addEventListener('click', (event) => {\n  if (event.target.matches('button')) {\n    event.target.closest('li').remove();\n  }\n});`, hl: [3, 4] },
      scene: { ...list({ n: 4, onList: true, newItem: true, hit: 3 }), flows: [flow(['b3', 'li3', 'ul', 'h'], { kind: 'event', label: ['click', '', 'handled'], every: 4, dwell: 0.2 })] },
    },
    {
      short: 'closest()',
      beat: 'technique',
      title: 'closest() finds the button even when you hit its icon',
      body: [
        'Buttons often contain an icon: `<button><svg>…</svg> Delete</button>`. Click the icon and `event.target` is the `<svg>`, not the button — so `event.target.matches(\'button\')` is false and the click is ignored.',
        '`event.target.closest(\'button\')` walks up from whatever was clicked to the nearest button (or returns `null` if the click wasn’t inside one). Always use it for delegation.',
      ],
      check: {
        q: 'The user clicks the trash icon `<svg>` inside `<button>`. What is `event.target`?',
        options: ['The <button>', 'The <svg>', 'The <li>', 'The <ul> with the listener'],
        answer: 1,
        explain: '`event.target` is the innermost element clicked — the `<svg>`. `event.currentTarget` is the `<ul>` the listener is on. `event.target.closest(\'button\')` gets you to the button.',
      },
      code: { file: 'app.js', lang: 'js', code: `list.addEventListener('click', (event) => {\n  const button = event.target.closest('button');\n  if (!button) return;              // not a button click\n  button.closest('li').remove();\n});`, hl: [2, 3] },
      scene: {
        nodes: {
          ...list({ n: 2, onList: true, hit: 0 }).nodes,
          icon: chip(200, 460, '<svg> trash icon', { tone: 'warn', state: 'active', icon: 'bolt' }),
          t: doc(700, 400, 'event', [field('target', '<svg>', { hl: true }), field("target.closest('button')", '<button>', { hl: true }), field('currentTarget', '<ul>')], { w: 320 }),
        },
        links: [...list({ n: 2, onList: true, hit: 0 }).links, link('b0', 'icon')],
        flows: [flow(['icon', 'b0'], { kind: 'event', label: "closest('button')", every: 3.6 })],
      },
    },
    {
      short: 'Which item',
      beat: 'technique',
      title: 'data-* attributes say which item was clicked',
      body: [
        'One listener handles every item, so it needs to know **which** one. Store the id on the element when you create it — `li.dataset.id = todo.id` makes `data-id="7"` — and read it back from the clicked item.',
        'Add a `data-action` to each button and one listener can handle Delete, Edit and Done alike.',
      ],
      code: { file: 'app.js', lang: 'js', code: `list.addEventListener('click', (event) => {\n  const button = event.target.closest('button[data-action]');\n  if (!button) return;\n  const id = button.closest('li').dataset.id;\n  if (button.dataset.action === 'delete') deleteTodo(id);\n  if (button.dataset.action === 'done') toggleDone(id);\n});`, hl: [4, 5] },
      scene: {
        nodes: {
          ...list({ n: 3, onList: true, hit: 1, btnLabel: 'data-action="delete"', liState: (i) => (i === 1 ? 'ok' : undefined) }).nodes,
          r: chip(600, 470, "deleteTodo('2')", { tone: 'ok', icon: 'bolt' }),
        },
        links: [...list({ n: 3, onList: true, hit: 1, btnLabel: 'data-action="delete"' }).links, link('h', 'r', { tone: 'ok', route: 'vh' })],
      },
    },
    {
      short: 'Limits',
      beat: 'tradeoff',
      title: 'When delegation doesn’t work',
      body: [
        'Delegation depends on bubbling, so it fails for events that don’t bubble: `focus` and `blur` (use `focusin` / `focusout`), `mouseenter` / `mouseleave` (use `mouseover` / `mouseout`). And if any handler on the way calls `event.stopPropagation()`, the parent never hears the click.',
        'For a single, fixed button, a direct listener is simpler. Delegation pays off for lists, tables and anything rendered from data.',
      ],
      detail: [
        table(['Event', 'Bubbles?', 'For delegation use'], ['`click`, `input`, `keydown`, `submit`', 'yes', 'as is'], ['`focus` / `blur`', 'no', '`focusin` / `focusout`'], ['`mouseenter` / `mouseleave`', 'no', '`mouseover` / `mouseout`']),
        callout('picture', 'Delegation is a receptionist instead of a doorbell on every office: one person at the front desk hears every visitor and sends them to the right room — including offices opened next week.'),
        callout('tip', 'React already delegates for you: it attaches one listener per event type at the root and routes events to your `onClick` handlers.'),
        keys('Delegation needs events that bubble.', '`stopPropagation` anywhere below breaks it.', 'Best for lists and anything rendered from data.'),
      ],
      code: { file: 'app.js', lang: 'js', code: `list.addEventListener('focus', onFocus);    // ❌ focus doesn't bubble\nlist.addEventListener('focusin', onFocus);  // ✅ bubbles`, err: [1], hl: [2] },
      scene: {
        nodes: {
          ok: box(290, 220, 'click · input · keydown', { sub: 'bubble → delegate', tone: 'ok', w: 290, state: 'ok' }),
          no: box(290, 400, 'focus · blur · mouseenter', { sub: 'don’t bubble', tone: 'danger', w: 300 }),
          ul: chip(760, 310, '<ul> listener', { tone: 'warn', icon: 'code' }),
        },
        links: [link('ok', 'ul', { tone: 'ok' }), link('no', 'ul', { style: 'dashed', state: 'error' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: what did they click?',
      body: [
        'Write the heart of a delegated handler: `actionFor(target)` returns `{ action, id }` — the button’s `data-action` and its `<li>`’s `data-id` — or `null` when the click wasn’t inside a button. The tests pass in small fake elements with a `closest(selector)` method, like real ones.',
      ],
      practice: practice(
        'Use target.closest to find the button and its li; return { action, id } or null.',
        `function actionFor(target) {\n  // const button = target.closest('button') …\n}`,
        `function actionFor(target) {\n  const button = target.closest('button');\n  if (!button) return null;\n  const li = button.closest('li');\n  return { action: button.dataset.action, id: li.dataset.id };\n}`,
        [
          { label: 'a click on the button itself', run: "(() => { const li = { dataset: { id: '7' } }; const b = { dataset: { action: 'delete' }, closest: (s) => (s === 'button' ? b : s === 'li' ? li : null) }; const r = actionFor(b); return r.action === 'delete' && r.id === '7'; })()" },
          { label: 'a click on an icon inside the button', run: "(() => { const li = { dataset: { id: '3' } }; const b = { dataset: { action: 'done' }, closest: (s) => (s === 'button' ? b : s === 'li' ? li : null) }; const icon = { closest: (s) => (s === 'button' ? b : s === 'li' ? li : null) }; const r = actionFor(icon); return r.action === 'done' && r.id === '3'; })()" },
          { label: 'a click outside any button → null', run: 'actionFor({ closest: () => null }) === null' },
        ],
        ["const button = target.closest('button'); — null if not inside a button.", "Then button.closest('li').dataset.id and button.dataset.action."],
      ),
      scene: list({ n: 3, onList: true, hit: 2 }),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Event delegation',
      body: [
        'Instead of a listener on every item, put {warn:one listener on the container}. Clicks {client:bubble} up to it — including clicks on items added later.',
        'Inside, find what was clicked with {ok:event.target.closest(…)} (an icon inside a button still works), and which item with `data-*` attributes. It needs events that bubble — use `focusin` rather than `focus` — and breaks if something below calls `stopPropagation`.',
      ],
      scene: list({ n: 4, onList: true, newItem: true }),
    },
  ],
});
