import { box, callout, chip, defineLesson, flow, item, keys, link, stack, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: what you type on the left, the shell in the middle, the result on the right ---------- */
type Line = [id: string, text: string, err?: boolean];
const term = (lines: Line[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...stack(270, 300, 'Terminal', lines.map(([id, text, err]) => item(id, text, err ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), {
      w: 420,
      h: 300,
      from: 'top',
      mono: true,
      icon: 'terminal',
      empty: 'type a command…',
    }),
    ...o,
  }) as NodeSpec;
const shell = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(760, 170, 'Shell', { sub: 'zsh · bash · PowerShell', icon: 'terminal', tone: 'neutral', w: 290 }), ...o }) as NodeSpec;
const os = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(760, 430, 'Operating system', { sub: 'files, programs, network', icon: 'cpu', tone: 'neutral', w: 290 }), ...o }) as NodeSpec;

/* ---------- the folder tree you move around ---------- */
type F = 'home' | 'projects' | 'site' | 'notes';
const tree = (here: F) => {
  const f = (x: number, y: number, label: string, id: F) => chip(x, y, label, { tone: id === here ? 'client' : 'neutral', icon: 'boxes', state: id === here ? 'active' : undefined, badge: id === here ? { text: 'you are here', tone: 'client' } : undefined });
  return {
    home: f(760, 110, '~ (home)', 'home'),
    projects: f(660, 270, 'projects/', 'projects'),
    notes: f(880, 270, 'notes/', 'notes'),
    site: f(660, 430, 'site/', 'site'),
  };
};
const treeLinks = [link('home', 'projects', { arrow: false }), link('home', 'notes', { arrow: false }), link('projects', 'site', { arrow: false })];

export default defineLesson({
  goals: [
    { text: 'What the terminal and the shell are', step: 1 },
    { text: 'Know where you are, and move around', step: 3 },
    { text: 'Run programs with arguments and flags', step: 5 },
    { text: 'Fix “command not found”', step: 6 },
    { text: 'Commands to be careful with', step: 8 },
  ],
  steps: [
    {
      short: 'Text, not clicks',
      beat: 'setup',
      title: 'Talking to the computer in text',
      body: [
        'The [[terminal|terminal]] is a window where you type commands instead of clicking. A program called the [[shell|shell]] — zsh on macOS, bash on Linux, PowerShell on Windows — reads each line, runs it, and prints what comes back.',
        'Why bother? Nearly every developer tool is a command: `git`, `npm`, `node`, `python`. Servers usually have no screen at all. And AI coding agents work by running commands — you need to read what they run.',
      ],
      detail: [
        table(['Your computer', 'Open', 'Shell'], ['macOS', 'Terminal (or iTerm)', 'zsh'], ['Windows', 'Windows Terminal', 'PowerShell'], ['Linux', 'Terminal', 'bash (usually)']),
        callout('tip', 'On Windows, PowerShell understands the everyday commands in this lesson (`ls`, `cd`, `pwd`, `mkdir`, `cp`, `mv`, `rm`). For the exact Linux experience, install WSL (Windows Subsystem for Linux) or use Git Bash.'),
        keys('Terminal = the window. Shell = the program that runs what you type.', 'Developer tools, servers and AI agents all live here.'),
      ],
      scene: { nodes: { term: term([['1', '$ node --version'], ['2', 'v24.11.1']]), shell: shell({ state: 'active' }), os: os() }, links: [link('term', 'shell', { tone: 'neutral' }), link('shell', 'os', { tone: 'neutral' })], flows: [flow(['term', 'shell', 'os'], { kind: 'req', label: ['node --version', 'run'], back: 'res', backLabel: ['v24.11.1', 'print'], every: 4.4 })] },
    },
    {
      short: 'Where am I?',
      beat: 'technique',
      title: 'The shell is always somewhere',
      body: [
        'The shell always has a current folder, the [[working-directory|working directory]], and every command runs **there**. The prompt usually shows it; `pwd` (print working directory) prints it in full, and `ls` lists what’s inside.',
        '`~` is short for your home folder. A new terminal starts there.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ pwd\n/Users/sam\n\n$ ls\nDocuments  Downloads  projects  notes`, hl: [1, 4] },
      scene: { nodes: { term: term([['1', '$ pwd'], ['2', '/Users/sam'], ['3', '$ ls'], ['4', 'Documents  projects  notes']]), ...tree('home') }, links: treeLinks },
    },
    {
      short: 'cd',
      beat: 'technique',
      title: 'Move around with cd',
      body: [
        '`cd` (change directory) moves you. `cd projects` goes into a folder inside the current one; `cd ..` goes up one level; `cd ~` goes home; `cd /full/path` goes straight anywhere.',
        'Press **Tab** while typing a name and the shell completes it — faster, and no typos. Names with spaces need quotes: `cd "My Projects"` (another reason to avoid spaces).',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ cd projects/site\n$ pwd\n/Users/sam/projects/site\n\n$ cd ..          # up one level\n$ cd ~           # home`, hl: [1, 5] },
      detail: [table(['Command', 'Goes to'], ['`cd site`', 'the folder `site` inside this one'], ['`cd ..`', 'the folder above'], ['`cd ~`', 'your home folder'], ['`cd -`', 'back to where you just were (macOS/Linux)'], ['`cd /Users/sam`', 'an absolute path, from anywhere']), keys('`pwd` to check, `ls` to look, `cd` to move.', 'Tab completes names — use it constantly.')],
      scene: { nodes: { term: term([['1', '$ cd projects/site'], ['2', '$ pwd'], ['3', '/Users/sam/projects/site']]), ...tree('site') }, links: treeLinks, flows: [flow(['home', 'projects', 'site'], { kind: 'event', label: 'cd projects/site', every: 3.8 })] },
    },
    {
      short: 'Files',
      beat: 'technique',
      title: 'Make, copy, move and delete',
      body: [
        '`mkdir name` makes a folder. `cp a b` copies, `mv a b` moves or renames, `rm file` deletes. `code .` opens the current folder in VS Code (once VS Code’s `code` command is installed).',
        'One warning that matters: `rm` **doesn’t use the Recycle Bin**. A deleted file is gone. Look twice before pressing Enter.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ mkdir my-site\n$ cd my-site\n$ code .                 # open in VS Code\n$ cp index.html old.html\n$ mv old.html backup.html\n$ rm backup.html         # gone — no Recycle Bin`, hl: [1, 3], err: [6] },
      detail: [table(['Command', 'Does', 'Windows (PowerShell)'], ['`mkdir`', 'make a folder', 'same'], ['`cp` / `mv`', 'copy / move or rename', 'same (aliases)'], ['`rm`', 'delete — permanently', 'same (alias)'], ['`touch a.txt`', 'make an empty file', '`ni a.txt`'], ['`cat a.txt`', 'print a file', 'same (alias)']), keys('`mkdir`, `cp`, `mv`, `rm` — and `rm` is permanent.')],
      scene: { nodes: { term: term([['1', '$ mkdir my-site'], ['2', '$ cd my-site'], ['3', '$ code .']]), shell: shell(), os: os({ state: 'active', sub: 'new folder: my-site/' }) }, links: [link('term', 'shell'), link('shell', 'os')], flows: [flow(['term', 'shell', 'os'], { kind: 'req', label: ['mkdir my-site', 'create'], every: 3.8 })] },
    },
    {
      short: 'Run programs',
      beat: 'technique',
      title: 'Commands, arguments and flags',
      body: [
        'Most commands follow one pattern: the **program**, sometimes a **subcommand**, then **arguments** (what to work on) and **flags** (options, starting with `-` or `--`). `git commit -m "fix typo"`: program `git`, subcommand `commit`, flag `-m` with its value.',
        'Two flags work almost everywhere: `--version` (which version is installed) and `--help` (what it can do).',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ node app.js                 # program + argument\n$ npm install --save-dev vite  # subcommand + flag + argument\n$ git commit -m "fix typo"     # flag with a value\n$ npm --help`, hl: [2] },
      detail: [walk(['npm', 'the program'], ['install', 'the subcommand: what to do'], ['--save-dev', 'a flag: how to do it'], ['vite', 'an argument: what to do it to']), keys('program · subcommand · flags · arguments.', '`--version` and `--help` are your first two commands for any new tool.')],
      scene: {
        nodes: {
          a: chip(170, 300, 'npm', { tone: 'server', badge: { text: 'program', tone: 'neutral' } }),
          b: chip(380, 300, 'install', { tone: 'client', badge: { text: 'subcommand', tone: 'neutral' } }),
          c: chip(600, 300, '--save-dev', { tone: 'warn', badge: { text: 'flag', tone: 'neutral' } }),
          d: chip(820, 300, 'vite', { tone: 'ok', badge: { text: 'argument', tone: 'neutral' } }),
        },
        links: [link('a', 'b', { arrow: false }), link('b', 'c', { arrow: false }), link('c', 'd', { arrow: false })],
      },
    },
    {
      short: 'Not found',
      beat: 'problem',
      title: '“command not found”',
      body: [
        'You type `node -v` and the shell answers `command not found` (PowerShell: “The term ‘node’ is not recognized”). The shell looked for a program called `node` and couldn’t find one.',
        'It searches a list of folders called the [[path-variable|PATH]]. Either the program isn’t installed, or it was installed somewhere the PATH doesn’t include — or you installed it while this terminal was open, and the terminal still has the old PATH.',
      ],
      check: {
        q: 'You just installed Node.js. In the terminal that was already open, `node -v` says “command not found”. What should you try first?',
        options: ['Reinstall your operating system', 'Close the terminal and open a new one', 'Type it in capitals: NODE -V', 'Delete the PATH'],
        answer: 1,
        explain: 'A terminal reads the PATH when it starts. The installer added Node’s folder to the PATH, but only new terminals see it. If a new terminal still can’t find it, the install didn’t add it — check the installer’s instructions.',
      },
      code: { file: 'terminal', lang: 'bash', code: `$ node -v\nzsh: command not found: node\n\n# open a NEW terminal, then:\n$ node -v\nv24.11.1`, err: [2], hl: [5, 6] },
      scene: {
        nodes: {
          term: term([['1', '$ node -v'], ['2', 'command not found: node', true]]),
          shell: shell({ state: 'error' }),
          path: box(760, 430, 'PATH', { sub: 'no “node” in any folder', icon: 'search', tone: 'danger', w: 290, state: 'error' }),
        },
        links: [link('term', 'shell'), link('shell', 'path', { tone: 'danger', state: 'error', label: 'look for “node”' })],
      },
    },
    {
      short: 'Read the output',
      beat: 'technique',
      title: 'Reading what comes back — and stopping things',
      body: [
        'Read the output, especially the **last lines**: errors usually say exactly what went wrong and where. Silence often means success. Behind the scenes, every command ends with an exit code: `0` means it worked, anything else means it didn’t — that’s how scripts and AI agents know.',
        'Some commands keep running — a dev server, for example. **Ctrl+C** stops the program in front of you. The **↑** key brings back earlier commands; `clear` (or Ctrl+L) wipes the screen.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm run dev\n  VITE ready in 312 ms\n  ➜ Local: http://localhost:5173/\n^C                    # Ctrl+C: stop the server\n$ echo $?             # the last exit code (bash/zsh)\n0`, hl: [3, 4] },
      detail: [table(['Keys', 'Does'], ['Ctrl+C', 'stop the running command'], ['↑ / ↓', 'earlier / later commands'], ['Tab', 'complete a name'], ['Ctrl+L or `clear`', 'clear the screen'], ['Ctrl+R', 'search earlier commands (bash/zsh)']), keys('Errors are in the last lines — read them before searching.', 'Ctrl+C stops a running program.')],
      scene: { nodes: { term: term([['1', '$ npm run dev'], ['2', 'VITE ready in 312 ms'], ['3', '➜ Local: http://localhost:5173/'], ['4', '^C']]), shell: shell({ state: 'ok' }), os: os() }, links: [link('term', 'shell'), link('shell', 'os')] },
    },
    {
      short: 'Careful',
      beat: 'tradeoff',
      title: 'The terminal does exactly what you say',
      body: [
        'There’s no “are you sure?”. `rm -rf folder` deletes a folder and everything in it, instantly. `sudo` runs a command as the administrator, with power to change the whole system. A command copied from a website can do anything you could.',
        'The rule: **never run a command you can’t explain** — from a forum, a video, or an AI assistant. Ask what each part does first. When an AI agent wants to run commands on your machine, read each one before you allow it.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `rm -rf node_modules      # fine: deletes one folder you can reinstall\nrm -rf ~                 # ❌ deletes your whole home folder\ncurl https://… | sh      # runs a script from the internet — read it first\nsudo …                   # administrator: think twice`, err: [2], hl: [3, 4] },
      detail: [callout('warn', 'AI assistants sometimes suggest `sudo` or `chmod 777` to “fix” a permission error. Both can open security holes. Find out *why* permission was denied instead.'), keys('No undo, no confirmation.', 'Explain every command before you run it — especially pasted ones.')],
      scene: {
        nodes: {
          term: term([['1', '$ rm -rf ~', true]]),
          shell: shell({ state: 'error', badge: { text: 'no confirmation', tone: 'danger' } }),
          os: os({ state: 'error', sub: 'home folder: deleted' }),
        },
        links: [link('term', 'shell', { tone: 'danger' }), link('shell', 'os', { tone: 'danger', state: 'error' })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Set up your projects folder from the terminal',
      body: [
        'Open a terminal and type, one line at a time: `pwd`, `mkdir projects` (if you don’t have it yet), `cd projects`, `mkdir first-site`, `cd first-site`, `pwd`, then `code .` to open it in your editor. Use Tab whenever you can.',
        'Then run `node --version` and `git --version`. If either says “not found”, that’s your next install — Node.js from nodejs.org, Git from git-scm.com.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: paste any command you don’t understand and ask “explain each part of this command, and what could go wrong”. That habit alone will save you one day.' },
      code: { file: 'terminal', lang: 'bash', code: `$ pwd\n$ mkdir projects\n$ cd projects\n$ mkdir first-site\n$ cd first-site\n$ code .\n$ node --version\n$ git --version`, hl: [3, 5, 6] },
      scene: { nodes: { term: term([['1', '$ cd projects'], ['2', '$ mkdir first-site'], ['3', '$ cd first-site'], ['4', '$ code .']]), ...tree('site') }, links: treeLinks },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'The terminal',
      body: [
        'The terminal is the window; the {neutral:shell} runs what you type, in the current folder. `pwd` shows where you are, `ls` what’s there, `cd` moves you (Tab completes). `mkdir`, `cp`, `mv` and `rm` change files — and {danger:rm is permanent}.',
        'Commands follow one shape: program, subcommand, flags, arguments. “Command not found” means the PATH can’t see it — install it or open a new terminal. Read the last lines of the output, stop programs with {ok:Ctrl+C}, and never run a command you can’t explain.',
      ],
      scene: { nodes: { term: term([['1', '$ pwd'], ['2', '$ cd projects'], ['3', '$ node --version'], ['4', 'v24.11.1']]), shell: shell(), os: os() }, links: [link('term', 'shell'), link('shell', 'os')] },
    },
  ],
});
