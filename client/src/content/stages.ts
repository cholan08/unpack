/**
 * THE SPINE OF THE APP — the six stages, in the order a builder meets them.
 *
 *   0 Fundamentals  the basics everything stands on   a numbered track: tools → networking → the web → HTML → CSS →
 *                                                      first ship → Git → JavaScript → TypeScript → React → Node →
 *                                                      Express → databases (SQL, then NoSQL) → Python
 *   1 Plan          solve the problem                  (thinking — no layer yet)
 *   2 Build         architecture, code & features      layers 01–04
 *   3 Ship          host & deploy                      layers 05–07
 *   4 Protect       security                           layers 08–09
 *   5 Survive       performance & recovery             layers 10–13
 *
 * The Manual page (`/`) draws these stages as a map; every stage has its own page (`/stage/<id>`) that
 * lists everything in it, group by group. The sidebar, the breadcrumbs and search read from here too.
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * THIS FILE IS A TEMPLATE — how to add something
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * 1. Find the stage, then the group it belongs in (or add a new group: `{ title, note?, items: [] }`).
 * 2. Add one reference to `items`. A reference is a short string:
 *
 *      'chapter:identity'     a Manual chapter            (content/manual/chapters.ts)
 *      'lesson:closures'      one lesson of the course    (content/courses/mern/course.ts)
 *      'part:react'           a whole course part, shown with all its lessons
 *      'notebook:html'        a notebook                  (content/notebooks/<id>/)
 *      'tool:react'           a Skill Pack tool page      (site/skillpack/data.ts)
 *
 *    …or, for any other page, an object: `{ href: '/errors', title: 'Common errors', text: 'One line.' }`
 *
 * 3. That's all. The stage page, the counts on the map and the search pick it up.
 *
 * A stage can also have a `track`: numbered steps in the one order to learn them (Fundamentals has one).
 * Each step is a problem, the tool that answers it here, what you can do once it's done, and its items —
 * the same references as a group's. The stage page draws the track first, then the groups.
 *
 * Rules: keep items in the order a learner should meet them. A group with no items is not shown
 * (no empty rooms). In dev, a reference that points at nothing is drawn as a red "missing" slip and
 * the console lists any chapter, lesson or notebook that no stage mentions yet.
 */
import { Activity, GraduationCap, Hammer, Lightbulb, Rocket, ShieldCheck, type LucideIcon } from 'lucide-react';
import type { Tone } from '@/engine/types';

export type StageId = 'fundamentals' | 'plan' | 'build' | 'ship' | 'protect' | 'survive';

/** What a stage item points at. See the template notes above. */
export type Ref =
  | `chapter:${string}`
  | `lesson:${string}`
  | `part:${string}`
  | `notebook:${string}`
  | `tool:${string}`
  | { href: string; title: string; text?: string };

export interface Group {
  title: string;
  /** One line under the title: why this group is here. */
  note?: string;
  /** A project to build: also shown as a flag on the stage map. */
  project?: boolean;
  items: Ref[];
}

/** One step of a stage's track: a problem, the tool that answers it, and everything for it. */
export interface Step {
  /** Stable id: the page anchor (`#step-html`). */
  id: string;
  /** The problem, in the learner's words: "Give a page structure". */
  problem: string;
  /** The tool that answers it here: "HTML". */
  tool: string;
  /** What you can do once the step is finished — who you're becoming. */
  canDo: string;
  /** A project to ship rather than lessons to read: drawn as a flag, and listed on the map. */
  project?: boolean;
  items: Ref[];
}

export interface Layer {
  /** 1–13: the layer's place in the production stack. */
  n: number;
  name: string;
  /** What it is, in everyday words. */
  plain: string;
  /** The Manual chapter that teaches it. */
  chapter: string;
}

export interface Stage {
  id: StageId;
  name: string;
  /** What this stage is for, in a few words. */
  job: string;
  /** The question this stage answers — the curiosity hook. */
  question: string;
  /** What you do here, one or two sentences. */
  text: string;
  tone: Tone;
  icon: LucideIcon;
  /** The production layers this stage stands on (none for Fundamentals and Plan). */
  layers: Layer[];
  /** Numbered steps in the one order to learn them (Fundamentals). Drawn before the groups. */
  track?: Step[];
  /** Everything else in the stage, in the order to meet it. */
  groups: Group[];
}

export const STAGES: Stage[] = [
  /* ───────────────────────── 0 · FUNDAMENTALS ───────────────────────── */
  {
    id: 'fundamentals',
    name: 'Fundamentals',
    job: 'Where everything starts',
    question: 'What do I need to know before I build anything?',
    text: 'Fourteen steps from a computer you’ve never coded on to a server that stores data: your tools, how the internet and the web work, HTML and CSS (then put your first page online), Git, JavaScript, TypeScript, React, Node, Express, SQL and NoSQL databases, and Python as a second language.',
    tone: 'neutral',
    icon: GraduationCap,
    layers: [],
    track: [
      {
        id: 'tools',
        problem: 'Set up your computer',
        tool: 'Terminal, editor & AI',
        canDo: 'You can find your files, run commands in a terminal, write code in an editor, and ask an AI assistant for help — then check what it tells you.',
        items: ['part:tools', 'notebook:linux'],
      },
      {
        id: 'internet',
        problem: 'How the internet moves data',
        tool: 'Networking',
        canDo: 'You can explain how a message finds one computer among billions: packets, IP addresses, ports, DNS and TCP.',
        items: ['chapter:how-the-internet-works', 'part:network', 'notebook:networks'],
      },
      {
        id: 'web',
        problem: 'How a web page reaches you',
        tool: 'The web: HTTP & browsers',
        canDo: 'You can trace a page load from the address bar to pixels, and read an HTTP request and its response.',
        items: ['chapter:how-the-web-works', 'part:web', 'notebook:web-development'],
      },
      {
        id: 'html',
        problem: 'Give a page structure',
        tool: 'HTML',
        canDo: 'You can write a page with headings, links, images and a form, using tags that say what each part is — so browsers, search engines and screen readers understand it.',
        items: [
          'part:html',
          { href: '/playground?ex=html-first-page', title: 'Playground: your first web page', text: 'Write HTML and see it drawn as you type.' },
          'notebook:html',
        ],
      },
      {
        id: 'css',
        problem: 'Make it look right',
        tool: 'CSS',
        canDo: 'You can style a page, lay it out with flexbox and grid, and make the same page work on a phone and a laptop.',
        items: [
          'part:css',
          { href: '/playground?ex=css-flexbox', title: 'Playground: lay things out with flexbox', text: 'Move boxes around with a few lines of CSS.' },
          'notebook:css',
        ],
      },
      {
        id: 'first-ship',
        problem: 'Put it online',
        tool: 'Your first ship',
        canDo: 'You have a page you made on the internet, with a real link you can send to anyone.',
        project: true,
        items: ['chapter:first-ship'],
      },
      {
        id: 'git',
        problem: 'Save every version',
        tool: 'Git & GitHub',
        canDo: 'You can save snapshots of your work, undo mistakes, try ideas on a branch, and push a project to GitHub.',
        items: ['part:git-github', 'notebook:git'],
      },
      {
        id: 'js',
        problem: 'Make it do things',
        tool: 'JavaScript',
        canDo: 'You can write programs: store data, make decisions, loop, write functions, change the page when someone clicks, and fetch data from a server.',
        items: [
          'part:js-basics',
          'part:js-browser',
          'part:js',
          'chapter:how-code-runs',
          { href: '/playground?ex=js-values', title: 'Playground: JavaScript', text: 'Values and references, functions, arrays, the event loop.' },
          'notebook:javascript',
        ],
      },
      {
        id: 'ts',
        problem: 'Catch mistakes before they run',
        tool: 'TypeScript',
        canDo: 'You can describe your data with types and let the editor catch a whole class of mistakes before your code ever runs.',
        items: ['part:typescript', { href: '/playground?ex=ts-types', title: 'Playground: types for your data', text: 'Add types and watch the mistakes show up.' }, 'notebook:typescript'],
      },
      {
        id: 'react',
        problem: 'Build screens from pieces',
        tool: 'React',
        canDo: 'You can build an interface from components, keep state, respond to what people do, and show data from a server.',
        items: [
          'part:react',
          { href: '/playground?ex=react-counter', title: 'Playground: React', text: 'State, props, and a to-do list to finish.' },
          'notebook:react',
          'notebook:nextjs',
        ],
      },
      {
        id: 'node',
        problem: 'Run code outside the browser',
        tool: 'Node.js & npm',
        canDo: 'You can run JavaScript on your own computer, install packages with npm, write scripts that read and write files, and start a tiny web server.',
        items: ['part:node', 'notebook:nodejs'],
      },
      {
        id: 'express',
        problem: 'Answer requests',
        tool: 'Express',
        canDo: 'You can build an API: routes, middleware, JSON in and out, errors, validation and secrets kept out of your code.',
        items: [
          'part:server',
          { href: '/playground?ex=express-hello', title: 'Playground: Express', text: 'A server you can send requests to: routes, JSON, middleware.' },
          'notebook:express',
        ],
      },
      {
        id: 'data',
        problem: 'Store data',
        tool: 'SQL & NoSQL databases',
        canDo: 'You can design tables and documents, read and write them with SQL and with MongoDB, and choose the right kind of database for a product.',
        items: ['chapter:how-data-is-stored', 'part:sql', 'part:mongo', 'notebook:dbms', 'notebook:mongodb'],
      },
      {
        id: 'python',
        problem: 'Learn a second language',
        tool: 'Python',
        canDo: 'You can read and write Python and see the same ideas — values, loops, functions, packages, an API — in a second language. It’s also the door to AI and data work.',
        items: ['part:python'],
      },
    ],
    groups: [
      {
        title: 'Practise any step',
        note: 'Write the code and run it right here — examples to change, exercises that check your work.',
        items: [{ href: '/playground', title: 'Playground', text: 'HTML & CSS, JavaScript, React, Express and TypeScript, running in your browser.' }],
      },
      {
        title: 'Go deeper: computer science',
        note: 'The ideas underneath, for when you’re curious: the operating system, and data structures & algorithms.',
        items: ['notebook:os', 'notebook:dsa'],
      },
    ],
  },

  /* ───────────────────────── 1 · PLAN ───────────────────────── */
  {
    id: 'plan',
    name: 'Plan',
    job: 'Solve the problem',
    question: 'What exactly are we solving, and for whom?',
    text: 'Before any code: who has the problem, what hurts, and the smallest thing that fixes it. Then sketch how the parts fit together.',
    tone: 'warn',
    icon: Lightbulb,
    layers: [],
    groups: [
      {
        title: 'Think it through',
        items: ['chapter:plan', 'chapter:design'],
      },
      {
        title: 'Plan your own app',
        note: 'Choose the stack, draw the architecture, lay out the folders and walk through each workflow.',
        items: [{ href: '/planner', title: 'Planner', text: 'Six steps from an idea to a plan you can build from — or hand to your AI assistant.' }],
      },
      {
        title: 'Practise on real apps',
        note: 'Three products designed end to end, so you see the same blocks combine differently.',
        items: ['chapter:design-studies', 'part:build'],
      },
      {
        title: 'Go deeper',
        items: ['notebook:system-design'],
      },
    ],
  },

  /* ───────────────────────── 2 · BUILD ───────────────────────── */
  {
    id: 'build',
    name: 'Build',
    job: 'Architecture, code & features',
    question: 'How do the parts talk to each other?',
    text: 'Turn the plan into a working app: the screens, the server, the data, and who can sign in. Then add the features your product needs. With AI as your pair.',
    tone: 'client',
    icon: Hammer,
    layers: [
      { n: 1, name: 'Frontend Foundations', plain: 'The screens people see and click.', chapter: 'show-it' },
      { n: 2, name: 'APIs & Backend Logic', plain: 'The server that answers every request.', chapter: 'answer-requests' },
      { n: 3, name: 'Database & Storage', plain: 'Where data and files are kept.', chapter: 'remember' },
      { n: 4, name: 'Auth & Permissions', plain: 'Who you are, and what you may do.', chapter: 'identity' },
    ],
    groups: [
      {
        title: 'How one app works',
        items: [{ href: '/#anatomy', title: 'How one app works, start to finish', text: 'One app drawn end to end: every part, and the request that travels through them.' }],
      },
      {
        title: 'Wire the stack together',
        note: 'Lessons that connect React, Express and MongoDB, and sign people in.',
        items: [
          'part:connect',
          'lesson:authn-authz',
          'lesson:hashing',
          'lesson:sessions-tokens',
          'lesson:jwt-auth',
          'lesson:protected-routes',
        ],
      },
      {
        title: 'Features',
        note: 'Add only what your product needs.',
        items: [
          'chapter:interact',
          'chapter:files',
          'chapter:realtime',
          'chapter:search',
          'chapter:background',
          'chapter:notify',
          'chapter:payments',
          'chapter:ai',
          'chapter:integrate',
          'chapter:automate',
        ],
      },
      {
        title: 'Feature lessons',
        items: ['part:extend'],
      },
      {
        title: 'Techniques: how you work while building',
        items: ['chapter:build-with-ai', 'chapter:debug', 'chapter:read-code', { href: '/errors', title: 'Common errors', text: 'The errors everyone meets, what they mean and how to fix them.' }],
      },
      {
        title: 'Go deeper',
        items: ['notebook:rest-apis', 'notebook:backend-engineering', 'notebook:auth', 'notebook:ai-fundamentals', 'notebook:vibe-coding', 'notebook:n8n'],
      },
      {
        title: 'Build a full app',
        project: true,
        items: ['chapter:taskflow'],
      },
    ],
  },

  /* ───────────────────────── 3 · SHIP ───────────────────────── */
  {
    id: 'ship',
    name: 'Ship',
    job: 'Host & deploy',
    question: 'How does code on my laptop reach everyone?',
    text: 'Put the app on the internet with a real link, and make every later change reach users safely.',
    tone: 'net',
    icon: Rocket,
    layers: [
      { n: 5, name: 'Hosting & Deployment', plain: 'Putting your app on the internet.', chapter: 'ship' },
      { n: 6, name: 'Cloud & Compute', plain: 'The machines your code runs on.', chapter: 'how-code-ships' },
      { n: 7, name: 'CI/CD & Version Control', plain: 'Every change saved, tested, shipped.', chapter: 'collaborate' },
    ],
    groups: [
      {
        title: 'Don’t break it',
        items: ['chapter:testing'],
      },
      {
        title: 'Lessons',
        items: ['part:ship'],
      },
      {
        title: 'Go deeper',
        items: ['notebook:git', 'notebook:testing', 'notebook:cicd', 'notebook:docker', 'notebook:aws', 'notebook:kubernetes'],
      },
    ],
  },

  /* ───────────────────────── 4 · PROTECT ───────────────────────── */
  {
    id: 'protect',
    name: 'Protect',
    job: 'Security',
    question: 'What happens when someone tries to break in?',
    text: 'Real users bring real attackers. Lock down the data, the secrets and every endpoint before you invite people in.',
    tone: 'auth',
    icon: ShieldCheck,
    layers: [
      { n: 8, name: 'Security & RLS', plain: 'Every door locked, down to each row.', chapter: 'protect' },
      { n: 9, name: 'Rate Limiting', plain: 'One user can’t flood the server.', chapter: 'protect' },
    ],
    groups: [
      {
        title: 'Lessons',
        items: ['lesson:web-attacks', 'lesson:rate-limiting'],
      },
      {
        title: 'Go deeper',
        items: ['notebook:web-security'],
      },
    ],
  },

  /* ───────────────────────── 5 · SURVIVE ───────────────────────── */
  {
    id: 'survive',
    name: 'Survive',
    job: 'Performance & recovery',
    question: 'What happens when 10,000 people show up at once?',
    text: 'Stay fast and stay up as traffic grows, and know what broke before your users tell you.',
    tone: 'ok',
    icon: Activity,
    layers: [
      { n: 10, name: 'Caching & CDN', plain: 'Fast answers, served from nearby.', chapter: 'fast' },
      { n: 11, name: 'Load Balancing & Scaling', plain: 'More servers when more people come.', chapter: 'scale' },
      { n: 12, name: 'Error Tracking & Logs', plain: 'Know what broke, and why.', chapter: 'observe' },
      { n: 13, name: 'Availability & Recovery', plain: 'Stay up, and come back after a crash.', chapter: 'scale' },
    ],
    groups: [
      {
        title: 'Lessons',
        items: ['lesson:caching', 'lesson:pagination', 'lesson:observability'],
      },
      {
        title: 'After launch',
        items: ['chapter:iterate'],
      },
      {
        title: 'Go deeper',
        items: ['notebook:redis'],
      },
      {
        title: 'Solve a real client’s problem',
        note: 'Everything together, with less help each time.',
        project: true,
        items: ['chapter:briefs'],
      },
    ],
  },
];

/* ---------------- helpers (no need to edit below) ---------------- */

/** All 13 layers in order, each with the stage it belongs to. */
export const LAYERS: (Layer & { stage: Stage })[] = STAGES.flatMap((s) => s.layers.map((l) => ({ ...l, stage: s })));

export const getStage = (id: string | undefined) => STAGES.find((s) => s.id === id);
/** 0 for Fundamentals, 1 for Plan, … */
export const stageNum = (s: Stage) => STAGES.indexOf(s);
export const stageHref = (s: Stage) => `/stage/${s.id}`;

/** A string reference split into its kind and id: 'lesson:closures' → ['lesson', 'closures']. */
export function splitRef(ref: Ref): [kind: string, id: string] | undefined {
  if (typeof ref !== 'string') return undefined;
  const i = ref.indexOf(':');
  return [ref.slice(0, i), ref.slice(i + 1)];
}

/** Every item a stage holds, in order: its track's steps, then its groups. */
export const stageRefs = (s: Stage): Ref[] => [...(s.track ?? []).flatMap((st) => st.items), ...s.groups.flatMap((g) => g.items)];

/** Every chapter id a stage mentions: its layers' chapters, then the chapters in its track and groups. */
export function stageChapterIds(s: Stage): string[] {
  const ids = [...s.layers.map((l) => l.chapter), ...stageRefs(s).map(splitRef).flatMap((r) => (r?.[0] === 'chapter' ? [r[1]] : []))];
  return [...new Set(ids)];
}

const CHAPTER_STAGE = new Map<string, Stage>();
for (const s of STAGES) for (const id of stageChapterIds(s)) if (!CHAPTER_STAGE.has(id)) CHAPTER_STAGE.set(id, s);

/** The stage a chapter belongs to (the first that mentions it). */
export const stageOfChapter = (chapterId: string) => CHAPTER_STAGE.get(chapterId);
