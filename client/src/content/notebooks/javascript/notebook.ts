import { codeArt, defineNotebook, flowArt, hubArt, iconArt, pg, revision } from '../dsl';

export default defineNotebook({
  id: 'javascript',
  title: 'JavaScript',
  name: 'JavaScript (ES6+)',
  tagline: 'The language of the web: types, functions, closures, objects, the DOM, async code and the event loop.',
  color: 'yellow',
  pillar: 'frontend',
  order: 30,
  cover: {
    big: 'JS',
    full: 'JavaScript',
    cloud: ['Make the', 'page think', 'and', 'react'],
    art: {
      topLeft: iconArt('laptop', 'JS', 'yellow'),
      topRight: flowArt(['Call stack', 'Web APIs', 'Task queue', 'Event loop'], 'yellow'),
      left: codeArt(['const add = (a, b) =>', '  a + b;', 'add(2, 3); // 5'], 'Function'),
      centre: hubArt('JavaScript', ['Variables', 'Functions', 'Objects', 'Async'], 'box', 'yellow'),
    },
    side: { title: 'Types', items: ['string', 'number', 'boolean', 'object'] },
    why: { title: 'Why JavaScript ?', items: ['Runs in every browser', 'Front and back end (Node)', 'Huge ecosystem (npm)', 'The most-used language'] },
    footer: 'Everything is an object… almost!',
  },
  // One page per Fundamentals topic, in the same order as the lessons (content/fundamentals.ts links each
  // topic to its page). The outlines are the lessons' goals; the notes themselves come from the owner.
  pages: [
    /* Basics */
    pg('introduction', 'What JavaScript Is', 'What JavaScript is for', 'Where JavaScript runs', 'Print with console.log', 'Add a script to a page', 'Read an error message'),
    pg('data-types', 'Data Types', 'The kinds of values JavaScript has', 'Strings and numbers, and their quirks', 'null vs undefined', 'typeof', 'Type coercion'),
    pg('operators-conditionals', 'Operators & Conditionals', 'Arithmetic and assignment', '=== vs ==', '&&, || and ! (short-circuiting)', 'Truthy and falsy', 'if, ternary, ?? and switch'),
    pg('loops', 'Loops', 'The four parts of a for loop', 'Off-by-one errors', 'while, and loops that freeze a page', 'for…of vs for…in', 'break and continue'),
    pg('functions', 'Functions', 'Declare and call a function', 'Return values', 'Arrow functions and default parameters', 'Functions as values (callbacks)', 'Pure functions'),
    pg('arrays', 'Arrays', 'Indexes, length and reading items', 'push, pop and friends', 'map, filter, find, reduce', 'Which methods mutate'),
    pg('objects', 'Objects', 'Read and write properties', 'Dot vs bracket notation', 'Nested data and missing properties', 'Methods and this', 'Objects ↔ JSON'),
    pg('modern-js', 'Modern JavaScript (ES6+)', 'What ES6 / ES2015 means', 'let and const, template literals, arrows', 'Classes', 'Optional chaining and nullish coalescing', 'Modules'),
    pg('destructuring-spread', 'Destructuring, Spread & Rest', 'Destructure objects and arrays', 'Destructure function parameters', 'Copy and merge with spread', 'Spread is shallow', 'Collect the rest'),
    pg('errors', 'Error Handling', 'What an uncaught error does', 'Error objects and common types', 'try, catch and finally', 'Throw your own errors', 'Errors in async code'),
    pg('hoisting', 'Hoisting', 'The two passes: set up, then run', 'Function declarations are hoisted whole', 'var is hoisted as undefined', 'let, const, class and the TDZ', 'Rules of thumb'),
    /* In the browser */
    pg('dom', 'The DOM', 'What the DOM is', 'querySelector and querySelectorAll', 'Why a query returns null', 'Moving around the tree', 'Text, values and attributes'),
    pg('events', 'Events', 'addEventListener', 'The event object', 'preventDefault on forms', 'How events bubble', 'Pass the function, don’t call it'),
    pg('changing-the-page', 'Changing the Page', 'textContent', 'innerHTML and user input (XSS)', 'classList', 'Create, insert and remove elements', 'Batch changes'),
    pg('event-delegation', 'Event Delegation', 'Why one listener per item hurts', 'Listen on the parent', 'closest()', 'data-* attributes', 'When delegation doesn’t work'),
    pg('local-storage', 'Saving in the Browser', 'Why page data disappears on reload', 'setItem, getItem, removeItem', 'Objects as JSON', 'Loading safely', 'What never to store there'),
    pg('fetch', 'The Fetch API', 'fetch, Response and await', 'Reading the JSON body', 'Why a 404 doesn’t throw', 'POST with JSON', 'Network errors, loading states, timeouts'),
    /* Under the hood */
    pg('values-references', 'Values vs References', 'Primitives are copied by value', 'Objects are shared by reference', 'What === compares', 'Shallow vs deep copies', 'Why React wants new objects'),
    pg('scope-closures', 'Scope & Closures', 'Global, module, function and block scope', 'Lexical scope and the scope chain', 'Closures: functions remember', 'The var-in-a-loop bug', 'Closure patterns and stale closures'),
    pg('event-loop', 'The Event Loop', 'The call stack', 'Blocking the thread', 'Where timers and promises wait', 'Microtasks before tasks', 'Why it matters on the server'),
    pg('promises', 'Promises & async/await', 'Callback pyramids', 'The three states of a promise', 'async/await and what await pauses', 'try/catch with async', 'Promise.all, allSettled, race'),
    pg('modules', 'Modules & Bundlers', 'Why global scripts collide', 'import and export', 'CommonJS vs ES modules', 'What a bundler does', 'Tree shaking and code splitting'),
    revision('var vs let vs const', '== vs ===', 'null vs undefined', 'map vs forEach', 'Microtask vs task'),
  ],
});
