import { box, browser, callout, chip, defineLesson, doc, field, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: the pre-order form in a browser, the server on the right ---------- */
const formScreen = (o: { name?: string; email?: string; error?: string; ok?: string } = {}): ScreenLine[] => [
  { t: 'h', text: 'Pre-order for Saturday' },
  o.name ? { t: 'input', text: o.name } : { t: 'input', text: 'Your name', placeholder: true },
  o.email ? { t: 'input', text: o.email } : { t: 'input', text: 'Email', placeholder: true },
  ...(o.error ? [{ t: 'error' as const, text: o.error }] : []),
  ...(o.ok ? [{ t: 'ok' as const, text: o.ok }] : []),
  { t: 'btn', text: 'Order' },
];
const page = (screen: ScreenLine[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...browser(240, 300, { w: 300, h: 280, url: 'asha-bakery.com/order', screen }), ...o }) as NodeSpec;
const server = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(800, 300, 'Server', { sub: 'POST /orders', tone: 'server', icon: 'server', w: 220 }), ...o }) as NodeSpec;

const formSrc = `<form action="/orders" method="post">
  <label for="name">Your name</label>
  <input id="name" name="name" required>

  <label for="email">Email</label>
  <input id="email" name="email" type="email" required>

  <button>Order</button>
</form>`;

export default defineLesson({
  goals: [
    { text: 'Label every input', step: 2 },
    { text: 'Pick the right input type', step: 3 },
    { text: 'What Submit actually sends', step: 5 },
    { text: 'Built-in validation, and its limits', step: 6 },
    { text: 'Buttons that submit by accident', step: 8 },
  ],
  steps: [
    {
      short: 'A form',
      beat: 'setup',
      title: 'A form collects what people type',
      body: [
        'Sign up, log in, search, order, pay: almost every product starts with a [[html-form|form]]. In HTML it’s a `<form>` holding **inputs** for people to fill in and a **button** to send them.',
        'This lesson builds Asha’s Saturday pre-order form, and follows what happens when someone presses *Order*.',
      ],
      code: { file: 'order.html', lang: 'html', code: formSrc, hl: [1, 3, 6, 8] },
      scene: { nodes: { page: page(formScreen()), server: server({ state: 'dim' }) }, links: [link('page', 'server', { style: 'dashed', tone: 'neutral' })] },
    },
    {
      short: 'Labels',
      beat: 'technique',
      title: 'Every input needs a label',
      body: [
        'A `<label>` names an input in words. Connect them by giving the input an `id` and the label a matching `for`. Now clicking the label puts the cursor in the field, and a screen reader says “Email, edit text” instead of just “edit text”.',
        'A `placeholder` is **not** a label: it vanishes as soon as you type, it’s often too faint to read, and people forget what the field was for halfway through.',
      ],
      code: { file: 'order.html', lang: 'html', code: `<label for="email">Email</label>\n<input id="email" name="email" type="email">\n\n<!-- also fine: the input inside the label -->\n<label>\n  Email <input name="email" type="email">\n</label>\n\n<!-- ❌ no label: just a hint that disappears -->\n<input placeholder="Email">`, hl: [1, 2], err: [10] },
      detail: [
        callout('picture', 'A label is the sign on a door; a placeholder is a note stuck on it that falls off when you open the door.'),
        keys('Connect `<label for>` to the input’s `id` — or wrap the input in the label.', 'Placeholders are hints, never labels.'),
      ],
      scene: {
        nodes: {
          label: chip(260, 200, '<label for="email">', { tone: 'client', state: 'active' }),
          input: chip(260, 400, '<input id="email">', { tone: 'client', state: 'active' }),
          reader: box(760, 200, 'Screen reader', { sub: '“Email, edit text”', tone: 'neutral', icon: 'user', w: 250 }),
          click: box(760, 400, 'Click the label', { sub: 'cursor jumps to the field', tone: 'neutral', icon: 'bolt', w: 250 }),
        },
        links: [link('label', 'input', { label: 'for = id', tone: 'client', state: 'active' }), link('label', 'reader', { style: 'dashed', tone: 'neutral' }), link('click', 'input', { style: 'dashed', tone: 'neutral' })],
      },
    },
    {
      short: 'Types',
      beat: 'technique',
      title: 'The right input type does half the work',
      body: [
        'An input’s `type` changes what it accepts and how phones help. `type="email"` checks for an @ and shows an @ key; `type="tel"` shows a number pad; `type="date"` opens a date picker. Checkboxes, radio buttons, `<select>` drop-downs and `<textarea>` cover the rest.',
        'Radio buttons that share one `name` form a group: picking one un-picks the others.',
      ],
      code: { file: 'order.html', lang: 'html', code: `<input type="tel" name="phone">\n<input type="number" name="loaves" min="1" max="6">\n<input type="date" name="pickup">\n\n<label><input type="radio" name="slice" value="yes"> Sliced</label>\n<label><input type="radio" name="slice" value="no"> Whole</label>\n\n<select name="bread">\n  <option value="sourdough">Sourdough</option>\n  <option value="rye">Rye</option>\n</select>\n\n<textarea name="notes"></textarea>`, hl: [1, 2, 3, 5, 6] },
      detail: [
        table(['Type / element', 'For'], ['`text` (default)', 'short free text'], ['`email`, `tel`, `url`', 'contact details — the right keyboard'], ['`number`, `date`', 'numbers and dates — with limits'], ['`password`', 'hidden as you type'], ['`checkbox`', 'yes/no, or several of many'], ['`radio`', 'exactly one of a few'], ['`<select>`', 'one of many, in a drop-down'], ['`<textarea>`', 'longer text, several lines']),
        keys('Pick the type that matches the data: phones show the right keyboard.', 'Radios with the same `name` are one group.'),
      ],
      scene: {
        nodes: {
          page: page([{ t: 'h', text: 'Pre-order for Saturday' }, { t: 'input', text: 'Phone', placeholder: true }, { t: 'input', text: 'Loaves: 2' }, { t: 'input', text: 'Pickup: Sat 9 Dec' }, { t: 'btn', text: 'Order' }]),
          phone: box(760, 300, 'On a phone', { sub: 'type="tel" → number pad', tone: 'client', icon: 'phone', w: 260 }),
        },
        links: [link('page', 'phone', { tone: 'client', style: 'dashed' })],
      },
    },
    {
      short: 'Missing name',
      beat: 'problem',
      title: 'Press Order — and one field never arrives',
      body: [
        'Ravi fills in his name and email and presses *Order*. The server gets his email… but no name. The form looked right, the field had a label and an `id`, yet the browser didn’t send it.',
        'The browser only sends fields that have a `name`. The `id` connects the label; the `name` is the key the value travels under.',
      ],
      check: {
        q: 'An input has `id="name"` and a label, but no `name` attribute. Ravi types “Ravi” and submits. What does the server receive for that field?',
        options: ['name=Ravi', 'id=Ravi', 'Nothing — fields without a name aren’t sent', 'An error message'],
        answer: 2,
        explain: 'Only fields with a `name` are included in what the form sends. `id` is for the page (labels, CSS, JavaScript); `name` is for the data.',
      },
      code: { file: 'order.html', lang: 'html', code: `<label for="name">Your name</label>\n<input id="name" required>        <!-- ❌ no name -->\n\n<label for="email">Email</label>\n<input id="email" name="email" type="email">`, err: [2], hl: [5] },
      scene: {
        nodes: {
          page: page(formScreen({ name: 'Ravi', email: 'ravi@mail.com' })),
          server: server(),
          got: doc(800, 470, 'what arrived', [field('email', '"ravi@mail.com"'), field('name', '(missing)', { hl: true })], { w: 260, state: 'error' }),
        },
        links: [link('page', 'server', { tone: 'client' }), link('server', 'got', { style: 'dashed', arrow: false })],
        flows: [flow(['page', 'server'], { kind: 'req', label: 'POST email=ravi%40mail.com', every: 4 })],
      },
    },
    {
      short: 'Submit',
      beat: 'solution',
      title: 'Submit turns the form into a request',
      body: [
        'On submit, the browser collects every named field as `name=value` pairs and sends an HTTP [[request|request]] to the form’s `action` URL. The `method` decides how:',
        '`method="get"` puts the pairs in the address, after a `?` — fine for a search, where the result should be shareable. `method="post"` puts them in the request **body**, where they don’t end up in the address bar, history or logs — use it for anything that changes data or is private.',
      ],
      code: { file: 'order.html', lang: 'html', code: `<form action="/search" method="get">\n  <input name="q">\n</form>\n<!-- → GET /search?q=rye -->\n\n<form action="/orders" method="post">\n  <input name="name"> <input name="loaves">\n</form>\n<!-- → POST /orders   body: name=Ravi&loaves=2 -->`, hl: [4, 9] },
      detail: [
        walk(['1', 'The browser checks the built-in rules (`required`, `type`…). If any fail, it stops and shows a message.'], ['2', 'It collects every named field: `name=Ravi`, `loaves=2`.'], ['3', 'It sends a request to `action` using `method`.'], ['4', 'It loads whatever page the server sends back.']),
        table(['', 'GET', 'POST'], ['Data goes', 'in the URL ([[query-string|query string]])', 'in the body'], ['Use for', 'searching, filtering', 'creating, changing, private data'], ['Bookmarkable', 'yes', 'no']),
        keys('Submit = an HTTP request to `action` with `method`.', 'GET for reading (search); POST for changing data.'),
      ],
      scene: {
        nodes: { page: page(formScreen({ name: 'Ravi', email: 'ravi@mail.com', ok: 'Sending…' })), server: server({ state: 'active' }) },
        links: [link('page', 'server', { tone: 'client', state: 'active' })],
        flows: [flow(['page', 'server'], { kind: 'req', label: 'POST name=Ravi&email=…', back: 'res', backLabel: '201 Created', every: 4.4 })],
      },
    },
    {
      short: 'Validation',
      beat: 'technique',
      title: 'The browser can check the input for you',
      body: [
        'Add rules as attributes and the browser enforces them before sending: `required` (can’t be empty), `type="email"` (must look like an email), `min` / `max` for numbers and dates, `minlength` / `maxlength` for text, and `pattern` for anything else.',
        'If a rule fails, the browser doesn’t send the form; it points at the field and shows a message. No JavaScript needed.',
      ],
      code: { file: 'order.html', lang: 'html', code: `<input name="email" type="email" required>\n<input name="loaves" type="number" min="1" max="6" required>\n<input name="pin" inputmode="numeric" pattern="[0-9]{6}"\n       title="Six digits">`, hl: [1, 2, 3] },
      scene: {
        nodes: {
          page: page(formScreen({ name: 'Ravi', email: 'ravi.mail.com', error: 'Please include an “@” in the email' }), { state: 'error' }),
          server: server({ state: 'dim' }),
        },
        links: [link('page', 'server', { state: 'off', tone: 'neutral', label: 'not sent' })],
      },
    },
    {
      short: 'Trust',
      beat: 'tradeoff',
      title: 'The browser’s checks are a convenience, not a lock',
      body: [
        'Browser validation helps honest people fix typos fast. It stops nobody else: anyone can remove `required` in DevTools, or skip the page entirely and send the request with a tool like `curl`.',
        'So the server must check everything **again** — every time. You’ll do that in the Express lessons. Think of the HTML rules as the friendly receptionist, and the server as the lock on the door.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `# no form, no browser, no rules:\ncurl -X POST https://asha-bakery.com/orders \\\n  -d "name=&loaves=999"`, hl: [2, 3] },
      detail: [
        callout('warn', 'AI-generated forms often validate only in the browser (or only in React). When you ask for a form, ask for the server-side check too — and test it by sending a bad request yourself.'),
        keys('Client checks = speed for users. Server checks = safety.', 'Always validate on the server, even if the browser already did.'),
      ],
      scene: {
        nodes: {
          page: page(formScreen(), { state: 'dim' }),
          curl: box(240, 520, 'curl', { sub: 'skips the form', tone: 'danger', icon: 'terminal', w: 200 }),
          server: server({ badge: { text: 'must check again', tone: 'warn' }, state: 'busy' }),
        },
        links: [link('page', 'server', { style: 'dashed', tone: 'neutral' }), link('curl', 'server', { tone: 'danger', route: 'hv' })],
        flows: [flow(['curl', 'server'], { kind: 'err', label: 'loaves=999', every: 3.8 })],
      },
    },
    {
      short: 'Buttons',
      beat: 'insight',
      title: 'Every button in a form submits — unless you say otherwise',
      body: [
        'A `<button>` inside a form is a **submit** button by default. Add a “Clear” or “Cancel” button and it will send the form too — a classic bug. Give non-submit buttons `type="button"`.',
        'In apps built with React, JavaScript usually takes over: it stops the page reload with `event.preventDefault()` and sends the data with `fetch`. The HTML underneath — labels, names, types, a real submit button so Enter works — still does the same job.',
      ],
      code: { file: 'order.html', lang: 'html', code: `<form>\n  <input name="name">\n  <button>Order</button>                 <!-- submits -->\n  <button type="button">Clear</button>   <!-- doesn’t -->\n</form>`, hl: [3, 4] },
      scene: {
        nodes: {
          sub: chip(260, 220, '<button>Order</button>', { tone: 'ok', badge: { text: 'submit (default)', tone: 'ok' } }),
          btn: chip(260, 400, '<button type="button">', { tone: 'neutral', badge: { text: 'just a button', tone: 'neutral' } }),
          server: server(),
        },
        links: [link('sub', 'server', { tone: 'ok' }), link('btn', 'server', { state: 'off', tone: 'neutral' })],
        flows: [flow(['sub', 'server'], { kind: 'req', label: 'submit', every: 3.6 })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Build the pre-order form',
      body: [
        'Write a form with a name, an email, a number of loaves (1 to 6) and a pickup date. Every input gets a label and a `name`; the email, number and date use the right `type`; the name and email are `required`. Try submitting it empty and with a bad email.',
        'The **Playground** exercise *A pre-order form* checks each of these for you.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant, check its form for: a label tied to every input, a `name` on every input, the right `type`s, and a `type="button"` on any button that shouldn’t submit.' },
      code: { file: 'order.html', lang: 'html', code: formSrc, hl: [2, 3, 5, 6] },
      scene: { nodes: { page: page(formScreen({ name: 'Ravi', email: 'ravi@mail.com', ok: 'Order received for Saturday' }), { state: 'ok' }), server: server({ state: 'ok' }) }, links: [link('page', 'server', { tone: 'ok' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Forms and inputs',
      body: [
        'A `<form>` holds inputs and a button. Every input gets a {client:label} (`for` = `id`) and a {client:name} — without a name, it isn’t sent. The right `type` gives the right keyboard and free checks.',
        'Submit turns named fields into an HTTP request to `action`: {client:GET} puts them in the URL, {server:POST} in the body. Browser validation (`required`, `min`, `pattern`) helps users, but the {danger:server must check again}. Buttons submit by default; use `type="button"` for the others.',
      ],
      scene: { nodes: { page: page(formScreen({ name: 'Ravi', email: 'ravi@mail.com' })), server: server() }, links: [link('page', 'server', { tone: 'client' })], flows: [flow(['page', 'server'], { kind: 'req', label: 'POST /orders', back: 'res', backLabel: '201', every: 4.4 })] },
    },
  ],
});
