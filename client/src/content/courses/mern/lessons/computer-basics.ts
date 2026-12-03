import { box, callout, chip, code, db, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- layout: storage → memory → processor, left to right ---------- */
type P = 'disk' | 'ram' | 'cpu';
const parts = (on: Partial<Record<P, NodeSpec['state']>> = {}, o: { ram?: string; disk?: string[] } = {}) => ({
  disk: db(170, 300, 'Storage (SSD)', { items: o.disk ?? ['editor.app', 'site/index.html', 'photos/'], tone: 'data', state: on.disk, w: 220 }),
  ram: box(500, 300, 'Memory (RAM)', { sub: o.ram ?? 'what’s running now', icon: 'layers', tone: 'warn', w: 240, state: on.ram }),
  cpu: box(830, 300, 'Processor (CPU)', { sub: 'runs the instructions', icon: 'cpu', tone: 'client', w: 240, state: on.cpu }),
});
const wires: LinkSpec[] = [link('disk', 'ram', { arrow: false }), link('ram', 'cpu', { arrow: false })];

/* ---------- the folder tree ---------- */
type F = 'home' | 'docs' | 'projects' | 'site' | 'index' | 'css' | 'git';
const tree = (on: Partial<Record<F, NodeSpec['state']>> = {}) => {
  const f = (x: number, y: number, label: string, id: F, folder = true) => chip(x, y, label, { tone: folder ? 'neutral' : 'client', icon: folder ? 'boxes' : 'file', state: on[id] });
  return {
    nodes: {
      home: f(500, 80, '/Users/sam', 'home'),
      docs: f(300, 200, 'Documents/', 'docs'),
      projects: f(700, 200, 'projects/', 'projects'),
      site: f(700, 320, 'site/', 'site'),
      index: f(520, 450, 'index.html', 'index', false),
      css: f(720, 450, 'style.css', 'css', false),
      git: f(900, 450, '.git/', 'git'),
    },
    links: [link('home', 'docs', { arrow: false }), link('home', 'projects', { arrow: false }), link('projects', 'site', { arrow: false }), link('site', 'index', { arrow: false }), link('site', 'css', { arrow: false }), link('site', 'git', { arrow: false })],
  };
};

export default defineLesson({
  goals: [
    { text: 'What the CPU, memory and storage each do', step: 1 },
    { text: 'What happens when you open a program', step: 2 },
    { text: 'Why unsaved work disappears', step: 3 },
    { text: 'Files, folders and paths', step: 6 },
    { text: 'How your code reaches the processor', step: 7 },
  ],
  steps: [
    {
      short: 'Three parts',
      beat: 'setup',
      title: 'Three parts do all the work',
      body: [
        'Every computer — your laptop, your phone, the servers that run websites — has the same three parts. The **processor** ([[cpu|CPU]]) does the work, one tiny instruction at a time, billions of times a second. **Memory** ([[ram|RAM]]) holds whatever is running right now. **Storage** (an SSD or hard disk) keeps your files when the power is off.',
        'Almost everything confusing about computers — slow programs, lost work, “it works on my machine” — makes sense once you know which of the three is involved.',
      ],
      detail: [
        table(['Part', 'Job', 'Speed', 'Keeps data when off?'], ['CPU', 'runs instructions', 'billions per second', 'no'], ['RAM', 'holds what’s running', 'very fast', '**no**'], ['SSD / disk', 'keeps files', 'slower than RAM', '**yes**']),
        callout('picture', 'The CPU is the cook, RAM is the kitchen counter, storage is the pantry. The cook only works with what’s on the counter; the pantry keeps everything else for later.'),
        keys('CPU = does the work. RAM = holds what’s running. Storage = keeps files.', 'Only storage remembers anything after the power goes off.'),
      ],
      scene: { nodes: parts(), links: wires },
    },
    {
      short: 'Open a program',
      beat: 'technique',
      title: 'Opening a program copies it into memory',
      body: [
        'A program is just a **file of instructions** sitting in storage. When you double-click it, the operating system copies it into memory, and the CPU starts running its instructions from there. A running copy of a program is called a [[process|process]].',
        'Open three browser tabs and the editor, and memory holds all of them at once; the CPU switches between them so fast it looks simultaneous.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `# what's running right now (macOS / Linux)\nps aux | head\n\n# Windows: open Task Manager (Ctrl+Shift+Esc)\n# macOS:   open Activity Monitor`, hl: [2] },
      scene: {
        nodes: parts({ ram: 'active', cpu: 'busy' }, { ram: 'editor + 3 browser tabs' }),
        links: wires,
        flows: [flow(['disk', 'ram', 'cpu'], { kind: 'data', label: ['copy editor.app', 'run'], every: 4.2 })],
      },
    },
    {
      short: 'Lost work',
      beat: 'problem',
      title: 'An hour of work, gone in a second',
      body: [
        'You type for an hour, never press save, and the battery dies. When the laptop restarts, the work is gone — not hidden, not recoverable. Why?',
        'While you type, your words live in **memory**, inside the editor’s process. Memory needs power to hold anything. Only **saving** copies them to storage, which keeps them without power.',
      ],
      check: {
        q: 'You type for an hour in an editor and never save. The battery dies. Where was the text, and what’s left of it?',
        options: ['On the disk — it’s all still there', 'In memory (RAM) — it’s gone, because RAM forgets without power', 'In the CPU — it finishes writing it after restart', 'In the cloud — it syncs automatically'],
        answer: 1,
        explain: 'Unsaved work lives in RAM, which is wiped when the power goes. Saving writes it to storage. Some apps save for you every few seconds (autosave) — but only if they were built to.',
      },
      scene: {
        nodes: parts({ ram: 'error', disk: 'dim' }, { ram: 'power lost → empty', disk: ['editor.app', 'site/index.html (old)'] }),
        links: [link('disk', 'ram', { arrow: false, state: 'off' }), link('ram', 'cpu', { arrow: false, state: 'off' })],
      },
    },
    {
      short: 'Save',
      beat: 'solution',
      title: '“Save” copies memory to storage',
      body: [
        'Pressing **Ctrl+S** (⌘+S on a Mac) writes what’s in memory to a file in storage. From then on it survives restarts. For code, save constantly — most editors can save automatically after each change.',
        'Same idea at the scale of a whole app: a server’s memory is wiped every time it restarts, so anything that must last — users, orders, messages — goes in a **database**, which keeps it in storage.',
      ],
      scene: {
        nodes: parts({ ram: 'ok', disk: 'ok' }, { ram: 'index.html (editing)', disk: ['editor.app', 'site/index.html ✓', 'photos/'] }),
        links: wires,
        flows: [flow(['ram', 'disk'], { kind: 'data', label: 'Ctrl+S → write file', every: 3.6 })],
      },
    },
    {
      short: 'Bits & files',
      beat: 'technique',
      title: 'Everything is stored as numbers',
      body: [
        'Inside the machine, everything is a long row of 0s and 1s — [[bit|bits]]. Eight bits make a **byte**, enough for one letter of English text. A file is just bytes with a name: a text file’s bytes stand for characters, an image’s bytes stand for the colour of each pixel.',
        'The **extension** at the end of a name (`.html`, `.js`, `.png`) is a hint about what the bytes mean, so the right program opens it. Code files are plain text: any editor can read them.',
      ],
      detail: [
        table(['Size', 'Roughly', 'For example'], ['1 KB', 'a thousand bytes', 'a short HTML file'], ['1 MB', 'a million bytes', 'a phone photo is 2–5 MB'], ['1 GB', 'a billion bytes', 'an hour of HD video'], ['1 TB', 'a thousand GB', 'a laptop’s whole SSD']),
        callout('tip', 'Code files should be plain text saved as **UTF-8**, which can hold every language’s letters and emoji. Code editors do this by default; word processors like Word don’t save plain text at all — never write code in one.'),
        keys('8 bits = 1 byte ≈ one character of English text.', 'Extensions are hints; code is plain text.'),
      ],
      scene: {
        nodes: {
          txt: box(250, 200, 'index.html', { sub: 'bytes → characters', icon: 'file', tone: 'client', w: 240 }),
          img: box(250, 400, 'loaf.jpg', { sub: 'bytes → pixel colours', icon: 'file', tone: 'warn', w: 240 }),
          bytes: code(720, 300, `01001000 01101001\n00100001 00001010\n…`, { file: 'what storage holds', lang: 'text', w: 300 }),
        },
        links: [link('bytes', 'txt', { tone: 'client' }), link('bytes', 'img', { tone: 'warn' })],
      },
    },
    {
      short: 'Folders & paths',
      beat: 'technique',
      title: 'Files live in a tree of folders',
      body: [
        'Storage is organised as a tree: folders inside folders, starting from the top (the **root**). Your own files live under your **home** folder. A [[file-path|path]] is the route to a file: `/Users/sam/projects/site/index.html` on a Mac, `C:\\Users\\sam\\projects\\site\\index.html` on Windows.',
        'Make one folder per project and keep everything for it inside. Some names start with a dot — `.git`, `.env` — and are hidden by default: they hold tools’ settings and secrets, and they matter.',
      ],
      code: { file: 'paths', lang: 'text', code: `macOS / Linux:  /Users/sam/projects/site/index.html\nWindows:        C:\\Users\\sam\\projects\\site\\index.html\n\nfrom inside site/:  index.html     (a relative path)`, hl: [1, 4] },
      detail: [callout('tip', 'Avoid spaces and capitals in project file and folder names (`my-site`, not `My Site`): many tools, servers and URLs handle them badly.'), keys('A path is the route through the folder tree.', 'One folder per project; hidden dot-files are part of it.')],
      scene: tree({ projects: 'ok', site: 'active', index: 'ok' }),
    },
    {
      short: 'Your code',
      beat: 'technique',
      title: 'From the code you write to the instructions the CPU runs',
      body: [
        'The CPU only understands **machine code**: very simple numbered instructions. Nobody writes that by hand. You write a language people can read — JavaScript, Python — and another program turns it into instructions.',
        'JavaScript and Python are run by a [[runtime|runtime]]: the browser’s JavaScript engine, Node.js, or the Python interpreter reads your code and runs it as it goes. Languages like C, Go and Rust are **compiled** first: a compiler turns the whole program into machine code before it runs.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `node app.js        # Node runs JavaScript\npython3 app.py     # Python runs Python\n\ngo build && ./app  # Go: compile first, then run`, hl: [1, 2] },
      detail: [walk(['You', 'write `app.js` — plain text, saved to storage.'], ['Runtime', 'Node reads it into memory and turns it into instructions.'], ['CPU', 'runs those instructions, billions per second.']), keys('The CPU only runs machine code.', 'A runtime (or a compiler) turns your code into it.')],
      scene: {
        nodes: {
          src: code(180, 300, `console.log('hi');`, { file: 'app.js', lang: 'js', w: 260 }),
          rt: box(500, 300, 'Runtime', { sub: 'Node / browser / Python', icon: 'node', tone: 'server', w: 280 }),
          cpu: box(830, 300, 'Processor (CPU)', { sub: 'machine code', icon: 'cpu', tone: 'client', w: 240, state: 'busy' }),
        },
        links: [link('src', 'rt', { tone: 'server' }), link('rt', 'cpu', { tone: 'client' })],
        flows: [flow(['src', 'rt', 'cpu'], { kind: 'data', label: ['read', 'instructions'], every: 4 })],
      },
    },
    {
      short: 'The OS',
      beat: 'insight',
      title: 'The operating system runs the show — and a server is just a computer',
      body: [
        'The [[operating-system|operating system]] — Windows, macOS, Linux, Android — shares the CPU between processes, hands out memory, keeps the folder tree, and talks to the screen, keyboard and network. Programs don’t touch the hardware; they ask the OS.',
        'A server in “the cloud” is the same three parts with an OS — usually Linux, often with no screen at all — in a data centre. When your app runs there, the same rules apply: memory is wiped on restart, files need the right paths, and the disk can fill up.',
      ],
      detail: [callout('insight', '“It works on my machine” almost always means something differs between two computers: the OS, a path, a file that wasn’t copied, a setting in memory. Knowing the three parts tells you where to look.'), keys('The OS shares the hardware between programs.', 'A server = CPU + RAM + storage + (usually) Linux.')],
      scene: {
        nodes: {
          os: box(500, 110, 'Operating system', { sub: 'Windows · macOS · Linux', icon: 'layers', tone: 'neutral', w: 300 }),
          p1: chip(250, 280, 'editor', { tone: 'client' }),
          p2: chip(500, 280, 'browser', { tone: 'client' }),
          p3: chip(750, 280, 'node app.js', { tone: 'server' }),
          hw: box(500, 450, 'CPU · RAM · storage · network', { icon: 'cpu', tone: 'neutral', w: 360 }),
        },
        links: [link('p1', 'os', { style: 'dashed' }), link('p2', 'os', { style: 'dashed' }), link('p3', 'os', { style: 'dashed' }), link('os', 'hw')],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Look inside your own computer',
      body: [
        'Open **Task Manager** (Windows: Ctrl+Shift+Esc) or **Activity Monitor** (macOS). Find your browser: how much memory is it using? Open ten tabs and watch the number grow; close them and watch it fall.',
        'Then make the folder you’ll use for everything in this course: a `projects` folder in your home folder. Lowercase, no spaces.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask “Explain the difference between RAM and storage using my laptop’s specs” and paste your specs. Then check one claim yourself in Task Manager or Activity Monitor.' },
      scene: { ...tree({ home: 'ok', projects: 'active' }) },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'How a computer runs your code',
      body: [
        'The {client:CPU} runs instructions, {warn:RAM} holds what’s running, {data:storage} keeps files. Opening a program copies it into memory and makes a process; unsaved work lives in RAM and disappears with the power — saving writes it to storage.',
        'Everything is bytes; files have names, extensions and paths in a folder tree. A runtime or compiler turns your code into instructions the CPU can run. The operating system shares it all out — and a server is just another computer running one.',
      ],
      scene: { nodes: parts(), links: wires, flows: [flow(['disk', 'ram', 'cpu'], { kind: 'data', label: ['load', 'run'], every: 4.4 })] },
    },
  ],
});
