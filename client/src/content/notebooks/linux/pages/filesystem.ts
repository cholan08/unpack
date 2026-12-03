import { box, code, definePage, exam, full, p, pairs, row, sec, sketch, table, ul } from '../../dsl';

export default definePage({
  rows: [
    row(
      sec(
        'One Tree, One Root',
        ul(
          'Linux (and macOS) keeps __every__ file in __one tree__ that starts at the root: `/`.',
          'No drive letters like `C:` — other disks are __attached into__ the tree (mounted).',
          'Your own files live under your __home__ folder: `/home/sam` on Linux, `/Users/sam` on macOS. `~` is short for it.',
        ),
        sketch({
          w: 420,
          h: 190,
          nodes: [
            { id: 'r', x: 210, y: 22, w: 64, h: 34, text: '/', bold: true, size: 18, tone: 'blue' },
            { id: 'home', x: 50, y: 100, w: 76, h: 32, text: 'home', tone: 'yellow' },
            { id: 'etc', x: 135, y: 100, w: 62, h: 32, text: 'etc' },
            { id: 'var', x: 210, y: 100, w: 62, h: 32, text: 'var' },
            { id: 'usr', x: 285, y: 100, w: 62, h: 32, text: 'usr' },
            { id: 'tmp', x: 365, y: 100, w: 62, h: 32, text: 'tmp' },
            { id: 'sam', x: 50, y: 166, w: 76, h: 32, text: 'sam', tone: 'yellow' },
            { id: 'log', x: 210, y: 166, w: 62, h: 32, text: 'log' },
            { id: 'bin', x: 285, y: 166, w: 62, h: 32, text: 'bin' },
          ],
          edges: [
            { from: 'r', to: 'home', arrow: 'none' },
            { from: 'r', to: 'etc', arrow: 'none' },
            { from: 'r', to: 'var', arrow: 'none' },
            { from: 'r', to: 'usr', arrow: 'none' },
            { from: 'r', to: 'tmp', arrow: 'none' },
            { from: 'home', to: 'sam', arrow: 'none' },
            { from: 'var', to: 'log', arrow: 'none' },
            { from: 'usr', to: 'bin', arrow: 'none' },
          ],
        }),
      ),
      sec(
        'The Main Folders',
        pairs(
          ['`/`', 'the root: top of the whole tree'],
          ['`/home`', 'users’ home folders (`/home/sam`)'],
          ['`/root`', 'the root (admin) user’s home'],
          ['`/etc`', '__config__ files for the system and services'],
          ['`/var`', '__changing__ data: logs (`/var/log`), caches, mail'],
          ['`/usr`', 'installed programs and libraries (`/usr/bin`)'],
          ['`/bin`, `/sbin`', 'basic commands (often links into `/usr`)'],
          ['`/tmp`', 'temporary files — may be wiped on reboot'],
          ['`/dev`', 'devices: disks, terminals, `/dev/null`'],
          ['`/proc`', 'live info about running processes (not real files)'],
          ['`/mnt`, `/media`', 'where other disks and USB sticks appear'],
          ['`/opt`', 'optional, self-contained software'],
        ),
      ),
    ),
    row(
      sec(
        'Absolute vs Relative Paths',
        table(
          ['', 'Absolute', 'Relative'],
          [
            ['Starts with', '`/` (or `~`)', 'a name, `.` or `..`'],
            ['Means', 'from the root', 'from __where you are__ (the working directory)'],
            ['Example', '`/home/sam/site`', '`site`'],
            ['Same from anywhere?', '__yes__', 'no — depends on `pwd`'],
          ],
        ),
        pairs(['`.`', 'this folder'], ['`..`', 'the folder above'], ['`~`', 'my home folder'], ['`-`', 'where I was before (`cd -`)']),
        code(
          `$ pwd
           /home/sam/projects
           $ cd site          # relative → /home/sam/projects/site
           $ cd ../notes      # up, then into notes
           $ cd /etc          # absolute: works from anywhere`,
          'Moving around',
        ),
      ),
      [
        sec(
          'Everything is a File',
          ul(
            'Linux shows almost everything as a __file__ you can read or write: documents, but also __devices__ (`/dev/sda` is a disk), __processes__ (`/proc/1234/`) and connections.',
            'So the same tools work on all of them: `cat /proc/cpuinfo` prints your CPU’s details.',
            '`/dev/null` swallows whatever you write to it: `command > /dev/null` hides output.',
          ),
          table(['Type', 'Shown by `ls -l` as'], [['regular file', '`-rw-r--r--`'], ['directory', '`drwxr-xr-x`'], ['symbolic link', '`lrwxrwxrwx`'], ['device', '`b…` or `c…`']], { small: true }),
        ),
        sec(
          'Hidden Files',
          ul('Names starting with a dot are __hidden__: `.bashrc`, `.git`, `.env`.', '`ls -a` shows them. They hold settings — and sometimes secrets.'),
        ),
      ],
    ),
    row(
      sec(
        'Mounts',
        ul(
          'To use a disk, USB stick or network drive, Linux __mounts__ it: attaches its files at a folder in the tree (a __mount point__).',
          '`mount` lists mounts; `df -h` shows each one’s size and free space.',
          'Mounts listed in `/etc/fstab` are attached automatically at boot.',
        ),
        code(
          `$ df -h
           Filesystem  Size  Used Avail Use% Mounted on
           /dev/nvme0n1p2  468G  201G  244G  46% /
           /dev/sdb1    29G  4.1G   25G  15% /media/sam/USB`,
          'df -h',
        ),
        box('Windows: each disk has a letter (`C:\\`, `D:\\`). Linux/macOS: one tree, disks mounted into it.'),
      ),
      exam(
        'One tree from `/`; disks are __mounted__ into it, no drive letters.',
        '`/etc` = config, `/var/log` = logs, `/home` = users, `/tmp` = temporary, `/usr/bin` = programs.',
        'Absolute path starts at `/`; relative starts from the working directory.',
        '`.` = here, `..` = up one, `~` = home.',
        '“Everything is a file”: devices in `/dev`, process info in `/proc`.',
      ),
      [1.1, 1],
    ),
    full(sec('In Practice', p('On a server you’ll mostly visit three places: your app’s folder (often under `/home` or `/var/www`), `/etc` to change a service’s settings, and `/var/log` when something broke. Knowing the tree means you can find all three without a map.'))),
  ],
  quote: 'Everything has a place, and every place has a path.',
});
