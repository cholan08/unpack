import { box, cards, code, definePage, exam, nums, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'clone, fetch, pull, push',
        table(
          ['Command', 'Direction', 'Does'],
          [
            ['`git clone <url>`', 'remote → new folder', 'copy the repo + history; sets `origin`'],
            ['`git fetch`', 'remote → you', 'download new commits, __don’t merge__'],
            ['`git pull`', 'remote → you', '`fetch` + `merge` (or rebase)'],
            ['`git push`', 'you → remote', 'upload your new commits'],
          ],
        ),
        sketch({
          w: 400,
          h: 120,
          nodes: [
            { id: 'l', x: 70, y: 60, w: 120, h: 50, text: 'Local repo', icon: 'laptop' },
            { id: 'r', x: 330, y: 60, w: 130, h: 54, text: 'origin\n(GitHub)', shape: 'cloud', tone: 'blue', bold: true },
          ],
          edges: [
            { from: 'l', to: 'r', label: 'push', ly: -14, curve: -22 },
            { from: 'r', to: 'l', label: 'fetch / pull', ly: 14, curve: -22 },
          ],
        }),
        box('Push __rejected__ (“fetch first”) = the remote has commits you don’t. `git pull`, then push. Never `--force` on a shared branch.'),
      ),
      sec(
        'origin and upstream',
        ul(
          'A **remote** = a named URL of another copy of the repo.',
          '**origin** = the default name for where you cloned from / your GitHub repo.',
          '**upstream** has two meanings: the original repo you forked from (a second remote), and the remote branch your local branch __tracks__.',
        ),
        code(
          `$ git remote add origin https://github.com/sam/site.git
           $ git push -u origin main     # -u: main tracks origin/main
           $ git remote -v               # list remotes
           $ git remote add upstream https://github.com/asha/site.git`,
          'Remotes',
        ),
      ),
    ),
    row(
      sec(
        'Forks',
        nums(
          '**Fork** the project on GitHub → your own copy under your account.',
          '`git clone` your fork; add the original as `upstream`.',
          'Make a branch, commit, `git push origin my-branch`.',
          'Open a **pull request** from your fork to the original.',
          'Keep up to date: `git fetch upstream` + merge `upstream/main`.',
        ),
        p('Forks are how you contribute to projects you can’t push to (open source).'),
      ),
      sec(
        'SSH keys',
        code(
          `$ ssh-keygen -t ed25519 -C "sam@example.com"
           $ cat ~/.ssh/id_ed25519.pub     # → GitHub › Settings › SSH keys
           $ ssh -T git@github.com         # test
           $ git remote set-url origin git@github.com:sam/site.git`,
          'Set up once',
        ),
        cards(
          { label: 'Public key', sub: 'id_ed25519.pub', tone: 'green', points: ['give it to GitHub', 'safe to share'] },
          { label: 'Private key', sub: 'id_ed25519', tone: 'pink', points: ['__never__ leaves your machine', 'never paste or commit it'] },
        ),
        p('HTTPS alternative: GitHub refuses account passwords for Git (since 2021) — use `gh auth login` or Git Credential Manager (a token behind the scenes).'),
      ),
    ),
    row(
      sec('GitHub Extras', pairs(['README.md', 'the project’s front page'], ['LICENSE', 'lets others reuse the code (e.g. MIT)'], ['GitHub Pages', 'Settings › Pages › main / root → user.github.io/repo'], ['Private repo', 'for client work and anything not ready to share'])),
      exam(
        '`clone` copies; `fetch` downloads; `pull` = fetch + merge; `push` uploads.',
        '`origin` = your remote; `-u` sets the branch to track it.',
        'Rejected push → pull first; never `--force` shared branches.',
        'Fork → clone → branch → push → pull request.',
        'SSH: share the `.pub` key only; HTTPS: token via `gh auth login`.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'Pull before you push — and push often.',
});
