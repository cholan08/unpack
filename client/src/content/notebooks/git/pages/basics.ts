import { box, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Working Dir, Staging, Repository',
        sketch({
          w: 430,
          h: 120,
          nodes: [
            { id: 'w', x: 65, y: 60, w: 118, h: 62, text: 'Working\ndirectory', tone: 'yellow' },
            { id: 's', x: 215, y: 60, w: 118, h: 62, text: 'Staging\narea', tone: 'orange' },
            { id: 'r', x: 365, y: 60, w: 118, h: 62, text: 'Repository\n(.git)', tone: 'blue', bold: true },
          ],
          edges: [
            { from: 'w', to: 's', label: 'add', ly: -12 },
            { from: 's', to: 'r', label: 'commit', ly: -12 },
          ],
        }),
        pairs(
          ['Working directory', 'the files you edit'],
          ['Staging area (index)', 'what will go into the __next__ commit'],
          ['Repository', 'the saved commits'],
        ),
        p('Staging lets one commit hold __one idea__, even if you changed several things.'),
      ),
      sec(
        'add, commit, status, log',
        code(
          `$ git status                 # what changed?
           $ git add index.html         # stage one file
           $ git add .                  # stage everything changed
           $ git commit -m "Add opening hours"
           $ git log --oneline          # history, newest first
           c9d1e04 (HEAD -> main) Add opening hours
           7b3a9f2 Style the menu`,
          'The everyday loop',
        ),
        table(['`git status` says', 'Means'], [['Untracked', 'Git has never seen it'], ['Modified', 'changed, not staged'], ['Staged', 'in the next commit'], ['nothing to commit', 'all saved']], { small: true }),
        box('Messages: imperative, what + why — “Fix menu link on mobile”, not “fix”.'),
      ),
    ),
    row(
      sec(
        'diff',
        code(
          `$ git diff              # unstaged changes
           $ git diff --staged     # what will be committed
           $ git show c9d1e04      # one commit in full
           -  <p>Open 7–2</p>
           +  <p>Open 7–2, closed Mondays</p>`,
          'Line by line',
        ),
        ul('`-` = removed, `+` = added.', 'Read the diff __before every commit__: catches debug leftovers and unwanted changes.', 'VS Code’s Source Control panel (Ctrl+Shift+G) shows diffs side by side.'),
      ),
      sec(
        '.gitignore',
        code(
          `node_modules/
           .env
           .env.*
           !.env.example
           dist/
           .DS_Store
           *.log`,
          '.gitignore',
        ),
        pairs(['`name/`', 'a folder'], ['`*.log`', 'a pattern'], ['`!file`', 'except this one']),
        box('Write it __before__ the first commit. Never commit `.env` (secrets) or `node_modules/` (reinstallable).'),
        p('Already tracked? `git rm --cached .env` stops tracking it (the file stays). If it held a secret that was pushed: __revoke it__.'),
      ),
    ),
    row(
      sec('Good Habits', ul('Small commits, one idea each.', 'Commit before risky changes (a refactor, an AI agent run).', '`git status` before and after everything.')),
      exam(
        'Three areas: working directory → (`add`) staging → (`commit`) repository.',
        '`status` = which files; `diff` = which lines; `log` = history.',
        'Commit message: imperative, what + why.',
        '`.gitignore` keeps out `node_modules/`, `.env`, build output.',
        '`git rm --cached` untracks a file without deleting it.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'Stage the idea, commit the snapshot, read the diff.',
});
