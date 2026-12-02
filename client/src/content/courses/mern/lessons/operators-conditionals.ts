import { box, callout, chip, defineLesson, flow, h, keys, link, practice, table, walk, zone } from '@/content/dsl';
import type { LinkSpec, NodeSpec, Tone } from '@/engine/types';

/* ---------- layout: an expression on the left, what it gives on the right ---------- */
type Row = [string, string, Tone?, ('error' | 'ok' | 'active')?];
function rows(list: Row[], y0 = 150, gap = 80): { nodes: Record<string, NodeSpec>; links: LinkSpec[] } {
  const nodes: Record<string, NodeSpec> = {};
  const links: LinkSpec[] = [];
  list.forEach(([expr, res, tone = 'data', state], i) => {
    const y = y0 + i * gap;
    nodes[`e${i}`] = chip(290, y, expr, { tone: 'warn' });
    nodes[`r${i}`] = chip(720, y, res, { tone, state });
    links.push(link(`e${i}`, `r${i}`, { tone, state: state === 'error' ? 'error' : undefined }));
  });
  return { nodes, links };
}

/* the if / else if / else ladder */
const ladder = (active: 0 | 1 | 2) => ({
  nodes: {
    c0: box(330, 150, 'score >= 90 ?', { tone: 'warn', w: 200, state: active === 0 ? ('active' as const) : undefined }),
    c1: box(330, 290, 'score >= 80 ?', { tone: 'warn', w: 200, state: active === 1 ? ('active' as const) : active < 1 ? ('dim' as const) : undefined }),
    c2: box(330, 430, 'else', { tone: 'neutral', w: 200, state: active === 2 ? ('active' as const) : ('dim' as const) }),
    a0: chip(700, 150, "grade = 'A'", { tone: 'ok', state: active === 0 ? ('ok' as const) : undefined }),
    a1: chip(700, 290, "grade = 'B'", { tone: 'ok', state: active === 1 ? ('ok' as const) : undefined }),
    a2: chip(700, 430, "grade = 'C'", { tone: 'ok', state: active === 2 ? ('ok' as const) : undefined }),
  },
  links: [
    link('c0', 'a0', { label: 'true', tone: 'ok', state: active === 0 ? ('active' as const) : undefined }),
    link('c0', 'c1', { label: 'false', state: active >= 1 ? ('active' as const) : undefined }),
    link('c1', 'a1', { label: 'true', tone: 'ok', state: active === 1 ? ('active' as const) : undefined }),
    link('c1', 'c2', { label: 'false', state: active === 2 ? ('active' as const) : undefined }),
    link('c2', 'a2', { tone: 'ok', state: active === 2 ? ('active' as const) : undefined }),
  ],
});

export default defineLesson({
  goals: [
    { text: 'Arithmetic and assignment operators', step: 2 },
    { text: 'Why === beats ==', step: 3 },
    { text: '&&, || and ! with short-circuiting', step: 4 },
    { text: 'Truthy and falsy values', step: 5 },
    { text: 'if, ternary, ?? and switch', step: 6 },
  ],
  steps: [
    {
      short: 'Decisions',
      beat: 'setup',
      title: 'Code that makes decisions',
      body: [
        'Most interesting code is a decision: show the checkout **if** the user is old enough, **otherwise** ask for ID. A decision needs two things: a question with a `true`/`false` answer, and a branch for each answer.',
        'The question is built from **operators** — `>=`, `===`, `&&` — and the branch from **conditionals** — `if`, `else`, `? :` and `switch`.',
      ],
      code: { file: 'checkout.js', lang: 'js', code: `const age = 20;\n\nif (age >= 18) {\n  showCheckout();\n} else {\n  askForId();\n}`, hl: [3] },
      scene: {
        nodes: {
          q: box(330, 300, 'age >= 18 ?', { tone: 'warn', icon: 'signpost', w: 210, state: 'active' }),
          yes: chip(720, 200, 'showCheckout()', { tone: 'ok', icon: 'bolt' }),
          no: chip(720, 400, 'askForId()', { tone: 'danger', icon: 'shield' }),
        },
        links: [link('q', 'yes', { label: 'true', tone: 'ok', state: 'active' }), link('q', 'no', { label: 'false', style: 'dashed' })],
        flows: [flow(['q', 'yes'], { kind: 'event', label: '20 >= 18', every: 3.4 })],
      },
    },
    {
      short: 'Arithmetic',
      beat: 'technique',
      title: 'Arithmetic and assignment',
      body: [
        '`+ - * /` do what you expect. `%` gives the **remainder** (handy for “every other row”: `i % 2 === 0`), and `**` is “to the power of”.',
        'Assignment operators are shortcuts: `score += 5` means `score = score + 5`, and `count++` adds one.',
      ],
      code: { file: 'maths.js', lang: 'js', code: `7 % 3;        // 1 — the remainder\n2 ** 3;       // 8\nlet score = 10;\nscore += 5;   // 15\nscore++;      // 16`, hl: [1, 4] },
      scene: rows([
        ['7 % 3', '1  (remainder)'],
        ['2 ** 3', '8  (2 × 2 × 2)'],
        ['score += 5', 'score = score + 5'],
        ['count++', 'count = count + 1'],
      ]),
    },
    {
      short: '=== vs ==',
      beat: 'problem',
      title: 'Always compare with ===',
      body: [
        '`===` checks **value and type**: `\'5\' === 5` is `false`. The double `==` converts types first ([[coercion]]), so `\'5\' == 5` is `true` and `0 == \'\'` is `true` too.',
        'Use `===` and `!==` everywhere. Code reviewers, linters and AI assistants all expect it, and you never have to remember the conversion table.',
      ],
      code: { file: 'compare.js', lang: 'js', code: `'5' == 5;        // true  ← converted!\n'5' === 5;       // false ✅\n0 == '';         // true  😬\n0 === '';        // false ✅`, err: [1, 3], hl: [2, 4] },
      scene: rows([
        ["'5' == 5", 'true  (converted!)', 'danger', 'error'],
        ["'5' === 5", 'false  ✓', 'ok', 'ok'],
        ["0 == ''", 'true  😬', 'danger', 'error'],
        ["0 === ''", 'false  ✓', 'ok', 'ok'],
      ]),
    },
    {
      short: '&& || !',
      beat: 'technique',
      title: 'Combine questions with &&, || and !',
      body: [
        '`a && b`: both must be true. `a || b`: at least one. `!a`: the opposite.',
        'They [[short-circuit]]: `&&` stops at the first false value and `||` at the first true one, and they return that **value**, not just `true`/`false`. That is why `user && user.name` safely gives the name, or stops at a missing user.',
      ],
      code: { file: 'logic.js', lang: 'js', code: `if (isLoggedIn && isAdmin) showAdminMenu();\nif (isOwner || isAdmin) allowEdit();\nif (!isLoggedIn) redirectToLogin();\n\nconst name = user && user.name; // stops if no user`, hl: [5] },
      scene: rows([
        ['true && false', 'false  (both needed)'],
        ['false || true', 'true  (one is enough)'],
        ['!true', 'false'],
        ['null && user.name', 'null  (stopped early)', 'ok', 'ok'],
      ]),
    },
    {
      short: 'Truthy / falsy',
      beat: 'technique',
      title: 'Truthy and falsy: what counts as true',
      body: [
        'An `if` doesn’t need a real boolean. Any value works: it is treated as `true` (**[[truthy]]**) or `false` (**[[falsy]]**). There are only a few falsy values: `false`, `0`, `\'\'`, `null`, `undefined` and `NaN` (plus the rare `-0` and `0n`).',
        'Everything else is truthy — including `\'0\'`, `\'false\'`, an empty array `[]` and an empty object `{}`.',
      ],
      check: {
        q: "`const items = [];` — does `if (items) { … }` run its block?",
        options: ['No — an empty array is falsy', 'Yes — every array, even an empty one, is truthy', 'It throws an error', 'Only in strict mode'],
        answer: 1,
        explain: 'Arrays and objects are always truthy, even when empty. To ask “is it empty?”, check `items.length > 0`.',
      },
      code: { file: 'truthy.js', lang: 'js', code: `if (0) {}          // skipped: 0 is falsy\nif ('0') {}        // runs: a non-empty string\nif ([]) {}         // runs: arrays are truthy\nif (items.length) {} // the real "has items?"`, hl: [4] },
      scene: {
        nodes: {
          fz: zone(290, 300, 380, 470, 'Falsy · the ones you will meet', { tone: 'danger' }),
          tz: zone(720, 300, 380, 470, 'Truthy · everything else', { tone: 'ok' }),
          f1: chip(290, 150, 'false', { tone: 'danger' }),
          f2: chip(290, 215, '0', { tone: 'danger' }),
          f3: chip(290, 280, "''  (empty string)", { tone: 'danger' }),
          f4: chip(290, 345, 'null', { tone: 'danger' }),
          f5: chip(290, 410, 'undefined', { tone: 'danger' }),
          f6: chip(290, 475, 'NaN', { tone: 'danger' }),
          t1: chip(720, 150, "'0'", { tone: 'ok' }),
          t2: chip(720, 215, "'false'", { tone: 'ok' }),
          t3: chip(720, 280, '[]  (empty array)', { tone: 'ok', state: 'active' }),
          t4: chip(720, 345, '{}  (empty object)', { tone: 'ok' }),
          t5: chip(720, 410, '-1', { tone: 'ok' }),
        },
      },
    },
    {
      short: 'if / else',
      beat: 'technique',
      title: 'if, else if, else: the first true branch wins',
      body: [
        'An `if` chain checks its conditions **top to bottom** and runs the first branch whose condition is true — then skips the rest. `else` catches everything left over.',
        'Order matters: put the strictest check first. With `score = 85`, `score >= 90` is false, `score >= 80` is true, so the grade is `\'B\'` and the `else` never runs.',
      ],
      code: { file: 'grade.js', lang: 'js', code: `const score = 85;\nlet grade;\n\nif (score >= 90) {\n  grade = 'A';\n} else if (score >= 80) {\n  grade = 'B';   // ← runs\n} else {\n  grade = 'C';\n}`, hl: [6, 7] },
      detail: [
        h('Trace it with score = 85'),
        walk(['L4', '`85 >= 90` is false: skip this block.'], ['L6', '`85 >= 80` is true: run this block. `grade` becomes `\'B\'`.'], ['L8', 'A branch already ran, so the `else` is skipped.']),
        callout('mistake', 'Writing `if (score >= 80)` *first* would give 95 a `\'B\'`: the first true branch wins, so the broader check must come last.'),
        keys('Conditions are checked in order; the first true branch runs.', 'Put the strictest condition first and use `else` for the rest.'),
      ],
      scene: ladder(1),
    },
    {
      short: 'Ternary & ??',
      beat: 'technique',
      title: 'Short forms: the ternary, || and ??',
      body: [
        'For a choice between two **values**, the ternary is shorter than an `if`: `condition ? valueIfTrue : valueIfFalse`.',
        'For a default value, `||` replaces *any* falsy value — including a real `0` or `\'\'`. [[nullish-coalescing|`??`]] only replaces `null` and `undefined`, so it keeps a genuine zero.',
      ],
      code: { file: 'defaults.js', lang: 'js', code: `const label = age >= 18 ? 'adult' : 'minor';\n\nconst volume = 0;          // the user chose mute\nvolume || 50;              // 50 ❌ lost their choice\nvolume ?? 50;              // 0  ✅`, hl: [1, 5], err: [4] },
      scene: rows(
        [
          ["age >= 18 ? 'adult' : 'minor'", "'adult'"],
          ['volume || 50   (volume = 0)', '50  — the 0 is lost', 'danger', 'error'],
          ['volume ?? 50   (volume = 0)', '0  ✓', 'ok', 'ok'],
          ['volume ?? 50   (undefined)', '50  ✓', 'ok'],
        ],
        150,
        80,
      ),
    },
    {
      short: 'switch',
      beat: 'technique',
      title: 'switch: one value, many exact matches',
      body: [
        '`switch` compares one value against several cases with `===`. It reads well when every branch asks “is it exactly this?”.',
        'Each case needs a `break` (or a `return`), or the code **falls through** into the next case too. For ranges like `score >= 80`, stay with `if`.',
      ],
      code: { file: 'role.js', lang: 'js', code: `switch (role) {\n  case 'admin':\n    showAll();\n    break;\n  case 'editor':\n    showEditor();\n    break;\n  default:\n    showReader();\n}`, hl: [2, 4] },
      detail: [
        table(['Use', 'When'], ['`if` / `else if`', 'ranges or several different questions'], ['ternary', 'choosing between two values'], ['`switch`', 'one value, many exact matches'], ['an object lookup', 'mapping a value to a value: `labels[role]`']),
        keys('`switch` uses `===` on one value.', 'End each case with `break` or `return`, or it falls through.'),
      ],
      scene: {
        nodes: {
          v: box(260, 300, 'role', { sub: "'editor'", tone: 'warn', w: 170 }),
          c1: chip(700, 180, "case 'admin' → showAll()", { tone: 'neutral' }),
          c2: chip(700, 300, "case 'editor' → showEditor()", { tone: 'ok', state: 'ok' }),
          c3: chip(700, 420, 'default → showReader()', { tone: 'neutral' }),
        },
        links: [link('v', 'c1', { style: 'dashed' }), link('v', 'c2', { state: 'active', tone: 'ok' }), link('v', 'c3', { style: 'dashed' })],
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: give a grade',
      body: ['Write `grade(score)`: 90 or more is `\'A\'`, 80 or more `\'B\'`, 70 or more `\'C\'`, anything lower `\'F\'`. Mind the order of your checks.'],
      practice: practice(
        "Return 'A' (>= 90), 'B' (>= 80), 'C' (>= 70) or 'F'.",
        `function grade(score) {\n  // your code here\n}\n\nconsole.log(grade(85)); // 'B'`,
        `function grade(score) {\n  if (score >= 90) return 'A';\n  if (score >= 80) return 'B';\n  if (score >= 70) return 'C';\n  return 'F';\n}`,
        [
          { label: "95 → 'A', 90 → 'A'", run: "grade(95) === 'A' && grade(90) === 'A'" },
          { label: "85 → 'B', 80 → 'B'", run: "grade(85) === 'B' && grade(80) === 'B'" },
          { label: "70 → 'C'", run: "grade(70) === 'C'" },
          { label: "69 → 'F', 0 → 'F'", run: "grade(69) === 'F' && grade(0) === 'F'" },
        ],
        ['Check the highest grade first: if (score >= 90) return …', 'Use >= so that exactly 90 still gets an A.', 'A final return handles everything below 70.'],
      ),
      scene: ladder(0),
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Operators and conditionals',
      body: [
        'Compare with {ok:===}, never `==`. Combine with `&&`, `||` and `!`, which short-circuit and return a value. Conditions accept any value: only `false`, `0`, `\'\'`, `null`, `undefined` and `NaN` are {danger:falsy}.',
        '`if` / `else if` runs the first true branch, so order matters. Use a ternary to pick between two values, `??` for defaults that keep `0`, and `switch` for exact matches on one value.',
      ],
      scene: ladder(1),
    },
  ],
});
