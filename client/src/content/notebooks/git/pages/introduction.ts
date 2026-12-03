import { box, cards, code, definePage, exam, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Version Control and Why It Matters',
        ul(
          'A **version control system** (VCS) records the __history__ of a project: every saved change, who made it, when, and why.',
          'Without it: `app-final-REAL-2.js`, emailed zips, overwritten work.',
          'With it: go back to any version, see exactly what changed, work in parallel, and merge the work together.',
          '**Git** is by far the most used VCS — free, fast, and works offline.',
        ),
        cards(
          { label: 'History', sub: 'go back', tone: 'blue', points: ['every snapshot kept', 'see who changed what, and why'] },
          { label: 'Branches', sub: 'work in parallel', tone: 'green', points: ['try ideas safely', 'merge when ready'] },
          { label: 'Collaboration', sub: 'share', tone: 'yellow', points: ['push / pull a shared copy', 'review before merging'] },
        ),
      ),
      sec(
        'Git vs GitHub',
        table(
          ['', 'Git', 'GitHub'],
          [
            ['What', 'a __program__', 'a __website / service__'],
            ['Runs', 'on your computer', 'on the internet'],
            ['Does', 'history, branches, merges', 'hosts repositories, pull requests, Pages, Actions'],
            ['Alternatives', '(Mercurial, SVN — rare now)', 'GitLab, Bitbucket'],
          ],
        ),
        sketch({
          w: 330,
          h: 110,
          nodes: [
            { id: 'a', x: 60, y: 55, w: 100, h: 46, text: 'Your\nlaptop', icon: 'laptop' },
            { id: 'g', x: 270, y: 55, w: 110, h: 46, text: 'GitHub', shape: 'cloud', tone: 'blue', bold: true },
          ],
          edges: [
            { from: 'a', to: 'g', label: 'push', ly: -12, curve: -16 },
            { from: 'g', to: 'a', label: 'pull', ly: 12, curve: -16 },
          ],
        }),
      ),
    ),
    row(
      sec(
        'Install and Configure',
        code(
          `$ git --version
           $ git config --global user.name "Sam Rao"
           $ git config --global user.email "sam@example.com"
           $ git config --global init.defaultBranch main
           $ git config --list`,
          'Once per computer',
        ),
        pairs(['Windows', 'Git for Windows (git-scm.com) — includes Git Bash and Credential Manager'], ['macOS', 'comes with Xcode’s command line tools, or Homebrew'], ['Linux', '`sudo apt install git` (or your package manager)']),
        p('Use your GitHub email so commits link to your profile.'),
      ),
      sec(
        'Repositories',
        ul(
          'A **repository** (repo) = a project folder + its full history.',
          '`git init` creates one: a hidden `.git` folder holds every commit, branch and setting.',
          '`git clone <url>` copies an existing one, history included.',
          'Delete `.git` and the history is gone — the files stay.',
          'Every clone is a __complete__ copy: Git is **distributed**, no single server required.',
        ),
        box('One repository per project; never run `git init` in your home folder.'),
      ),
    ),
    row(
      sec('Words to Know', pairs(['commit', 'a saved snapshot'], ['branch', 'a movable label on a commit'], ['HEAD', 'where you are now'], ['remote', 'another copy, usually on GitHub (`origin`)'], ['clone', 'a full copy of a repo'])),
      exam(
        'VCS = history of every change: who, what, when, why.',
        'Git = the tool (local); GitHub = a hosting service (online).',
        'Configure `user.name`, `user.email`, `init.defaultBranch` once.',
        '`git init` makes `.git`; `git clone` copies a repo with its history.',
        'Git is distributed: every clone has the full history.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'Save early, save often — and never lose a day’s work again.',
});
