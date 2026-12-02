import { box, callout, chip, defineLesson, doc, field, flow, h, item, keys, link, practice, stack, table, walk, zone } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: the call stack on the left, try / catch / finally on the right ---------- */
const calls = (top: 'error' | 'ok' | undefined = undefined, label = 'Call stack') =>
  stack(230, 300, label, [
    item('main', 'main script', { tone: 'neutral', state: 'dim' }),
    item('load', 'loadProfile()', { tone: 'client' }),
    item('parse', 'JSON.parse(text)', { tone: 'warn', state: top === 'error' ? 'error' : top === 'ok' ? 'ok' : 'active' }),
  ], { w: 260, h: 300, tone: 'client', icon: 'layers', mono: true });
const tcf = (on: { tryState?: NodeSpec['state']; catchState?: NodeSpec['state']; finallyState?: NodeSpec['state'] } = {}) => ({
  tz: zone(700, 300, 420, 470, 'try / catch / finally', { tone: 'warn' }),
  tryB: box(700, 170, 'try { … }', { sub: 'the risky code', tone: 'warn', w: 260, state: on.tryState }),
  catchB: box(700, 300, 'catch (err) { … }', { sub: 'runs only if it threw', tone: 'danger', w: 260, state: on.catchState }),
  finB: box(700, 430, 'finally { … }', { sub: 'runs either way', tone: 'ok', w: 260, state: on.finallyState }),
});

export default defineLesson({
  goals: [
    { text: 'What an uncaught error does', step: 1 },
    { text: 'Error objects and the common types', step: 2 },
    { text: 'try, catch and finally', step: 3 },
    { text: 'Throw your own errors', step: 5 },
    { text: 'Errors in async code', step: 6 },
  ],
  steps: [
    {
      short: 'Uncaught',
      beat: 'setup',
      title: 'An uncaught error unwinds the whole stack',
      body: [
        'When something goes wrong — reading a property of `undefined`, parsing broken JSON — JavaScript **throws** an [[exception]]. The current function stops, and so does the one that called it, and so on up the [[call-stack|call stack]].',
        'If nothing catches it on the way, it reaches the top: the console shows `Uncaught …` and the rest of that script never runs. On a page, a button simply stops working.',
      ],
      code: { file: 'profile.js', lang: 'js', code: `function loadProfile(text) {\n  const data = JSON.parse(text); // text is "oops"\n  render(data);                  // never runs\n}\nloadProfile('oops');\n// Uncaught SyntaxError: Unexpected token 'o'`, err: [2, 6] },
      scene: {
        nodes: {
          st: calls('error'),
          up: chip(690, 210, 'thrown: SyntaxError', { tone: 'danger', icon: 'bug' }),
          top: chip(690, 380, 'Uncaught — script stops', { tone: 'danger', icon: 'ban', state: 'error' }),
        },
        links: [link('st', 'up', { state: 'error' }), link('up', 'top', { state: 'error' })],
        flows: [flow(['st', 'up', 'top'], { kind: 'err', label: ['thrown', 'nobody caught it'], every: 3.8 })],
      },
    },
    {
      short: 'Error objects',
      beat: 'technique',
      title: 'An error is an object with a name, a message and a stack',
      body: [
        'Every thrown error is an object. `err.name` is its kind, `err.message` says what happened, and `err.stack` lists the calls that led there — the same stack trace the console prints.',
        'The kind tells you where to look: a typo in a name, using a value the wrong way, or text that isn’t valid code or JSON.',
      ],
      detail: [
        h('The ones you will meet most'),
        table(['Name', 'Means', 'Example'], ['`TypeError`', 'a value used the wrong way', '`undefined.city`, `null()`'], ['`ReferenceError`', 'a name that doesn’t exist', '`scroe` instead of `score`'], ['`SyntaxError`', 'text that can’t be parsed', '`JSON.parse(\'oops\')`'], ['`RangeError`', 'a number out of range', '`new Array(-1)`']),
        keys('`name` says what kind, `message` says what happened, `stack` says where.'),
      ],
      code: { file: 'errors.js', lang: 'js', code: `try {\n  JSON.parse('oops');\n} catch (err) {\n  err.name;     // 'SyntaxError'\n  err.message;  // "Unexpected token 'o' …"\n  err.stack;    // the calls that led here\n}`, hl: [4, 5] },
      scene: {
        nodes: {
          st: calls('error'),
          err: doc(700, 300, 'err', [field('name', "'SyntaxError'", { hl: true }), field('message', "'Unexpected token …'"), field('stack', 'at JSON.parse …')], { w: 320, state: 'error' }),
        },
        links: [link('st', 'err', { state: 'error' })],
      },
    },
    {
      short: 'try / catch',
      beat: 'technique',
      title: 'try / catch: stop the error and recover',
      body: [
        'Put the risky code in `try { … }`. If anything inside throws, JavaScript jumps straight to `catch (err) { … }` with the error — and the program **carries on** after the block instead of stopping.',
        'If nothing throws, the `catch` block is skipped entirely.',
      ],
      code: { file: 'profile.js', lang: 'js', code: `function loadProfile(text) {\n  try {\n    const data = JSON.parse(text);\n    render(data);\n  } catch (err) {\n    showMessage('Could not read your profile.');\n    console.error(err);\n  }\n}`, hl: [2, 5] },
      scene: {
        nodes: { st: calls('error'), ...tcf({ tryState: 'error', catchState: 'active' }), ok: chip(700, 560, 'program carries on', { tone: 'ok' }) },
        links: [link('st', 'tryB'), link('tryB', 'catchB', { state: 'error', label: 'thrown' }), link('catchB', 'finB', { style: 'dashed' })],
        flows: [flow(['tryB', 'catchB'], { kind: 'err', label: 'SyntaxError', every: 3.4 })],
      },
    },
    {
      short: 'finally',
      beat: 'technique',
      title: 'finally: clean up either way',
      body: [
        '`finally { … }` runs after `try`/`catch` **whatever happened**: success, a caught error, even a `return` inside `try`. It is the place for clean-up you must never skip.',
        'The classic example: hide the loading spinner and re-enable the button, whether the save worked or not.',
      ],
      code: { file: 'save.js', lang: 'js', code: `button.disabled = true;\ntry {\n  await saveProfile();\n  showMessage('Saved!');\n} catch (err) {\n  showMessage('Save failed — try again.');\n} finally {\n  button.disabled = false;   // always\n}`, hl: [7, 8] },
      scene: {
        nodes: { st: calls('ok', 'Call stack'), ...tcf({ tryState: 'ok', finallyState: 'active' }) },
        links: [link('st', 'tryB'), link('tryB', 'catchB', { style: 'dashed' }), link('catchB', 'finB', { tone: 'ok' })],
      },
    },
    {
      short: 'throw',
      beat: 'technique',
      title: 'Throw your own errors',
      body: [
        '`throw new Error(\'message\')` stops the function the same way a built-in error does. Throw when a function **can’t do its job** with the input it got — not to return an ordinary “no”.',
        'Always throw an `Error` object (not a string), so you get a stack trace. For errors callers should tell apart, extend `Error` with your own class.',
      ],
      code: { file: 'age.js', lang: 'js', code: `class ValidationError extends Error {\n  name = 'ValidationError';\n}\n\nfunction parseAge(input) {\n  const age = Number(input);\n  if (!Number.isInteger(age) || age < 0) {\n    throw new ValidationError(\`Not an age: \${input}\`);\n  }\n  return age;\n}`, hl: [8] },
      scene: {
        nodes: {
          fn: box(250, 300, "parseAge('-3')", { sub: 'can’t do its job', tone: 'warn', w: 240, state: 'error' }),
          err: doc(720, 300, 'new ValidationError', [field('name', "'ValidationError'"), field('message', "'Not an age: -3'", { hl: true })], { w: 320, state: 'error' }),
        },
        links: [link('fn', 'err', { state: 'error', label: 'throw' })],
        flows: [flow(['fn', 'err'], { kind: 'err', label: 'throw', every: 3.4 })],
      },
    },
    {
      short: 'Async',
      beat: 'problem',
      title: 'try / catch can’t catch what happens later',
      body: [
        '`try`/`catch` only catches errors thrown **while the `try` block runs**. A callback that runs later — in `setTimeout`, or a promise without `await` — throws after the `try` has already finished.',
        'An un-awaited promise that fails becomes an [[unhandled-rejection|unhandled rejection]]: nobody hears it, and in Node it can crash the process.',
      ],
      check: {
        q: 'A `try` block only calls `setTimeout(cb, 0)`, and `cb` throws. Does that `try`’s `catch` run?',
        options: ['Yes — the throw is inside the try', 'No — the callback runs later, after the try has finished', 'Only in strict mode', 'Only in Node'],
        answer: 1,
        explain: 'The `try` only schedules the timer and finishes. The callback runs later from the event loop, with no `try` around it — so the error is uncaught.',
      },
      code: { file: 'later.js', lang: 'js', code: `try {\n  setTimeout(() => {\n    throw new Error('boom');   // ❌ not caught\n  }, 0);\n} catch (err) {\n  console.log('never runs');\n}\n\ntry {\n  fetchProfile();              // ❌ forgot await\n} catch (err) { /* never runs */ }`, err: [3, 10] },
      scene: {
        nodes: {
          tryB: box(260, 200, 'try { setTimeout(…) }', { sub: 'finishes right away', tone: 'warn', w: 280, state: 'ok' }),
          catchB: box(260, 400, 'catch (err)', { sub: 'nothing to catch', tone: 'neutral', w: 280, state: 'dim' }),
          later: box(730, 200, 'callback, later', { sub: 'throws — no try around it', tone: 'danger', w: 280, state: 'error' }),
          unc: chip(730, 400, 'Uncaught Error: boom', { tone: 'danger', icon: 'bug' }),
        },
        links: [link('tryB', 'catchB', { style: 'dashed' }), link('tryB', 'later', { style: 'dashed', label: 'event loop' }), link('later', 'unc', { state: 'error' })],
        flows: [flow(['later', 'unc'], { kind: 'err', label: 'boom', every: 3.4 })],
      },
    },
    {
      short: 'await',
      beat: 'solution',
      title: 'With await, try / catch works again',
      body: [
        '`await` pauses the async function until the promise settles, so a rejection is thrown **inside** the `try` — and your `catch` gets it. This is the reason to prefer `async`/`await` for code that can fail.',
        'Without `async`/`await`, attach `.catch(…)` to the promise instead. Either way: every promise that can fail needs someone listening.',
      ],
      code: { file: 'profile.js', lang: 'js', code: `async function showProfile() {\n  try {\n    const profile = await fetchProfile();\n    render(profile);\n  } catch (err) {\n    showMessage('Could not load your profile.');\n  }\n}\n\nfetchProfile().then(render).catch(showError); // the same, with .catch`, hl: [3, 10] },
      scene: {
        nodes: { st: stack(230, 300, 'Call stack', [item('main', 'showProfile()', { tone: 'client' }), item('aw', 'await fetchProfile()', { tone: 'warn', state: 'error' })], { w: 260, h: 300, tone: 'client', icon: 'layers', mono: true }), ...tcf({ tryState: 'error', catchState: 'ok' }) },
        links: [link('st', 'tryB'), link('tryB', 'catchB', { state: 'error', label: 'rejected' }), link('catchB', 'finB', { style: 'dashed' })],
        flows: [flow(['tryB', 'catchB'], { kind: 'err', label: 'rejection', every: 3.4 })],
      },
    },
    {
      short: 'Don’t swallow',
      beat: 'insight',
      title: 'Catch what you can handle — and never swallow errors',
      body: [
        'An empty `catch {}` hides the problem: the feature silently does nothing and nobody can tell why. If you catch, **do something**: show a message, use a fallback, retry, or log it — and re-`throw` what you can’t handle.',
        'Catch close to where you can make a decision (the button that can show a message), not around everything.',
      ],
      detail: [
        h('What a good catch does'),
        walk(['show', 'Tell the user in plain words what failed and what they can do.'], ['log', '`console.error(err)` keeps the details for you.'], ['fall back', 'Use a default (an empty list, cached data) when that is safe.'], ['rethrow', '`throw err` when this code can’t fix it, so someone higher up can.']),
        callout('mistake', 'AI-generated code often wraps everything in `try { … } catch (e) { console.log(e) }`. That logs and carries on as if nothing happened. Ask: what should the **user** see when this fails?'),
        keys('Never leave a `catch` empty.', 'Handle errors where you can make a decision; rethrow the rest.'),
      ],
      code: { file: 'swallow.js', lang: 'js', code: `try {\n  await saveOrder(order);\n} catch {\n  // ❌ nothing — the order silently isn't saved\n}`, err: [4] },
      scene: {
        nodes: {
          bad: box(270, 300, 'catch {}', { sub: 'error hidden', tone: 'danger', w: 240, state: 'error' }),
          good: box(730, 300, 'catch (err)', { sub: 'message · log · rethrow', tone: 'ok', w: 260, state: 'ok' }),
        },
      },
    },
    {
      short: 'Practice',
      beat: 'try',
      title: 'Practice: parse JSON safely',
      body: ['Write `safeParse(text, fallback)`: return the parsed value when `text` is valid JSON, and `fallback` when `JSON.parse` throws. This is exactly what you need for data read from storage or a file.'],
      practice: practice(
        'Return JSON.parse(text), or fallback if it throws.',
        `function safeParse(text, fallback) {\n  // try / catch\n}\n\nconsole.log(safeParse('[1, 2]', []));  // [1, 2]\nconsole.log(safeParse('oops', []));    // []`,
        `function safeParse(text, fallback) {\n  try {\n    return JSON.parse(text);\n  } catch {\n    return fallback;\n  }\n}`,
        [
          { label: 'valid JSON is parsed', run: "safeParse('{\"a\":1}', null).a === 1" },
          { label: 'broken JSON gives the fallback', run: "safeParse('oops', 'default') === 'default'" },
          { label: 'null text gives null (valid JSON)', run: "safeParse('null', 5) === null" },
          { label: 'empty string gives the fallback', run: "Array.isArray(safeParse('', [])) && safeParse('', []).length === 0" },
        ],
        ['Put return JSON.parse(text) inside try { }.', 'In catch, return fallback.'],
      ),
      scene: {
        nodes: { ...tcf({ tryState: 'active', catchState: 'ok' }), st: chip(230, 300, "safeParse('oops', [])  →  []", { tone: 'ok' }) },
        links: [link('st', 'tryB'), link('tryB', 'catchB', { state: 'error' })],
      },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Error handling',
      body: [
        'A thrown error unwinds the call stack until something catches it; {danger:uncaught}, it stops the script. Errors are objects with `name`, `message` and `stack`.',
        '{warn:try} the risky code, {danger:catch} to recover, {ok:finally} to clean up. Throw `Error` objects of your own when a function can’t do its job. `try`/`catch` only sees async errors you `await` — and a good `catch` always does something.',
      ],
      scene: { nodes: { st: calls('error'), ...tcf({ catchState: 'active' }) }, links: [link('st', 'tryB'), link('tryB', 'catchB', { state: 'error' }), link('catchB', 'finB')] },
    },
  ],
});
