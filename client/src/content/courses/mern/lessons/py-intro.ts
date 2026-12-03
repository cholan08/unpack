import { code, defineLesson, flow, item, keys, link, stack, table } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

/* ---------- layout: Python on the left, what it prints on the right (or JavaScript beside it) ---------- */
const py = (src: string, hl: number[] = [], o: Partial<NodeSpec> = {}): NodeSpec => ({ ...code(300, 300, src, { file: 'hello.py', lang: 'python', w: 450, hl }), ...o }) as NodeSpec;
const out = (lines: [string, boolean?][], o: Partial<NodeSpec> = {}): NodeSpec =>
  ({
    ...stack(790, 300, 'Output', lines.map(([t, err], i) => item(`o${i}`, t, err ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), { w: 320, h: 240, from: 'top', mono: true, icon: 'terminal', empty: 'nothing printed' }),
    ...o,
  }) as NodeSpec;
const run = (src: string, lines: [string, boolean?][], hl: number[] = []): Scene => ({
  nodes: { py: py(src, hl), out: out(lines) },
  links: [link('py', 'out', { tone: 'warn', label: 'python3 hello.py' })],
  flows: [flow(['py', 'out'], { kind: 'data', label: 'print', every: 4 })],
});
const side = (jsSrc: string, pySrc: string): Scene => ({
  nodes: { js: code(270, 300, jsSrc, { file: 'hello.js', lang: 'js', w: 400 }), py: code(740, 300, pySrc, { file: 'hello.py', lang: 'python', w: 400 }) },
  links: [link('js', 'py', { tone: 'warn', label: 'same idea' })],
});

export default defineLesson({
  goals: [
    { text: 'What Python is used for', step: 1 },
    { text: 'Install it, run a file, use the REPL', step: 2 },
    { text: 'Values, types and None', step: 3 },
    { text: 'Strings and f-strings', step: 4 },
    { text: 'Where Python differs from JavaScript', step: 6 },
  ],
  steps: [
    {
      short: 'Same ideas',
      beat: 'setup',
      title: 'Your second language: the same ideas, new spelling',
      body: [
        'You already know variables, decisions, loops, functions, lists and objects. Python has all of them — just spelled differently: no `let`, no semicolons, no braces. Learning a second language is mostly learning those spellings, which is proof that the ideas were the real thing all along.',
        'Python is the language of **AI, data and automation**: model SDKs, data analysis, notebooks, scripts that tidy files or call APIs. It also runs web backends.',
      ],
      detail: [table(['Used for', 'With'], ['AI apps', 'model SDKs, RAG, agents'], ['Data', 'pandas, NumPy, Jupyter notebooks'], ['Automation', 'scripts, files, APIs'], ['Web backends', 'FastAPI, Django, Flask']), keys('Concepts transfer; spelling changes.', 'Python = AI, data, scripts — and servers.')],
      scene: side(`const name = 'Asha';\nconsole.log(\`Hello, \${name}!\`);`, `name = "Asha"\nprint(f"Hello, {name}!")`),
    },
    {
      short: 'Run it',
      beat: 'technique',
      title: 'Install Python, run a file, try the REPL',
      body: [
        'macOS and Linux usually call it `python3`; on Windows, install from python.org and use `py` (or `python`). Check with `python3 --version`. Save code in a `.py` file and run `python3 hello.py`.',
        'Type `python3` alone for the **REPL**: each line runs as you press Enter. Leave with `exit()` or Ctrl+D (Ctrl+Z then Enter on Windows).',
      ],
      code: { file: 'terminal', lang: 'bash', code: `$ python3 --version\nPython 3.14.2\n$ python3 hello.py\nHello, Asha!\n$ python3\n>>> 7 / 2\n3.5\n>>> exit()`, hl: [3, 5] },
      scene: run(`name = "Asha"\nprint(f"Hello, {name}!")`, [['Hello, Asha!']]),
    },
    {
      short: 'Values',
      beat: 'technique',
      title: 'Variables and types',
      body: [
        'A variable is just a name and `=`: no `let` or `const`. Python’s basic types are `int` (whole numbers), `float` (decimals), `str` (text), `bool` (`True` / `False`, capitalised) and `None` — Python’s single “no value”, where JavaScript has both `null` and `undefined`.',
        '`type(x)` tells you what something is. Names use `snake_case` by convention.',
      ],
      code: { file: 'values.py', lang: 'python', code: `loaves = 12            # int\nprice = 180.50         # float\nbread = "Sourdough"    # str\nin_stock = True        # bool\ndiscount = None        # no value\n\nprint(type(price))     # <class 'float'>`, hl: [4, 5] },
      detail: [table(['JavaScript', 'Python'], ['`let n = 12`', '`n = 12`'], ['`true` / `false`', '`True` / `False`'], ['`null`, `undefined`', '`None`'], ['`typeof x`', '`type(x)`'], ['`camelCase`', '`snake_case`'])],
      scene: run(`loaves = 12\nprice = 180.50\nin_stock = True\nprint(type(price))`, [["<class 'float'>"]], [4]),
    },
    {
      short: 'Strings',
      beat: 'technique',
      title: 'Strings and f-strings',
      body: [
        'Strings use single or double quotes. Put an `f` before the quotes and `{expressions}` inside are filled in — an [[f-string|f-string]], Python’s template literal. Format numbers right there: `{price:.2f}` shows two decimals.',
        'Strings have methods (`.upper()`, `.strip()`, `.replace()`, `.split()`), and `len(s)` gives the length — `len` is a function, not a property.',
      ],
      code: { file: 'strings.py', lang: 'python', code: `bread = "  sourdough "\nprice = 180\n\nprint(bread.strip().title())          # Sourdough\nprint(f"{bread.strip()}: ₹{price:.2f}")  # sourdough: ₹180.00\nprint(len("Rye"))                      # 3`, hl: [5] },
      scene: run(`bread = "sourdough"\nprice = 180\nprint(bread.title())\nprint(f"{bread}: ₹{price:.2f}")`, [['Sourdough'], ['sourdough: ₹180.00']], [4]),
    },
    {
      short: 'Numbers',
      beat: 'technique',
      title: 'Numbers and operators',
      body: [
        'Arithmetic looks familiar, with three differences worth knowing: `/` always gives a float (`7 / 2` is `3.5`), `//` divides and rounds down (`7 // 2` is `3`), and `**` is a power (`2 ** 10`). There’s no `++`: write `count += 1`.',
        'Logic uses words: `and`, `or`, `not`. Compare with `==`; `is` checks “the very same object” and is used mainly for `None`: `if discount is None:`.',
      ],
      code: { file: 'numbers.py', lang: 'python', code: `print(7 / 2)     # 3.5\nprint(7 // 2)    # 3\nprint(7 % 2)     # 1\nprint(2 ** 10)   # 1024\n\nloaves = 3\nloaves += 1      # no ++ in Python\nprint(loaves > 2 and not False)   # True`, hl: [2, 7, 8] },
      scene: run(`print(7 / 2)\nprint(7 // 2)\nprint(2 ** 10)`, [['3.5'], ['3'], ['1024']]),
    },
    {
      short: 'No coercion',
      beat: 'problem',
      title: 'Python won’t guess: "5" + 5',
      body: [
        'In JavaScript, `"5" + 5` quietly becomes `"55"`. Try it in Python and the program stops with a **TypeError**: Python refuses to mix a string and a number without being told how.',
        'That strictness catches real bugs. You convert on purpose: `int("5") + 5` is `10`, `"5" + str(5)` is `"55"`. It matters most with `input()`, which always gives a string.',
      ],
      check: {
        q: 'What does Python do with `print("5" + 5)`?',
        options: ['Prints 55', 'Prints 10', 'TypeError: can only concatenate str (not "int") to str', 'Prints "5"5'],
        answer: 2,
        explain: 'Python doesn’t convert types behind your back. Convert explicitly: `int("5") + 5` → 10, or `"5" + str(5)` → "55".',
      },
      code: { file: 'oops.py', lang: 'python', code: `print("5" + 5)\n# TypeError: can only concatenate str (not "int") to str\n\nprint(int("5") + 5)    # 10\nprint("5" + str(5))    # 55`, err: [1], hl: [4, 5] },
      scene: run(`print("5" + 5)`, [['TypeError: can only concatenate str', true], ['(not "int") to str', true]]),
    },
    {
      short: 'input',
      beat: 'technique',
      title: 'print and input',
      body: [
        '`print` takes several values and puts spaces between them (`sep` and `end` change that). `input("Prompt: ")` waits for the user to type a line and returns it — **always as a string**, so convert numbers with `int()` or `float()`.',
        'Scripts that ask a few questions and print an answer are the quickest useful Python programs.',
      ],
      code: { file: 'order.py', lang: 'python', code: `name = input("Your name: ")\nloaves = int(input("How many loaves? "))\ntotal = loaves * 180\nprint("Thanks", name, "- total:", total)`, hl: [2] },
      scene: run(`name = input("Your name: ")\nloaves = int(input("Loaves? "))\nprint("Total:", loaves * 180)`, [['Your name: Ravi'], ['Loaves? 2'], ['Total: 360']], [2]),
    },
    {
      short: 'What transfers',
      beat: 'insight',
      title: 'JavaScript → Python, at a glance',
      body: [
        'Most of what you know carries straight across. The rest is spelling — and one big difference: Python uses **indentation** instead of braces to group code, which the next lesson is about.',
        'Keep this table handy for the first week; after that you won’t need it.',
      ],
      detail: [table(['JavaScript', 'Python'], ['`console.log(x)`', '`print(x)`'], ['`` `Hi ${n}` ``', '`f"Hi {n}"`'], ['`&&`, `||`, `!`', '`and`, `or`, `not`'], ['`if (x) { … }`', '`if x:` + indented block'], ['`[1, 2]` array', '`[1, 2]` list'], ['`{ a: 1 }` object', '`{"a": 1}` dict'], ['`function f(a) {}`', '`def f(a):`'], ['`// comment`', '`# comment`']), keys('Same concepts; new spelling; indentation is syntax.')],
      scene: side(`if (loaves > 2) {\n  console.log('big order');\n}`, `if loaves > 2:\n    print("big order")`),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Run your first Python script',
      body: [
        'Install Python, then make `hello.py` that asks for a name and a number of loaves, and prints a greeting and the total with an f-string. Run it with `python3 hello.py`. Then open the REPL and check `7 / 2`, `7 // 2` and `"5" + 5` yourself.',
        'There’s no Python runner in the Playground yet, so these lessons are practised on your own computer.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: paste a small JavaScript function you wrote and ask for the Python version, line by line. Then run both — AI translations sometimes keep JavaScript habits (like `++` or `null`) that Python rejects.' },
      code: { file: 'hello.py', lang: 'python', code: `name = input("Your name: ")\nloaves = int(input("How many loaves? "))\nprint(f"Hello, {name}! That's ₹{loaves * 180}.")`, hl: [3] },
      scene: run(`name = input("Your name: ")\nloaves = int(input("Loaves? "))\nprint(f"Hi {name}: ₹{loaves * 180}")`, [['Your name: Mira'], ['Loaves? 3'], ['Hi Mira: ₹540']]),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Meet Python',
      body: [
        '{warn:Python} is the same ideas in new spelling: `name = value`, `True`/`False`/`None`, `print()`, `and`/`or`/`not`, `#` comments. Run files with `python3 file.py`; try lines in the REPL.',
        'f-strings fill in `{values}`; `/` gives floats, `//` rounds down, `**` is power, no `++`. Python never mixes types for you — convert with `int()`, `float()`, `str()`, especially after `input()`.',
      ],
      scene: side(`const name = 'Asha';\nconsole.log(\`Hello, \${name}!\`);`, `name = "Asha"\nprint(f"Hello, {name}!")`),
    },
  ],
});
