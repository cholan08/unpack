import { code, defineLesson, flow, item, keys, link, stack, table } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

const py = (src: string, hl: number[] = [], err: number[] = [], file = 'orders.py'): NodeSpec => code(300, 300, src, { file, lang: 'python', w: 460, hl, err });
const out = (lines: [string, boolean?][]): NodeSpec =>
  stack(800, 300, 'Output', lines.map(([t, e], i) => item(`o${i}`, t, e ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), { w: 300, h: 250, from: 'top', mono: true, icon: 'terminal', empty: 'nothing printed' });
const run = (src: string, lines: [string, boolean?][], hl: number[] = [], err: number[] = []): Scene => ({
  nodes: { py: py(src, hl, err), out: out(lines) },
  links: [link('py', 'out', { tone: 'warn', label: 'run' })],
  flows: [flow(['py', 'out'], { kind: 'data', label: 'print', every: 4 })],
});

export default defineLesson({
  goals: [
    { text: 'Indentation is the syntax', step: 1 },
    { text: 'if, elif and else', step: 3 },
    { text: 'for loops and range()', step: 4 },
    { text: 'Functions with def', step: 6 },
    { text: 'Handle errors with try / except', step: 8 },
  ],
  steps: [
    {
      short: 'Indentation',
      beat: 'setup',
      title: 'No braces: indentation is the syntax',
      body: [
        'Where JavaScript groups code with `{ }`, Python uses a **colon and indentation**. The line ending in `:` opens a block; every line indented under it (4 spaces by convention) belongs to the block; the first line back at the old indentation ends it.',
        'Indentation isn’t just style here — it decides what the program does.',
      ],
      code: { file: 'orders.py', lang: 'python', code: `loaves = 5\n\nif loaves > 3:\n    print("Big order")      # inside the if\n    print("Free delivery")  # inside the if\nprint("Thanks!")            # after the if, always runs`, hl: [3, 4, 5] },
      scene: run(`loaves = 5\nif loaves > 3:\n    print("Big order")\n    print("Free delivery")\nprint("Thanks!")`, [['Big order'], ['Free delivery'], ['Thanks!']], [3, 4]),
    },
    {
      short: 'Which runs?',
      beat: 'problem',
      title: 'One indent decides what runs',
      body: [
        'Move one line left and it leaves the block. With `score = 10`, the `if` is false — so only the lines *outside* the block run. Mix tabs and spaces, or indent a line that has no block above it, and Python refuses to run at all with an **IndentationError**.',
        'Let your editor handle it: in VS Code, Python files indent with 4 spaces automatically.',
      ],
      check: {
        q: '`score = 10`, then `if score > 50:` with an indented `print("pass")`, then an unindented `print("done")`. What is printed?',
        options: ['pass, then done', 'done only — the if is false, and print("done") is outside it', 'pass only', 'Nothing: IndentationError'],
        answer: 1,
        explain: 'Only the indented line belongs to the if. 10 > 50 is false, so it’s skipped; print("done") is back at the outer level, so it always runs.',
      },
      code: { file: 'grade.py', lang: 'python', code: `score = 10\nif score > 50:\n    print("pass")\nprint("done")`, hl: [3, 4] },
      scene: run(`score = 10\nif score > 50:\n    print("pass")\nprint("done")`, [['done']], [4]),
    },
    {
      short: 'if / elif',
      beat: 'technique',
      title: 'if, elif and else',
      body: [
        '`elif` is Python’s `else if`. Conditions need no parentheses. Empty things are falsy — `0`, `""`, `[]`, `{}`, `None` — so `if orders:` means “if there are any orders”.',
        'A one-line choice: `label = "big" if loaves > 3 else "small"` (Python’s version of the ternary).',
      ],
      code: { file: 'orders.py', lang: 'python', code: `if loaves == 0:\n    print("Nothing ordered")\nelif loaves <= 3:\n    print("Small order")\nelse:\n    print("Big order")\n\nlabel = "big" if loaves > 3 else "small"`, hl: [3, 5, 8] },
      detail: [table(['JavaScript', 'Python'], ['`else if (x) {`', '`elif x:`'], ['`a ? b : c`', '`b if a else c`'], ['`===`', '`==`'], ['`x === null`', '`x is None`']), keys('`elif`, no parentheses, colon, indent.')],
      scene: run(`loaves = 2\nif loaves == 0:\n    print("Nothing")\nelif loaves <= 3:\n    print("Small order")\nelse:\n    print("Big order")`, [['Small order']], [4, 5]),
    },
    {
      short: 'for',
      beat: 'technique',
      title: 'for loops walk through things',
      body: [
        'Python’s `for` goes straight through the items of a list, a string, a dict — no index needed: `for bread in breads:`. When you do want numbers, `range(5)` gives 0 to 4 (the end is **excluded**), `range(1, 6)` gives 1 to 5.',
        '`enumerate(breads)` gives each item with its position: `for i, bread in enumerate(breads, start=1):`.',
      ],
      code: { file: 'menu.py', lang: 'python', code: `breads = ["Sourdough", "Rye", "Seeded"]\n\nfor bread in breads:\n    print(bread)\n\nfor i, bread in enumerate(breads, start=1):\n    print(f"{i}. {bread}")\n\nfor n in range(3):      # 0, 1, 2\n    print(n)`, hl: [3, 6, 9] },
      scene: run(`breads = ["Sourdough", "Rye", "Seeded"]\nfor i, b in enumerate(breads, start=1):\n    print(f"{i}. {b}")`, [['1. Sourdough'], ['2. Rye'], ['3. Seeded']], [2]),
    },
    {
      short: 'while',
      beat: 'technique',
      title: 'while, break and continue',
      body: [
        '`while condition:` repeats as long as the condition is true — make sure something inside changes it, or it never ends (Ctrl+C stops a stuck script). `break` leaves the loop; `continue` skips to the next round.',
        'Most loops over data are `for` loops; `while` is for “keep going until…”.',
      ],
      code: { file: 'stock.py', lang: 'python', code: `stock = 3\nwhile stock > 0:\n    print("Sold one, left:", stock - 1)\n    stock -= 1\n\nfor bread in breads:\n    if bread == "Rye":\n        continue      # skip rye\n    print(bread)`, hl: [2, 4, 8] },
      scene: run(`stock = 3\nwhile stock > 0:\n    stock -= 1\n    print("left:", stock)`, [['left: 2'], ['left: 1'], ['left: 0']], [2, 3]),
    },
    {
      short: 'def',
      beat: 'technique',
      title: 'Functions with def',
      body: [
        '`def name(params):` defines a function; its body is indented; `return` sends back a value (with no `return`, it gives `None`). Parameters can have defaults, and callers can name arguments: `total(2, price=160)` — clearer than a row of bare numbers.',
        'A function can return several values at once as a tuple, unpacked on the other side.',
      ],
      code: { file: 'prices.py', lang: 'python', code: `def total(loaves, price=180, delivery=False):\n    cost = loaves * price\n    if delivery:\n        cost += 50\n    return cost\n\nprint(total(2))                         # 360\nprint(total(2, price=160, delivery=True))  # 370\n\ndef min_max(nums):\n    return min(nums), max(nums)\n\nlow, high = min_max([3, 9, 4])          # 3, 9`, hl: [1, 5, 8, 11, 13] },
      detail: [table(['JavaScript', 'Python'], ['`function f(a, b = 1) {}`', '`def f(a, b=1):`'], ['`(a) => a * 2`', '`lambda a: a * 2`'], ['`return [a, b]`', '`return a, b`'], ['(no named args)', '`f(2, price=160)`']), keys('`def`, colon, indent, `return`.', 'Named arguments make calls readable.')],
      scene: run(`def total(loaves, price=180):\n    return loaves * price\n\nprint(total(2))\nprint(total(2, price=160))`, [['360'], ['320']], [1, 2]),
    },
    {
      short: 'Formatting',
      beat: 'technique',
      title: 'f-strings that format numbers',
      body: [
        'Inside an f-string, a colon after the value formats it: `{price:.2f}` for two decimals, `{n:,}` for thousands separators, `{name:<10}` to pad text into columns. Handy for receipts, reports and tables printed in a terminal.',
      ],
      code: { file: 'receipt.py', lang: 'python', code: `items = [("Sourdough", 2, 180), ("Rye", 1, 160)]\nfor name, qty, price in items:\n    print(f"{name:<10} x{qty}  ₹{qty * price:>7,.2f}")\n# Sourdough  x2  ₹ 360.00\n# Rye        x1  ₹ 160.00`, hl: [3] },
      scene: run(`items = [("Sourdough", 2, 180), ("Rye", 1, 160)]\nfor name, qty, price in items:\n    print(f"{name:<10} x{qty} {qty*price:>7.2f}")`, [['Sourdough  x2  360.00'], ['Rye        x1  160.00']], [3]),
    },
    {
      short: 'try / except',
      beat: 'technique',
      title: 'Errors: try and except',
      body: [
        'Python raises **exceptions** when something goes wrong: `int("abc")` raises `ValueError`, a missing dict key raises `KeyError`, opening a missing file raises `FileNotFoundError`. `try:` / `except SomeError:` catches the ones you can handle; `raise` throws your own.',
        'Catch the **specific** error you expect. A bare `except:` hides every bug, including typos.',
      ],
      code: { file: 'order.py', lang: 'python', code: `text = input("Loaves: ")\ntry:\n    loaves = int(text)\nexcept ValueError:\n    print("Please type a number")\nelse:\n    if loaves < 0:\n        raise ValueError("loaves can't be negative")\n    print("Total:", loaves * 180)`, hl: [2, 4, 8] },
      detail: [table(['JavaScript', 'Python'], ['`try { } catch (e) { }`', '`try:` … `except ValueError as e:`'], ['`finally`', '`finally:`'], ['`throw new Error(…)`', '`raise ValueError(…)`']), keys('Catch specific exceptions; never a bare `except:`.')],
      scene: run(`try:\n    loaves = int("abc")\nexcept ValueError:\n    print("Please type a number")`, [['Please type a number']], [3]),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Write a small order calculator',
      body: [
        'Write `orders.py`: a `total(loaves, price=180, delivery=False)` function; a loop over a list of `(name, loaves)` orders that prints each customer’s total with an f-string; “Big order” for more than 3 loaves using `if/elif/else`; and a `try/except ValueError` around reading a number with `input()`.',
        'Run it with `python3 orders.py` and break it on purpose: indent a line wrongly and read the IndentationError.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask it to review your script “as a Python reviewer — what isn’t idiomatic?”. Expect notes like using `enumerate`, f-strings and specific exceptions; check each suggestion runs.' },
      scene: run(`orders = [("Ravi", 2), ("Mira", 5)]\nfor name, n in orders:\n    size = "Big" if n > 3 else "Small"\n    print(f"{name}: {size}, ₹{n * 180}")`, [['Ravi: Small, ₹360'], ['Mira: Big, ₹900']], [3]),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Decisions, loops and functions',
      body: [
        'A colon opens a block; {warn:indentation} decides what’s inside it. `if`/`elif`/`else` with no parentheses; empty things are falsy; `b if a else c` for one-liners.',
        '`for item in things:` walks through anything; `range()` excludes its end; `enumerate` adds positions; `while` with `break`/`continue`. `def f(a, b=1):` with `return`, named arguments and tuple returns. Catch specific exceptions with `try`/`except`; `raise` your own.',
      ],
      scene: run(`def total(loaves, price=180):\n    return loaves * price\n\nfor n in range(1, 4):\n    print(n, total(n))`, [['1 180'], ['2 360'], ['3 540']]),
    },
  ],
});
