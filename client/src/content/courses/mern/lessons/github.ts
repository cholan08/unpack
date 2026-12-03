import { actor, box, browser, callout, chip, defineLesson, flow, keys, link, table, walk, zone } from '@/content/dsl';
import type { LinkSpec, NodeSpec } from '@/engine/types';

/* ---------- your laptop's repository on the left, GitHub's copy on the right ---------- */
const local = zone(220, 300, 340, 420, 'Your laptop', { tone: 'neutral', icon: 'browser' });
const remote = zone(780, 300, 340, 420, 'GitHub (origin)', { tone: 'client', icon: 'cloud' });
/** One commit, drawn as a pill ("a1f3c2e · first page"), so the chain's lines never cross its text. */
const c = (side: 'l' | 'r', i: number, hash: string, msg: string, state?: NodeSpec['state']) =>
  [`${side}${i}`, chip(side === 'l' ? 220 : 780, 450 - i * 100, `${hash} · ${msg}`, { tone: side === 'l' ? 'neutral' : 'client', state })] as const;
const chain = (side: 'l' | 'r', n: number): LinkSpec[] => Array.from({ length: Math.max(0, n - 1) }, (_, i) => link(`${side}${i + 1}`, `${side}${i}`, { arrow: false }));
const COMMITS: [string, string][] = [
  ['a1f3c2e', 'first page'],
  ['7b3a9f2', 'style the menu'],
  ['c9d1e04', 'opening hours'],
  ['91ac0b2', 'order form'],
];
/** `l` commits on the laptop, `r` on GitHub (the oldest first). */
const repos = (l: number, r: number, o: { lActive?: number; rActive?: number } = {}) => ({
  nodes: {
    local,
    remote,
    ...Object.fromEntries(COMMITS.slice(0, l).map(([h, m], i) => c('l', i, h, m, o.lActive === i ? 'active' : undefined))),
    ...Object.fromEntries(COMMITS.slice(0, r).map(([h, m], i) => c('r', i, h, m, o.rActive === i ? 'active' : undefined))),
  },
  links: [...chain('l', l), ...chain('r', r)],
});

const withLink = (sc: ReturnType<typeof repos>, extra: LinkSpec) => ({ ...sc, links: [...sc.links, extra] });

export default defineLesson({
  goals: [
    { text: 'Git vs GitHub', step: 1 },
    { text: 'Connect a repository and push it', step: 2 },
    { text: 'Sign in the way GitHub accepts', step: 4 },
    { text: 'push, pull, fetch and clone', step: 5 },
    { text: 'Publish a site with GitHub Pages', step: 8 },
  ],
  steps: [
    {
      short: 'Git vs GitHub',
      beat: 'setup',
      title: 'Git is on your laptop; GitHub is a home for it online',
      body: [
        'Git keeps history on **your** computer. GitHub is a website that keeps a copy of your repository online — a [[remote|remote]] — so it’s backed up, you can work from another machine, other people (and deploy services) can get it, and teams can review each other’s changes.',
        'GitLab and Bitbucket do the same job. The commands are identical; only the website differs.',
      ],
      detail: [table(['', 'Git', 'GitHub'], ['What', 'a program', 'a website / service'], ['Where', 'your computer', 'the internet'], ['Does', 'history, branches, merges', 'hosting, sharing, pull requests, Pages, Actions']), keys('Git = the tool. GitHub = a place to keep and share repositories.')],
      scene: { ...repos(3, 0), flows: [] },
    },
    {
      short: 'Connect',
      beat: 'technique',
      title: 'Make a repository on GitHub and connect yours to it',
      body: [
        'On github.com: **New repository**, give it a name, leave it **empty** (no README) since you already have commits. GitHub then shows its address. Back in the terminal, add it as a remote called `origin` and **push** your commits up.',
        '`-u` (upstream) links your `main` to GitHub’s `main`, so from now on plain `git push` and `git pull` know where to go.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git remote add origin https://github.com/sam/first-site.git\n$ git push -u origin main\nTo https://github.com/sam/first-site.git\n * [new branch]      main -> main`, hl: [1, 2] },
      detail: [walk(['remote add', 'save GitHub’s address under the name `origin`'], ['push -u origin main', 'send `main` there, and remember the link'], ['git remote -v', 'list your remotes'])],
      scene: { ...withLink(repos(3, 3, { rActive: 2 }), link('l2', 'r2', { tone: 'client', label: 'git push' })), flows: [flow(['l2', 'r2'], { kind: 'data', label: 'commits', every: 3.8 })] },
    },
    {
      short: 'Password?',
      beat: 'problem',
      title: 'GitHub asks you to sign in — and your password doesn’t work',
      body: [
        'The first push asks who you are. You type your GitHub username and password… and it fails with “Password authentication is not supported”.',
        'GitHub stopped accepting account passwords for Git in 2021. A leaked password would hand over everything; instead Git uses a token or key that can be limited and revoked.',
      ],
      check: {
        q: 'You `git push` over HTTPS and enter your GitHub account password. What happens?',
        options: ['It works — that’s what the prompt is for', 'It fails: GitHub only accepts a token, a credential manager or an SSH key for Git', 'It works once, then asks for a token', 'GitHub emails you a code'],
        answer: 1,
        explain: 'Since August 2021 GitHub rejects account passwords for Git over HTTPS. Sign in with the GitHub CLI or Git Credential Manager (they handle a token for you), or use an SSH key.',
      },
      scene: {
        nodes: { ...repos(3, 0).nodes, err: box(500, 520, 'Password authentication is not supported', { tone: 'danger', icon: 'lock', w: 420, state: 'error' }) },
        links: [...repos(3, 0).links, link('l2', 'err', { tone: 'danger', state: 'error' })],
        flows: [flow(['l2', 'err'], { kind: 'err', label: 'password', fail: true, every: 3.6 })],
      },
    },
    {
      short: 'Sign in',
      beat: 'solution',
      title: 'Sign in the modern way',
      body: [
        'The easiest route: install the **GitHub CLI** and run `gh auth login`. It signs you in through the browser and sets Git up to use a token — no copying secrets by hand. Git for Windows also ships **Git Credential Manager**, which does the same in a browser window.',
        'The other common route is an **SSH key**: a key pair made on your computer. You give GitHub the *public* half; the *private* half never leaves your machine.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `# option 1: GitHub CLI (cli.github.com)\n$ gh auth login\n\n# option 2: an SSH key\n$ ssh-keygen -t ed25519 -C "sam@example.com"\n$ cat ~/.ssh/id_ed25519.pub     # paste into GitHub → Settings → SSH keys\n$ git remote set-url origin git@github.com:sam/first-site.git`, hl: [2, 5] },
      detail: [callout('warn', 'Never paste, share or commit the **private** key (`id_ed25519`, no `.pub`) or a token. If one leaks, delete it on GitHub and make a new one.'), keys('`gh auth login` is the simplest path.', 'SSH: share only the `.pub` file.')],
      scene: { ...withLink(repos(3, 3, { rActive: 2 }), link('l2', 'r2', { tone: 'auth' })), flows: [flow(['l2', 'r2'], { kind: 'auth', label: 'token / key', every: 3.8 })] },
    },
    {
      short: 'push & pull',
      beat: 'technique',
      title: 'push and pull keep the two copies in step',
      body: [
        '`git push` sends commits you have and GitHub doesn’t. `git pull` brings down commits GitHub has and you don’t — made on another computer, by a teammate, or by editing on github.com — and merges them into your branch. `git fetch` only downloads them, so you can look before merging.',
        'If GitHub has commits you don’t, Git **rejects** your push. That’s protection, not an error to force past: pull first, then push.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git push\n ! [rejected]   main -> main (fetch first)\nhint: Updates were rejected because the remote contains work\nhint: that you do not have locally.\n\n$ git pull        # get their commit, merge it\n$ git push        # now it goes`, err: [2], hl: [6, 7] },
      detail: [table(['Command', 'Direction', 'Does'], ['`git push`', 'laptop → GitHub', 'send new commits'], ['`git fetch`', 'GitHub → laptop', 'download, don’t merge'], ['`git pull`', 'GitHub → laptop', 'fetch + merge']), callout('warn', '`git push --force` overwrites GitHub’s history with yours, deleting commits others pushed. Don’t use it on a shared branch.'), keys('Pull before you push.', 'A rejected push means: someone else got there first.')],
      scene: { ...withLink(repos(3, 4, { rActive: 3 }), link('r3', 'l2', { tone: 'ok', label: 'git pull' })), flows: [flow(['r3', 'l2'], { kind: 'res', label: 'their commit', every: 3.8 })] },
    },
    {
      short: 'clone',
      beat: 'technique',
      title: 'clone: copy a whole project, history and all',
      body: [
        '`git clone <url>` downloads a repository — every file and every commit — into a new folder, with `origin` already set. It’s how you start on someone else’s project, or your own on a new computer.',
        'Then follow its README: usually `npm install` to fetch the packages that `.gitignore` kept out, and a command to run it.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git clone https://github.com/sam/first-site.git\n$ cd first-site\n$ npm install       # if it's a Node project\n$ npm run dev`, hl: [1] },
      detail: [callout('tip', 'Want to change a project you don’t own? **Fork** it on GitHub (your own copy), clone your fork, push to it, then open a pull request to the original.'), keys('clone = full copy + history + origin.')],
      scene: {
        nodes: { ...repos(0, 4).nodes, ...Object.fromEntries(COMMITS.map(([h, m], i) => c('l', i, h, m, i === 3 ? 'ok' : undefined))) },
        links: [...chain('l', 4), ...chain('r', 4), link('r3', 'l3', { tone: 'client', label: 'git clone' })],
        flows: [flow(['r3', 'l3'], { kind: 'data', label: 'everything', every: 3.8 })],
      },
    },
    {
      short: 'README',
      beat: 'technique',
      title: 'The README is your project’s front page',
      body: [
        'GitHub shows `README.md` under the file list. It’s the first thing anyone reads — a future employer, a teammate, you in a year. Write it in Markdown: what the project is, a screenshot or live link, how to run it, and what’s not done yet.',
        'Add a **LICENSE** file if others may reuse your code (MIT is a common, simple choice); without one, nobody else is allowed to.',
      ],
      code: { file: 'README.md', lang: 'markdown', code: `# Asha's Bakery\n\nPre-order bread for Saturday. **Live:** https://sam.github.io/first-site/\n\n## Run it\n\n    npx serve .\n\n## Not done yet\n- Order form doesn't save anything`, hl: [1, 3, 5] },
      scene: {
        nodes: {
          page: browser(500, 300, { w: 440, h: 300, url: 'github.com/sam/first-site', screen: [{ t: 'h', text: 'sam / first-site' }, { t: 'item', text: 'index.html · style.css · README.md' }, { t: 'h', text: 'Asha’s Bakery' }, { t: 'text', text: 'Pre-order bread for Saturday. Live: sam.github.io/first-site' }] }),
        },
      },
    },
    {
      short: 'Pages',
      beat: 'technique',
      title: 'GitHub Pages: a website straight from a repository',
      body: [
        'A static site — HTML, CSS, JavaScript, images — can be served by GitHub for free. In the repository: **Settings → Pages → Deploy from a branch**, pick `main` and `/ (root)`, save. A minute later it’s live at `https://<your-name>.github.io/<repository>/`.',
        'Every push updates the site. This is a second way to ship your first page — and now every change is in the history. (Free accounts get Pages for public repositories; it serves files, so no server code or databases.)',
      ],
      detail: [walk(['1', 'Push the site to a GitHub repository (public).'], ['2', 'Settings → Pages → Source: Deploy from a branch → `main` / root.'], ['3', 'Wait a minute; the address appears at the top of the Pages settings.'], ['4', 'Push again → the site updates.']), callout('mistake', 'Paths that start with `/` (`/style.css`) point at the top of `sam.github.io`, not your repository’s folder, so they break on Pages. Use relative paths (`style.css`) here.'), keys('Settings → Pages → main / root → live at username.github.io/repo.')],
      scene: {
        nodes: {
          remote,
          ...Object.fromEntries(COMMITS.map(([h, m], i) => c('r', i, h, m, i === 3 ? 'active' : undefined))),
          site: browser(230, 300, { w: 300, h: 230, url: 'sam.github.io/first-site', screen: [{ t: 'h', text: 'Asha’s Bakery' }, { t: 'text', text: 'Fresh bread every morning.' }, { t: 'btn', text: 'Order for Saturday' }], state: 'ok' }),
          friend: actor(230, 520, 'Anyone'),
        },
        links: [...chain('r', 4), link('r3', 'site', { tone: 'ok', label: 'Pages' }), link('friend', 'site', { style: 'dashed' })],
        flows: [flow(['r3', 'site'], { kind: 'res', label: 'publish', every: 3.8 })],
      },
    },
    {
      short: 'Public',
      beat: 'tradeoff',
      title: 'Public means public — forever',
      body: [
        'Anyone can read a public repository, including every old commit. Deleting a file in a new commit doesn’t remove it from history, and copies may already exist. GitHub scans pushes for some known kinds of secret and can block them, but don’t rely on it.',
        'Make a repository **private** for client work or anything you’re not ready to share. Keep secrets in `.env` (ignored), and if one ever reaches GitHub: revoke it and make a new one first, then clean up.',
      ],
      detail: [keys('Public repo = everything in its history is public.', 'Leaked secret → revoke and replace, immediately.')],
      scene: {
        nodes: { ...repos(0, 4).nodes, world: actor(220, 300, 'Anyone on the internet'), leak: chip(780, 520, '.env in an old commit', { tone: 'danger', icon: 'lock', state: 'error' }) },
        links: [...chain('r', 4), link('world', 'r1', { style: 'dashed', tone: 'danger' })],
      },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Push your first site and publish it',
      body: [
        'Create an empty repository on GitHub, sign in with `gh auth login` (or Git Credential Manager), add the remote and `git push -u origin main`. Turn on Pages, wait a minute, and open your `github.io` link on your phone.',
        'Change something, commit, push — and refresh the live site.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: paste any error from `git push` in full and ask what it means. If it suggests `--force`, ask why first — that flag deletes history on the remote.' },
      code: { file: 'terminal', lang: 'bash', code: `$ gh auth login\n$ git remote add origin https://github.com/<you>/first-site.git\n$ git push -u origin main\n# GitHub → Settings → Pages → main / root`, hl: [1, 3] },
      scene: { ...withLink(repos(4, 4, { lActive: 3, rActive: 3 }), link('l3', 'r3', { tone: 'client', label: 'git push' })), flows: [flow(['l3', 'r3'], { kind: 'data', label: 'commits', every: 3.8 })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'GitHub: push, pull and share',
      body: [
        'GitHub keeps a {client:remote} copy of your repository. Connect with `git remote add origin …`, send with `git push -u origin main`. Sign in with `gh auth login`, Git Credential Manager or an SSH key — account passwords are refused.',
        '`push` sends, `fetch` downloads, `pull` = fetch + merge; a rejected push means pull first — never `--force` on shared work. `clone` copies a project with its history. A README is the front page, {ok:GitHub Pages} publishes a static site, and public means everything in the history is public.',
      ],
      scene: repos(4, 4),
    },
  ],
});
