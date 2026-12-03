import { box, cards, code, definePage, exam, full, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'The Code Editor: VS Code',
        ul(
          'A __code editor__ colours code, completes names, underlines mistakes, shows the whole project and has a terminal built in.',
          '**VS Code** is free, runs on Windows, macOS and Linux, and is the most used editor among developers. Cursor and Windsurf are built on it.',
          'Always __open the folder__ (File → Open Folder, or `code .`), not a single file.',
          'A ● on a tab = __unsaved__. Turn on **Auto Save**.',
        ),
        table(
          ['Shortcut (Win/Linux)', 'Mac', 'Does'],
          [
            ['Ctrl+Shift+P', '⌘⇧P', '__Command Palette__: every command'],
            ['Ctrl+P', '⌘P', 'open a file by name'],
            ['Ctrl+`', '⌃`', 'show / hide the terminal'],
            ['Ctrl+/', '⌘/', 'comment / uncomment'],
            ['Alt+↑/↓', '⌥↑/↓', 'move a line'],
            ['Ctrl+D', '⌘D', 'select the next match'],
          ],
        ),
      ),
      sec(
        'Formatting and Linting',
        cards(
          { label: 'Formatter', sub: 'Prettier', tone: 'blue', points: ['Fixes __how code looks__: spaces, quotes, line breaks', 'Same style for everyone (and for AI code)', 'Run it on save'] },
          { label: 'Linter', sub: 'ESLint', tone: 'pink', points: ['Finds __likely bugs__: unused variables, missing awaits', 'Warns before you run anything', 'Rules can be turned on or off'] },
        ),
        code(
          `// .vscode/settings.json
           {
             "files.autoSave": "afterDelay",
             "editor.formatOnSave": true,
             "editor.defaultFormatter": "esbenp.prettier-vscode"
           }`,
          'Format on save',
        ),
        box('Formatter = __looks__. Linter = __bugs__. Use both.'),
      ),
    ),
    row(
      sec(
        'Browser DevTools',
        p('Open with **F12** or **Ctrl+Shift+I** (⌘⌥I on Mac), or right-click → __Inspect__.'),
        pairs(
          ['Elements', 'the __live__ DOM and every CSS rule that applies'],
          ['Console', 'messages, errors, and a place to run JavaScript'],
          ['Network', 'every request: status, size, time, headers'],
          ['Sources', 'your code, with __breakpoints__ to pause it'],
          ['Application', 'cookies, localStorage, cached files'],
          ['Lighthouse', 'audits: performance, accessibility, SEO'],
          ['Device toolbar', '(Ctrl+Shift+M) see the page at phone sizes'],
        ),
      ),
      [
        sec(
          'Package Managers and Build Tools',
          ul(
            '**npm** comes with Node.js: installs packages listed in `package.json` into `node_modules/` and runs scripts (`npm run dev`). **pnpm**, **yarn** and **bun** do the same job, faster or leaner.',
            'A **build tool** turns your source into what browsers load: **Vite** gives an instant dev server, then bundles, minifies and hashes files for production.',
          ),
          code(
            `$ npm create vite@latest my-app
             $ cd my-app && npm install
             $ npm run dev        # dev server, localhost:5173
             $ npm run build      # production files in dist/`,
            'A new project with Vite',
          ),
        ),
        sec('Extensions Worth Having', table(['Extension', 'For'], [['Prettier', 'format on save'], ['ESLint', 'warnings in JS/TS'], ['Live Preview', 'a page that reloads as you type'], ['One AI assistant', 'Copilot, Claude Code…']], { small: true })),
      ],
    ),
    row(
      sec(
        'Checking an Extension',
        ul('Every extension runs code on your machine.', 'Check the __publisher__, the __install count__ and recent reviews — look-alike fakes exist.', 'Fewer, well-known extensions beat many unknown ones.'),
      ),
      exam(
        'Open the __folder__; Ctrl+Shift+P finds every command; Ctrl+` opens the terminal.',
        'Prettier = formatter (looks); ESLint = linter (likely bugs).',
        'DevTools: Elements (live DOM), Console, Network, Sources, Application, Lighthouse.',
        'npm installs packages and runs scripts; Vite = dev server + production build.',
        '● on a tab = unsaved → turn on Auto Save.',
      ),
      [1, 1.2],
    ),
    full(sec('Tip', p('Set your tools up once, carefully, at the start of a project: editor settings, Prettier and ESLint configs, and `package.json` scripts all live in the project folder, so everyone who clones it — people and AI agents — works the same way.'))),
  ],
  quote: 'Good tools don’t make the work for you — they stop small mistakes reaching anyone.',
});
