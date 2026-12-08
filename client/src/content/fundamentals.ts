/**
 * STAGE 0 · FUNDAMENTALS — every subject a developer needs, and the topics inside each one.
 *
 *   /stage/fundamentals           the subjects, as cards, in the recommended order (all open)
 *   /fundamentals/<subject>       one subject: its topics, in order — nothing else
 *
 * A topic is learned for understanding, concept by concept (VISION §7 #13):
 *   the idea      one sentence: what you should understand
 *   the concepts  the ideas inside it, in the order to understand them
 *   1 Learn       the live diagram that teaches it (a lesson, content/courses/mern/lessons/<id>.ts)
 *   2 Notes       the handwritten notes for it (a notebook page, content/notebooks/<book>/pages/<page>.ts)
 *   3 Docs        the official reference, for when you build
 *
 * Fundamentals teaches the subjects. Stages 1–5 (Plan → Survive) are where they're put to work on a
 * real product.
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * THIS FILE IS A TEMPLATE — how to add something
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * A subject      add an entry to SUBJECTS, in the order a learner should meet it.
 * Its topics     two ways (Python shows the new one; the others still use the old one until re-planned):
 *                · `topics` — each topic written out here: id, title, idea, concepts, and `learn`
 *                  (the lesson that teaches it, optionally at a step: several topics may share a lesson).
 *                  A topic with no lesson yet shows "live diagram coming" (no empty rooms).
 *                · `sections` — `{ part: '<part id>' }`: every lesson of that course part is a topic, in
 *                  course order; its notes and docs go in TOPICS below (by lesson id).
 * Notes          'book/page' — a page listed in that notebook. Until the page is written, the topic
 *                shows "notes coming" instead of a link.
 * Docs           official documentation only, and check that every link opens before adding it.
 *
 * AI drafted the subjects, concepts, notes and docs; the owner reviews them.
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

/** One topic — of a subject, a layer or a stage — written out for understanding: the idea, then the concepts inside it. */
export interface Topic {
  /** Unique in its subject: the anchor on the subject page (#topic-<id>). */
  id: string;
  title: string;
  /** What you should understand, in one sentence. */
  idea: string;
  /** The concepts inside the topic, in the order to understand them. */
  concepts: string[];
  /** The live diagram that teaches it: a lesson of course.ts, opened at a step (1-based) if given. */
  learn?: { lesson: string; step?: number };
  /** The Manual chapter that explains it as a whole problem (content/manual/chapters.ts). */
  read?: string;
  /** A tool page to do it in, e.g. the Planner. */
  tool?: Doc;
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
  /** The topics, written out (see the template notes above). When given, `sections` is not used. */
  topics?: Topic[];
  /** The topics as course parts: every lesson of each part is a topic. */
  sections?: SubjectSection[];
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
const pyLib = (title: string, page: string): Doc => ({ title, href: `https://docs.python.org/3/library/${page}.html` });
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
    notebooks: ['linux', 'vibe-coding', 'os'],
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
    tagline: 'A language that reads like plain English — and the door to AI and data',
    canDo: 'Write Python programs that store data, decide, repeat, reuse code in functions, handle errors, work with files, model things as objects — and reason about how fast your code is.',
    icon: Code,
    tone: 'warn',
    topics: [
      {
        id: 'variables-types',
        title: 'Variables & data types',
        idea: 'A variable is a name that points at a value — and every value has a type that decides what you can do with it.',
        concepts: [
          'A variable is a name bound to a value with =',
          'The value has the type, not the name',
          'The basic types: int, float, str, bool and None',
          'Ask a value what it is: type() and isinstance()',
          'Dynamic typing: the same name can later point at a different type',
          'Convert between types: int(), float(), str(), bool()',
          'Mutable and immutable values',
        ],
        learn: { lesson: 'py-intro', step: 3 },
        notes: ['python/variables-types'],
        docs: [py('An informal introduction to Python', 'introduction'), pyLib('Built-in types', 'stdtypes')],
      },
      {
        id: 'strings-numbers',
        title: 'Strings & numbers',
        idea: 'Numbers do arithmetic and strings hold text — each with its own operators, methods and surprises.',
        concepts: [
          'Arithmetic: + - * / // % **',
          '/ always gives a float; // rounds down; % is the remainder',
          'Floats are approximate: 0.1 + 0.2 is not exactly 0.3',
          'A string is an immutable sequence: index it and slice it',
          'f-strings put values into text',
          'Everyday string methods: strip, split, join, replace, lower, upper',
          'input() always returns a string',
        ],
        learn: { lesson: 'py-intro', step: 4 },
        notes: ['python/strings-numbers'],
        docs: [py('Numbers and text', 'introduction'), pyLib('String methods (built-in types)', 'stdtypes'), py('Floating-point arithmetic', 'floatingpoint')],
      },
      {
        id: 'collections',
        title: 'Lists, tuples, sets & dictionaries',
        idea: 'Four ways to hold many values — and choosing the right one is about order, change and how you look things up.',
        concepts: [
          'List: ordered, and you can change it',
          'Tuple: ordered, and fixed once made',
          'Set: unique items, and a fast "is it in here?"',
          'Dictionary: keys mapped to values; .get() for a key that may be missing',
          'Indexing and slicing',
          'Two names can point at the same list',
          'Comprehensions: build one collection from another in a line',
          'Which one to choose, and why',
        ],
        learn: { lesson: 'py-collections', step: 1 },
        notes: ['python/collections'],
        docs: [py('Data structures', 'datastructures')],
      },
      {
        id: 'conditions',
        title: 'Conditions',
        idea: 'A program decides what to do by testing whether something is true.',
        concepts: [
          'Comparisons give True or False',
          'if, elif and else',
          'Indentation marks which lines belong to the block',
          'Combine tests with and, or, not',
          'Truthy and falsy: 0, "", [], {} and None count as false',
          '== compares values; is checks for the same object',
          'One-line choice: a if condition else b',
          'match / case for many shapes of one value (Python 3.10+)',
        ],
        learn: { lesson: 'py-control', step: 1 },
        notes: ['python/conditions'],
        docs: [py('More control flow tools', 'controlflow')],
      },
      {
        id: 'loops',
        title: 'Loops',
        idea: 'A loop repeats work — over every item in a collection, or until a condition stops it.',
        concepts: [
          'for goes over anything iterable: lists, strings, dicts, files',
          'range() for counting',
          'while repeats until its condition is false — make sure it becomes false',
          'break leaves the loop; continue skips to the next round',
          'enumerate() gives the position too; zip() walks two lists together',
          'Loop over a dictionary with .items()',
          'Don’t change a list while you loop over it',
        ],
        learn: { lesson: 'py-control', step: 4 },
        notes: ['python/loops'],
        docs: [py('More control flow tools', 'controlflow')],
      },
      {
        id: 'functions',
        title: 'Functions',
        idea: 'A function gives a piece of work a name, so you can reuse it with different inputs and get a result back.',
        concepts: [
          'def names a piece of work',
          'Parameters are the inputs; arguments are the values you pass',
          'return gives a value back; print only shows it',
          'Default values and keyword arguments',
          'The mutable default trap: def add(item, items=[])',
          'Scope: names inside a function are local',
          'Functions are values: pass them to other functions',
          'lambda, *args and **kwargs',
        ],
        learn: { lesson: 'py-control', step: 6 },
        notes: ['python/functions'],
        docs: [py('Defining functions (control flow tools)', 'controlflow')],
      },
      {
        id: 'exceptions',
        title: 'Exception handling',
        idea: 'When something goes wrong Python raises an exception — you can read it, catch it, and recover.',
        concepts: [
          'An error stops the program: read the traceback from the bottom up',
          'try / except catches it',
          'Catch the specific exception, not everything',
          'else runs when nothing failed; finally always runs',
          'raise your own exception',
          'The common ones: ValueError, TypeError, KeyError, IndexError, FileNotFoundError',
        ],
        learn: { lesson: 'py-control', step: 8 },
        notes: ['python/exceptions'],
        docs: [py('Errors and exceptions', 'errors'), pyLib('Built-in exceptions', 'exceptions')],
      },
      {
        id: 'files',
        title: 'File handling',
        idea: 'Programs keep data after they stop by writing it to files — and read it back later.',
        concepts: [
          'open() and its modes: r (read), w (write, replaces), a (append)',
          'with closes the file for you, even after an error',
          'Read it all at once, or line by line',
          'Say the encoding: open(path, encoding="utf-8")',
          'Paths that work on every computer: pathlib',
          'Save and load structured data with json',
          'Tables of data with csv',
        ],
        learn: { lesson: 'py-packages', step: 7 },
        notes: ['python/files'],
        docs: [py('Reading and writing files', 'inputoutput'), pyLib('pathlib', 'pathlib'), pyLib('json', 'json'), pyLib('csv', 'csv')],
      },
      {
        id: 'modules-packages',
        title: 'Modules & packages',
        idea: 'Code is split into files you import — your own, Python’s standard library, and packages other people wrote.',
        concepts: [
          'A module is a .py file; import it to use what’s inside',
          'import x · from x import y · import x as z',
          'The standard library: what comes with Python',
          'if __name__ == "__main__": code that runs only when the file is run directly',
          'A package is a folder of modules',
          'pip installs packages from PyPI',
          'A virtual environment keeps each project’s packages apart',
          'Write the dependencies down: requirements.txt or pyproject.toml',
        ],
        learn: { lesson: 'py-packages', step: 1 },
        notes: ['python/modules-packages'],
        docs: [py('Modules', 'modules'), py('Virtual environments and packages', 'venv')],
      },
      {
        id: 'oop',
        title: 'Object-oriented programming',
        idea: 'A class describes a kind of thing — its data and what it can do — and objects are the things made from it.',
        concepts: [
          'Everything in Python is an object',
          'A class is the blueprint; an object (instance) is one thing made from it',
          '__init__ sets up a new object; self is the object itself',
          'Attributes hold its data; methods are what it can do',
          'Inheritance: a class built on another; super()',
          'Private by convention: a leading _name',
          'Special methods: __str__, __repr__, __eq__',
          'dataclasses for classes that mostly hold data',
        ],
        notes: ['python/oop'],
        docs: [py('Classes', 'classes'), pyLib('dataclasses', 'dataclasses')],
      },
      {
        id: 'dsa-basics',
        title: 'Basics of DSA',
        idea: 'Data structures are ways to hold data, algorithms are steps to solve a problem — and the right pair decides how fast your code is.',
        concepts: [
          'What a data structure is, and what an algorithm is',
          'Big-O: how the work grows as the input grows',
          'Lookups: in on a list checks every item; on a set or dict it’s about one step',
          'Stack (last in, first out) and queue (first in, first out): list and collections.deque',
          'Linear search and binary search',
          'Sorting: sorted(), .sort() and key=',
          'Recursion: a function that calls itself, with a base case',
        ],
        notes: ['python/dsa-basics', 'dsa/complexity'],
        docs: [{ title: 'Sorting techniques (Python docs)', href: 'https://docs.python.org/3/howto/sorting.html' }, pyLib('collections (deque)', 'collections'), pyLib('bisect (binary search)', 'bisect')],
      },
    ],
    notebooks: ['python', 'dsa'],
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
};

/* ---------------- helpers (no need to edit below) ---------------- */

export const getSubject = (id: string | undefined) => SUBJECTS.find((s) => s.id === id);
export const subjectHref = (s: Subject) => `/fundamentals/${s.id}`;
/** 1 for the first subject. */
export const subjectNum = (s: Subject) => SUBJECTS.indexOf(s) + 1;
