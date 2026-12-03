import { box, code, definePage, exam, note, p, pairs, row, sec, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'Where Am I? Moving Around',
        table(
          ['Command', 'Does', 'Example'],
          [
            ['`pwd`', 'print the working directory', '`pwd` → `/home/sam`'],
            ['`ls`', 'list files', '`ls -la` (all, long)'],
            ['`cd`', 'change directory', '`cd projects/site`'],
            ['`cd ..`', 'up one level', ''],
            ['`cd ~`', 'go home', 'or just `cd`'],
          ],
        ),
        table(['`ls` flag', 'Means'], [['`-l`', 'long: permissions, owner, size, date'], ['`-a`', 'all, including hidden dot-files'], ['`-h`', 'human sizes (4.2K, 1.1M)'], ['`-t`', 'newest first']], { small: true }),
      ),
      sec(
        'Files & Folders',
        pairs(
          ['`mkdir site`', 'make a folder'],
          ['`mkdir -p a/b/c`', 'make the whole chain at once'],
          ['`touch notes.txt`', 'make an empty file (or update its time)'],
          ['`cp a.txt b.txt`', 'copy a file'],
          ['`cp -r src/ backup/`', 'copy a folder (__r__ecursive)'],
          ['`mv a.txt b.txt`', 'move __or rename__'],
          ['`rm a.txt`', 'delete a file — __no Recycle Bin__'],
          ['`rm -r folder/`', 'delete a folder and everything in it'],
          ['`rmdir empty/`', 'delete an __empty__ folder only'],
        ),
        note('Careful', p('`rm -rf` = recursive + force: no questions, no undo. Read the path twice. `rm -rf /` or `~` destroys everything.')),
      ),
    ),
    row(
      sec(
        'Reading Files',
        table(
          ['Command', 'Use it for'],
          [
            ['`cat file`', 'print a short file'],
            ['`less file`', 'scroll a long one: Space = page, `/word` = search, `q` = quit'],
            ['`head -n 20 file`', 'the first 20 lines'],
            ['`tail -n 20 file`', 'the last 20 lines'],
            ['`tail -f app.log`', '__follow__ a log as new lines arrive (Ctrl+C to stop)'],
            ['`wc -l file`', 'count lines'],
          ],
        ),
        code(
          `$ tail -f /var/log/nginx/access.log
           203.0.113.10 - "GET / HTTP/1.1" 200
           203.0.113.44 - "GET /menu HTTP/1.1" 200
           ^C`,
          'Watching a log live',
        ),
      ),
      sec(
        'Finding Things',
        ul(
          '`find` searches the tree __live__: slow on huge folders, always up to date.',
          '`locate` searches a __saved index__: instant, but misses files newer than its last `updatedb`.',
          '`which node` shows __which program__ runs when you type `node` (its place on the PATH).',
        ),
        code(
          `$ find . -name "*.js"          # every .js file below here
           $ find . -type d -name node_modules
           $ find /var/log -mtime -1      # changed in the last day
           $ locate nginx.conf
           $ which node
           /usr/local/bin/node`,
          'find, locate, which',
        ),
      ),
    ),
    row(
      sec(
        'Getting Help',
        pairs(
          ['`man ls`', 'the full manual page (q to quit)'],
          ['`ls --help`', 'a short summary of options'],
          ['`tldr ls`', 'common examples (a separate tool to install)'],
          ['`type cd`', 'is it a program, a shell built-in or an alias?'],
        ),
        box('Anatomy: `program  subcommand  --flags  arguments` → `git commit -m "msg"`'),
        table(['Key', 'Does'], [['Tab', 'complete a name'], ['↑ / ↓', 'earlier commands'], ['Ctrl+C', 'stop the running command'], ['Ctrl+R', 'search command history'], ['Ctrl+L', 'clear the screen']], { small: true }),
      ),
      exam(
        '`pwd` where, `ls` what, `cd` move — `..` up, `~` home.',
        '`mkdir -p`, `cp -r`, `mv` (also renames), `rm -r` — `rm` is __permanent__.',
        '`cat` short files, `less` long ones, `tail -f` to follow logs.',
        '`find` = live search; `locate` = fast index; `which` = which program runs.',
        '`man` and `--help` before searching the web.',
      ),
      [1, 1],
    ),
  ],
  quote: 'Learn twenty commands well and the terminal stops being scary.',
});
