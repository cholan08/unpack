import { box, cards, code, definePage, exam, nums, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Branches and HEAD',
        ul(
          'A **branch** is just a movable __label__ pointing at a commit. Creating one is instant — nothing is copied.',
          'Commit on a branch and its label moves forward; other branches stay put.',
          '**HEAD** = “where you are now”: usually the branch you’re on.',
          '`main` holds the working version; do new work on a branch, merge it when ready.',
        ),
        sketch({
          w: 400,
          h: 130,
          nodes: [
            { id: 'a', x: 40, y: 40, shape: 'circle', w: 24, h: 24, text: '' },
            { id: 'b', x: 120, y: 40, shape: 'circle', w: 24, h: 24, text: '' },
            { id: 'c', x: 190, y: 40, shape: 'circle', w: 24, h: 24, text: '' },
            { id: 'd', x: 180, y: 104, shape: 'circle', w: 24, h: 24, text: '', tone: 'orange' },
            { id: 'e', x: 250, y: 104, shape: 'circle', w: 24, h: 24, text: '', tone: 'orange' },
            { id: 'm', x: 275, y: 40, shape: 'pill', w: 70, h: 26, text: 'main', tone: 'blue' },
            { id: 'l', x: 335, y: 104, shape: 'pill', w: 104, h: 26, text: 'login · HEAD', tone: 'orange' },
          ],
          edges: [
            { from: 'a', to: 'b', arrow: 'none' },
            { from: 'b', to: 'c', arrow: 'none' },
            { from: 'b', to: 'd', arrow: 'none' },
            { from: 'd', to: 'e', arrow: 'none' },
            { from: 'm', to: 'c' },
            { from: 'l', to: 'e' },
          ],
        }),
      ),
      sec(
        'switch and checkout',
        code(
          `$ git switch -c login       # create + move to a new branch
           $ git switch main           # move back to main
           $ git branch                # list branches (* = current)
           $ git branch -d login       # delete a merged branch

           # older equivalents
           $ git checkout -b login
           $ git checkout main`,
          'Moving between branches',
        ),
        box('Switching changes the files in your folder to that branch’s version. Commit (or stash) your edits first.'),
      ),
    ),
    row(
      sec(
        'Fast-forward vs Three-way Merge',
        cards(
          { label: 'Fast-forward', sub: 'main didn’t move', tone: 'green', points: ['main just slides forward to the branch’s commit', 'no new commit'] },
          { label: 'Three-way', sub: 'both moved', tone: 'blue', points: ['Git combines both sides from their common ancestor', 'creates a __merge commit__ with two parents'] },
        ),
        code(
          `$ git switch main
           $ git merge login
           Merge made by the 'ort' strategy.`,
          'Merging a branch into main',
        ),
      ),
      sec(
        'Merge Conflicts',
        ul('Happen when both branches changed the __same lines__.', 'Git stops and marks the file; you decide what the result should be.'),
        code(
          `<<<<<<< HEAD
           <h1>Asha's Bakery</h1>
           =======
           <h1>Asha's Bakery & Café</h1>
           >>>>>>> login`,
          'Conflict markers',
        ),
        nums('Open the file; keep one side, the other, or a mix.', 'Delete the three marker lines.', '`git add` the file, then `git commit`.', 'Or back out: `git merge --abort`.'),
      ),
    ),
    row(
      sec('Branch Habits', table(['Habit', 'Why'], [['short-lived branches', 'fewer, smaller conflicts'], ['pull `main` often', 'stay close to everyone else'], ['one feature per branch', 'easy to review and undo'], ['clear names', '`fix/menu-mobile`, `feat/order-form`']], { small: true })),
      exam(
        'Branch = movable label on a commit; HEAD = where you are.',
        '`git switch -c name` creates and moves; `git switch main` goes back.',
        'Fast-forward = no merge commit; three-way = merge commit with two parents.',
        'Conflict = same lines changed on both sides → edit, remove markers, add, commit.',
        '`git merge --abort` backs out of a messy merge.',
      ),
      [1, 1.2],
    ),
  ],
  quote: 'Branches are cheap — use one for every idea.',
});
