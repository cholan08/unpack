import { box, callout, chip, choice, db, defineLesson, defineSandbox, doc, field, flow, keys, link, table, walk, zone } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: your project on the left, the npm registry on the right ---------- */
const project = zone(260, 300, 420, 440, 'your project', { tone: 'server', icon: 'boxes' });
const pkg = (fields: [string, string, boolean?][], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({ ...doc(260, 220, 'package.json', fields.map(([k, v, hl]) => field(k, v, { hl })), { w: 340 }), ...o }) as NodeSpec;
const modules = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(260, 440, 'node_modules/', { sub: 'the installed code', icon: 'boxes', tone: 'neutral', w: 300 }), ...o }) as NodeSpec;
const registry = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...db(800, 300, 'npm registry', { items: ['express', 'vite', 'zod', '…millions'], tone: 'server', w: 200 }), ...o }) as NodeSpec;
const scene = (fields: [string, string, boolean?][], o: { reg?: Partial<NodeSpec>; mods?: Partial<NodeSpec>; flowLabel?: string } = {}) => ({
  nodes: { project, pkg: pkg(fields), mods: modules(o.mods), reg: registry(o.reg) },
  links: [link('reg', 'mods', { tone: 'server' }), link('pkg', 'mods', { style: 'dashed', arrow: false })],
  flows: o.flowLabel ? [flow(['reg', 'mods'], { kind: 'data', label: o.flowLabel, every: 3.8 })] : [],
});

/* ---------- the sandbox: what a version range allows (npm's semver rules) ---------- */
type V = [number, number, number];
const VERSIONS: Record<string, V[]> = {
  '1.4.2': [[1, 4, 1], [1, 4, 2], [1, 4, 9], [1, 5, 0], [1, 9, 3], [2, 0, 0]],
  '0.4.2': [[0, 4, 1], [0, 4, 2], [0, 4, 7], [0, 5, 0], [0, 9, 1], [1, 0, 0]],
};
const cmp = (a: V, b: V) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
/** Does `v` satisfy `range` + `base`? Exact, ~ (patch updates) or ^ (no change to the left-most non-zero number). */
function allows(range: string, base: V, v: V): boolean {
  if (range === 'exact') return cmp(v, base) === 0;
  if (cmp(v, base) < 0) return false;
  if (range === 'tilde') return v[0] === base[0] && v[1] === base[1];
  // caret
  if (base[0] > 0) return v[0] === base[0];
  if (base[1] > 0) return v[0] === 0 && v[1] === base[1];
  return v[0] === 0 && v[1] === 0 && v[2] === base[2];
}
const PREFIX: Record<string, string> = { exact: '', tilde: '~', caret: '^' };
const sandbox = defineSandbox({
  intro: 'Pick a range and a starting version. Green versions are the ones `npm install` may give you.',
  controls: [
    choice('range', 'Range', [
      ['exact', 'exact'],
      ['tilde', '~ tilde'],
      ['caret', '^ caret'],
    ], 'caret'),
    choice('base', 'Starting version', [
      ['1.4.2', '1.4.2'],
      ['0.4.2', '0.4.2'],
    ]),
  ],
  compute: (v) => {
    const range = String(v.range);
    const baseStr = String(v.base);
    const base = baseStr.split('.').map(Number) as V;
    const list = VERSIONS[baseStr];
    const ok = list.map((x) => allows(range, base, x));
    const nodes: Record<string, NodeSpec> = {
      spec: box(500, 110, `"some-lib": "${PREFIX[range]}${baseStr}"`, { sub: 'in package.json', icon: 'json', tone: 'server', w: 360 }),
    };
    list.forEach((x, i) => {
      nodes[`v${i}`] = chip(130 + (i % 3) * 370, 280 + Math.floor(i / 3) * 140, x.join('.'), { tone: ok[i] ? 'ok' : 'neutral', state: ok[i] ? 'ok' : 'dim', badge: { text: ok[i] ? 'allowed' : 'not allowed', tone: ok[i] ? 'ok' : 'neutral' } });
    });
    const allowed = list.filter((_, i) => ok[i]).map((x) => x.join('.'));
    const rule =
      range === 'exact'
        ? 'exactly that version, nothing else'
        : range === 'tilde'
          ? `patch updates only: ≥ ${baseStr}, < ${base[0]}.${base[1] + 1}.0`
          : base[0] > 0
            ? `anything that doesn’t change the major number: ≥ ${baseStr}, < ${base[0] + 1}.0.0`
            : `for 0.x versions the minor number counts as major: ≥ ${baseStr}, < 0.${base[1] + 1}.0`;
    return {
      scene: { nodes, links: [] },
      metrics: { allowed: allowed.length },
      note: `\`${PREFIX[range]}${baseStr}\` means ${rule}. Here: **${allowed.join(', ') || 'none'}**.`,
      tone: range === 'exact' ? 'neutral' : 'ok',
    };
  },
});

export default defineLesson({
  metrics: [{ id: 'allowed', label: 'Versions allowed' }],
  goals: [
    { text: 'What package.json holds', step: 2 },
    { text: 'Install, use and remove a package', step: 3 },
    { text: 'dependencies vs devDependencies', step: 4 },
    { text: 'What ^ and ~ allow — and the lockfile', step: 6 },
    { text: 'Check a package before you trust it', step: 8 },
  ],
  steps: [
    {
      short: 'Packages',
      beat: 'setup',
      title: 'Don’t write everything yourself',
      body: [
        'A web server, a date formatter, a validator: someone has already written, tested and published it. [[npm|npm]] (it comes with Node) installs that code from the **npm registry**, the largest collection of open-source packages there is.',
        'A **package** is just a folder of code with a `package.json` describing it. Your project is one too.',
      ],
      scene: scene([['name', '"bakery-api"'], ['version', '"1.0.0"']], { flowLabel: 'packages' }),
    },
    {
      short: 'package.json',
      beat: 'technique',
      title: 'package.json: the project’s ID card',
      body: [
        '`npm init -y` creates [[package-json|package.json]]: the project’s name and version, whether it uses ES modules, its **scripts** (commands), and its **dependencies** (the packages it needs, with version ranges).',
        'Anyone who clones the project runs `npm install` and gets exactly what it lists — that’s why `node_modules/` itself is never committed.',
      ],
      code: { file: 'package.json', lang: 'json', code: `{\n  "name": "bakery-api",\n  "version": "1.0.0",\n  "type": "module",\n  "scripts": {\n    "dev": "node --watch server.js",\n    "start": "node server.js"\n  },\n  "dependencies": {\n    "express": "^5.1.0"\n  },\n  "devDependencies": {\n    "eslint": "^9.20.0"\n  }\n}`, hl: [5, 9, 12] },
      scene: scene([['type', '"module"'], ['scripts', '{ dev, start }', true], ['dependencies', '{ express }', true], ['devDependencies', '{ eslint }']]),
    },
    {
      short: 'install',
      beat: 'technique',
      title: 'Install a package, then use it',
      body: [
        '`npm install express` downloads Express (and the packages *it* needs) into `node_modules/`, adds it to `dependencies` in `package.json`, and records the exact versions in `package-lock.json`. Then `import express from \'express\'` just works.',
        '`npm uninstall express` removes it from all three. `npm install` with no name installs everything `package.json` lists — the first command after cloning any project.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm install express\nadded 66 packages in 2s\n\n$ npm uninstall express\n$ npm install            # everything package.json lists`, hl: [1, 5] },
      detail: [walk(['package.json', 'the ranges you asked for'], ['package-lock.json', 'the exact versions installed'], ['node_modules/', 'the code itself — reinstallable, never committed'])],
      scene: scene([['dependencies', '{ "express": "^5.1.0" }', true]], { mods: { state: 'active', sub: 'express + 65 more' }, flowLabel: 'express@5' }),
    },
    {
      short: 'dev deps',
      beat: 'technique',
      title: 'dependencies vs devDependencies',
      body: [
        '**dependencies** are what your app needs to *run*: Express, a database driver, a validator. **devDependencies** (`npm install -D …`) are tools you need only while *building*: Vite, ESLint, TypeScript, test runners.',
        'Production servers can skip dev tools (`npm install --omit=dev`), so the split keeps deployments smaller and safer.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm install zod             # needed at runtime\n$ npm install -D vitest       # only for development`, hl: [1, 2] },
      detail: [table(['Goes in', 'Examples'], ['dependencies', 'express, react, mongoose, zod'], ['devDependencies', 'vite, eslint, typescript, vitest, prettier']), keys('Runs in production → dependency. Only helps you build → devDependency (`-D`).')],
      scene: scene([['dependencies', '{ express, zod }', true], ['devDependencies', '{ eslint, vitest }', true]]),
    },
    {
      short: 'scripts',
      beat: 'technique',
      title: 'scripts: the project’s commands, in one place',
      body: [
        '`"scripts"` names the commands a project uses. `npm run dev` runs the `dev` script; `npm start` and `npm test` work without `run`. Scripts can call any installed tool by name — npm adds `node_modules/.bin` to the path for them.',
        '`npx` runs a package’s command once without adding it to the project: `npx serve .`, `npm create vite@latest`.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm run dev        # "node --watch server.js"\n$ npm start          # "node server.js"\n$ npm test\n$ npx serve .        # run once, no install`, hl: [1, 4] },
      scene: scene([['scripts.dev', '"node --watch server.js"', true], ['scripts.start', '"node server.js"'], ['scripts.test', '"vitest"']]),
    },
    {
      short: 'Ranges',
      beat: 'technique',
      title: 'Version numbers and ranges',
      body: [
        'Versions follow [[semver|semantic versioning]]: `MAJOR.MINOR.PATCH`. A **patch** fixes bugs, a **minor** adds features without breaking anything, a **major** may break your code.',
        '`package.json` stores a **range**, not one version. `^5.1.0` (the default npm writes) allows any 5.x.x from 5.1.0 up — new features and fixes, never 6.0.0. `~5.1.0` allows only patches (5.1.x). A bare `5.1.0` means exactly that.',
      ],
      check: {
        q: '`package.json` says `"express": "^4.18.2"`. A new install can pick up which of these?',
        options: ['4.18.1', '4.21.2', '5.0.0', 'Any version — ^ means “latest”'],
        answer: 1,
        explain: '`^4.18.2` means at least 4.18.2 and below 5.0.0: minor and patch updates are allowed, a new major is not. 4.21.2 fits; 4.18.1 is too old; 5.0.0 is a breaking major.',
      },
      detail: [table(['Range', 'Allows', 'Not'], ['`^1.4.2`', '1.4.2 → 1.x.x', '2.0.0'], ['`~1.4.2`', '1.4.2 → 1.4.x', '1.5.0'], ['`1.4.2`', 'only 1.4.2', 'anything else'], ['`^0.4.2`', '0.4.2 → 0.4.x', '0.5.0 (0.x is special)']), keys('MAJOR.MINOR.PATCH — a major may break you.', '`^` = no new major; `~` = patches only.')],
      scene: scene([['express', '"^4.18.2"', true], ['allows', '4.18.2 … 4.x.x'], ['never', '5.0.0']]),
    },
    {
      short: 'Lockfile',
      beat: 'insight',
      title: 'The lockfile: everyone gets the same versions',
      body: [
        'A range means two installs a month apart could get different versions. `package-lock.json` fixes that: it records the **exact** version of every package (and every package *they* use) that was installed. Commit it.',
        '`npm install` respects it. `npm ci` installs exactly what it says, from scratch — the command to use in CI and deployments. To move to newer versions on purpose: `npm outdated`, then `npm update` (or install a new major by name).',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm ci              # exactly the lockfile, clean\n$ npm outdated        # what has newer versions\n$ npm update          # newer, within your ranges`, hl: [1] },
      detail: [table(['File', 'Commit it?'], ['package.json', 'yes'], ['package-lock.json', '**yes**'], ['node_modules/', 'never']), keys('Lockfile = exact versions; commit it.', '`npm ci` for clean, repeatable installs.')],
      scene: { ...scene([['lockfile', 'express 5.1.0 (exact)', true]]), nodes: { ...scene([['lockfile', 'express 5.1.0 (exact)', true]]).nodes, lock: chip(260, 330, 'package-lock.json', { tone: 'ok', icon: 'lock' }) } },
    },
    {
      short: 'Trust',
      beat: 'tradeoff',
      title: 'Check a package before you trust it',
      body: [
        'Installing a package runs other people’s code on your machine and, later, on your server — sometimes the moment it installs. Most packages are fine; some are abandoned, and a few are malicious, often with names one letter off a popular one, or names AI tools tend to invent.',
        'Before adding one, look it up on npmjs.com: is it the package you think (exact name, publisher)? Widely used? Updated in the last year? Does it have a real repository? And do you need it at all — a few lines of your own code can beat a dependency.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ npm view zod             # publisher, versions, repository\n$ npm audit                # known security problems\n$ npm audit fix`, hl: [1, 2] },
      detail: [table(['Check', 'Good sign'], ['Name and publisher', 'exactly what the docs say'], ['Weekly downloads', 'thousands or more'], ['Last publish', 'recent'], ['Repository', 'linked, active']), callout('warn', 'AI assistants sometimes suggest packages that don’t exist. Attackers publish malware under exactly those names. Look every new package up yourself.'), keys('Every dependency is code you trust. Check it, or skip it.')],
      scene: scene([['dependencies', '{ express, zod, ??? }', true]], { reg: { state: 'busy', badge: { text: 'check first', tone: 'warn' } }, flowLabel: 'typo-squatted?' }),
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Which versions does this range allow?',
      body: [
        'Try each range against both starting versions, and predict the green ones before you click. Notice how `^` treats a `0.x` version differently.',
        'Then in your own project: `npm init -y`, install Express, open `package.json` and `package-lock.json`, and find Express’s exact version in each.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to “explain every dependency in my package.json and whether I still need it”. Then check the claims on npmjs.com — and remove what you don’t use.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'npm and packages',
      body: [
        '{server:npm} installs packages from the registry. `package.json` lists the project’s scripts and dependencies (runtime) vs devDependencies (tools, `-D`); `node_modules/` holds the code and is never committed. `npm run dev` runs scripts; `npx` runs a tool once.',
        'Versions are MAJOR.MINOR.PATCH; `^` allows no new major, `~` only patches. The {ok:lockfile} pins exact versions — commit it, and use `npm ci` in CI. Check every package before you trust it.',
      ],
      scene: scene([['dependencies', '{ express }'], ['devDependencies', '{ eslint }'], ['scripts', '{ dev, start }']]),
    },
  ],
});
