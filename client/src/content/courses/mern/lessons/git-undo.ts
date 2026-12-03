import { box, callout, chip, choice, defineLesson, defineSandbox, dot, keys, link, table } from '@/content/dsl';
import type { LinkSpec, NodeSpec, Scene } from '@/engine/types';

/* ---------- the four places a mistake can be, left to right ---------- */
type Where = 'edited' | 'staged' | 'committed' | 'pushed';
const PLACES: [Where, string, string][] = [
  ['edited', 'Edited', 'working directory'],
  ['staged', 'Staged', 'staging area'],
  ['committed', 'Committed', 'only on your laptop'],
  ['pushed', 'Pushed', 'on GitHub, shared'],
];
const places = (on?: Where, tone: NodeSpec['tone'] = 'warn'): Record<string, NodeSpec> =>
  Object.fromEntries(PLACES.map(([id, label, sub], i) => [id, box(140 + i * 240, 160, label, { sub, tone: id === on ? tone : 'neutral', w: 200, state: id === on ? 'active' : undefined })]));
const placeLinks: LinkSpec[] = [link('edited', 'staged', { arrow: false }), link('staged', 'committed', { arrow: false }), link('committed', 'pushed', { arrow: false })];
const cmd = (text: string, sub: string, tone: NodeSpec['tone'] = 'client', state?: NodeSpec['state']) => box(500, 420, text, { sub, icon: 'terminal', tone, w: 460, state });

/* the commit history, for reset / revert / reflog */
const hist = (n: number, o: { bad?: number; revert?: boolean; lost?: boolean; head?: number } = {}): Scene => {
  const ids = ['a1f3', '7b3a', 'c9d1', 'e2f8'];
  const msgs = ['first page', 'menu', 'opening hours', 'oops: broke nav'];
  const nodes: Record<string, NodeSpec> = {};
  const links: LinkSpec[] = [];
  for (let i = 0; i < n; i++) {
    const lost = o.lost && i > (o.head ?? n - 1);
    nodes[`k${i}`] = dot(170 + i * 190, 300, ids[i], { sub: msgs[i], tone: i === o.bad ? 'danger' : 'client', state: lost ? 'ghost' : i === (o.head ?? n - 1) ? 'active' : undefined });
    if (i) links.push(link(`k${i - 1}`, `k${i}`, { arrow: false, style: lost ? 'dashed' : undefined }));
  }
  if (o.revert) {
    nodes.rv = dot(170 + n * 190, 300, 'f00d', { sub: 'Revert "oops"', tone: 'ok', state: 'active' });
    links.push(link(`k${n - 1}`, 'rv', { arrow: false }));
  }
  const headAt = o.revert ? 'rv' : `k${o.head ?? n - 1}`;
  nodes.main = chip(o.revert ? 170 + n * 190 : 170 + (o.head ?? n - 1) * 190, 170, 'main · HEAD', { tone: 'client', icon: 'waypoints' });
  links.push(link('main', headAt, { tone: 'neutral' }));
  return { nodes, links };
};

/* ---------- the sandbox: where is it, what do you want ---------- */
const ANSWERS: Record<Where, Record<'discard' | 'keep', [cmd: string, what: string, tone: NodeSpec['tone'], safe: 'yes' | 'no']>> = {
  edited: {
    discard: ['git restore app.js', 'Puts the file back as it was in the last commit. The edits are gone for good — Git never saw them.', 'danger', 'no'],
    keep: ['git stash', 'Nothing to undo yet — but `git stash` sets the edits aside (bring them back with `git stash pop`).', 'ok', 'yes'],
  },
  staged: {
    discard: ['git restore --staged --worktree app.js', 'Unstages it and puts the file back as in the last commit. The edits are gone.', 'danger', 'no'],
    keep: ['git restore --staged app.js', 'Takes it out of the next commit. Your edits stay in the file.', 'ok', 'yes'],
  },
  committed: {
    discard: ['git reset --hard HEAD~1', 'Deletes the last commit and its changes from your branch. `git reflog` can still find it for a while.', 'danger', 'no'],
    keep: ['git reset --soft HEAD~1', 'Undoes the last commit but keeps its changes staged, ready to fix and commit again.', 'ok', 'yes'],
  },
  pushed: {
    discard: ['git revert <hash>', 'Others may have it, so don’t rewrite history: revert adds a new commit that undoes it. Then push.', 'warn', 'yes'],
    keep: ['git revert <hash>', 'Same answer once it’s shared: revert it publicly. The original commit stays in history, so the work can be brought back later.', 'warn', 'yes'],
  },
};
const sandbox = defineSandbox({
  intro: 'Pick where the mistake is and whether you still want the changes. The right command appears below.',
  controls: [
    choice('where', 'Where is it?', PLACES.map(([id, label]) => [id, label] as [string, string]), 'committed'),
    choice('want', 'Do you want the changes?', [
      ['keep', 'keep them'],
      ['discard', 'throw them away'],
    ]),
  ],
  compute: (v) => {
    const where = v.where as Where;
    const want = v.want as 'discard' | 'keep';
    const [c, what, tone, safe] = ANSWERS[where][want];
    return {
      scene: { nodes: { ...places(where, tone), cmd: cmd(c, where === 'pushed' ? 'safe on shared branches' : want === 'discard' ? 'can’t be undone easily' : 'nothing is lost', tone) }, links: [...placeLinks, link(where, 'cmd', { tone })] },
      metrics: { safe, rewrites: where === 'committed' ? 'yes' : 'no' },
      note: `\`${c}\` — ${what}`,
      tone: tone === 'danger' ? 'danger' : tone === 'warn' ? 'warn' : 'ok',
    };
  },
});

export default defineLesson({
  metrics: [
    { id: 'safe', label: 'Nothing lost' },
    { id: 'rewrites', label: 'Rewrites history' },
  ],
  goals: [
    { text: 'Find where the mistake is', step: 1 },
    { text: 'Throw away or unstage edits', step: 2 },
    { text: 'Fix or undo the last commit', step: 4 },
    { text: 'Get lost commits back with reflog', step: 6 },
    { text: 'Undo something already pushed', step: 7 },
  ],
  steps: [
    {
      short: 'Where is it?',
      beat: 'setup',
      title: 'Every mistake has an undo — which one depends on where it is',
      body: [
        'Git can undo almost anything, but there isn’t one “undo” command. First ask: **where is the mistake?** Edited but not staged? Staged? Committed, but only on your laptop? Or already **pushed**, where others may have it?',
        'The further right, the more careful you need to be — once something is shared, you undo it with a new commit instead of rewriting history.',
      ],
      detail: [table(['Where', 'Undo with'], ['Edited', '`git restore <file>`'], ['Staged', '`git restore --staged <file>`'], ['Committed (local)', '`git commit --amend` or `git reset`'], ['Pushed (shared)', '`git revert <commit>`']), keys('Find the place first; then pick the command.')],
      scene: { nodes: places(), links: placeLinks },
    },
    {
      short: 'restore',
      beat: 'technique',
      title: 'git restore: throw away edits, or unstage them',
      body: [
        '`git restore app.js` puts a file back to how it was in the last commit — your unsaved-to-Git edits disappear. Useful after an experiment that went nowhere, but it’s permanent: Git never stored those edits.',
        '`git restore --staged app.js` does the gentle thing: takes the file **out of the staging area** and leaves your edits alone. Both commands are suggested by `git status`.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git restore app.js            # discard edits (gone for good)\n$ git restore --staged app.js   # unstage, keep edits\n$ git restore .                 # discard ALL unstaged edits`, hl: [1, 2], err: [3] },
      detail: [callout('warn', '`git restore .` throws away every unstaged change in the project at once. Run `git diff` first and be sure.'), keys('`restore` = discard edits. `restore --staged` = unstage only.')],
      scene: { nodes: { ...places('edited', 'danger'), cmd: cmd('git restore app.js', 'edits gone — permanent', 'danger') }, links: [...placeLinks, link('edited', 'cmd', { tone: 'danger' })] },
    },
    {
      short: 'stash',
      beat: 'technique',
      title: 'git stash: put work aside without committing',
      body: [
        'Half-way through something and need a clean slate — to pull, switch branch or fix an urgent bug? `git stash` saves your uncommitted changes on a shelf and cleans the working directory. `git stash pop` puts them back.',
        'Handy, but don’t leave things in the stash for days: it’s easy to forget what’s there. A work-in-progress commit on a branch is often clearer.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git stash            # shelve uncommitted changes\n$ git pull             # or switch branch, fix the bug…\n$ git stash pop        # bring them back\n$ git stash list       # what's on the shelf`, hl: [1, 3] },
      scene: { nodes: { ...places('edited', 'ok'), cmd: cmd('git stash  →  git stash pop', 'set aside, then back', 'ok') }, links: [...placeLinks, link('edited', 'cmd', { tone: 'ok' })] },
    },
    {
      short: 'amend',
      beat: 'technique',
      title: 'git commit --amend: fix the commit you just made',
      body: [
        'Typo in the message, or forgot a file? Stage the missing file (if any) and run `git commit --amend`. It **replaces** the last commit with a corrected one.',
        'Replacing means a new commit id — so only amend commits you haven’t pushed. Amending something others already pulled creates two different histories.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git add forgotten.css\n$ git commit --amend -m "Add the order form and its styles"`, hl: [2] },
      scene: { ...hist(3, { head: 2 }), nodes: { ...hist(3, { head: 2 }).nodes, note: chip(550, 460, 'c9d1 → replaced by a new commit', { tone: 'warn' }) } },
    },
    {
      short: 'reset',
      beat: 'technique',
      title: 'git reset: undo commits, keep (or drop) the changes',
      body: [
        '`git reset` moves your branch back to an earlier commit. `HEAD~1` means “one before the current one”. What happens to the changes in the commits you undo depends on the flag:',
        '`--soft` keeps them **staged**; the default (`--mixed`) keeps them as **edits**; `--hard` **throws them away**. Like amend, only reset commits you haven’t pushed.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git reset --soft HEAD~1    # undo commit, changes stay staged\n$ git reset HEAD~1           # undo commit, changes stay as edits\n$ git reset --hard HEAD~1    # undo commit AND delete the changes`, hl: [1, 2], err: [3] },
      detail: [table(['Flag', 'The commit', 'Its changes'], ['`--soft`', 'undone', 'staged'], ['(none) / `--mixed`', 'undone', 'in your files, unstaged'], ['`--hard`', 'undone', '**deleted**']), keys('`--soft` and default keep your work; `--hard` deletes it.')],
      scene: hist(4, { bad: 3, head: 2, lost: true }),
    },
    {
      short: '--hard',
      beat: 'problem',
      title: 'You ran reset --hard on the wrong thing',
      body: [
        'You meant to undo one commit and typed `git reset --hard HEAD~2`. Two commits of real work vanish from `git log`. The files are back to how they were hours ago.',
        'It feels like everything is gone. It isn’t — not yet.',
      ],
      check: {
        q: 'After `git reset --hard HEAD~2`, two commits you needed are missing from `git log`. Are they gone forever?',
        options: ['Yes — --hard deletes them permanently', 'No — `git reflog` still lists where HEAD was, and you can reset back to that commit', 'Only if you had pushed them', 'They’re in the stash'],
        answer: 1,
        explain: 'Commits aren’t deleted straight away; they’re just no longer on a branch. Git’s reflog remembers every place HEAD has been (by default for weeks), so you can find the lost commit’s id and reset back to it.',
      },
      scene: hist(4, { head: 1, lost: true }),
    },
    {
      short: 'reflog',
      beat: 'solution',
      title: 'git reflog: the safety net',
      body: [
        '`git reflog` lists every position HEAD has had: each commit, reset, checkout and amend, newest first. Find the line from before the mistake and reset back to it — the “lost” commits return.',
        'It’s local to your machine and expires after a while (weeks), and it can’t save edits that were never committed. Which is one more reason to commit often.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git reflog\n7b3a9f2 HEAD@{0}: reset: moving to HEAD~2\ne2f8d01 HEAD@{1}: commit: Fix the nav on mobile\nc9d1e04 HEAD@{2}: commit: Add opening hours\n\n$ git reset --hard e2f8d01    # back to before the mistake`, hl: [3, 6] },
      detail: [keys('reflog = where HEAD has been. Find the id, reset to it.', 'Only committed work can be rescued.')],
      scene: hist(4, { head: 3 }),
    },
    {
      short: 'revert',
      beat: 'technique',
      title: 'Already pushed? git revert',
      body: [
        'Once a commit is on GitHub, teammates (and deploys) may have it. Rewriting it with `reset` or `amend` and then `push --force` would pull the ground out from under them.',
        '`git revert <commit>` is the polite undo: it creates a **new** commit that does the exact opposite. History stays intact and honest; you push it like any other commit.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ git log --oneline\ne2f8d01 oops: broke nav\nc9d1e04 Add opening hours\n\n$ git revert e2f8d01\n[main f00d1a2] Revert "oops: broke nav"\n$ git push`, hl: [5, 7] },
      detail: [table(['', 'reset / amend', 'revert'], ['How', 'rewrites history', 'adds a new commit'], ['Pushed commits?', '**no**', 'yes'], ['Leaves a trace?', 'no', 'yes — that’s the point']), keys('Shared commits: revert, never reset + force-push.')],
      scene: hist(4, { bad: 3, revert: true }),
    },
    {
      short: 'Secrets',
      beat: 'tradeoff',
      title: 'Committed a password or API key?',
      body: [
        'If it was **never pushed**: remove it from the file, add the file to `.gitignore`, and amend or reset so the commit holding it disappears.',
        'If it **was pushed**: assume it’s leaked — bots scan GitHub for keys within minutes. First **revoke** the key and create a new one (that’s the real fix). Removing it from history afterwards needs a history-rewriting tool like `git filter-repo`, and old copies may still exist.',
      ],
      detail: [callout('warn', 'A revert does **not** remove a secret: the old commit — with the key in it — is still in history. Rotate the key.'), keys('Leaked secret → revoke and replace first, clean history second.')],
      scene: { nodes: { ...places('pushed', 'danger'), cmd: cmd('1. revoke the key  2. make a new one', 'then clean up the history', 'danger') }, links: [...placeLinks, link('pushed', 'cmd', { tone: 'danger' })] },
    },
    {
      short: 'Try it',
      beat: 'try',
      title: 'Which undo do I need?',
      body: [
        'Work through every combination: where the mistake is, and whether you still want the changes. Say the command out loud before you look.',
        'Then practise for real in a throw-away repository: make three commits, reset one with `--hard`, and get it back with `git reflog`.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: describe the situation (“committed but not pushed, I want to keep the changes”) rather than asking “how do I undo?”. Then check its answer against this sandbox — `--hard` and `--force` in an answer deserve a second look.' },
      sandbox,
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Undoing things',
      body: [
        'Find where the mistake is first. Edits: `git restore` (gone for good) or `git stash` (set aside). Staged: `git restore --staged`. Last commit: `git commit --amend`; earlier: `git reset` — {ok:--soft} keeps changes staged, the default keeps them as edits, {danger:--hard} deletes them.',
        'Lost commits come back with {ok:git reflog}. Anything pushed gets a {warn:git revert}, never a rewrite. A pushed secret is leaked: revoke and replace it first.',
      ],
      scene: { nodes: places(), links: placeLinks },
    },
  ],
});
