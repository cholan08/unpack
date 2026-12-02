import { actor, box, browser, callout, chip, defineLesson, doc, field, flow, keys, link, practice, table } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the person → the page → the element → your listener ---------- */
const page = (screen: NonNullable<Parameters<typeof browser>[2]>['screen'], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...browser(330, 300, { w: 250, h: 250, url: 'todos.html', screen }), ...o }) as NodeSpec;
const todoScreen = (items = ['Buy milk']): NonNullable<Parameters<typeof browser>[2]>['screen'] => [
  { t: 'h', text: 'My todos' },
  ...items.map((text) => ({ t: 'item' as const, text })),
  { t: 'input', text: 'New task…', placeholder: true },
  { t: 'btn', text: 'Add', state: 'active' },
];
const chain = (handler: string, handlerSub: string, o: { state?: NodeSpec['state']; screen?: ReturnType<typeof todoScreen> } = {}) => ({
  nodes: {
    you: actor(90, 300, 'You'),
    page: page(o.screen ?? todoScreen()),
    el: chip(620, 300, '<button>', { tone: 'client', icon: 'component' }),
    fn: box(850, 300, handler, { sub: handlerSub, tone: 'warn', icon: 'code', w: Math.max(220, 110 + handler.length * 8.4), state: o.state }),
  },
  links: [link('you', 'page'), link('page', 'el'), link('el', 'fn', { tone: 'warn', label: 'click' })],
});

/* the bubbling path: button → li → ul → body */
const path = (on: number) => {
  const ids = ['b', 'li', 'ul', 'body'];
  const labels = ['<button> Delete', '<li>', '<ul id="todos">', '<body>'];
  const nodes: Record<string, NodeSpec> = {};
  ids.forEach((id, i) => (nodes[id] = chip(620, 460 - i * 110, labels[i], { tone: 'client', state: i === on ? 'active' : i < on ? 'ok' : undefined })));
  return {
    nodes: { ...nodes, h1: chip(870, 460, 'listener on button', { tone: 'warn' }), h2: chip(870, 130, 'listener on body', { tone: 'warn' }) },
    links: [link('b', 'li'), link('li', 'ul'), link('ul', 'body'), link('b', 'h1', { style: 'dashed' }), link('body', 'h2', { style: 'dashed' })],
  };
};

export default defineLesson({
  goals: [
    { text: 'Listen with addEventListener', step: 2 },
    { text: 'Read the event object', step: 3 },
    { text: 'Stop a form from reloading the page', step: 5 },
    { text: 'How events bubble up', step: 6 },
    { text: 'Pass the function, don’t call it', step: 7 },
  ],
  steps: [
    {
      short: 'Events',
      beat: 'setup',
      title: 'Pages wait for something to happen',
      body: [
        'After a page loads, your code doesn’t keep running — it **waits**. Every time something happens — a click, a key press, a form submit, the page finishing loading — the browser creates an **event** on the element where it happened.',
        'If you have asked to be told about that event, the browser calls your function. That is the whole model of interactive pages: register interest, then react.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const button = document.querySelector('button');\n\nbutton.addEventListener('click', () => {\n  console.log('Add was clicked');\n});`, hl: [3] },
      scene: { ...chain('() => log(…)', 'your function runs'), flows: [flow(['you', 'page', 'el', 'fn'], { kind: 'event', label: ['click', 'event', 'call'], every: 4.2 })] },
    },
    {
      short: 'Listen',
      beat: 'technique',
      title: 'addEventListener(type, handler)',
      body: [
        '`element.addEventListener(\'click\', handleAdd)` registers an [[event-listener|event listener]]: every click on that element calls `handleAdd`. Add as many listeners as you like, to as many elements as you like.',
        'The handler is a normal function. Give it a name when it does real work — it makes stack traces and removing it later easier.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const input = document.querySelector('input');\nconst button = document.querySelector('button');\n\nfunction handleAdd() {\n  console.log('Adding', input.value);\n}\nbutton.addEventListener('click', handleAdd);`, hl: [7] },
      scene: { ...chain('handleAdd()', 'runs on every click', { state: 'active' }), flows: [flow(['el', 'fn'], { kind: 'event', label: 'click', every: 3 })] },
    },
    {
      short: 'Event object',
      beat: 'technique',
      title: 'The handler receives an event object',
      body: [
        'The browser calls your handler with one argument: the **event object**. It says what happened: `event.type` (`\'click\'`), `event.target` (the exact element it happened on), `event.key` for key presses, the mouse position for clicks.',
        '`event.target` is the one you will use most — especially in the Event Delegation lesson.',
      ],
      code: { file: 'app.js', lang: 'js', code: `input.addEventListener('keydown', (event) => {\n  event.type;    // 'keydown'\n  event.target;  // the <input>\n  event.key;     // 'Enter', 'a', 'Escape'…\n  if (event.key === 'Enter') handleAdd();\n});`, hl: [1, 5] },
      scene: {
        nodes: {
          you: actor(90, 300, 'You'),
          el: chip(320, 300, '<input>', { tone: 'client', icon: 'component' }),
          ev: doc(680, 300, 'event', [field('type', "'keydown'"), field('target', '<input>', { hl: true }), field('key', "'Enter'", { hl: true }), field('shiftKey', 'false')], { w: 280 }),
        },
        links: [link('you', 'el'), link('el', 'ev', { tone: 'client' })],
        flows: [flow(['you', 'el', 'ev'], { kind: 'event', label: ['Enter', 'event'], every: 3.8 })],
      },
    },
    {
      short: 'Which events',
      beat: 'technique',
      title: 'The events you will use most',
      body: [
        'A handful of events covers almost every page. `click` for buttons and links; `input` fires on every keystroke in a field, `change` when the field is left with a new value; `submit` when a form is sent; `keydown` for shortcuts.',
        '`DOMContentLoaded` fires when the HTML has been read — though with `defer` scripts you rarely need it.',
      ],
      detail: [
        table(['Event', 'Fires when', 'Typical use'], ['`click`', 'pressed and released', 'buttons, links'], ['`input`', 'every change to a field', 'live search, character count'], ['`change`', 'field committed (blur, select)', 'dropdowns, checkboxes'], ['`submit`', 'a form is sent (button or Enter)', 'saving a form'], ['`keydown`', 'a key goes down', 'shortcuts, Enter to add'], ['`DOMContentLoaded`', 'the HTML is fully read', 'start-up code']),
        callout('tip', 'Listen for `submit` on the **form**, not `click` on its button: `submit` also fires when the user presses Enter in a field, and it is what assistive technology expects.'),
        keys('`input` for every keystroke, `change` for a finished value.', 'Forms: listen for `submit` on the form.'),
      ],
      code: { file: 'search.js', lang: 'js', code: `searchBox.addEventListener('input', (e) => {\n  showResults(e.target.value);   // on every keystroke\n});\nform.addEventListener('submit', handleSave);`, hl: [1, 4] },
      scene: {
        nodes: {
          c: chip(200, 170, 'click', { tone: 'client', icon: 'bolt' }),
          i: chip(500, 170, 'input', { tone: 'client', icon: 'bolt' }),
          ch: chip(800, 170, 'change', { tone: 'client', icon: 'bolt' }),
          s: chip(200, 330, 'submit', { tone: 'warn', icon: 'bolt' }),
          k: chip(500, 330, 'keydown', { tone: 'client', icon: 'bolt' }),
          d: chip(800, 330, 'DOMContentLoaded', { tone: 'neutral', icon: 'clock' }),
        },
      },
    },
    {
      short: 'Default action',
      beat: 'problem',
      title: 'A form submit reloads the page — unless you stop it',
      body: [
        'Some events come with a [[default-action|default action]]: the browser’s own behaviour after your handler runs. A link navigates; a form **submits and reloads the page** — wiping out whatever your JavaScript just did.',
        'Call `event.preventDefault()` in the handler to cancel it. Every form you handle in JavaScript (and every React form) starts with this line.',
      ],
      check: {
        q: 'Your `submit` handler adds the new todo to the list, but it vanishes instantly. Why?',
        options: ['The handler ran twice', 'The form’s default action reloaded the page', 'textContent is read-only', 'submit events don’t bubble'],
        answer: 1,
        explain: 'After your handler, the browser carried out the form’s default action: submitting and reloading the page, which threw away your change. `event.preventDefault()` stops that.',
      },
      code: { file: 'app.js', lang: 'js', code: `form.addEventListener('submit', (event) => {\n  event.preventDefault();   // ✅ no reload\n  addTodo(input.value);\n  input.value = '';\n});`, hl: [2] },
      scene: {
        nodes: {
          you: actor(90, 300, 'You'),
          page: page(todoScreen(['Buy milk', 'Pay rent']), { state: 'ok' }),
          el: chip(620, 300, '<form> submit', { tone: 'warn', icon: 'component' }),
          pd: box(850, 220, 'preventDefault()', { sub: 'cancels the reload', tone: 'ok', w: 230, state: 'ok' }),
          rl: box(850, 400, 'page reload', { sub: 'default action', tone: 'danger', w: 230, state: 'dim' }),
        },
        links: [link('you', 'page'), link('page', 'el'), link('el', 'pd', { tone: 'ok' }), link('el', 'rl', { style: 'dashed', state: 'off' })],
        flows: [flow(['el', 'pd'], { kind: 'event', label: 'submit', every: 3.4 })],
      },
    },
    {
      short: 'Bubbling',
      beat: 'technique',
      title: 'Events bubble up through the ancestors',
      body: [
        'An event doesn’t stay on the element where it happened. After the listeners on the target run, the event travels **up**: to the parent, the grandparent, all the way to `document`. This is [[event-bubbling|bubbling]].',
        'So a click on a button inside a list item is also a click on the `<li>`, the `<ul>` and the `<body>` — and a listener on any of them hears it. `event.target` still points at the button that was actually clicked.',
      ],
      code: { file: 'app.js', lang: 'js', code: `document.body.addEventListener('click', (event) => {\n  console.log('clicked inside body on', event.target);\n});\n// a click on any button also reaches body`, hl: [1, 2] },
      scene: { ...path(3), flows: [flow(['b', 'li', 'ul', 'body'], { kind: 'event', label: 'click', every: 4.2, dwell: 0.25 })] },
    },
    {
      short: 'fn vs fn()',
      beat: 'problem',
      title: 'Pass the function — don’t call it',
      body: [
        '`addEventListener(\'click\', save())` runs `save` **immediately**, once, and registers whatever it returned. You want to hand over the function itself: `save`. If it needs arguments, wrap it: `() => save(todo.id)`.',
        'To remove a listener later, pass the **same** function to `removeEventListener` — another arrow that looks identical is a different function. For one-off listeners, `{ once: true }` removes it for you.',
      ],
      code: { file: 'app.js', lang: 'js', code: `button.addEventListener('click', save());      // ❌ runs now\nbutton.addEventListener('click', save);        // ✅\nbutton.addEventListener('click', () => remove(id)); // ✅ with args\nbutton.addEventListener('click', intro, { once: true });`, err: [1], hl: [2, 3] },
      scene: {
        nodes: {
          bad: box(270, 220, "addEventListener('click', save())", { sub: 'save runs once, right now', tone: 'danger', w: 390, state: 'error' }),
          good: box(270, 400, "addEventListener('click', save)", { sub: 'save runs on every click', tone: 'ok', w: 390, state: 'ok' }),
          now: chip(780, 220, 'registers undefined', { tone: 'danger' }),
          later: chip(780, 400, 'calls save(event) later', { tone: 'ok' }),
        },
        links: [link('bad', 'now', { state: 'error' }), link('good', 'later', { tone: 'ok' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: keyboard shortcuts',
      body: [
        'Write `shortcut(event)` for a `keydown` handler: return `\'save\'` for Ctrl+S or Cmd+S (`ctrlKey` or `metaKey` with `key === \'s\'`), `\'close\'` for `Escape`, and `null` for anything else. The tests pass in plain objects shaped like real events.',
      ],
      practice: practice(
        "Return 'save' for Ctrl/Cmd+S, 'close' for Escape, otherwise null.",
        `function shortcut(event) {\n  // read event.key, event.ctrlKey, event.metaKey\n}\n\nconsole.log(shortcut({ key: 's', ctrlKey: true })); // 'save'`,
        `function shortcut(event) {\n  if ((event.ctrlKey || event.metaKey) && event.key === 's') return 'save';\n  if (event.key === 'Escape') return 'close';\n  return null;\n}`,
        [
          { label: "Ctrl+S → 'save'", run: "shortcut({ key: 's', ctrlKey: true, metaKey: false }) === 'save'" },
          { label: "Cmd+S → 'save'", run: "shortcut({ key: 's', ctrlKey: false, metaKey: true }) === 'save'" },
          { label: "Escape → 'close'", run: "shortcut({ key: 'Escape', ctrlKey: false, metaKey: false }) === 'close'" },
          { label: 's alone → null', run: "shortcut({ key: 's', ctrlKey: false, metaKey: false }) === null" },
        ],
        ['(event.ctrlKey || event.metaKey) && event.key === "s"', "Check event.key === 'Escape' next, and return null at the end."],
      ),
      scene: {
        nodes: {
          you: actor(90, 300, 'You'),
          ev: doc(400, 300, 'keydown event', [field('key', "'s'", { hl: true }), field('ctrlKey', 'true', { hl: true }), field('metaKey', 'false')], { w: 260 }),
          fn: box(780, 300, 'shortcut(event)', { sub: "→ 'save'", tone: 'warn', icon: 'code', w: 250, state: 'ok' }),
        },
        links: [link('you', 'ev'), link('ev', 'fn', { tone: 'warn' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Events',
      body: [
        'Pages wait for {client:events}. `addEventListener(type, handler)` registers a function; the browser calls it with an event object — `type`, `target`, `key`… Use `input` for live typing and `submit` on forms.',
        'Cancel the browser’s default action with {ok:preventDefault()} — or a form reloads the page. Events {warn:bubble} up through every ancestor. Pass the function (`save`), not its result (`save()`).',
      ],
      scene: chain('handleAdd()', 'runs on every click'),
    },
  ],
});
