import { box, callout, chip, code, db, defineLesson, flow, item, keys, link, stack, table } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the project folder on the left, PyPI on the right ---------- */
type Line = [string, boolean?];
const term = (lines: Line[], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...stack(270, 300, 'Terminal', lines.map(([t, e], i) => item(`t${i}`, t, e ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), { w: 420, h: 270, from: 'top', mono: true, icon: 'terminal', empty: 'type a command…' }),
    ...o,
  }) as NodeSpec;
const pypi = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...db(810, 300, 'PyPI', { items: ['requests', 'httpx', 'fastapi', 'pandas'], tone: 'warn', w: 200 }), ...o }) as NodeSpec;
const venv = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(800, 300, '.venv/', { sub: 'this project’s own packages', icon: 'boxes', tone: 'ok', w: 320 }), ...o }) as NodeSpec;

export default defineLesson({
  goals: [
    { text: 'import modules — yours and the standard library', step: 1 },
    { text: 'Install packages with pip', step: 3 },
    { text: 'Why virtual environments', step: 4 },
    { text: 'Read and write files and JSON', step: 7 },
    { text: 'A script you can run from the terminal', step: 8 },
  ],
  steps: [
    {
      short: 'import',
      beat: 'setup',
      title: 'import: code from other files',
      body: [
        'Every `.py` file is a **module**. `import prices` runs `prices.py` once and gives you its names as `prices.total`; `from prices import total` brings in just one. Your own files and the libraries you install are imported the same way.',
        'A file can tell whether it’s being run directly or imported: code under `if __name__ == "__main__":` runs only when you run the file itself.',
      ],
      code: { file: 'main.py', lang: 'python', code: `# prices.py\ndef total(loaves, price=180):\n    return loaves * price\n\n# main.py\nfrom prices import total\n\nif __name__ == "__main__":\n    print(total(3))     # 540`, hl: [6, 8] },
      detail: [table(['JavaScript', 'Python'], ['`import { total } from \'./prices.js\'`', '`from prices import total`'], ['`import * as prices from …`', '`import prices`'], ['`export function total`', '(every top-level name is importable)']), keys('Every file is a module; `if __name__ == "__main__":` guards the script part.')],
      scene: {
        nodes: { a: code(260, 300, `def total(loaves, price=180):\n    return loaves * price`, { file: 'prices.py', lang: 'python', w: 380 }), b: code(740, 300, `from prices import total\nprint(total(3))   # 540`, { file: 'main.py', lang: 'python', w: 360 }) },
        links: [link('b', 'a', { tone: 'warn', label: 'import' })],
      },
    },
    {
      short: 'stdlib',
      beat: 'technique',
      title: 'Batteries included: the standard library',
      body: [
        'Python ships with a large **standard library** — no install needed. A few you’ll use constantly: `json`, `pathlib` (paths and files), `datetime`, `csv`, `random`, `os` and `sys`, `re` (regular expressions), `urllib` and `http.server`.',
        'Before installing a package, check whether the standard library already does it.',
      ],
      code: { file: 'stdlib.py', lang: 'python', code: `from datetime import date, timedelta\nfrom pathlib import Path\nimport random\n\nprint(date.today() + timedelta(days=1))   # tomorrow\nprint(Path("orders.csv").exists())\nprint(random.choice(["Rye", "Seeded"]))`, hl: [1, 2] },
      scene: {
        nodes: { std: box(500, 300, 'standard library', { sub: 'json · pathlib · datetime · csv · re', icon: 'book', tone: 'warn', w: 360 }), you: chip(160, 300, 'import json', { tone: 'neutral' }) },
        links: [link('you', 'std', { tone: 'warn' })],
      },
    },
    {
      short: 'pip',
      beat: 'technique',
      title: 'pip installs packages from PyPI',
      body: [
        '**PyPI** (the Python Package Index) is Python’s npm registry, and [[pip|pip]] is its npm. `pip install requests` downloads a package; `pip list` shows what’s installed; `pip uninstall` removes it.',
        'The same caution applies as with npm: check a package’s name, popularity and maintenance on pypi.org before installing — typo-named malware exists here too.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ pip install httpx\nSuccessfully installed httpx-0.28.1 …\n$ pip list\n$ pip uninstall httpx`, hl: [1] },
      scene: { nodes: { term: term([['$ pip install httpx'], ['Successfully installed httpx …']]), reg: pypi() }, links: [link('reg', 'term', { tone: 'warn' })], flows: [flow(['reg', 'term'], { kind: 'data', label: 'httpx', every: 3.8 })] },
    },
    {
      short: 'Global',
      beat: 'problem',
      title: '“externally-managed-environment”',
      body: [
        'On a recent Mac (Homebrew Python) or Linux, `pip install requests` stops with **error: externally-managed-environment**. Your system’s Python belongs to the operating system, and installing into it could break tools that depend on it.',
        'Even where it works, installing everything globally means project A needs version 1 of a library, project B version 2, and they fight.',
      ],
      check: {
        q: 'On a modern Linux, `pip install requests` fails with “externally-managed-environment”. What’s the right fix?',
        options: ['Add sudo and run it again', 'Create a virtual environment for the project and install into that', 'Delete the system Python', 'Use --break-system-packages every time'],
        answer: 1,
        explain: 'The error is protecting your system’s Python. A virtual environment gives each project its own private set of packages — the standard way to work in Python. sudo or --break-system-packages can break system tools.',
      },
      scene: { nodes: { term: term([['$ pip install requests'], ['error: externally-managed-environment', true]]), reg: box(810, 300, 'system Python', { sub: 'belongs to the OS', icon: 'cpu', tone: 'danger', w: 240, state: 'error' }) }, links: [link('term', 'reg', { tone: 'danger', state: 'error' })] },
    },
    {
      short: 'venv',
      beat: 'solution',
      title: 'A virtual environment per project',
      body: [
        'A [[virtual-environment|virtual environment]] is a folder (`.venv`) with its own Python and its own packages, used only by this project. Create it once, **activate** it in each new terminal (the prompt shows `(.venv)`), and `pip install` goes there.',
        'Add `.venv/` to `.gitignore` — like `node_modules/`, it’s rebuilt, never committed. VS Code notices `.venv` and offers to use it.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ python3 -m venv .venv\n$ source .venv/bin/activate        # macOS / Linux\n> .venv\\Scripts\\activate            # Windows\n(.venv) $ pip install httpx\n(.venv) $ deactivate`, hl: [1, 2, 4] },
      scene: { nodes: { term: term([['$ python3 -m venv .venv'], ['$ source .venv/bin/activate'], ['(.venv) $ pip install httpx']]), reg: venv({ state: 'ok' }) }, links: [link('term', 'reg', { tone: 'ok' })], flows: [flow(['term', 'reg'], { kind: 'data', label: 'httpx → .venv', every: 3.8 })] },
    },
    {
      short: 'Dependencies',
      beat: 'technique',
      title: 'Write down what the project needs',
      body: [
        'Others need to install the same packages. The classic way: `pip freeze > requirements.txt`, then `pip install -r requirements.txt` on another machine. Newer projects list dependencies in `pyproject.toml` instead.',
        '**uv** is a newer, much faster tool that does all of it in one — creating the venv, installing, locking versions (like `package-lock.json`) and running: `uv init`, `uv add httpx`, `uv run main.py`. Many teams now use it.',
      ],
      code: { file: 'terminal', lang: 'bash', code: `# classic\n(.venv) $ pip freeze > requirements.txt\n$ pip install -r requirements.txt\n\n# uv\n$ uv init bakery && cd bakery\n$ uv add httpx            # adds to pyproject.toml + uv.lock\n$ uv run main.py`, hl: [2, 7, 8] },
      detail: [table(['Node', 'Python (pip)', 'Python (uv)'], ['`package.json`', '`requirements.txt` / `pyproject.toml`', '`pyproject.toml`'], ['`node_modules/`', '`.venv/`', '`.venv/`'], ['`package-lock.json`', '(pinned in requirements.txt)', '`uv.lock`'], ['`npm install x`', '`pip install x`', '`uv add x`'], ['`npm run dev`', '`python main.py`', '`uv run main.py`']), keys('Record dependencies in a file; commit it; never commit `.venv/`.')],
      scene: { nodes: { term: term([['$ uv add httpx'], ['Resolved 7 packages'], ['$ uv run main.py']]), reg: venv({ sub: 'pyproject.toml + uv.lock', state: 'ok' }) }, links: [link('term', 'reg', { tone: 'ok' })] },
    },
    {
      short: 'Files',
      beat: 'technique',
      title: 'Read and write files — with with',
      body: [
        '`with open("notes.txt") as f:` opens a file and **closes it automatically** when the block ends, even if an error happens. Read everything with `f.read()`, or loop over `f` line by line. Open with `"w"` to write (replacing the file) or `"a"` to append.',
        'For JSON, `json.load(f)` and `json.dump(data, f)`. `pathlib.Path` makes paths that work on every OS, plus shortcuts like `Path("x.txt").read_text()`.',
      ],
      code: { file: 'notes.py', lang: 'python', code: `import json\nfrom pathlib import Path\n\npath = Path("orders.json")\norders = json.loads(path.read_text()) if path.exists() else []\norders.append({"name": "Ravi", "loaves": 2})\n\nwith open(path, "w", encoding="utf-8") as f:\n    json.dump(orders, f, indent=2)`, hl: [5, 8, 9] },
      detail: [table(['Mode', 'Means'], ['`"r"` (default)', 'read'], ['`"w"`', 'write — replaces the file'], ['`"a"`', 'append to the end']), callout('tip', 'Pass `encoding="utf-8"` when opening text files — otherwise Windows may use a different encoding and break letters like ₹ or é.'), keys('`with open(...)` closes files for you.')],
      scene: { nodes: { code: code(300, 300, `with open("orders.json", "w") as f:\n    json.dump(orders, f)`, { file: 'notes.py', lang: 'python', w: 440 }), file: chip(800, 300, 'orders.json', { tone: 'ok', icon: 'file', state: 'active' }) }, links: [link('code', 'file', { tone: 'ok' })], flows: [flow(['code', 'file'], { kind: 'data', label: 'json.dump', every: 3.8 })] },
    },
    {
      short: 'A script',
      beat: 'technique',
      title: 'A script you can run with arguments',
      body: [
        'Python is excellent for small command-line tools: tidy a folder, rename files, call an API, turn a CSV into JSON. `sys.argv` holds the arguments (like `process.argv`), and the standard `argparse` module builds a proper interface with `--help` for free.',
      ],
      code: { file: 'add_order.py', lang: 'python', code: `import argparse\n\nparser = argparse.ArgumentParser(description="Add an order")\nparser.add_argument("name")\nparser.add_argument("--loaves", type=int, default=1)\nargs = parser.parse_args()\n\nprint(f"{args.name}: {args.loaves} loaves")\n# $ python3 add_order.py Ravi --loaves 2\n# Ravi: 2 loaves`, hl: [4, 5, 6] },
      scene: { nodes: { term: term([['$ python3 add_order.py Ravi --loaves 2'], ['Ravi: 2 loaves'], ['$ python3 add_order.py --help'], ['usage: add_order.py [-h] …']]), reg: venv() }, links: [link('term', 'reg', { style: 'dashed', arrow: false })] },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'A real little tool',
      body: [
        'In a new folder: make a virtual environment, activate it, and write `add_order.py` that takes a name and `--loaves`, appends the order to `orders.json` (creating it if needed) and prints all orders. Add a `.gitignore` with `.venv/`. Then try `uv` for the same project and compare.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for a script, then check it uses `with open(...)`, `encoding="utf-8"`, and a virtual environment for any package it installs. AI often skips the venv and suggests `sudo pip install`.' },
      scene: { nodes: { term: term([['$ python3 -m venv .venv'], ['$ source .venv/bin/activate'], ['(.venv) $ python3 add_order.py Mira --loaves 3'], ['Mira: 3 loaves']]), reg: venv({ state: 'ok' }) }, links: [link('term', 'reg', { tone: 'ok' })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Modules, packages and files',
      body: [
        'Every file is a module: `import x` / `from x import y`, with `if __name__ == "__main__":` for script code. The {warn:standard library} covers JSON, paths, dates and more. {warn:pip} installs from PyPI — always inside a {ok:virtual environment} (`python3 -m venv .venv`), recorded in `requirements.txt` or `pyproject.toml`; `uv` does it all, faster.',
        '`with open(..., encoding="utf-8")` reads and writes files safely; `json.load`/`dump` for JSON; `argparse` turns a script into a tool.',
      ],
      scene: { nodes: { term: term([['$ uv add httpx'], ['$ uv run main.py']]), reg: pypi() }, links: [link('reg', 'term', { tone: 'warn' })] },
    },
  ],
});
