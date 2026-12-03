import { box, browser, callout, chip, code, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec, ScreenLine } from '@/engine/types';

/* ---------- layout: the editor's panels on the left, the page on the right ---------- */
type Panel = 'explorer' | 'editor' | 'terminal' | 'palette';
const vscode = (on: Partial<Record<Panel, NodeSpec['state']>> = {}, o: { file?: string; term?: string; tab?: string } = {}) => ({
  explorer: box(140, 250, 'Explorer', { sub: 'index.html, style.css', icon: 'boxes', tone: 'neutral', w: 240, h: 220, state: on.explorer }),
  editor: code(470, 230, o.file ?? `<h1>Hi, I'm Sam</h1>\n<p>Learning the web.</p>`, { file: o.tab ?? 'index.html', lang: 'html', w: 380, state: on.editor }),
  terminal: box(470, 450, 'Terminal', { sub: o.term ?? '~/projects/first-site $', icon: 'terminal', tone: 'neutral', w: 380, state: on.terminal }),
});
const page = (screen: ScreenLine[], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...browser(840, 300, { w: 260, h: 230, url: 'localhost:3000', screen }), ...o }) as NodeSpec;
const hello: ScreenLine[] = [{ t: 'h', text: 'Hi, I’m Sam' }, { t: 'text', text: 'Learning the web.' }];

export default defineLesson({
  goals: [
    { text: 'Why code needs a code editor', step: 1 },
    { text: 'Open a project folder, use the built-in terminal', step: 3 },
    { text: 'The shortcuts worth learning first', step: 4 },
    { text: 'Extensions worth having', step: 5 },
    { text: 'Why “nothing changed” (save!)', step: 6 },
  ],
  steps: [
    {
      short: 'For code',
      beat: 'setup',
      title: 'An editor made for code',
      body: [
        'Code is plain text, but writing it in Notepad is like writing an essay without spellcheck. A **code editor** colours the code so you can read it, completes names as you type, underlines mistakes before you run anything, shows the whole project’s files, and has a terminal built in.',
        'This course uses **VS Code** (Visual Studio Code): free, on Windows, macOS and Linux, and the most widely used editor among developers. Cursor and Windsurf are built on it; Zed and the JetBrains editors (WebStorm, PyCharm) are good alternatives. The ideas carry over.',
      ],
      detail: [table(['Plain text editor', 'Code editor'], ['all text one colour', 'syntax highlighting'], ['you type every name', 'autocomplete'], ['mistakes found when you run', 'mistakes underlined as you type'], ['one file at a time', 'the whole project, plus a terminal']), keys('Code is plain text — but you want a tool built for it.', 'VS Code is free and the common choice; the skills transfer.')],
      scene: { nodes: { ...vscode({ editor: 'active' }), page: page(hello) }, links: [link('editor', 'page', { tone: 'client', label: 'save → refresh' })] },
    },
    {
      short: 'Open a folder',
      beat: 'technique',
      title: 'Open a folder, not a file',
      body: [
        'A project is a **folder**: the HTML, CSS, scripts, images and settings that belong together. In VS Code, use **File → Open Folder…** (or run `code .` in a terminal inside it). The Explorer on the left now shows the whole project, and every tool — search, Git, the terminal — knows where it is.',
        'Opening a single file works for a quick edit, but you lose all of that. Open the folder.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ cd ~/projects/first-site\n$ code .        # open this folder in VS Code`, hl: [2] },
      scene: { nodes: { ...vscode({ explorer: 'active' }), page: page(hello, { state: 'dim' }) }, links: [link('explorer', 'editor', { tone: 'neutral', label: 'open file' })] },
    },
    {
      short: 'Terminal',
      beat: 'technique',
      title: 'The terminal, right inside the editor',
      body: [
        'Press **Ctrl+`** (the backtick key, left of 1) and a terminal opens at the bottom — already in your project folder. Run commands, start a dev server, see its output, and keep editing above it without switching windows.',
        'You can open several terminals side by side: one running the server, one for Git.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `~/projects/first-site $ npx serve .\n   Serving!  Local: http://localhost:3000`, hl: [1] },
      detail: [callout('tip', '`npx serve .` (needs Node.js) serves the folder as a real website at localhost:3000. Pages opened straight from a file (`file://…`) behave differently in small ways — serving them is closer to the real thing.'), keys('Ctrl+` opens the terminal in the project folder.')],
      scene: { nodes: { ...vscode({ terminal: 'active' }, { term: 'npx serve . → localhost:3000' }), page: page(hello, { state: 'ok' }) }, links: [link('terminal', 'page', { tone: 'ok' })], flows: [flow(['terminal', 'page'], { kind: 'res', label: 'serving', every: 3.8 })] },
    },
    {
      short: 'Shortcuts',
      beat: 'technique',
      title: 'Five shortcuts worth learning first',
      body: [
        'The **Command Palette** — Ctrl+Shift+P (⌘+Shift+P on a Mac) — finds every command by name: “format”, “settings”, “reload”. **Ctrl+P** jumps to any file by typing part of its name.',
        'Then three that save time every day: **Ctrl+/** comments a line on and off, **Alt+↑/↓** moves a line, and **Ctrl+D** selects the next match so you can rename several at once.',
      ],
      detail: [
        table(['Shortcut (Windows/Linux)', 'Mac', 'Does'], ['Ctrl+Shift+P', '⌘⇧P', 'Command Palette: every command'], ['Ctrl+P', '⌘P', 'go to a file'], ['Ctrl+/', '⌘/', 'comment / uncomment'], ['Alt+↑ / ↓', '⌥↑ / ↓', 'move the line'], ['Ctrl+D', '⌘D', 'add the next match to the selection'], ['Ctrl+`', '⌃`', 'show / hide the terminal']),
        keys('If you remember one: the Command Palette finds everything else.'),
      ],
      scene: {
        nodes: {
          ...vscode({ editor: 'dim', explorer: 'dim', terminal: 'dim' }),
          palette: box(470, 110, '> format document', { sub: 'Command Palette · Ctrl+Shift+P', icon: 'search', tone: 'client', w: 380, state: 'active' }),
          page: page(hello, { state: 'dim' }),
        },
        links: [link('palette', 'editor', { tone: 'client' })],
      },
    },
    {
      short: 'Extensions',
      beat: 'technique',
      title: 'Extensions: add only what you need',
      body: [
        'Extensions add features. A short list covers this whole course: **Prettier** (formats your code the same way every time), **ESLint** (catches likely bugs in JavaScript), **Live Preview** (shows your page and reloads it as you edit), and an **AI assistant** such as GitHub Copilot, which is built into VS Code with a free tier, or Claude Code.',
        'Install them from the Extensions panel (Ctrl+Shift+X). Each one runs code on your machine, so stick to well-known publishers with many installs.',
      ],
      detail: [
        table(['Extension', 'For'], ['Prettier', 'consistent formatting, on save'], ['ESLint', 'warnings about likely bugs in JS/TS'], ['Live Preview', 'a page that reloads as you type'], ['An AI assistant', 'suggestions, chat, edits — checked by you']),
        callout('warn', 'Fake extensions with names close to popular ones do appear on the marketplace. Check the publisher, the install count and the reviews before you install.'),
        keys('Prettier, ESLint, Live Preview, one AI assistant.', 'Fewer, well-known extensions beat many unknown ones.'),
      ],
      scene: {
        nodes: {
          ext: box(220, 300, 'Extensions', { sub: 'Ctrl+Shift+X', icon: 'boxes', tone: 'neutral', w: 220 }),
          a: chip(600, 140, 'Prettier', { tone: 'client', icon: 'code' }),
          b: chip(600, 250, 'ESLint', { tone: 'warn', icon: 'bug' }),
          c: chip(600, 360, 'Live Preview', { tone: 'ok', icon: 'browser' }),
          d: chip(600, 470, 'AI assistant', { tone: 'neutral', icon: 'bolt' }),
        },
        links: [link('ext', 'a', { arrow: false }), link('ext', 'b', { arrow: false }), link('ext', 'c', { arrow: false }), link('ext', 'd', { arrow: false })],
      },
    },
    {
      short: 'Not saved',
      beat: 'problem',
      title: '“I changed it — why does the page look the same?”',
      body: [
        'You edit the heading, switch to the browser, refresh… and the old heading is still there. Before you suspect anything clever, look at the file’s tab in the editor: a **●** dot instead of an ×.',
        'The dot means **unsaved**: your change is still only in the editor’s memory. The browser reads the file on disk, which hasn’t changed.',
      ],
      check: {
        q: 'You edit index.html, refresh the browser, and nothing changes. The file’s tab shows a ● dot. What’s going on?',
        options: ['The browser is broken', 'The change isn’t saved, so the file on disk is still the old one', 'HTML changes need a restart of the computer', 'VS Code only saves once an hour'],
        answer: 1,
        explain: 'The dot means unsaved changes. Save (Ctrl+S) and refresh. To stop it happening, turn on File → Auto Save.',
      },
      scene: {
        nodes: { ...vscode({ editor: 'busy' }, { tab: 'index.html ●', file: `<h1>Hi, I'm Sam!!</h1>\n<p>Learning the web.</p>` }), page: page(hello, { state: 'error' }) },
        links: [link('editor', 'page', { state: 'off', tone: 'danger', label: 'not saved' })],
      },
    },
    {
      short: 'Save & format',
      beat: 'solution',
      title: 'Save often — and let the editor tidy up',
      body: [
        'Turn on **File → Auto Save** and VS Code saves shortly after you stop typing. With Prettier installed, turn on **Format On Save** too: every time a file is saved, its spacing and quotes are made consistent, so you never argue about style again — not with teammates, not with code an AI wrote.',
        'Settings live in a file you can read: open the Command Palette and choose “Preferences: Open User Settings (JSON)”.',
      ],
      code: { file: 'settings.json', lang: 'json', code: `{\n  "files.autoSave": "afterDelay",\n  "editor.formatOnSave": true,\n  "editor.defaultFormatter": "esbenp.prettier-vscode"\n}`, hl: [2, 3] },
      scene: {
        nodes: { ...vscode({ editor: 'ok' }, { file: `<h1>Hi, I'm Sam!!</h1>\n<p>Learning the web.</p>` }), page: page([{ t: 'h', text: 'Hi, I’m Sam!!' }, { t: 'text', text: 'Learning the web.' }], { state: 'ok' }) },
        links: [link('editor', 'page', { tone: 'ok', label: 'saved → refresh' })],
        flows: [flow(['editor', 'page'], { kind: 'data', label: 'save', every: 3.6 })],
      },
    },
    {
      short: 'Problems',
      beat: 'technique',
      title: 'Let the editor point at mistakes',
      body: [
        'A red squiggle is an error, a yellow one a warning. Hover over it to read the message. The **Problems** panel (Ctrl+Shift+M) lists every one in the project, and clicking one jumps to the line.',
        'Most of these messages come from tools you installed — the language’s own checker, ESLint, TypeScript. Fixing them as they appear is far cheaper than finding them in the browser.',
      ],
      code: { file: 'app.js', lang: 'js', code: `const total = 10\nconsole.log(totl);   // ← red squiggle: 'totl' is not defined`, err: [2] },
      detail: [walk(['Squiggle', 'Hover to read it — the message usually names the exact problem.'], ['Problems panel', 'Every error and warning in the project, in one list.'], ['Quick fix', 'Ctrl+. (⌘. on Mac) offers fixes for many of them.']), keys('Red = error, yellow = warning: read them as you go.')],
      scene: { nodes: { ...vscode({ editor: 'error' }, { tab: 'app.js', file: `const total = 10\nconsole.log(totl);` }), problems: box(830, 300, 'Problems (1)', { sub: '‘totl’ is not defined', icon: 'bug', tone: 'danger', w: 300, state: 'error' }) }, links: [link('editor', 'problems', { tone: 'danger' })] },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Set up your editor',
      body: [
        'Install VS Code from code.visualstudio.com. Open your `first-site` folder. Create `index.html`, type `!` and press Tab for the skeleton, add an `<h1>`, and open it with Live Preview. Turn on Auto Save and Format On Save. Open the terminal with Ctrl+`.',
        'Now change the heading and watch the preview follow as you type.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant in the editor: select a line you don’t understand and ask it to explain. Get used to asking *why* before asking it to *write*.' },
      scene: { nodes: { ...vscode({ editor: 'active', explorer: 'ok', terminal: 'ok' }), page: page(hello, { state: 'ok' }) }, links: [link('editor', 'page', { tone: 'ok', label: 'live preview' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Your code editor',
      body: [
        'A code editor colours, completes and checks code, shows the whole project and has a terminal. Open the {client:folder}, not a file; Ctrl+` opens the terminal there; the {client:Command Palette} (Ctrl+Shift+P) finds everything.',
        'A few extensions — Prettier, ESLint, Live Preview, one AI assistant — from known publishers. A {danger:● on the tab} means unsaved: turn on Auto Save and Format On Save. Read the squiggles and the Problems panel as you go.',
      ],
      scene: { nodes: { ...vscode(), page: page(hello) }, links: [link('editor', 'page', { tone: 'client' })] },
    },
  ],
});
