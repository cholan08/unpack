import { code, defineLesson, doc, field, flow, item, keys, link, stack, table } from '@/content/dsl';
import type { NodeSpec, Scene } from '@/engine/types';

const py = (src: string, hl: number[] = [], err: number[] = []): NodeSpec => code(300, 300, src, { file: 'bakery.py', lang: 'python', w: 470, hl, err });
const out = (lines: [string, boolean?][]): NodeSpec =>
  stack(810, 300, 'Output', lines.map(([t, e], i) => item(`o${i}`, t, e ? { tone: 'danger', state: 'error' } : { tone: 'neutral' })), { w: 300, h: 250, from: 'top', mono: true, icon: 'terminal', empty: 'nothing printed' });
const run = (src: string, lines: [string, boolean?][], hl: number[] = [], err: number[] = []): Scene => ({
  nodes: { py: py(src, hl, err), out: out(lines) },
  links: [link('py', 'out', { tone: 'warn', label: 'run' })],
  flows: [flow(['py', 'out'], { kind: 'data', label: 'print', every: 4 })],
});

export default defineLesson({
  goals: [
    { text: 'Lists: index, slice, change', step: 2 },
    { text: 'Two names, one list', step: 3 },
    { text: 'Dictionaries and .get()', step: 4 },
    { text: 'Tuples and sets', step: 5 },
    { text: 'Comprehensions', step: 6 },
  ],
  steps: [
    {
      short: 'Four types',
      beat: 'setup',
      title: 'Python’s everyday data',
      body: [
        'Four built-in collections do almost everything: a **list** (`[…]`, ordered, changeable — JavaScript’s array), a **dict** (`{"key": value}` — JavaScript’s object or `Map`), a **tuple** (`(…)`, ordered, can’t change) and a **set** (`{…}`, unique items, no order).',
        'JSON maps straight onto them: a JSON array becomes a list, a JSON object a dict.',
      ],
      detail: [table(['Type', 'Looks like', 'Like in JS', 'Change it?'], ['list', '`["Rye", "Seeded"]`', 'array', 'yes'], ['dict', '`{"name": "Rye", "price": 160}`', 'object / Map', 'yes'], ['tuple', '`("Rye", 160)`', '(a frozen array)', 'no'], ['set', '`{"bread", "pastry"}`', 'Set', 'yes (unique items)']), keys('list = array, dict = object; tuple = fixed; set = unique.')],
      scene: {
        nodes: {
          l: doc(270, 170, 'list', [field('[0]', '"Sourdough"'), field('[1]', '"Rye"')], { w: 260 }),
          d: doc(730, 170, 'dict', [field('"name"', '"Rye"'), field('"price"', '160')], { w: 260 }),
          t: doc(270, 430, 'tuple', [field('', '("Rye", 160)')], { w: 260 }),
          s: doc(730, 430, 'set', [field('', '{"bread", "pastry"}')], { w: 260 }),
        },
      },
    },
    {
      short: 'Lists',
      beat: 'technique',
      title: 'Lists: index, slice, change',
      body: [
        'Index from 0, and from the end with negatives: `breads[-1]` is the last item. **Slices** take a piece: `breads[1:3]` is items 1 and 2 (the end is excluded), `breads[:2]` the first two. Change a list with `.append()`, `.insert()`, `.remove()`, `.pop()`; check membership with `in`.',
        '`len(breads)` is the length. `sorted(breads)` returns a new sorted list; `breads.sort()` sorts in place.',
      ],
      code: { file: 'bakery.py', lang: 'python', code: `breads = ["Sourdough", "Rye", "Seeded", "Baguette"]\nprint(breads[0], breads[-1])   # Sourdough Baguette\nprint(breads[1:3])             # ['Rye', 'Seeded']\nbreads.append("Brioche")\nprint("Rye" in breads)         # True\nprint(len(breads))             # 5`, hl: [2, 3, 5] },
      scene: run(`breads = ["Sourdough", "Rye", "Seeded"]\nprint(breads[-1])\nprint(breads[0:2])\nbreads.append("Brioche")\nprint(len(breads))`, [['Seeded'], ["['Sourdough', 'Rye']"], ['4']], [2, 3]),
    },
    {
      short: 'Same list',
      beat: 'problem',
      title: 'Two names, one list',
      body: [
        '`today = ["Rye"]`, then `tomorrow = today`, then `tomorrow.append("Seeded")` — and `today` has changed too. Exactly like JavaScript: assignment doesn’t copy a list or dict; both names point at the **same** object.',
        'Copy on purpose: `tomorrow = today.copy()` (or `list(today)`, or `today[:]`). For lists of lists, `copy.deepcopy()`.',
      ],
      check: {
        q: '`today = ["Rye"]`; `tomorrow = today`; `tomorrow.append("Seeded")`. What is `today` now?',
        options: ['["Rye"]', '["Rye", "Seeded"] — both names share one list', '["Seeded"]', 'An error'],
        answer: 1,
        explain: '`tomorrow = today` copies the reference, not the list. Use `today.copy()` when you need an independent list.',
      },
      code: { file: 'bakery.py', lang: 'python', code: `today = ["Rye"]\ntomorrow = today          # same list!\ntomorrow.append("Seeded")\nprint(today)              # ['Rye', 'Seeded']\n\ntomorrow = today.copy()   # an independent copy`, err: [2], hl: [6] },
      scene: run(`today = ["Rye"]\ntomorrow = today\ntomorrow.append("Seeded")\nprint(today)`, [["['Rye', 'Seeded']"]], [2], [4]),
    },
    {
      short: 'Dicts',
      beat: 'technique',
      title: 'Dictionaries: values by key',
      body: [
        'A dict maps keys to values. Read with `d["price"]` — a missing key raises `KeyError` — or safely with `d.get("price", 0)`, which returns the default instead. Add or change with `d["stock"] = 4`; remove with `del` or `.pop()`.',
        'Loop over `.items()` to get key and value together. Keys must be quoted strings (or numbers); there’s no `d.price` dot syntax.',
      ],
      code: { file: 'bakery.py', lang: 'python', code: `rye = {"name": "Rye", "price": 160}\nprint(rye["name"])             # Rye\nprint(rye.get("stock", 0))     # 0 — no KeyError\nrye["stock"] = 4\n\nfor key, value in rye.items():\n    print(key, "=", value)`, hl: [3, 6] },
      detail: [table(['JavaScript', 'Python'], ['`obj.price`', '`d["price"]`'], ['`obj.stock ?? 0`', '`d.get("stock", 0)`'], ['`Object.entries(obj)`', '`d.items()`'], ['`"k" in obj`', '`"k" in d`']), keys('`d[key]` raises if missing; `d.get(key, default)` doesn’t.')],
      scene: run(`rye = {"name": "Rye", "price": 160}\nprint(rye["name"])\nprint(rye.get("stock", 0))\nprint(rye["stock"])`, [['Rye'], ['0'], ["KeyError: 'stock'", true]], [3], [4]),
    },
    {
      short: 'Tuples, sets',
      beat: 'technique',
      title: 'Tuples and sets',
      body: [
        'A **tuple** is a fixed group of values — a row, a coordinate, a function returning two things. You can’t change it, and you’ll mostly **unpack** it: `name, price = ("Rye", 160)`.',
        'A **set** holds each value once, with very fast `in` checks: turn a list into a set to drop duplicates, or use `&` (in both) and `|` (in either) to compare groups.',
      ],
      code: { file: 'bakery.py', lang: 'python', code: `item = ("Rye", 160)\nname, price = item               # unpacking\n\ntags = ["bread", "rye", "bread", "vegan"]\nunique = set(tags)               # {'bread', 'rye', 'vegan'}\nprint("vegan" in unique)         # True — fast lookup\nprint({"a", "b"} & {"b", "c"})   # {'b'}`, hl: [2, 5] },
      scene: run(`name, price = ("Rye", 160)\nprint(name, price)\ntags = ["bread", "rye", "bread"]\nprint(len(set(tags)))`, [['Rye 160'], ['2']], [1, 4]),
    },
    {
      short: 'Comprehensions',
      beat: 'technique',
      title: 'Comprehensions: build a list in one line',
      body: [
        'A [[comprehension|list comprehension]] makes a new list from an old one: `[expression for item in items if condition]`. It does the work of JavaScript’s `map` and `filter` together, and reads almost like English.',
        'There are dict comprehensions too: `{b["name"]: b["price"] for b in breads}`. Keep them short — past one `if`, a normal loop is clearer.',
      ],
      code: { file: 'bakery.py', lang: 'python', code: `prices = [180, 160, 90, 200]\n\ncheap = [p for p in prices if p < 150]          # [90]\nwith_tax = [round(p * 1.05) for p in prices]    # [189, 168, 94, 210]\n\nbreads = [{"name": "Rye", "price": 160}, {"name": "Seeded", "price": 200}]\nprice_of = {b["name"]: b["price"] for b in breads}\n# {'Rye': 160, 'Seeded': 200}`, hl: [3, 4, 7] },
      detail: [table(['JavaScript', 'Python'], ['`xs.map(x => x * 2)`', '`[x * 2 for x in xs]`'], ['`xs.filter(x => x > 0)`', '`[x for x in xs if x > 0]`'], ['`Object.fromEntries(…)`', '`{k: v for …}`']), keys('`[expr for x in xs if cond]` = map + filter.')],
      scene: run(`prices = [180, 160, 90, 200]\nprint([p for p in prices if p < 170])\nprint([p * 2 for p in prices])`, [['[160, 90]'], ['[360, 320, 180, 400]']], [2, 3]),
    },
    {
      short: 'Built-ins',
      beat: 'technique',
      title: 'Built-ins that save loops',
      body: [
        'Many loops you’d write in JavaScript are one built-in call in Python: `sum(prices)`, `min()`, `max()`, `sorted(breads, key=lambda b: b["price"])`, `any(p > 190 for p in prices)`, `all(...)`, and `zip(names, prices)` to walk two lists side by side.',
        '`lambda` is a tiny anonymous function — Python’s short arrow function — mostly used as a `key=` for sorting.',
      ],
      code: { file: 'bakery.py', lang: 'python', code: `prices = [180, 160, 90, 200]\nprint(sum(prices), max(prices))          # 630 200\nprint(any(p > 190 for p in prices))     # True\n\nnames = ["Sourdough", "Rye", "Bun", "Seeded"]\nfor name, price in zip(names, prices):\n    print(name, price)\n\ncheapest = sorted(breads, key=lambda b: b["price"])[0]`, hl: [2, 6, 9] },
      scene: run(`prices = [180, 160, 90, 200]\nprint(sum(prices), max(prices))\nprint(sorted(prices, reverse=True))`, [['630 200'], ['[200, 180, 160, 90]']], [2, 3]),
    },
    {
      short: 'JSON',
      beat: 'insight',
      title: 'JSON becomes lists and dicts',
      body: [
        '`json.loads(text)` turns JSON text into lists and dicts; `json.dumps(data)` turns them back into text. Data from an API, a file or a database arrives in exactly the shapes this lesson covered.',
        'One difference to watch: JSON `true`/`false`/`null` become Python `True`/`False`/`None`.',
      ],
      code: { file: 'bakery.py', lang: 'python', code: `import json\n\ntext = '[{"name": "Rye", "price": 160, "vegan": true}]'\nbreads = json.loads(text)          # a list of dicts\nprint(breads[0]["vegan"])          # True\nprint(json.dumps(breads, indent=2))`, hl: [4, 6] },
      scene: run(`import json\nbreads = json.loads('[{"name": "Rye", "vegan": true}]')\nprint(breads[0]["vegan"])`, [['True']], [2]),
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Work with a menu',
      body: [
        'Make a list of dicts for five breads (name, price, category). Print: the names of breads under ₹170 (a comprehension), the total of all prices (`sum`), the most expensive (`max` with a `key`), each category once (a set), and a `{name: price}` dict.',
        'Then try reading a missing key with `[...]` and with `.get()` — and copy the list properly before changing it.',
      ],
      callout: { kind: 'tip', text: 'With an AI assistant: ask for “the most Pythonic way” to do something you wrote with a loop — then check the result is the same and still readable. Short isn’t always clearer.' },
      scene: run(`menu = [{"n": "Rye", "p": 160}, {"n": "Seeded", "p": 200}]\nprint([m["n"] for m in menu if m["p"] < 170])\nprint(max(menu, key=lambda m: m["p"])["n"])`, [["['Rye']"], ['Seeded']], [2, 3]),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Lists, dictionaries and comprehensions',
      body: [
        '{warn:list} (array): index from 0 or -1, slices like `[1:3]`, `.append`, `in`, `len`. {warn:dict} (object): `d[key]` or `d.get(key, default)`, loop `.items()`. Tuples are fixed and unpacked; sets keep unique items. Assignment shares — `.copy()` copies.',
        'Comprehensions `[expr for x in xs if cond]` replace map + filter; `sum`, `max`, `sorted(key=…)`, `any`, `zip` replace loops. JSON loads straight into lists and dicts.',
      ],
      scene: run(`prices = [180, 160, 90]\nprint([p for p in prices if p < 170])`, [['[160, 90]']]),
    },
  ],
});
