import { box, code, definePage, exam, p, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'First: Where Is the Mistake?',
        table(
          ['Where', 'Undo with', 'Notes'],
          [
            ['Edited, not staged', '`git restore <file>`', 'edits gone for good'],
            ['Staged', '`git restore --staged <file>`', 'unstages, keeps edits'],
            ['Last commit (not pushed)', '`git commit --amend`', 'replaces it'],
            ['Commits (not pushed)', '`git reset HEAD~1`', 'see the flags below'],
            ['Pushed (shared)', '`git revert <commit>`', 'adds an undo commit'],
          ],
        ),
        box('Not pushed → you may rewrite history. Pushed → __never__ rewrite: revert.'),
      ),
      sec(
        'restore and reset',
        code(
          `$ git restore app.js               # discard edits
           $ git restore --staged app.js      # unstage, keep edits
           $ git reset --soft  HEAD~1         # undo commit, keep staged
           $ git reset         HEAD~1         # undo commit, keep as edits
           $ git reset --hard  HEAD~1         # undo commit, DELETE changes`,
          'Undo commands',
        ),
        table(
          ['reset flag', 'Branch moves back', 'Staging', 'Your files'],
          [
            ['`--soft`', 'yes', 'keeps changes', 'unchanged'],
            ['`--mixed` (default)', 'yes', 'cleared', 'keep changes'],
            ['`--hard`', 'yes', 'cleared', '__changes deleted__'],
          ],
          { small: true },
        ),
        p('`HEAD~1` = one commit before HEAD; `HEAD~3` = three before.'),
      ),
    ),
    row(
      sec(
        'revert',
        ul(
          '`git revert <commit>` makes a __new__ commit that does the opposite of an old one.',
          'History stays intact — safe for anything already pushed.',
          'Teammates just pull it like any other commit.',
        ),
        code(
          `$ git revert e2f8d01
           [main f00d1a2] Revert "Break the nav"
           $ git push`,
          'Undo a pushed commit',
        ),
        table(['', 'reset', 'revert'], [['How', 'moves the branch back', 'adds a new commit'], ['History', 'rewritten', 'kept'], ['Pushed commits', '__no__', 'yes']], { small: true }),
      ),
      sec(
        'commit --amend',
        code(
          `$ git add forgotten.css
           $ git commit --amend -m "Add the order form and its styles"`,
          'Fix the last commit',
        ),
        ul('Changes the message and/or adds staged files to the __last__ commit.', 'Creates a new commit id → only before pushing.'),
        p('`git stash` / `git stash pop` = set uncommitted work aside and bring it back.'),
      ),
    ),
    row(
      sec(
        'reflog: the Safety Net',
        code(
          `$ git reflog
           7b3a9f2 HEAD@{0}: reset: moving to HEAD~2
           e2f8d01 HEAD@{1}: commit: Fix the nav
           $ git reset --hard e2f8d01      # get it back`,
          'Lost commits',
        ),
        ul('Lists every place HEAD has been: commits, resets, checkouts, amends.', 'Recovers “deleted” commits — for weeks, on your machine only.', 'Can’t recover edits that were __never committed__.'),
        box('Leaked a secret in a pushed commit? __Revoke and replace__ it first; `revert` doesn’t remove it from history.'),
      ),
      exam(
        'Find the place: edited, staged, committed, pushed.',
        '`restore` discards edits; `restore --staged` unstages.',
        '`reset --soft` keeps staged, default keeps edits, `--hard` deletes.',
        'Pushed → `revert` (new commit), never reset + force-push.',
        '`reflog` finds lost commits; `amend` fixes the last unpushed one.',
      ),
      [1.1, 1],
    ),
  ],
  quote: 'In Git, almost nothing committed is ever truly lost.',
});
