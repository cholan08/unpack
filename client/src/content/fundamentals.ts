/**
 * STAGE 0 · FUNDAMENTALS — every subject a developer needs, and the topics inside each one.
 *
 *   /stage/fundamentals           the subjects, as cards, in the recommended order (all open)
 *   /fundamentals/<subject>       one subject: its topics in order, section by section
 *
 * A topic is one lesson of the course, learned in three moves:
 *   1 Learn  the live diagram (the lesson itself, content/courses/mern/lessons/<id>.ts)
 *   2 Notes  the handwritten notes for it (a notebook page, content/notebooks/<book>/pages/<page>.ts)
 *   3 Docs   the official reference, for when you build
 *
 * Fundamentals teaches the subjects. Stages 1–5 (Plan → Survive) are where they're put to work on a
 * real product, and where the 13 production layers live — so every subject ends with "where you'll use it".
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * THIS FILE IS A TEMPLATE — how to add something
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * A topic        add the lesson to its part in course.ts — every lesson of a subject's parts is a topic,
 *                in course order. Then give it notes and docs in TOPICS below.
 * A section      add `{ part: '<part id>' }` to the subject's sections (title optional: the part's title).
 * A subject      add an entry to SUBJECTS, in the order a learner should meet it.
 * Notes          'book/page' — a page listed in that notebook. Until the page is written, the topic
 *                shows "notes coming" instead of a link (no empty rooms).
 * Docs           official documentation only, and check that every link opens before adding it.
 *
 * AI drafted the subjects, notes and docs; the owner reviews them.
 */
import { Atom, Braces, Database, GitBranch, Globe, Palette, Route, Server, ShieldCheck, SquareTerminal, FileCode2, Code, type LucideIcon } from 'lucide-react';
import type { Tone } from '@/engine/types';

export interface Doc {
  title: string;
  href: string;
}

export interface TopicExtras {
  /** Handwritten notes: notebook pages as 'book/page', in reading order. */
  notes?: string[];
  /** The official reference for this topic. */
  docs?: Doc[];
}

export interface SubjectSection {
  /** A course part (course.ts): its lessons are this section's topics. */
  part: string;
  /** Shorter title on the subject page ("Basics" instead of "JavaScript Basics"). */
  title?: string;
}

export interface Subject {
  /** The page: /fundamentals/<id>. */
  id: string;
  name: string;
  /** What it is, in a few words. */
  tagline: string;
  /** What you can do once you've learned it. */
  canDo: string;
  icon: LucideIcon;
  tone: Tone;
  sections: SubjectSection[];
  /** The notebooks that go with it (the whole book; topic pages are in TOPICS). */
  notebooks?: string[];
  /** Manual chapters that explain the ideas behind it (Part I: how things work). */
  chapters?: string[];
  /** Playground examples or exercises to practise in. */
  practice?: Doc[];
  /** The main reference, for the whole subject. */
  docs?: Doc[];
  /** Where it's put to work later: chapters in stages 1–5 (the 13 layers and the features). */
  usedIn?: string[];
}

/* ---------------- docs helpers ---------------- */
const mdn = (title: string, path: string): Doc => ({ title, href: `https://developer.mozilla.org/en-US/docs/${path}` });
const react = (title: string, path: string): Doc => ({ title, href: `https://react.dev/${path}` });
const pg = (title: string, page: string): Doc => ({ title, href: `https://www.postgresql.org/docs/current/${page}.html` });
const mongo = (title: string, path: string): Doc => ({ title, href: `https://www.mongodb.com/docs/manual/${path}/` });
const py = (title: string, page: string): Doc => ({ title, href: `https://docs.python.org/3/tutorial/${page}.html` });
const express = (title: string, path: string): Doc => ({ title, href: `https://expressjs.com/en/${path}/` });
const gitBook = (title: string, page: string): Doc => ({ title, href: `https://git-scm.com/book/en/v2/${page}` });

export const SUBJECTS: Subject[] = [
  {
    id: 'developer-tools',
    name: 'Developer tools',
    tagline: 'Your computer, the terminal, an editor and an AI assistant',
    canDo: 'Find your files, run commands in a terminal, write code in an editor, and ask an AI assistant for help — then check what it tells you.',
    icon: SquareTerminal,
    tone: 'neutral',
    sections: [{ part: 'tools', title: 'Your setup' }],
    notebooks: ['linux', 'vibe-coding'],
    docs: [mdn('Setting up your environment (MDN)', 'Learn_web_development/Getting_started/Environment_setup'), { title: 'VS Code documentation', href: 'https://code.visualstudio.com/docs' }],
    usedIn: ['build-with-ai', 'debug', 'read-code'],
  },
  {
    id: 'networking',
    name: 'Networking & the Web',
    tagline: 'How data crosses the internet and becomes a page',
    canDo: 'Explain how a message finds one computer among billions, and trace a page load from the address bar to pixels — DNS, TCP, HTTP and the browser.',
    icon: Globe,
    tone: 'net',
    sections: [
      { part: 'network', title: 'The internet' },
      { part: 'web', title: 'The web' },
    ],
    notebooks: ['networks', 'web-development'],
    chapters: ['how-the-internet-works', 'how-the-web-works'],
    docs: [mdn('How the web works (MDN)', 'Learn_web_development/Getting_started/Web_standards/How_the_web_works'), mdn('HTTP (MDN)', 'Web/HTTP/Guides/Overview')],
    usedIn: ['ship', 'fast', 'integrate'],
  },
  {
    id: 'html',
    name: 'HTML',
    tagline: 'The structure of every page',
    canDo: 'Write a page with headings, links, images and forms, using tags that say what each part is — so browsers, search engines and screen readers understand it.',
    icon: FileCode2,
    tone: 'client',
    sections: [{ part: 'html', title: 'HTML' }],
    notebooks: ['html'],
    practice: [
      { title: 'Your first web page', href: '/playground?ex=html-first-page' },
      { title: 'Build a profile card', href: '/playground?ex=html-profile-card' },
      { title: 'Links, lists and images', href: '/playground?ex=html-links-images' },
      { title: 'A pre-order form', href: '/playground?ex=html-form' },
      { title: 'Fix the div soup', href: '/playground?ex=html-semantic' },
    ],
    docs: [mdn('HTML (MDN)', 'Web/HTML')],
    usedIn: ['show-it'],
  },
  {
    id: 'css',
    name: 'CSS',
    tagline: 'How a page looks, on every screen',
    canDo: 'Style a page, lay it out with flexbox and grid, and make the same page work on a phone and a laptop.',
    icon: Palette,
    tone: 'client',
    sections: [{ part: 'css', title: 'CSS' }],
    notebooks: ['css'],
    practice: [
      { title: 'Style the bakery page', href: '/playground?ex=css-style-page' },
      { title: 'Size the card', href: '/playground?ex=css-box-card' },
      { title: 'Lay things out with flexbox', href: '/playground?ex=css-flexbox' },
      { title: 'A navbar with flexbox', href: '/playground?ex=css-flex-nav' },
      { title: 'A card gallery with grid', href: '/playground?ex=css-grid-gallery' },
      { title: 'Make it work on a phone', href: '/playground?ex=css-responsive' },
    ],
    docs: [mdn('CSS (MDN)', 'Web/CSS')],
    usedIn: ['show-it'],
  },
  {
    id: 'git',
    name: 'Git & GitHub',
    tagline: 'Save every version, and share your code',
    canDo: 'Save snapshots of your work, undo mistakes, try ideas on a branch, and push a project to GitHub.',
    icon: GitBranch,
    tone: 'ok',
    sections: [{ part: 'git-github', title: 'Git & GitHub' }],
    notebooks: ['git'],
    docs: [{ title: 'Git documentation', href: 'https://git-scm.com/doc' }, { title: 'GitHub Docs: Hello World', href: 'https://docs.github.com/en/get-started/using-github/hello-world' }],
    usedIn: ['collaborate', 'ship'],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    tagline: 'The language that makes pages do things',
    canDo: 'Write programs: store data, make decisions, loop, write functions, change the page when someone clicks, fetch data — and know why the code does what it does.',
    icon: Braces,
    tone: 'warn',
    sections: [
      { part: 'js-basics', title: 'Basics' },
      { part: 'js-browser', title: 'In the browser' },
      { part: 'js', title: 'Under the hood' },
    ],
    notebooks: ['javascript'],
    chapters: ['how-code-runs'],
    practice: [{ title: 'JavaScript examples and exercises', href: '/playground?ex=js-values' }],
    docs: [mdn('JavaScript (MDN)', 'Web/JavaScript')],
    usedIn: ['interact', 'show-it'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    tagline: 'JavaScript with a checker',
    canDo: 'Describe your data with types, type functions and narrow unions, and run a strict project where the editor and the build catch mistakes before users do.',
    icon: ShieldCheck,
    tone: 'client',
    sections: [{ part: 'typescript', title: 'TypeScript' }],
    notebooks: ['typescript'],
    practice: [{ title: 'Types for your data', href: '/playground?ex=ts-types' }],
    docs: [{ title: 'The TypeScript Handbook', href: 'https://www.typescriptlang.org/docs/handbook/intro.html' }, { title: 'TypeScript Playground', href: 'https://www.typescriptlang.org/play' }],
    usedIn: ['show-it', 'answer-requests'],
  },
  {
    id: 'react',
    name: 'React',
    tagline: 'Build interfaces from components',
    canDo: 'Build an interface from components, keep state, respond to what people do, move between pages, and show data from a server.',
    icon: Atom,
    tone: 'client',
    sections: [{ part: 'react', title: 'React' }],
    notebooks: ['react', 'nextjs'],
    practice: [{ title: 'React examples and exercises', href: '/playground?ex=react-counter' }],
    docs: [react('React docs: Learn', 'learn')],
    usedIn: ['show-it', 'interact'],
  },
  {
    id: 'node',
    name: 'Node.js',
    tagline: 'JavaScript outside the browser',
    canDo: 'Run JavaScript on your own computer, install packages with npm, write scripts that read and write files, and start a small web server by hand.',
    icon: Server,
    tone: 'server',
    sections: [{ part: 'node', title: 'Node.js & npm' }],
    notebooks: ['nodejs'],
    docs: [{ title: 'Node.js: Learn', href: 'https://nodejs.org/learn/getting-started/introduction-to-nodejs' }, { title: 'Node.js API reference', href: 'https://nodejs.org/docs/latest/api/' }],
    usedIn: ['answer-requests', 'how-code-ships'],
  },
  {
    id: 'express',
    name: 'Express',
    tagline: 'Build APIs that answer requests',
    canDo: 'Build an API: routes, middleware, JSON in and out, a clean REST design, errors, validation, and secrets kept out of your code.',
    icon: Route,
    tone: 'server',
    sections: [{ part: 'server', title: 'Express' }],
    notebooks: ['express'],
    practice: [{ title: 'Express examples and exercises', href: '/playground?ex=express-hello' }],
    docs: [express('Express: Getting started', 'starter/hello-world'), express('Express: Guide', 'guide/routing')],
    usedIn: ['answer-requests', 'identity', 'protect'],
  },
  {
    id: 'databases',
    name: 'Databases',
    tagline: 'SQL and NoSQL: where data lives',
    canDo: 'Design tables and documents, read and write them with SQL and with MongoDB, and choose the right kind of database for a product.',
    icon: Database,
    tone: 'data',
    sections: [
      { part: 'sql', title: 'SQL' },
      { part: 'mongo', title: 'NoSQL: MongoDB' },
    ],
    notebooks: ['dbms', 'mongodb'],
    chapters: ['how-data-is-stored'],
    docs: [pg('PostgreSQL tutorial', 'tutorial'), { title: 'MongoDB manual', href: 'https://www.mongodb.com/docs/manual/' }],
    usedIn: ['remember', 'search', 'fast'],
  },
  {
    id: 'python',
    name: 'Python',
    tagline: 'A second language — and the door to AI and data',
    canDo: 'Read and write Python, and see the same ideas — values, loops, functions, packages, an API — in a second language.',
    icon: Code,
    tone: 'warn',
    sections: [{ part: 'python', title: 'Python' }],
    notebooks: ['python'],
    docs: [py('The Python tutorial', 'index')],
    usedIn: ['ai', 'automate'],
  },
];

/* ---------------- every topic's notes and docs (by lesson id) ---------------- */

export const TOPICS: Record<string, TopicExtras> = {
  /* Developer tools */
  'computer-basics': { notes: ['os/introduction'] },
  terminal: { notes: ['linux/commands', 'linux/filesystem'], docs: [mdn('Command line crash course (MDN)', 'Learn_web_development/Getting_started/Environment_setup/Command_line')] },
  'code-editor': { notes: ['web-development/tooling'], docs: [{ title: 'VS Code documentation', href: 'https://code.visualstudio.com/docs' }] },
  'ai-pair': { notes: ['vibe-coding/prompting', 'vibe-coding/review'], docs: [{ title: 'Build with AI (chapter)', href: '/manual/build-with-ai' }] },

  /* Networking & the Web */
  'packets-ip': { notes: ['networks/ip', 'networks/routing'], docs: [mdn('How does the Internet work? (MDN)', 'Learn_web_development/Howto/Web_mechanics/How_does_the_Internet_work')] },
  'ports-dns': { notes: ['networks/transport', 'networks/application'], docs: [mdn('What is a domain name? (MDN)', 'Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name'), mdn('DNS (MDN glossary)', 'Glossary/DNS')] },
  'mern-map': { notes: ['web-development/stacks'], docs: [mdn('Client–server overview (MDN)', 'Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview')] },
  'url-to-page': { notes: ['web-development/how-web-works'], docs: [mdn('How the web works (MDN)', 'Learn_web_development/Getting_started/Web_standards/How_the_web_works')] },
  http: { notes: ['web-development/http'], docs: [mdn('An overview of HTTP (MDN)', 'Web/HTTP/Guides/Overview')] },
  rendering: { notes: ['web-development/browsers'], docs: [mdn('How browsers work (MDN)', 'Web/Performance/Guides/How_browsers_work')] },

  /* HTML */
  'html-intro': { notes: ['html/introduction'], docs: [mdn('Basic HTML syntax (MDN)', 'Learn_web_development/Core/Structuring_content/Basic_HTML_syntax')] },
  'html-content': { notes: ['html/text', 'html/links-media'], docs: [mdn('Creating links (MDN)', 'Learn_web_development/Core/Structuring_content/Creating_links'), mdn('<img> reference (MDN)', 'Web/HTML/Reference/Elements/img')] },
  'html-forms': { notes: ['html/forms'], docs: [mdn('Web forms (MDN)', 'Learn_web_development/Extensions/Forms'), mdn('<input> reference (MDN)', 'Web/HTML/Reference/Elements/input')] },
  'html-semantic': { notes: ['html/semantic', 'html/accessibility'], docs: [mdn('HTML: a good basis for accessibility (MDN)', 'Learn_web_development/Core/Accessibility/HTML'), { title: 'Introduction to web accessibility (W3C WAI)', href: 'https://www.w3.org/WAI/fundamentals/accessibility-intro/' }] },
  'html-head': { notes: ['html/head-seo'], docs: [mdn('What’s in the head? (MDN)', 'Learn_web_development/Core/Structuring_content/Webpage_metadata'), { title: 'SEO starter guide (Google)', href: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' }] },

  /* CSS */
  'css-intro': { notes: ['css/introduction', 'css/selectors', 'css/cascade'], docs: [mdn('CSS styling basics (MDN)', 'Learn_web_development/Core/Styling_basics'), mdn('Handling conflicts (MDN)', 'Learn_web_development/Core/Styling_basics/Handling_conflicts')] },
  'box-model': { notes: ['css/box-model', 'css/units-colors'], docs: [mdn('The box model (MDN)', 'Learn_web_development/Core/Styling_basics/Box_model')] },
  flexbox: { notes: ['css/flexbox'], docs: [mdn('Flexbox (MDN)', 'Learn_web_development/Core/CSS_layout/Flexbox'), { title: 'A complete guide to flexbox (CSS-Tricks)', href: 'https://css-tricks.com/snippets/css/a-guide-to-flexbox/' }] },
  'css-grid': { notes: ['css/grid'], docs: [mdn('Grids (MDN)', 'Learn_web_development/Core/CSS_layout/Grids'), { title: 'A complete guide to CSS grid (CSS-Tricks)', href: 'https://css-tricks.com/complete-guide-css-grid-layout/' }] },
  responsive: { notes: ['css/responsive'], docs: [mdn('Responsive design (MDN)', 'Learn_web_development/Core/CSS_layout/Responsive_Design'), { title: 'Learn responsive design (web.dev)', href: 'https://web.dev/learn/design' }] },

  /* Git & GitHub */
  'git-basics': { notes: ['git/introduction', 'git/basics'], docs: [gitBook('Getting a Git repository (Pro Git)', 'Git-Basics-Getting-a-Git-Repository')] },
  github: { notes: ['git/remotes'], docs: [{ title: 'Hello World (GitHub Docs)', href: 'https://docs.github.com/en/get-started/using-github/hello-world' }, { title: 'GitHub Pages (GitHub Docs)', href: 'https://docs.github.com/en/pages/getting-started-with-github-pages' }] },
  git: { notes: ['git/branching'], docs: [gitBook('Branches in a nutshell (Pro Git)', 'Git-Branching-Branches-in-a-Nutshell')] },
  'git-undo': { notes: ['git/undo'], docs: [gitBook('Undoing things (Pro Git)', 'Git-Basics-Undoing-Things')] },

  /* JavaScript */
  'js-intro': { notes: ['javascript/introduction'], docs: [mdn('What is JavaScript? (MDN)', 'Learn_web_development/Core/Scripting/What_is_JavaScript')] },
  'data-types': { notes: ['javascript/data-types'], docs: [mdn('Grammar and types (MDN)', 'Web/JavaScript/Guide/Grammar_and_types')] },
  'operators-conditionals': { notes: ['javascript/operators-conditionals'], docs: [mdn('Expressions and operators (MDN)', 'Web/JavaScript/Guide/Expressions_and_operators'), mdn('Control flow (MDN)', 'Web/JavaScript/Guide/Control_flow_and_error_handling')] },
  loops: { notes: ['javascript/loops'], docs: [mdn('Loops and iteration (MDN)', 'Web/JavaScript/Guide/Loops_and_iteration')] },
  functions: { notes: ['javascript/functions'], docs: [mdn('Functions (MDN)', 'Web/JavaScript/Guide/Functions')] },
  arrays: { notes: ['javascript/arrays'], docs: [mdn('Array reference (MDN)', 'Web/JavaScript/Reference/Global_Objects/Array')] },
  objects: { notes: ['javascript/objects'], docs: [mdn('Working with objects (MDN)', 'Web/JavaScript/Guide/Working_with_objects')] },
  es6: { notes: ['javascript/modern-js'], docs: [mdn('Arrow functions (MDN)', 'Web/JavaScript/Reference/Functions/Arrow_functions'), mdn('Template literals (MDN)', 'Web/JavaScript/Reference/Template_literals')] },
  'destructuring-spread': { notes: ['javascript/destructuring-spread'], docs: [mdn('Destructuring (MDN)', 'Web/JavaScript/Reference/Operators/Destructuring'), mdn('Spread syntax (MDN)', 'Web/JavaScript/Reference/Operators/Spread_syntax')] },
  'try-catch': { notes: ['javascript/errors'], docs: [mdn('try…catch (MDN)', 'Web/JavaScript/Reference/Statements/try...catch')] },
  hoisting: { notes: ['javascript/hoisting'], docs: [mdn('Hoisting (MDN glossary)', 'Glossary/Hoisting')] },
  'dom-basics': { notes: ['javascript/dom'], docs: [mdn('The DOM (MDN)', 'Web/API/Document_Object_Model')] },
  events: { notes: ['javascript/events'], docs: [mdn('Introduction to events (MDN)', 'Learn_web_development/Core/Scripting/Events')] },
  'dom-manipulation': { notes: ['javascript/changing-the-page'], docs: [mdn('DOM scripting (MDN)', 'Learn_web_development/Core/Scripting/DOM_scripting')] },
  'event-delegation': { notes: ['javascript/event-delegation'], docs: [mdn('Event bubbling (MDN)', 'Learn_web_development/Core/Scripting/Event_bubbling')] },
  'local-storage': { notes: ['javascript/local-storage'], docs: [mdn('localStorage (MDN)', 'Web/API/Window/localStorage')] },
  'fetch-api': { notes: ['javascript/fetch'], docs: [mdn('Using the Fetch API (MDN)', 'Web/API/Fetch_API/Using_Fetch')] },
  'values-references': { notes: ['javascript/values-references'], docs: [mdn('Primitive (MDN glossary)', 'Glossary/Primitive')] },
  closures: { notes: ['javascript/scope-closures'], docs: [mdn('Closures (MDN)', 'Web/JavaScript/Guide/Closures')] },
  'event-loop': { notes: ['javascript/event-loop'], docs: [mdn('JavaScript execution model (MDN)', 'Web/JavaScript/Reference/Execution_model')] },
  promises: { notes: ['javascript/promises'], docs: [mdn('Using promises (MDN)', 'Web/JavaScript/Guide/Using_promises')] },
  modules: { notes: ['javascript/modules'], docs: [mdn('JavaScript modules (MDN)', 'Web/JavaScript/Guide/Modules')] },

  /* TypeScript */
  'ts-intro': { notes: ['typescript/why-typescript'], docs: [{ title: 'TypeScript for JavaScript programmers', href: 'https://www.typescriptlang.org/docs/handbook/typescript-in-5-minutes.html' }] },
  'ts-types': { notes: ['typescript/types'], docs: [{ title: 'Everyday types (Handbook)', href: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html' }, { title: 'Object types (Handbook)', href: 'https://www.typescriptlang.org/docs/handbook/2/objects.html' }] },
  'ts-functions': { notes: ['typescript/functions-narrowing'], docs: [{ title: 'Narrowing (Handbook)', href: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' }, { title: 'Generics (Handbook)', href: 'https://www.typescriptlang.org/docs/handbook/2/generics.html' }] },
  'ts-project': { notes: ['typescript/in-a-project'], docs: [{ title: 'tsconfig reference', href: 'https://www.typescriptlang.org/tsconfig/' }, { title: 'Using TypeScript (React docs)', href: 'https://react.dev/learn/typescript' }, { title: 'Running TypeScript natively (Node.js)', href: 'https://nodejs.org/learn/typescript/run-natively' }] },

  /* React */
  'components-props': { notes: ['react/components-props'], docs: [react('Your first component', 'learn/your-first-component'), react('Passing props to a component', 'learn/passing-props-to-a-component')] },
  'react-rendering': { notes: ['react/state-rendering'], docs: [react('State: a component’s memory', 'learn/state-a-components-memory'), react('Render and commit', 'learn/render-and-commit')] },
  'use-effect': { notes: ['react/use-effect'], docs: [react('Synchronizing with Effects', 'learn/synchronizing-with-effects'), react('You might not need an Effect', 'learn/you-might-not-need-an-effect')] },
  'lists-keys': { notes: ['react/lists-keys'], docs: [react('Rendering lists', 'learn/rendering-lists')] },
  context: { notes: ['react/context'], docs: [react('Sharing state between components', 'learn/sharing-state-between-components'), react('Passing data deeply with context', 'learn/passing-data-deeply-with-context')] },
  routing: { notes: ['react/routing'], docs: [{ title: 'React Router docs', href: 'https://reactrouter.com/home' }] },
  'data-fetching': { notes: ['react/data-fetching'], docs: [{ title: 'TanStack Query overview', href: 'https://tanstack.com/query/latest/docs/framework/react/overview' }] },
  memo: { notes: ['react/performance'], docs: [react('memo', 'reference/react/memo'), react('useMemo', 'reference/react/useMemo')] },

  /* Node.js */
  'node-intro': { notes: ['nodejs/run-node'], docs: [{ title: 'Introduction to Node.js', href: 'https://nodejs.org/learn/getting-started/introduction-to-nodejs' }] },
  'npm-packages': { notes: ['nodejs/npm-packages'], docs: [{ title: 'About npm', href: 'https://docs.npmjs.com/about-npm/' }, { title: 'package.json reference (npm)', href: 'https://docs.npmjs.com/cli/configuring-npm/package-json/' }] },
  'node-http': { notes: ['nodejs/http-server'], docs: [{ title: 'http module (Node.js API)', href: 'https://nodejs.org/api/http.html' }] },
  'node-runtime': { notes: ['nodejs/runtime'], docs: [{ title: 'The event loop, timers and nextTick (Node.js)', href: 'https://nodejs.org/learn/asynchronous-work/event-loop-timers-and-nexttick' }] },

  /* Express */
  'express-intro': { notes: ['express/first-server'], docs: [express('Hello world (Express)', 'starter/hello-world'), express('Routing (Express)', 'guide/routing')] },
  middleware: { notes: ['express/middleware'], docs: [express('Using middleware (Express)', 'guide/using-middleware'), express('Writing middleware (Express)', 'guide/writing-middleware')] },
  'rest-api': { notes: ['express/rest-api'], docs: [mdn('HTTP request methods (MDN)', 'Web/HTTP/Reference/Methods'), mdn('HTTP status codes (MDN)', 'Web/HTTP/Reference/Status')] },
  errors: { notes: ['express/errors'], docs: [express('Error handling (Express)', 'guide/error-handling')] },
  validation: { notes: ['express/validation'], docs: [{ title: 'Zod documentation', href: 'https://zod.dev/' }, { title: 'Input validation cheat sheet (OWASP)', href: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html' }] },
  config: { notes: ['express/config'], docs: [{ title: 'Reading environment variables (Node.js)', href: 'https://nodejs.org/learn/command-line/how-to-read-environment-variables-from-nodejs' }] },

  /* Databases */
  databases: { notes: ['dbms/introduction', 'dbms/data-models'], docs: [pg('Concepts (PostgreSQL)', 'tutorial-concepts'), { title: 'NoSQL explained (MongoDB)', href: 'https://www.mongodb.com/resources/basics/databases/nosql-explained' }] },
  'sql-tables': { notes: ['dbms/relational-model', 'dbms/keys'], docs: [pg('Creating a new table (PostgreSQL)', 'tutorial-table'), pg('Constraints (PostgreSQL)', 'ddl-constraints')] },
  'sql-select': { notes: ['dbms/sql-basics'], docs: [pg('Querying a table (PostgreSQL)', 'tutorial-select'), pg('Aggregate functions (PostgreSQL)', 'tutorial-agg')] },
  'sql-write': { notes: ['dbms/sql-basics'], docs: [pg('Populating a table (PostgreSQL)', 'tutorial-populate'), pg('Updates (PostgreSQL)', 'tutorial-update')] },
  'sql-joins': { notes: ['dbms/sql-joins'], docs: [pg('Joins between tables (PostgreSQL)', 'tutorial-join')] },
  documents: { notes: ['mongodb/documents'], docs: [mongo('Documents (MongoDB)', 'core/document')] },
  crud: { notes: ['mongodb/crud'], docs: [mongo('CRUD operations (MongoDB)', 'crud')] },
  'embed-reference': { notes: ['mongodb/embed-reference'], docs: [mongo('Data modeling (MongoDB)', 'data-modeling')] },
  indexes: { notes: ['mongodb/indexes'], docs: [mongo('Indexes (MongoDB)', 'indexes')] },
  mongoose: { notes: ['mongodb/mongoose'], docs: [{ title: 'Schemas (Mongoose)', href: 'https://mongoosejs.com/docs/guide.html' }] },
  aggregation: { notes: ['mongodb/aggregation'], docs: [mongo('Aggregation (MongoDB)', 'aggregation')] },
  transactions: { notes: ['mongodb/transactions', 'dbms/transactions'], docs: [mongo('Transactions (MongoDB)', 'core/transactions')] },

  /* Python */
  'py-intro': { notes: ['python/meet-python'], docs: [py('An informal introduction to Python', 'introduction')] },
  'py-control': { notes: ['python/control-flow'], docs: [py('More control flow tools', 'controlflow')] },
  'py-collections': { notes: ['python/collections'], docs: [py('Data structures', 'datastructures')] },
  'py-packages': { notes: ['python/packages-files'], docs: [py('Modules', 'modules'), py('Virtual environments and packages', 'venv'), py('Input and output', 'inputoutput')] },
  'py-api': { notes: ['python/fastapi'], docs: [{ title: 'FastAPI: first steps', href: 'https://fastapi.tiangolo.com/tutorial/first-steps/' }, { title: 'HTTPX documentation', href: 'https://www.python-httpx.org/' }] },
};

/* ---------------- helpers (no need to edit below) ---------------- */

export const getSubject = (id: string | undefined) => SUBJECTS.find((s) => s.id === id);
export const subjectHref = (s: Subject) => `/fundamentals/${s.id}`;
/** 1 for the first subject. */
export const subjectNum = (s: Subject) => SUBJECTS.indexOf(s) + 1;
