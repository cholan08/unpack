import type { PartGate } from '@/engine/types';

export default {
  partId: 'js-browser',
  passMark: 0.7,
  questions: [
    {
      id: 'jsw-q1',
      kind: 'mcq',
      q: "A script in <head> without defer runs document.querySelector('#todos'). The list is in the body. What does it return?",
      options: ['The <ul> element', 'null — the body hasn’t been read yet', 'An empty NodeList', 'It waits until the element exists'],
      answer: 1,
      explain: 'The browser builds the DOM as it reads the HTML. Load scripts with `defer` (or `type="module"`) so they run after the whole tree exists.',
      teachAt: { lessonId: 'dom-basics', step: 4 },
    },
    {
      id: 'jsw-q2',
      kind: 'mcq',
      q: 'Your submit handler adds a todo, but it disappears instantly. What is missing?',
      options: ['event.stopPropagation()', 'event.preventDefault()', 'return false from addEventListener', 'A second listener on the button'],
      answer: 1,
      explain: 'A form’s default action submits and reloads the page. `event.preventDefault()` cancels it.',
      teachAt: { lessonId: 'events', step: 5 },
    },
    {
      id: 'jsw-q3',
      kind: 'mcq',
      q: 'Which line is safe when title comes from the user?',
      options: ['li.innerHTML = title', 'li.textContent = title', 'li.outerHTML = title', 'document.write(title)'],
      answer: 1,
      explain: '`textContent` shows text as characters. The others parse it as HTML, so injected markup — and its scripts — would run.',
      teachAt: { lessonId: 'dom-manipulation', step: 3 },
    },
    {
      id: 'jsw-q4',
      kind: 'mcq',
      q: 'One click listener on a <ul> handles Delete buttons in its items. The user clicks the <svg> icon inside a button. How do you get the button?',
      options: ['event.target', 'event.currentTarget', "event.target.closest('button')", 'this.button'],
      answer: 2,
      explain: '`event.target` is the innermost element clicked (the <svg>); `currentTarget` is the <ul>. `closest(\'button\')` walks up to the button.',
      teachAt: { lessonId: 'event-delegation', step: 5 },
    },
    {
      id: 'jsw-q5',
      kind: 'mcq',
      q: "localStorage.setItem('todos', [{ text: 'Buy milk' }]) — what is stored?",
      options: ['The array', "'[object Object]'", 'null', 'A JSON string'],
      answer: 1,
      explain: 'localStorage stores strings only and converts values with String(). Save with JSON.stringify and read with JSON.parse.',
      teachAt: { lessonId: 'local-storage', step: 3 },
    },
    {
      id: 'jsw-q6',
      kind: 'mcq',
      q: 'The server answers 404. What does `await fetch(url)` do?',
      options: ['Throws an error', 'Resolves with a Response whose ok is false', 'Returns undefined', 'Retries three times'],
      answer: 1,
      explain: '`fetch` resolves for every HTTP response. Only network failures reject. Check `res.ok` and throw yourself.',
      teachAt: { lessonId: 'fetch-api', step: 4 },
    },
  ],
  challenge: {
    id: 'jsw-challenge',
    prompt: 'Implement async loadTodos(fetchFn, storage): fetch /api/todos with fetchFn. If the response is ok, save the JSON to storage under "todos" (as a JSON string) and return it. If the request fails (rejects or !ok), return the todos saved in storage, or [] if there are none or they are broken.',
    starter: `async function loadTodos(fetchFn, storage) {\n  // try the network, fall back to storage\n}`,
    solution: `async function loadTodos(fetchFn, storage) {\n  try {\n    const res = await fetchFn('/api/todos');\n    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);\n    const todos = await res.json();\n    storage.setItem('todos', JSON.stringify(todos));\n    return todos;\n  } catch {\n    try {\n      const saved = JSON.parse(storage.getItem('todos'));\n      return Array.isArray(saved) ? saved : [];\n    } catch {\n      return [];\n    }\n  }\n}`,
    language: 'js',
    tests: [
      {
        label: 'returns and saves fresh todos',
        run: "(async () => { const m = {}; const s = { setItem: (k, v) => (m[k] = v), getItem: (k) => m[k] ?? null }; const f = async () => ({ ok: true, status: 200, json: async () => [{ text: 'A' }] }); const t = await loadTodos(f, s); return t[0].text === 'A' && JSON.parse(m.todos)[0].text === 'A'; })()",
      },
      {
        label: 'falls back to storage when offline',
        run: "(async () => { const s = { setItem() {}, getItem: () => '[{\"text\":\"saved\"}]' }; const f = async () => { throw new TypeError('Failed to fetch'); }; const t = await loadTodos(f, s); return t[0].text === 'saved'; })()",
      },
      {
        label: 'falls back on a 500',
        run: "(async () => { const s = { setItem() {}, getItem: () => '[{\"text\":\"saved\"}]' }; const f = async () => ({ ok: false, status: 500, json: async () => ({}) }); const t = await loadTodos(f, s); return t[0].text === 'saved'; })()",
      },
      {
        label: 'nothing usable → []',
        run: "(async () => { const s = { setItem() {}, getItem: () => 'oops{' }; const f = async () => { throw new TypeError('Failed to fetch'); }; const t = await loadTodos(f, s); return Array.isArray(t) && t.length === 0; })()",
      },
    ],
    hints: ['Wrap the network part in try { … } and check res.ok.', 'On success: storage.setItem(\'todos\', JSON.stringify(todos)).', 'In catch, parse storage.getItem(\'todos\') inside its own try/catch and check Array.isArray.'],
  },
} satisfies PartGate;
