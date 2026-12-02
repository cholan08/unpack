/**
 * THE PLANNER'S FOLDER STRUCTURE — a project tree made from the stack picks and the features,
 * with a note on what goes in each folder (site/planner/PlannerPage.tsx, step 4).
 *
 * The learner can rename, add and delete; the edited tree is kept until they rebuild it from the plan.
 *
 * TEMPLATE: a tree is written as a list of paths. A path ending in "/" is a folder; the text after
 * " # " is its note. Add lines to the parts below — `dir()` and `file()` are only shorthands.
 */
import type { Choice } from './stack';

export interface TreeNode {
  id: string;
  name: string;
  dir: boolean;
  note?: string;
  children?: TreeNode[];
}

/** "server/src/routes/ # one file per resource" → inserted into the tree. */
function insert(root: TreeNode, line: string) {
  const [path, note] = line.split(' # ');
  const isDir = path.trim().endsWith('/');
  const parts = path.trim().replace(/\/$/, '').split('/');
  let node = root;
  parts.forEach((name, i) => {
    const last = i === parts.length - 1;
    node.children ??= [];
    let next = node.children.find((c) => c.name === name);
    if (!next) {
      next = { id: `${node.id}/${name}`, name, dir: !last || isDir };
      node.children.push(next);
    }
    if (last && note) next.note = note.trim();
    node = next;
  });
}

/** Folders first, then files, each A→Z — the way an editor shows them. */
function sort(node: TreeNode) {
  node.children?.sort((a, b) => (a.dir === b.dir ? a.name.localeCompare(b.name) : a.dir ? -1 : 1));
  node.children?.forEach(sort);
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/^(a|an|the)\s+/, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+/, '')
    .slice(0, 32)
    .replace(/-+$/, '') || 'my-app';

export function folderTree(choices: Choice[], features: Set<string>, name: string): TreeNode {
  const pick = (slot: string) => choices.find((c) => c.slot.id === slot)?.option.id;
  const fe = pick('frontend');
  const be = pick('backend');
  const db = pick('database');
  const lines: string[] = ['README.md # what it is, how to run it, how to deploy it', '.gitignore # node_modules, .env, build output'];
  const L = (...xs: string[]) => lines.push(...xs);

  /* ---------- the frontend ---------- */
  if (fe === 'static') {
    L('index.html # the page', 'style.css # how it looks', 'script.js # what it does when people click', 'images/ # pictures, with alt text in the HTML');
  } else if (fe === 'nextjs') {
    L(
      'package.json # scripts: dev, build, start',
      '.env.example # every setting the app needs, without the secret values',
      'app/ # one folder per page (the App Router)',
      'app/layout.tsx # the frame every page shares',
      'app/page.tsx # the home page',
      'components/ # pieces of the screen, used by many pages',
      'lib/ # code that isn’t a component: data access, helpers',
      'public/ # files served as they are: icons, images',
    );
    if (be === 'next-api') L('app/api/ # server code: one folder per endpoint (route.ts)', 'lib/db.ts # one database connection for the whole app');
    if (features.has('accounts')) L('app/(auth)/login/page.tsx # the sign-in page', 'middleware.ts # keeps signed-out people out of private pages');
  } else {
    const c = be && be !== 'baas' ? 'client/' : '';
    L(
      `${c}package.json # scripts: dev, build, preview`,
      `${c}index.html # the one HTML page the app starts from`,
      `${c}vite.config.js # how Vite builds the app`,
      `${c}src/ # the app’s code`,
      `${c}src/main.jsx # starts React`,
      `${c}src/App.jsx # the routes: which page shows at which URL`,
      `${c}src/pages/ # one component per screen`,
      `${c}src/components/ # pieces used on many screens`,
      `${c}src/hooks/ # reusable state logic: useTodos, useAuth`,
      `${c}src/styles/ # global CSS`,
    );
    if (be) L(`${c}src/api/ # every call to the server, in one place`, `${c}src/api/client.js # fetch with the base URL, JSON and errors handled once`);
    if (features.has('accounts')) L(`${c}src/pages/Login.jsx # the sign-in screen`, `${c}src/hooks/useAuth.js # who is signed in, for every component`);
    if (features.has('realtime')) L(`${c}src/hooks/useSocket.js # one live connection, shared`);
    if (be === 'baas') L('src/lib/supabase.js # the Supabase client, created once', '.env.example # the project URL and the public (anon) key — never the service key');
  }

  /* ---------- the server ---------- */
  if (be === 'express') {
    L(
      'package.json # npm workspaces: runs client and server together',
      'server/package.json # scripts: dev, start, test',
      'server/.env.example # every setting the server needs, without the secret values',
      'server/src/ # the server’s code',
      'server/src/index.js # starts the server: app.listen()',
      'server/src/app.js # the Express app: middleware, routes, error handler',
      'server/src/config.js # reads and checks environment variables once',
      'server/src/routes/ # one router per resource: URLs → controllers',
      'server/src/controllers/ # what each endpoint does: read the request, call a service, answer',
      'server/src/services/ # the business rules, with no req or res in sight',
      'server/src/middleware/ # code that runs before the route',
      'server/src/middleware/errors.js # the one error handler',
      'server/src/middleware/validate.js # checks the body before a controller sees it',
      db === 'mongodb' ? 'server/src/models/ # Mongoose schemas: one per collection' : 'server/src/db/ # the connection and the queries',
      'server/tests/ # API tests: send requests, check answers',
    );
    if (db === 'postgres') L('server/src/db/migrations/ # every change to the tables, in order');
    if (features.has('accounts')) L('server/src/routes/auth.js # sign up, sign in, sign out', 'server/src/middleware/requireAuth.js # lets a request through only if signed in');
    if (features.has('files')) L('server/src/routes/uploads.js # hands out upload URLs, checks size and type', 'server/src/services/storage.js # talks to the bucket');
    if (features.has('realtime')) L('server/src/sockets/ # Socket.IO: connection, rooms, events');
    if (features.has('payments')) L('server/src/routes/webhooks.js # the payment provider calls this — verify the signature first', 'server/src/services/payments.js # creates checkouts, records orders');
    if (features.has('notify')) L('server/src/services/email.js # sends email through the provider', 'server/src/emails/ # email templates');
    if (features.has('ai')) L('server/src/ai/ # every model call goes through here', 'server/src/ai/client.js # one function that calls the model (easy to switch)', 'server/src/ai/prompts/ # system prompts, versioned like code');
    if (features.has('search')) L('server/src/services/search.js # queries the index');
    if (pick('cache') === 'redis') L('server/src/services/cache.js # get / set with expiry');
    if (pick('jobs') === 'queue') L('server/src/jobs/ # one file per kind of job', 'server/src/worker.js # the worker process: takes jobs from the queue');
  }
  if (be === 'baas') L('supabase/ # the database in code', 'supabase/migrations/ # tables and row-level security policies, in order');

  /* ---------- shipping it ---------- */
  if (be || features.has('reliable')) L('.github/workflows/ci.yml # on every push: install, lint, test, build');
  if (be) L('docs/ # notes the team keeps', 'docs/ARCHITECTURE.md # the diagram from the Planner, and why');

  const root: TreeNode = { id: slug(name), name: slug(name), dir: true, note: 'the whole project, one Git repository', children: [] };
  lines.forEach((l) => insert(root, l));
  sort(root);
  return root;
}

/* ---------------- exporting a tree ---------------- */

/** The tree as text, the way `tree` prints it. */
export function treeText(root: TreeNode, notes = true): string {
  const out = [`${root.name}/`];
  const walk = (n: TreeNode, prefix: string) => {
    n.children?.forEach((c, i) => {
      const last = i === n.children!.length - 1;
      const label = `${prefix}${last ? '└── ' : '├── '}${c.name}${c.dir ? '/' : ''}`;
      out.push(notes && c.note ? `${label.padEnd(44)} # ${c.note}` : label);
      walk(c, prefix + (last ? '    ' : '│   '));
    });
  };
  walk(root, '');
  return out.join('\n');
}

/** Shell commands that create the folders and empty files. */
export function treeScript(root: TreeNode): string {
  const dirs: string[] = [];
  const files: string[] = [];
  const walk = (n: TreeNode, path: string) =>
    n.children?.forEach((c) => {
      const p = `${path}/${c.name}`;
      if (c.dir) {
        dirs.push(p);
        walk(c, p);
      } else files.push(p);
    });
  walk(root, root.name);
  const q = (p: string) => (/[^\w./-]/.test(p) ? `'${p.replace(/'/g, `'\\''`)}'` : p);
  return [`mkdir -p ${[root.name, ...dirs].map(q).join(' \\\n  ')}`, files.length ? `touch ${files.map(q).join(' \\\n  ')}` : ''].filter(Boolean).join('\n');
}
