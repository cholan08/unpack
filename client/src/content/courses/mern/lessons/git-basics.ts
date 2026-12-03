import { box, callout, chip, defineLesson, doc, field, flow, keys, link, table, walk, zone } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- the three areas, left to right, and the commits they produce ---------- */
const work = zone(170, 300, 290, 400, 'Working directory', { tone: 'neutral', icon: 'file' });
const staging = zone(500, 300, 290, 400, 'Staging area', { tone: 'warn', icon: 'inbox' });
const repo = zone(830, 300, 290, 400, 'Repository (.git)', { tone: 'client', icon: 'boxes' });
const areas = { work, staging, repo };
const arrows: LinkSpec[] = [link('work', 'staging', { label: 'git add' }), link('staging', 'repo', { label: 'git commit' })];

type Where = 'work' | 'staging';
const file = (id: string, x: number, y: number, label: string, tone: NodeSpec['tone'], badge?: string) =>
  [id, chip(x, y, label, { tone, icon: 'file', w: 190, badge: badge ? { text: badge, tone: tone === 'danger' ? 'danger' : 'neutral' } : undefined })] as const;
const at = (where: Where) => (where === 'work' ? 170 : 500);
/** One commit as a pill ("a1f3c2e · first page"), so the chain's lines never cross its text. */
const commit = (id: string, y: number, hash: string, msg: string, state?: NodeSpec['state']) => [id, chip(830, y, `${hash} · ${msg}`, { tone: 'client', state })] as const;

export default defineLesson({
  metrics: [
    { id: 'commits', label: 'Commits' },
    { id: 'safe', label: 'Secrets kept out' },
  ],
  goals: [
    { text: 'Set Git up and make a repository', step: 2 },
    { text: 'Read git status', step: 3 },
    { text: 'Stage and commit a snapshot', step: 5 },
    { text: 'See history and changes: log and diff', step: 6 },
    { text: 'Keep secrets and junk out with .gitignore', step: 8 },
  ],
  steps: [
    {
      short: 'Set up',
      beat: 'setup',
      title: 'Install Git, and tell it who you are',
      body: [
        '[[git|Git]] runs on your computer and records the history of a project. Check it’s installed with `git --version` (if not: git-scm.com, or it comes with Xcode’s tools on a Mac).',
        'Every snapshot is signed with a name and an email, so set them once. And name the first branch `main`, like GitHub does.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git --version\ngit version 2.47.1\n\n$ git config --global user.name "Sam Rao"\n$ git config --global user.email "sam@example.com"\n$ git config --global init.defaultBranch main`, hl: [4, 5, 6] },
      detail: [callout('tip', 'Use the same email as your GitHub account, so your commits are linked to your profile. GitHub can give you a private “noreply” address if you’d rather not publish your email.'), keys('Install once, configure once: name, email, default branch.')],
      metrics: { commits: 0, safe: 'yes' },
      scene: {
        nodes: {
          you: box(250, 300, 'git config --global', { sub: 'once per computer', icon: 'terminal', tone: 'neutral', w: 260 }),
          cfg: doc(700, 300, '~/.gitconfig', [field('user.name', '"Sam Rao"', { hl: true }), field('user.email', '"sam@example.com"', { hl: true }), field('init.defaultBranch', '"main"')], { w: 330 }),
        },
        links: [link('you', 'cfg', { tone: 'client', label: 'writes' })],
      },
    },
    {
      short: 'git init',
      beat: 'technique',
      title: 'git init: this folder now has a history',
      body: [
        'Inside your project folder, `git init` turns it into a **repository**. It creates one hidden folder, `.git`, where every snapshot will be kept. Your files don’t change at all.',
        'One repository per project. Don’t run it in your home folder — Git would then try to track everything you own.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ cd ~/projects/first-site\n$ git init\nInitialized empty Git repository in ~/projects/first-site/.git/\n$ ls -a\n.  ..  .git  index.html  style.css`, hl: [2, 5] },
      metrics: { commits: 0, safe: 'yes' },
      scene: {
        nodes: {
          folder: zone(500, 300, 520, 360, 'first-site/', { tone: 'neutral', icon: 'boxes' }),
          a: chip(380, 220, 'index.html', { tone: 'neutral', icon: 'file' }),
          b: chip(380, 300, 'style.css', { tone: 'neutral', icon: 'file' }),
          git: chip(620, 260, '.git/', { tone: 'client', icon: 'boxes', state: 'active', badge: { text: 'new: the history', tone: 'client' } }),
        },
      },
    },
    {
      short: 'status',
      beat: 'technique',
      title: 'git status: what’s changed?',
      body: [
        '`git status` is the command you’ll type most. It sorts every file into: **untracked** (Git has never seen it), **modified** (changed since the last snapshot, not yet staged), and **staged** (ready to go into the next commit).',
        'It also tells you the next command to run. Read it.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git status\nOn branch main\nNo commits yet\n\nUntracked files:\n  (use "git add <file>..." to include in what will be committed)\n        index.html\n        style.css`, hl: [5, 7, 8] },
      metrics: { commits: 0, safe: 'yes' },
      scene: { nodes: { ...areas, ...Object.fromEntries([file('f1', at('work'), 250, 'index.html', 'warn', 'untracked'), file('f2', at('work'), 340, 'style.css', 'warn', 'untracked')]) }, links: arrows },
    },
    {
      short: 'add',
      beat: 'technique',
      title: 'git add: choose what goes into the next snapshot',
      body: [
        '`git add` moves changes into the [[staging|staging area]]: the list of what the next commit will contain. Name files (`git add index.html`) or add everything that changed (`git add .`).',
        'Why the extra step? So one commit can hold **one idea**: you might have fixed a typo and started a new feature — stage and commit them separately.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git add index.html style.css\n$ git status\nChanges to be committed:\n        new file:   index.html\n        new file:   style.css`, hl: [1] },
      metrics: { commits: 0, safe: 'yes' },
      scene: {
        nodes: { ...areas, ...Object.fromEntries([file('f1', at('staging'), 250, 'index.html', 'ok', 'staged'), file('f2', at('staging'), 340, 'style.css', 'ok', 'staged')]) },
        links: arrows,
        flows: [flow(['work', 'staging'], { kind: 'data', label: 'git add', every: 3.8 })],
      },
    },
    {
      short: 'commit',
      beat: 'technique',
      title: 'git commit: save the snapshot',
      body: [
        '`git commit -m "message"` saves everything staged as a [[git-commit|commit]]: a snapshot of the project, your name, the time, and the message. It gets a unique id (a hash) like `a1f3c2e`.',
        'Write messages that say **what changed and why**, in the imperative: “Add opening hours to the footer”, not “stuff” or “fixes”. You’re writing for yourself in three months.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git commit -m "Add the first page and its styles"\n[main (root-commit) a1f3c2e] Add the first page and its styles\n 2 files changed, 41 insertions(+)`, hl: [1, 2] },
      detail: [table(['Message', 'Better'], ['“update”', '“Add opening hours to the footer”'], ['“fix bug”', '“Fix the menu link on mobile”'], ['“wip”', '“Add an order form (no validation yet)”']), keys('Commit = staged snapshot + message + id.', 'Messages: what and why, in a few words.')],
      metrics: { commits: 1, safe: 'yes' },
      scene: {
        nodes: { ...areas, ...Object.fromEntries([commit('c1', 300, 'a1f3c2e', 'first page', 'active')]) },
        links: arrows,
        flows: [flow(['staging', 'repo'], { kind: 'data', label: 'snapshot', every: 3.8 })],
      },
    },
    {
      short: 'log & diff',
      beat: 'technique',
      title: 'git log and git diff: read the history',
      body: [
        '`git log --oneline` lists the commits, newest first. `git diff` shows the exact lines you’ve changed but not staged yet (`-` removed, `+` added); `git diff --staged` shows what’s about to be committed.',
        'Read the diff before every commit — it’s the cheapest code review there is, and it catches debugging leftovers and files you didn’t mean to change.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git log --oneline\nc9d1e04 (HEAD -> main) Add opening hours\n7b3a9f2 Style the menu\na1f3c2e Add the first page and its styles\n\n$ git diff\n-  <p>Open 7–2</p>\n+  <p>Open 7–2, closed Mondays</p>`, hl: [1, 6, 8] },
      detail: [walk(['git status', 'which files changed'], ['git diff', 'which lines, not staged yet'], ['git diff --staged', 'which lines will be committed'], ['git log --oneline', 'the history'], ['git show a1f3c2e', 'one commit in full'])],
      metrics: { commits: 3, safe: 'yes' },
      scene: {
        nodes: { ...areas, ...Object.fromEntries([commit('c1', 430, 'a1f3c2e', 'first page'), commit('c2', 300, '7b3a9f2', 'style the menu'), commit('c3', 170, 'c9d1e04', 'opening hours', 'active')]) },
        links: [...arrows, link('c3', 'c2', { arrow: false }), link('c2', 'c1', { arrow: false })],
      },
    },
    {
      short: 'add .',
      beat: 'problem',
      title: '`git add .` — and your secrets go in too',
      body: [
        'A real project folder holds things that must **never** be committed: `node_modules/` (hundreds of megabytes you can reinstall), build output, your editor’s settings, and `.env` — the file with your passwords and API keys.',
        '`git add .` adds whatever it finds. Commit it, push it to GitHub, and your keys are public.',
      ],
      check: {
        q: 'A project has `node_modules/` and a `.env` file, and no `.gitignore`. You run `git add .` and commit. What happened?',
        options: ['Git skips them automatically', 'Both were committed — including the secrets in .env', 'Only node_modules was committed', 'Git refuses to commit them'],
        answer: 1,
        explain: 'Git doesn’t know which files are private or generated — you tell it with a `.gitignore`. Without one, `git add .` stages everything, secrets included.',
      },
      metrics: { commits: 4, safe: 'no' },
      scene: {
        nodes: { ...areas, ...Object.fromEntries([file('f1', at('staging'), 210, 'node_modules/', 'danger', '140 MB'), file('f2', at('staging'), 300, '.env', 'danger', 'secrets!'), file('f3', at('staging'), 390, 'index.html', 'ok')]) },
        links: arrows,
        flows: [flow(['work', 'staging'], { kind: 'err', label: 'git add .', every: 3.8 })],
      },
    },
    {
      short: '.gitignore',
      beat: 'solution',
      title: '.gitignore: tell Git what to leave alone',
      body: [
        'A file named `.gitignore` in the project folder lists names and patterns Git should ignore. Make it **before** your first commit. Most project starters (like Vite) create one for you — check it includes `.env`.',
        'Already committed something by mistake? `git rm --cached .env` stops tracking it (the file stays on your disk). If it held a secret that was ever pushed, treat the secret as leaked and **replace it** — the old commit still has it.',
      ],
      code: { file: '.gitignore', lang: 'bash', code: `# dependencies — reinstall with npm install\nnode_modules/\n\n# secrets\n.env\n.env.*\n!.env.example\n\n# build output and system files\ndist/\n.DS_Store`, hl: [2, 5, 6] },
      detail: [walk(['name/', 'a folder, anywhere'], ['*.log', 'any file ending in .log'], ['.env.*', '.env.local, .env.production…'], ['!.env.example', 'but DO keep this one (it shows which settings exist, with no real values)']), keys('Make `.gitignore` before the first commit.', 'Never commit `.env` or `node_modules/`.')],
      metrics: { commits: 4, safe: 'yes' },
      scene: {
        nodes: { ...areas, ...Object.fromEntries([file('f1', at('work'), 210, 'node_modules/', 'neutral', 'ignored'), file('f2', at('work'), 300, '.env', 'neutral', 'ignored'), file('f3', at('staging'), 300, 'index.html', 'ok', 'staged')]) },
        links: arrows,
      },
    },
    {
      short: 'Often',
      beat: 'insight',
      title: 'Commit early, commit often',
      body: [
        'Small commits are cheap and make every later problem easier: you can see exactly when something broke, undo one change without losing others, and explain your work in a pull request.',
        'Commit **before** anything risky — a big refactor, or letting an AI agent change many files. Then if it goes wrong, one command takes you back. VS Code’s Source Control panel (Ctrl+Shift+G) does add, commit and diff with clicks, if you prefer.',
      ],
      detail: [callout('tip', 'A good rhythm: get one small thing working → read the diff → commit. Several commits an hour is normal.'), keys('One idea per commit.', 'Commit before risky changes — it’s your checkpoint.')],
      metrics: { commits: 7, safe: 'yes' },
      scene: {
        nodes: { ...areas, ...Object.fromEntries([commit('c1', 470, 'a1f3c2e', 'first page'), commit('c2', 392, '7b3a9f2', 'style the menu'), commit('c3', 314, 'c9d1e04', 'opening hours'), commit('c4', 236, '91ac0b2', 'order form', 'ok'), commit('c5', 158, 'f00d4e1', 'checkpoint before AI', 'active')]) },
        links: [...arrows, link('c5', 'c4', { arrow: false }), link('c4', 'c3', { arrow: false }), link('c3', 'c2', { arrow: false }), link('c2', 'c1', { arrow: false })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Put your first site under Git',
      body: [
        'In your `first-site` folder: `git init`, create a `.gitignore` (with `.env` and `.DS_Store` in it), then `git status`, `git add .`, `git status` again, and `git commit -m "Add my first page"`. Change a word, run `git diff`, and commit again. Finish with `git log --oneline`.',
        'Next lesson, this repository goes on GitHub.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to write your commit message from the diff (`git diff --staged`) — then edit it so it says *why*, which the AI can only guess.' },
      code: { file: 'terminal', lang: 'bash', code: `$ git init\n$ printf ".env\\n.DS_Store\\n" > .gitignore\n$ git add .\n$ git commit -m "Add my first page"\n$ git log --oneline`, hl: [1, 4] },
      metrics: { commits: 1, safe: 'yes' },
      scene: { nodes: { ...areas, ...Object.fromEntries([commit('c1', 300, 'a1f3c2e', 'Add my first page', 'ok')]) }, links: arrows },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Your first repository',
      body: [
        'Set your name, email and `main` once. `git init` makes a repository (the hidden `.git` folder). Changes go from the {neutral:working directory} to the {warn:staging area} (`git add`) to the {client:repository} (`git commit`), each commit a snapshot with a message and an id.',
        '`git status` says where things are, `git diff` shows lines, `git log --oneline` the history. A {danger:.gitignore} keeps `.env` and `node_modules` out — before the first commit. Commit small, and before anything risky.',
      ],
      metrics: { commits: 3, safe: 'yes' },
      scene: { nodes: { ...areas, ...Object.fromEntries([commit('c1', 430, 'a1f3c2e', 'first page'), commit('c2', 300, '7b3a9f2', 'style the menu'), commit('c3', 170, 'c9d1e04', 'opening hours', 'active')]) }, links: [...arrows, link('c3', 'c2', { arrow: false }), link('c2', 'c1', { arrow: false })] },
    },
  ],
});
