import { box, browser, callout, chip, defineLesson, flow, h, keys, link, practice, table, walk } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- layout: the page on the left, the list in the DOM on the right, your code in between ---------- */
type Todo = { text: string; done?: boolean; flash?: boolean };
const page = (todos: Todo[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...browser(180, 300, {
      w: 260,
      h: 260,
      url: 'todos.html',
      screen: [{ t: 'h', text: 'My todos' }, ...todos.map((t) => ({ t: 'item' as const, text: t.text, done: t.done, flash: t.flash })), { t: 'btn', text: 'Add' }],
    }),
    ...o,
  }) as NodeSpec;
function dom(todos: Todo[], code: string, o: { codeState?: NodeSpec['state']; liState?: (i: number) => NodeSpec['state']; liLabel?: (t: Todo, i: number) => string; codeTone?: NodeSpec['tone'] } = {}) {
  const nodes: Record<string, NodeSpec> = {
    page: page(todos),
    js: box(500, 130, code, { tone: o.codeTone ?? 'warn', icon: 'code', w: Math.max(240, Math.round(110 + code.length * 8.4)), state: o.codeState }),
    ul: chip(780, 250, '<ul id="todos">', { tone: 'client' }),
  };
  const links: LinkSpec[] = [link('js', 'ul', { tone: 'warn' }), link('ul', 'page', { style: 'dashed', label: 'drawn' })];
  todos.forEach((t, i) => {
    nodes[`li${i}`] = chip(780, 340 + i * 75, o.liLabel ? o.liLabel(t, i) : `<li>${t.text}`, { tone: 'client', state: o.liState?.(i) });
    links.push(link(i ? `li${i - 1}` : 'ul', `li${i}`));
  });
  return { nodes, links };
}
const base: Todo[] = [{ text: 'Buy milk' }, { text: 'Call Ada' }];

export default defineLesson({
  goals: [
    { text: 'Change text with textContent', step: 2 },
    { text: 'Why innerHTML with user input is dangerous', step: 3 },
    { text: 'Style through classList', step: 4 },
    { text: 'Create, insert and remove elements', step: 6 },
    { text: 'Batch changes', step: 8 },
  ],
  steps: [
    {
      short: 'Live',
      beat: 'setup',
      title: 'Change the tree and the page changes',
      body: [
        'The DOM is **live**: the browser keeps redrawing the page from it. Set an element’s text, add a class, insert a new `<li>` — and the screen updates on the next frame. No reload.',
        'That is all “dynamic pages” are: event handlers that change the DOM. React does the same thing for you, by comparing what you want with what is there.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const li = document.createElement('li');\nli.textContent = 'Pay rent';\ndocument.querySelector('#todos').append(li);`, hl: [3] },
      scene: { ...dom([...base, { text: 'Pay rent', flash: true }], "list.append(li)", { liState: (i) => (i === 2 ? 'ok' : undefined) }), flows: [flow(['js', 'ul', 'page'], { kind: 'data', label: ['append', 'redraw'], every: 4 })] },
    },
    {
      short: 'Text',
      beat: 'technique',
      title: 'Change text with textContent',
      body: [
        'Setting `el.textContent` replaces everything inside the element with plain text. Whatever you put in — even `<b>` — is shown as characters, never run as HTML.',
        'For inputs, set `input.value` instead; clearing a field after adding a todo is `input.value = \'\'`.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const title = document.querySelector('h1');\ntitle.textContent = 'Today';        // replaces the text\n\nconst count = document.querySelector('#count');\ncount.textContent = \`\${todos.length} left\`;\ninput.value = '';                    // clear the field`, hl: [2, 5] },
      scene: dom(base, "li.textContent = 'Buy oat milk'", { liLabel: (t, i) => (i === 0 ? '<li>Buy oat milk' : `<li>${t.text}`), liState: (i) => (i === 0 ? 'active' : undefined) }),
    },
    {
      short: 'innerHTML',
      beat: 'problem',
      title: 'innerHTML with user input runs their code',
      body: [
        '`el.innerHTML = text` parses the string as **HTML**. If any part of it came from a user — a todo title, a comment, a URL parameter — they can inject markup like `<img src=x onerror="…">`, and the browser runs their script on your page: [[xss|cross-site scripting]].',
        'Use `textContent` (or create elements) for anything that contains user data. Keep `innerHTML` for fixed HTML you wrote yourself.',
      ],
      check: {
        q: 'A user names a todo `<img src=x onerror="stealCookies()">`. Which line is safe?',
        options: ['li.innerHTML = title', 'li.textContent = title', 'li.outerHTML = title', 'Both innerHTML and textContent are safe'],
        answer: 1,
        explain: '`textContent` shows the text exactly as typed, as characters. `innerHTML` and `outerHTML` parse it as HTML, so the `onerror` script would run.',
      },
      code: { file: 'app.js', lang: 'js', code: `const title = input.value;   // from the user!\n\nli.innerHTML = title;        // ❌ runs injected HTML\nli.textContent = title;      // ✅ shown as text`, err: [3], hl: [4] },
      detail: [
        table(['Property', 'Treats the string as', 'Safe for user data?'], ['`textContent`', 'plain text', 'yes'], ['`innerHTML`', 'HTML — parsed and run', 'no'], ['`setAttribute(\'href\', …)`', 'an attribute value', 'check `javascript:` URLs']),
        callout('warn', 'AI assistants reach for `innerHTML` with template literals because it is short. When the template includes anything from a user or a server, ask for `textContent` / `createElement` instead.'),
        keys('`textContent` for anything containing user data.', '`innerHTML` only for HTML you wrote yourself.'),
      ],
      scene: {
        nodes: {
          input: chip(170, 160, '<img src=x onerror="…">', { tone: 'danger', icon: 'user' }),
          bad: box(470, 300, 'li.innerHTML = title', { sub: 'parsed as HTML', tone: 'danger', w: 260, state: 'error' }),
          runs: chip(470, 450, 'their script runs on your page', { tone: 'danger', icon: 'bug' }),
          good: box(820, 300, 'li.textContent = title', { sub: 'shown as plain text', tone: 'ok', w: 270, state: 'ok' }),
          shown: chip(820, 450, '<img src=x …> (just text)', { tone: 'ok' }),
        },
        links: [link('input', 'bad', { state: 'error' }), link('bad', 'runs', { state: 'error' }), link('input', 'good', { tone: 'ok' }), link('good', 'shown', { tone: 'ok' })],
        flows: [flow(['input', 'bad', 'runs'], { kind: 'err', label: ['title', 'onerror'], every: 4 })],
      },
    },
    {
      short: 'classList',
      beat: 'technique',
      title: 'Style through classes, not inline styles',
      body: [
        'Keep the looks in CSS and let JavaScript switch **classes**: `el.classList.add(\'done\')`, `remove`, and `toggle` (adds it if missing, removes it if present). The stylesheet decides what `.done` looks like.',
        'This keeps your design in one place and works with themes, transitions and media queries for free.',
      ],
      code: { file: 'app.js', lang: 'js', code: `li.classList.toggle('done');      // on, off, on…\nli.classList.contains('done');    // true / false\n\n/* style.css */\n.done { text-decoration: line-through; opacity: 0.6; }`, hl: [1] },
      scene: dom([{ text: 'Buy milk', done: true }, { text: 'Call Ada' }], "li.classList.toggle('done')", { liLabel: (t, i) => (i === 0 ? '<li class="done">' : `<li>${t.text}`), liState: (i) => (i === 0 ? 'active' : undefined) }),
    },
    {
      short: 'Attributes',
      beat: 'technique',
      title: 'Attributes, properties and inline style',
      body: [
        'Common attributes are also properties: `button.disabled = true`, `el.hidden = true`, `img.src = url`. Anything else goes through `setAttribute(name, value)`; `data-*` attributes through `el.dataset`.',
        '`el.style.color = \'red\'` sets an inline style. Use it for values only JavaScript can know — a width from a calculation, a position — and classes for everything else.',
      ],
      code: { file: 'app.js', lang: 'js', code: `saveButton.disabled = true;\nerrorBox.hidden = false;\nli.dataset.id = todo.id;            // data-id="…"\nlink.setAttribute('aria-current', 'page');\nbar.style.width = \`\${percent}%\`;     // computed value`, hl: [1, 3, 5] },
      scene: {
        nodes: {
          page: page(base),
          a1: chip(560, 160, 'button.disabled = true', { tone: 'warn' }),
          a2: chip(560, 250, 'li.dataset.id = 7', { tone: 'warn' }),
          a3: chip(560, 340, "setAttribute('aria-current', 'page')", { tone: 'warn' }),
          a4: chip(560, 430, 'bar.style.width = "40%"', { tone: 'neutral' }),
        },
        links: [link('a1', 'page', { style: 'dashed' }), link('a2', 'page', { style: 'dashed' }), link('a3', 'page', { style: 'dashed' }), link('a4', 'page', { style: 'dashed' })],
      },
    },
    {
      short: 'Create',
      beat: 'technique',
      title: 'Create, fill, insert',
      body: [
        'Building new content is three moves: `document.createElement(\'li\')` makes a detached element, you fill it (`textContent`, classes, `dataset`), then insert it with `append` (last child), `prepend` (first child), or `before`/`after` (as a sibling).',
        'Until you insert it, the element exists only in memory — nothing shows on the page.',
      ],
      code: { file: 'app.js', lang: 'js', code: `function addTodo(text) {\n  const li = document.createElement('li');  // 1. create\n  li.textContent = text;                     // 2. fill\n  li.dataset.id = crypto.randomUUID();\n  list.append(li);                           // 3. insert\n}`, hl: [2, 3, 5] },
      detail: [
        h('Trace addTodo(\'Pay rent\')'),
        walk(['L2', 'A new `<li>` exists in memory, attached to nothing.'], ['L3–4', 'Its text and a unique id are set — still invisible.'], ['L5', '`append` attaches it as the last child of the list; the browser draws it on the next frame.']),
        keys('`createElement` → fill → `append` / `prepend` / `before` / `after`.', 'Nothing shows until the element is in the document.'),
      ],
      scene: (() => {
        const d = dom([...base, { text: 'Pay rent', flash: true }], 'list.append(li)', { liState: (i) => (i === 2 ? 'ok' : undefined) });
        return { ...d, nodes: { ...d.nodes, mem: chip(500, 470, "createElement('li') → 'Pay rent'", { tone: 'warn', icon: 'component' }) }, links: [...d.links, link('mem', 'li2', { tone: 'ok', label: 'append' })] };
      })(),
    },
    {
      short: 'Remove',
      beat: 'technique',
      title: 'Remove and replace',
      body: [
        '`el.remove()` takes an element (and everything inside it) out of the page. `el.replaceWith(other)` swaps it, and `list.replaceChildren()` empties a container in one call — or refills it: `list.replaceChildren(...newItems)`.',
        'A removed element still exists while a variable points at it, so you can re-insert it later.',
      ],
      code: { file: 'app.js', lang: 'js', code: `li.remove();                    // delete this todo\noldCard.replaceWith(newCard);\nlist.replaceChildren();         // clear the list\nlist.replaceChildren(...items); // clear and refill`, hl: [1, 3] },
      scene: dom([{ text: 'Buy milk' }], 'li.remove()', { codeTone: 'danger', liState: () => undefined }),
    },
    {
      short: 'Batch',
      beat: 'tradeoff',
      title: 'Many changes? Build first, insert once',
      body: [
        'Each change to the live DOM can make the browser recalculate layout. Inserting 500 items one at a time — especially if you read sizes (`offsetHeight`) between writes — forces it to redo that work again and again: [[layout-thrashing|layout thrashing]].',
        'Build the new elements first, then insert them in one call: `list.append(...items)` or a `DocumentFragment`. Group your reads before your writes.',
      ],
      code: { file: 'render.js', lang: 'js', code: `const items = todos.map((t) => {\n  const li = document.createElement('li');\n  li.textContent = t.text;\n  return li;\n});\nlist.replaceChildren(...items);   // one update to the page`, hl: [6] },
      scene: {
        nodes: {
          slow: box(280, 220, '500 × list.append(li)', { sub: '500 updates', tone: 'danger', w: 300 }),
          fast: box(280, 400, 'list.append(...items)', { sub: 'one update', tone: 'ok', w: 300, state: 'ok' }),
          layout: box(760, 300, 'Layout + paint', { sub: 'the expensive part', tone: 'client', icon: 'gauge', w: 240 }),
        },
        links: [link('slow', 'layout', { state: 'error', label: '×500' }), link('fast', 'layout', { tone: 'ok', label: '×1' })],
        flows: [flow(['slow', 'layout'], { kind: 'err', label: 'reflow', every: 0.9 }), flow(['fast', 'layout'], { kind: 'data', label: 'once', every: 4.5 })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: escape HTML',
      body: [
        'Sometimes you do need to build an HTML string (an email template, a server-rendered page). Then every piece of user data must be **escaped**. Write `escapeHTML(text)`: replace `&` with `&amp;`, `<` with `&lt;`, `>` with `&gt;`, `"` with `&quot;` and `\'` with `&#39;`. Do `&` first.',
      ],
      practice: practice(
        'Replace & < > " \' with their HTML entities (& first).',
        `function escapeHTML(text) {\n  // your code here\n}\n\nconsole.log(escapeHTML('<b>Hi</b>')); // '&lt;b&gt;Hi&lt;/b&gt;'`,
        `function escapeHTML(text) {\n  return text\n    .replaceAll('&', '&amp;')\n    .replaceAll('<', '&lt;')\n    .replaceAll('>', '&gt;')\n    .replaceAll('"', '&quot;')\n    .replaceAll("'", '&#39;');\n}`,
        [
          { label: 'escapes < and >', run: "escapeHTML('<b>') === '&lt;b&gt;'" },
          { label: 'escapes & first (no double escaping)', run: "escapeHTML('a & <b>') === 'a &amp; &lt;b&gt;'" },
          { label: 'escapes quotes', run: "escapeHTML(`\"x\" 'y'`) === '&quot;x&quot; &#39;y&#39;'" },
          { label: 'plain text is unchanged', run: "escapeHTML('Buy milk') === 'Buy milk'" },
        ],
        ["text.replaceAll('&', '&amp;') — do this one first.", 'Chain the other four replaceAll calls after it.'],
      ),
      scene: {
        nodes: {
          input: chip(220, 300, '<img onerror="…">', { tone: 'danger', icon: 'user' }),
          fn: box(530, 300, 'escapeHTML(text)', { tone: 'warn', icon: 'code', w: 240, state: 'ok' }),
          out: chip(840, 300, '&lt;img onerror=…&gt;', { tone: 'ok' }),
        },
        links: [link('input', 'fn'), link('fn', 'out', { tone: 'ok' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Changing the page',
      body: [
        'The DOM is live: change it and the page redraws. Set text with {ok:textContent} — never put user data through {danger:innerHTML}. Switch looks with `classList` and let CSS do the styling; use properties, `setAttribute` and `dataset` for the rest.',
        'Build with `createElement` → fill → `append`; take away with `remove` and `replaceChildren`. For many changes, build first and insert once.',
      ],
      scene: dom([...base, { text: 'Pay rent' }], 'list.append(li)'),
    },
  ],
});
