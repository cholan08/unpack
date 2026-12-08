/**
 * THE SPINE OF THE APP — the six stages, in the order a builder meets them.
 *
 *   0 Fundamentals  every subject a developer needs    subjects → topics (content/fundamentals.ts)
 *   1 Plan          solve the problem                  topics (no layer yet)
 *   2 Build         architecture, code & features      layers 01–04 → topics, + "while you build" topics
 *   3 Ship          host & deploy                      layers 05–07 → topics
 *   4 Protect       security                           layers 08–09 → topics
 *   5 Survive       performance & recovery             layers 10–13 → topics
 *
 * Every page has one job, like Fundamentals: a stage page (`/stage/<id>`) shows its layers as cards (Plan
 * shows its topics); a layer page (`/stage/<id>/<layer>`) shows that layer's topics, nothing else. The
 * Manual map, the sidebar, the breadcrumbs and search read from here too.
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * THIS FILE IS A TEMPLATE — how to add something
 * ─────────────────────────────────────────────────────────────────────────────────────────────────
 * A topic     add it to its layer's `topics` (or the stage's own `topics`), in the order to learn it.
 *             The same shape as a Fundamentals topic (content/fundamentals.ts → Topic):
 *               id, title, idea (one sentence: what to understand), concepts (in order),
 *               learn   { lesson, step? } — the live diagram that teaches it
 *               read    a Manual chapter id — the problem explained as a whole
 *               tool    { title, href } — a tool page to do it in (the Planner)
 *               notes   notebook pages 'book/page' — if left out, the notes of its lesson (content/lessonNotes.ts)
 *               docs    official documentation only — check every link opens
 * A layer     { id, n, name, plain, chapter, topics } — `chapter` is the layer's own chapter.
 * A project   `project: '<chapter id>'` — one card at the end of the stage, and a flag on the map.
 *
 * Rules: every chapter, lesson and notebook belongs somewhere — in dev, the console lists any that no stage
 * mentions. No empty rooms: a topic with nothing to open yet says so.
 *
 * AI drafted the topics and concepts; the owner reviews them.
 */
import { Activity, GraduationCap, Hammer, Lightbulb, Rocket, ShieldCheck, type LucideIcon } from 'lucide-react';
import type { Tone } from '@/engine/types';
import { SUBJECTS, type Doc, type Subject, type Topic } from './fundamentals';
import { LESSON_NOTES } from './lessonNotes';

export type StageId = 'fundamentals' | 'plan' | 'build' | 'ship' | 'protect' | 'survive';

/** What a stage holds, as a short reference (used for search, counts and the "nothing left out" check). */
export type Ref =
  | `chapter:${string}`
  | `lesson:${string}`
  | `part:${string}`
  | `notebook:${string}`
  | `tool:${string}`
  | { href: string; title: string; text?: string };

export interface Layer {
  /** The page: /stage/<stage>/<id>. */
  id: string;
  /** 1–13: the layer's place in the production stack. */
  n: number;
  name: string;
  /** What it is, in everyday words. */
  plain: string;
  /** The Manual chapter that explains it as a whole. */
  chapter: string;
  /** Its topics, in the order to learn them. */
  topics: Topic[];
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
  /** The subjects taught in this stage (Fundamentals): content/fundamentals.ts. */
  subjects?: Subject[];
  /** Topics that belong to the stage itself, not to one layer: all of Plan; "while you build" in Build. */
  topics?: Topic[];
  /** The project that closes the stage: a chapter id, shown as one card and as a flag on the map. */
  project?: string;
}

/* ---------------- docs helpers ---------------- */
const mdn = (title: string, path: string): Doc => ({ title, href: `https://developer.mozilla.org/en-US/docs/${path}` });
const react = (title: string, path: string): Doc => ({ title, href: `https://react.dev/${path}` });

export const STAGES: Stage[] = [
  /* ───────────────────────── 0 · FUNDAMENTALS ───────────────────────── */
  {
    id: 'fundamentals',
    name: 'Fundamentals',
    job: 'Where everything starts',
    question: 'What do I need to know before I build anything?',
    text: 'Pick a subject. Inside it, the topics in order — each one learned concept by concept.',
    tone: 'neutral',
    icon: GraduationCap,
    layers: [],
    subjects: SUBJECTS,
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
    topics: [
      {
        id: 'problem',
        title: 'Understand the problem',
        idea: 'A product is the answer to someone’s problem — so first find out exactly whose, and what it costs them.',
        concepts: [
          'Who has the problem, and what they’re trying to get done',
          'What it costs them today: time, money, mistakes',
          'Talk to them before you build',
          'The smallest thing that solves it (the first version)',
          'What “done” means: the few things it must do',
          'What you will not build yet',
        ],
        read: 'plan',
      },
      {
        id: 'design',
        title: 'Design how the parts fit',
        idea: 'Before building, sketch the parts — screens, server, data — and how a request travels between them.',
        concepts: [
          'The parts: frontend, backend, database, outside services',
          'The data model: the things your app stores, and how they relate',
          'The API: what the frontend can ask the backend',
          'Follow one request through every part',
          'Write the numbers down: users, data, requests',
          'Choose boring, proven tools unless you have a reason',
        ],
        read: 'design',
        notes: ['system-design/approach'],
      },
      {
        id: 'design-todo',
        title: 'Design a todo app',
        idea: 'The smallest real product, designed end to end: requirements, data, API and structure.',
        concepts: ['Turn requirements into numbers', 'A data model you can query', 'The API surface', 'Backend and frontend structure', 'Security and shipping checklists'],
        learn: { lesson: 'design-todo' },
        read: 'design-studies',
      },
      {
        id: 'design-cart',
        title: 'Design a shopping cart',
        idea: 'Money and stock change the design: the server decides prices, and an order must never happen twice.',
        concepts: ['Guest carts, merged on login', 'Prices come from the server', 'Reserve stock at checkout', 'Create each order exactly once', 'Payments confirmed by webhooks'],
        learn: { lesson: 'design-cart' },
      },
      {
        id: 'design-chat',
        title: 'Design a chat app',
        idea: 'Real-time changes the design: save first, then broadcast — and plan for more than one server.',
        concepts: ['A message model built for its queries', 'Sending: save, then broadcast', 'History with cursors', 'Presence and typing', 'Scaling to many servers'],
        learn: { lesson: 'design-chat' },
      },
      {
        id: 'your-plan',
        title: 'Plan your own app',
        idea: 'Turn your idea into a plan you can build from — or hand to your AI assistant.',
        concepts: ['Choose the stack, one decision at a time', 'Draw the architecture', 'Lay out the folders', 'Walk through each workflow', 'Export the plan as Markdown or an AI prompt'],
        tool: { title: 'Open the Planner', href: '/planner' },
      },
    ],
  },

  /* ───────────────────────── 2 · BUILD ───────────────────────── */
  {
    id: 'build',
    name: 'Build',
    job: 'Architecture, code & features',
    question: 'How do the parts talk to each other?',
    text: 'Turn the plan into a working app: the screens, the server, the data, and who can sign in. Then add the features your product needs.',
    tone: 'client',
    icon: Hammer,
    layers: [
      {
        id: 'frontend',
        n: 1,
        name: 'Frontend Foundations',
        plain: 'The screens people see and click.',
        chapter: 'show-it',
        topics: [
          {
            id: 'screens',
            title: 'Screens from components',
            idea: 'Every screen is a tree of small components: data goes in, interface comes out.',
            concepts: [
              'A screen is a tree of components',
              'Props in, interface out',
              'State: what a screen remembers',
              'One layout for every screen size',
              'Accessible by default: real buttons, labels, contrast',
            ],
            read: 'show-it',
            docs: [react('Thinking in React', 'learn/thinking-in-react')],
          },
          {
            id: 'interact',
            title: 'Forms and interaction',
            idea: 'An app answers what people do — and always shows what is happening: loading, saved, or failed.',
            concepts: [
              'Controlled inputs: the state holds the value',
              'Check input in the browser for speed — and again on the server for safety',
              'Loading, empty and error states',
              'Disable the button while it’s sending',
              'Say clearly what went wrong and how to fix it',
            ],
            read: 'interact',
            docs: [mdn('Client-side form validation (MDN)', 'Learn_web_development/Extensions/Forms/Form_validation')],
          },
          {
            id: 'call-api',
            title: 'Talk to your API',
            idea: 'One small API client keeps every request, error and expired session handled the same way.',
            concepts: [
              'One API client module instead of fetch calls everywhere',
              'Errors carry the status and the body',
              'Handle an expired session in one place',
              'Cancel requests you no longer need',
            ],
            learn: { lesson: 'api-from-react' },
          },
        ],
      },
      {
        id: 'backend',
        n: 2,
        name: 'APIs & Backend Logic',
        plain: 'The server that answers every request.',
        chapter: 'answer-requests',
        topics: [
          {
            id: 'request-journey',
            title: 'One request, start to finish',
            idea: 'Follow a click through the browser, the network, the server and the database — and back.',
            concepts: [
              'What fetch() actually sends',
              'Middleware works on the request, in order',
              'The controller never trusts the client',
              'What an ODM like Mongoose adds',
              'Where the time really goes',
            ],
            learn: { lesson: 'request-journey' },
          },
          {
            id: 'api-design',
            title: 'Design the API',
            idea: 'An API is a promise to its callers: clear URLs, honest status codes, one shape for errors.',
            concepts: [
              'Resources and their URLs',
              'Methods: GET reads, POST creates, PATCH/PUT change, DELETE removes',
              'Status codes that tell the truth',
              'Validate every input on the server',
              'One error shape for every failure',
              'Version it before others depend on it',
            ],
            read: 'answer-requests',
            notes: ['rest-apis/rest', 'rest-apis/design', 'backend-engineering/architecture'],
            docs: [mdn('HTTP request methods (MDN)', 'Web/HTTP/Reference/Methods'), mdn('HTTP status codes (MDN)', 'Web/HTTP/Reference/Status')],
          },
          {
            id: 'cors',
            title: 'Cross-origin requests (CORS)',
            idea: 'The browser blocks a page from reading another origin’s responses — unless that server says it may.',
            concepts: [
              'An origin is scheme + host + port',
              'The same-origin policy protects the user',
              'The server allows other origins with headers',
              'Preflight: the browser asks first with OPTIONS',
              'Skip it in development with a proxy',
            ],
            learn: { lesson: 'cors', step: 2 },
            docs: [mdn('CORS (MDN)', 'Web/HTTP/Guides/CORS')],
          },
          {
            id: 'realtime',
            title: 'Real-time updates',
            idea: 'Instead of asking again and again, keep one connection open and let the server push.',
            concepts: ['Why polling wastes work', 'How a WebSocket connection works', 'Broadcasting to a room', 'Authenticating sockets', 'Scaling sockets across servers'],
            learn: { lesson: 'websockets' },
            read: 'realtime',
          },
          {
            id: 'background',
            title: 'Work that happens later',
            idea: 'Slow work doesn’t belong in a request: queue it, answer at once, and let a worker do it.',
            concepts: ['Why slow work doesn’t belong in a request', 'Queues and 202 Accepted', 'Workers, retries and backoff', 'Jobs that are safe to run twice', 'Scheduled jobs'],
            learn: { lesson: 'background-jobs', step: 2 },
            read: 'background',
          },
          {
            id: 'notify',
            title: 'Reach people: email and push',
            idea: 'Messages leave your app through a provider, from a background job — and only with consent.',
            concepts: ['Send email through a provider', 'Send from a background job', 'How push reaches a closed app', 'Consent, preferences and unsubscribe', 'Avoid notification storms'],
            learn: { lesson: 'notifications', step: 2 },
            read: 'notify',
          },
          {
            id: 'payments',
            title: 'Take money',
            idea: 'Never touch card numbers: a payment provider takes the money, and a verified webhook tells you it happened.',
            concepts: ['Never handle card numbers yourself', 'Hosted checkout, with prices from your server', 'The browser can’t say “paid”', 'Verified webhooks', 'Never charge twice'],
            learn: { lesson: 'payments', step: 2 },
            read: 'payments',
          },
          {
            id: 'ai',
            title: 'Make it smart: AI in your app',
            idea: 'Call a language model from your server, ground it in your own data, and check what it says.',
            concepts: ['Call the model from your server, never the browser', 'Why models make things up', 'RAG: answers grounded in your documents', 'Embeddings and vector search', 'Tools: let the model call your functions safely'],
            learn: { lesson: 'llm-apps', step: 2 },
            read: 'ai',
          },
          {
            id: 'integrate',
            title: 'Use other services',
            idea: 'Most features are someone else’s API: call it safely, keep its keys secret, and expect it to fail sometimes.',
            concepts: ['Read the API’s docs and limits first', 'Keys stay on the server', 'Timeouts and retries', 'Webhooks: the service calls you', 'Plan for the service being down'],
            read: 'integrate',
          },
          {
            id: 'automate',
            title: 'Automate the busywork',
            idea: 'A workflow is a trigger, then steps, then actions — built in a tool or in code.',
            concepts: ['Trigger → steps → actions', 'Workflow tools versus code', 'AI steps with a human in the loop', 'Loops, duplicates and silent failures'],
            learn: { lesson: 'automation', step: 3 },
            read: 'automate',
          },
          {
            id: 'python-api',
            title: 'The same API in Python',
            idea: 'The ideas carry over: the same REST API, built with FastAPI.',
            concepts: ['Routes in FastAPI', 'Automatic docs at /docs', 'Typed path parameters', 'Validated bodies with Pydantic', 'Why Python leads in AI and data'],
            learn: { lesson: 'py-api' },
          },
        ],
      },
      {
        id: 'database',
        n: 3,
        name: 'Database & Storage',
        plain: 'Where data and files are kept.',
        chapter: 'remember',
        topics: [
          {
            id: 'data-model',
            title: 'Model your data',
            idea: 'Design the data for the questions your app will ask of it.',
            concepts: [
              'The things you store, and how they relate',
              'Relational (SQL) or documents: choose by the shape of the data',
              'Indexes for the queries you actually run',
              'Change the schema safely with migrations',
              'Keep backups — and restore one to prove they work',
            ],
            read: 'remember',
            notes: ['system-design/databases'],
          },
          {
            id: 'files',
            title: 'Store files',
            idea: 'Files go to object storage; the database keeps only a key that points at them.',
            concepts: ['Why files don’t belong in the database', 'Multipart uploads', 'Object storage + a key in the database', 'Direct uploads with presigned URLs', 'Check what users upload'],
            learn: { lesson: 'uploads', step: 2 },
            read: 'files',
          },
          {
            id: 'search',
            title: 'Search',
            idea: 'Finding things by meaning and relevance needs an index built for search, not a scan of every row.',
            concepts: [
              'Why scanning every row stops working',
              'Full-text indexes',
              'Ranking: the best match first',
              'A search engine when the database isn’t enough',
              'Search by meaning with embeddings',
            ],
            read: 'search',
          },
        ],
      },
      {
        id: 'auth',
        n: 4,
        name: 'Auth & Permissions',
        plain: 'Who you are, and what you may do.',
        chapter: 'identity',
        topics: [
          {
            id: 'authn-authz',
            title: 'Who you are vs what you may do',
            idea: 'Authentication proves who you are; authorization decides what you may touch — and both happen on the server.',
            concepts: ['Authentication vs authorization', 'The IDOR bug', 'Scope every query by its owner', 'Roles: 401 vs 403', 'Hiding a button isn’t security'],
            learn: { lesson: 'authn-authz' },
            read: 'identity',
          },
          {
            id: 'passwords',
            title: 'Store passwords safely',
            idea: 'Never store a password: store a slow, salted hash of it.',
            concepts: ['Why plain-text passwords are a disaster', 'Hashing is not encryption', 'How lookup tables crack plain hashes', 'What a salt does', 'Slow hashes: bcrypt and Argon2', 'Checking a password at login'],
            learn: { lesson: 'hashing', step: 2 },
          },
          {
            id: 'sessions',
            title: 'Stay signed in: sessions and tokens',
            idea: 'After login the server must recognise you on every request — with a session cookie or a signed token.',
            concepts: ['How a session cookie works', 'Logout is instant with sessions', 'Sessions need a shared store', 'What tokens trade away', 'CSRF, and how SameSite stops it'],
            learn: { lesson: 'sessions-tokens', step: 2 },
          },
          {
            id: 'jwt',
            title: 'JSON Web Tokens',
            idea: 'A JWT is signed, not secret: anyone can read it, nobody can change it unnoticed.',
            concepts: ['How login creates a signed token', 'What is — and isn’t — inside a JWT', 'Why a tampered token is rejected', 'Where to keep the token', 'Expiry and refresh tokens'],
            learn: { lesson: 'jwt-auth' },
          },
          {
            id: 'protect-routes',
            title: 'Protect pages and endpoints',
            idea: 'The server protects the data; the frontend only protects the experience.',
            concepts: ['Which protection is security, which is UX', 'Protect endpoints on the server', 'A guard component in React', 'No flash of the login page', 'Send people back where they were'],
            learn: { lesson: 'protected-routes' },
          },
          {
            id: 'sign-in-options',
            title: 'Sign in with Google, passkeys and MFA',
            idea: 'Let a trusted provider or a passkey prove who someone is — fewer passwords, fewer breaches.',
            concepts: ['OAuth and OpenID Connect: “Sign in with Google”', 'Passkeys: no password to steal', 'Multi-factor authentication', 'Use an auth service, or build it yourself'],
            read: 'identity',
            notes: ['auth/oauth', 'auth/passkeys-mfa'],
            docs: [{ title: 'Passkeys (passkeys.dev)', href: 'https://passkeys.dev/' }],
          },
        ],
      },
    ],
    topics: [
      {
        id: 'with-ai',
        title: 'Build with AI',
        idea: 'Let AI write the first draft — then you read it, run it and verify it before it ships.',
        concepts: ['Specify exactly what you want', 'Generate in small steps', 'Read every line it wrote', 'Verify: run it, test it, check its claims', 'What it gets wrong: invented APIs, old versions, missing security'],
        read: 'build-with-ai',
      },
      {
        id: 'debug',
        title: 'Debug anything',
        idea: 'Debugging is a method: reproduce it, narrow it down, find the cause, prove the fix.',
        concepts: ['Read the error and the stack trace', 'Reproduce it every time', 'Narrow it down by halves', 'Check assumptions with logs and the debugger', 'Fix the cause, then add a test'],
        read: 'debug',
        docs: [{ title: 'Common errors', href: '/errors' }],
      },
      {
        id: 'read-code',
        title: 'Read docs and other people’s code',
        idea: 'Most of building is reading: the right docs, for the right version, and code you didn’t write.',
        concepts: ['Find the official docs, for your version', 'Read the examples first', 'Find your way around a new codebase', 'Trace one request through it'],
        read: 'read-code',
      },
    ],
    project: 'taskflow',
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
      {
        id: 'hosting',
        n: 5,
        name: 'Hosting & Deployment',
        plain: 'Putting your app on the internet.',
        chapter: 'ship',
        topics: [
          {
            id: 'build-step',
            title: 'From source code to a build',
            idea: 'What you write isn’t what the browser runs: a build turns it into small, fast files.',
            concepts: ['Why source code needs building', 'The dev server and hot updates', 'The production build', 'Environment variables and modes', 'Source maps'],
            learn: { lesson: 'build-tools' },
          },
          {
            id: 'deploy',
            title: 'Put it online',
            idea: 'The frontend is static files on a CDN; the API runs on a platform; the database is managed for you.',
            concepts: ['What the frontend build produces', 'Serve static files with the right caching', 'Run the API on a platform', 'A managed database', 'Config and secrets live in the environment', 'Redeploy without downtime'],
            learn: { lesson: 'deploying', step: 2 },
            read: 'ship',
          },
          {
            id: 'domains-https',
            title: 'Domains and HTTPS',
            idea: 'A domain name points at your host, and HTTPS keeps every request private and untampered.',
            concepts: ['DNS records point your domain at the host', 'HTTPS encrypts and proves who the server is', 'Certificates are free and renewed automatically on most hosts', 'Redirect every http:// request to https://'],
            notes: ['web-security/https'],
            docs: [mdn('What is a domain name? (MDN)', 'Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name'), { title: 'Let’s Encrypt: how it works', href: 'https://letsencrypt.org/how-it-works/' }],
          },
        ],
      },
      {
        id: 'cloud',
        n: 6,
        name: 'Cloud & Compute',
        plain: 'The machines your code runs on.',
        chapter: 'how-code-ships',
        topics: [
          {
            id: 'where-it-runs',
            title: 'Where your code runs',
            idea: 'From a static host to your own server: the more the provider manages, the less you do — and the less you control.',
            concepts: ['Static hosting, platforms, serverless, containers, virtual machines', 'What you manage and what the provider manages', 'Regions: run close to your users', 'You pay for what runs — and for what you forget to turn off'],
            read: 'how-code-ships',
          },
          {
            id: 'containers',
            title: 'Containers',
            idea: 'A container packs your app with everything it needs, so it runs the same everywhere.',
            concepts: ['Images vs containers', 'Writing a Dockerfile', 'Layer caching', 'Run the whole stack with Compose', 'Containers are disposable'],
            learn: { lesson: 'containers', step: 2 },
            docs: [{ title: 'Docker: get started', href: 'https://docs.docker.com/get-started/' }],
          },
          {
            id: 'cloud-providers',
            title: 'The big clouds',
            idea: 'AWS, Google Cloud and Azure rent you the building blocks: compute, storage, databases and networks.',
            concepts: ['Compute, storage, databases, networking', 'Identity and access: who may do what (IAM)', 'Serverless functions', 'Watch the bill'],
            notes: ['aws/introduction', 'aws/iam', 'aws/serverless'],
          },
          {
            id: 'kubernetes',
            title: 'Running many containers',
            idea: 'Kubernetes keeps many containers running, restarts them and spreads them over machines — usually more than a small app needs.',
            concepts: ['Pods, deployments and services', 'Declare what you want; it keeps it that way', 'When you need it, and when you don’t'],
            notes: ['kubernetes/introduction', 'kubernetes/workloads'],
            docs: [{ title: 'Kubernetes overview', href: 'https://kubernetes.io/docs/concepts/overview/' }],
          },
        ],
      },
      {
        id: 'cicd',
        n: 7,
        name: 'CI/CD & Version Control',
        plain: 'Every change saved, tested, shipped.',
        chapter: 'collaborate',
        topics: [
          {
            id: 'teamwork',
            title: 'Work together with Git',
            idea: 'Every change goes through a branch and a pull request, so main always works.',
            concepts: ['Branches and pull requests', 'Code review', 'Keep main deployable', 'Resolve conflicts'],
            read: 'collaborate',
            docs: [{ title: 'About pull requests (GitHub Docs)', href: 'https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests' }],
          },
          {
            id: 'testing',
            title: 'Tests that catch breaks',
            idea: 'Tests check your app every time it changes — so you find the break, not your users.',
            concepts: ['Why checking by hand doesn’t scale', 'Unit tests', 'Integration tests for your API', 'Component and end-to-end tests', 'The shape of a healthy test suite'],
            learn: { lesson: 'testing' },
            read: 'testing',
          },
          {
            id: 'pipelines',
            title: 'CI/CD pipelines',
            idea: 'Every push is built and tested automatically; what passes can ship automatically.',
            concepts: ['What CI runs on every push', 'Required checks on pull requests', 'Continuous deployment and previews', 'Fast pipelines', 'Rollbacks and safe migrations'],
            learn: { lesson: 'cicd', step: 2 },
            docs: [{ title: 'GitHub Actions documentation', href: 'https://docs.github.com/en/actions' }],
          },
        ],
      },
    ],
    project: 'first-ship',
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
      {
        id: 'security',
        n: 8,
        name: 'Security & RLS',
        plain: 'Every door locked, down to each row.',
        chapter: 'protect',
        topics: [
          {
            id: 'attacks',
            title: 'The common attacks',
            idea: 'Most attacks use your own app against you: input that becomes code, or a request the user didn’t mean.',
            concepts: ['How stored XSS steals sessions', 'Where React protects you — and where it doesn’t', 'CSRF and SameSite cookies', 'Injection beyond the database', 'Everyday security hygiene'],
            learn: { lesson: 'web-attacks', step: 2 },
            read: 'protect',
            docs: [{ title: 'OWASP Top 10', href: 'https://owasp.org/www-project-top-ten/' }],
          },
          {
            id: 'access',
            title: 'Lock every row',
            idea: 'Check on the server, on every request, that this user may touch this exact row.',
            concepts: ['Deny by default', 'Check ownership on every query', 'Row-level security in the database', 'Least privilege for keys and roles'],
            read: 'protect',
            notes: ['web-security/access-control'],
            docs: [{ title: 'Row security policies (PostgreSQL)', href: 'https://www.postgresql.org/docs/current/ddl-rowsecurity.html' }],
          },
          {
            id: 'secrets',
            title: 'Secrets and private data',
            idea: 'Keys never live in code, data travels encrypted, and you keep only what you need.',
            concepts: ['Secrets live in the environment, never in Git', 'A leaked key: rotate it at once', 'Encrypt in transit and at rest', 'Collect less data'],
            notes: ['web-security/data-secrets'],
            docs: [{ title: 'Secrets management cheat sheet (OWASP)', href: 'https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html' }],
          },
          {
            id: 'hardening',
            title: 'Security headers',
            idea: 'A few response headers tell the browser to block whole kinds of attack.',
            concepts: ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'Cookies: HttpOnly, Secure, SameSite'],
            notes: ['web-security/hardening'],
            docs: [mdn('Content Security Policy (MDN)', 'Web/HTTP/Guides/CSP')],
          },
        ],
      },
      {
        id: 'rate-limiting',
        n: 9,
        name: 'Rate Limiting',
        plain: 'One user can’t flood the server.',
        chapter: 'protect',
        topics: [
          {
            id: 'limits',
            title: 'Limit each caller',
            idea: 'Give every caller a budget of requests; past it, answer 429 instead of doing the work.',
            concepts: ['Why APIs need limits', 'Limits per key, and 429 responses', 'How a token bucket works', 'Stricter limits on login and signup'],
            learn: { lesson: 'rate-limiting' },
          },
          {
            id: 'limits-at-scale',
            title: 'Limits across servers and clients',
            idea: 'With many servers the count must be shared; and a good client slows down when told to.',
            concepts: ['Limits across several servers', 'Handling 429 as a client: back off and retry later', 'Tune a limiter against a real attack'],
            learn: { lesson: 'rate-limiting', step: 5 },
            docs: [mdn('429 Too Many Requests (MDN)', 'Web/HTTP/Reference/Status/429')],
          },
        ],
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
      {
        id: 'caching',
        n: 10,
        name: 'Caching & CDN',
        plain: 'Fast answers, served from nearby.',
        chapter: 'fast',
        topics: [
          {
            id: 'find-slow',
            title: 'Find what’s slow',
            idea: 'Measure first: the slow part is rarely where you guess.',
            concepts: ['Measure before you change anything', 'Percentiles, not averages', 'How fast the page feels: Core Web Vitals', 'Slow queries and missing indexes'],
            read: 'fast',
            docs: [{ title: 'Web Vitals (web.dev)', href: 'https://web.dev/articles/vitals' }],
          },
          {
            id: 'cache-layers',
            title: 'Cache at every layer',
            idea: 'The fastest request is the one that never reaches your server.',
            concepts: ['The layers of caching', 'Browser and CDN caching', 'Cache-aside with Redis', 'Invalidating stale data', 'Avoiding cache stampedes'],
            learn: { lesson: 'caching' },
            docs: [mdn('HTTP caching (MDN)', 'Web/HTTP/Guides/Caching')],
          },
          {
            id: 'pagination',
            title: 'Send less: pagination',
            idea: 'Never return everything: send a page at a time, and use cursors when data keeps changing.',
            concepts: ['Why “return everything” fails', 'Offset pagination', 'Why deep pages get slow', 'Why items shift between pages', 'Cursor pagination'],
            learn: { lesson: 'pagination' },
          },
        ],
      },
      {
        id: 'scaling',
        n: 11,
        name: 'Load Balancing & Scaling',
        plain: 'More servers when more people come.',
        chapter: 'scale',
        topics: [
          {
            id: 'scale-out',
            title: 'More servers',
            idea: 'When one server isn’t enough, run several behind a load balancer — which works only if they share nothing.',
            concepts: ['Bigger server or more servers', 'A load balancer spreads the requests', 'Stateless servers: sessions in a shared store', 'Autoscaling with traffic'],
            read: 'scale',
            notes: ['system-design/scaling'],
          },
          {
            id: 'scale-data',
            title: 'Scale the database',
            idea: 'The database is usually what runs out first — and the hardest part to spread out.',
            concepts: ['Indexes and fewer queries first', 'Read replicas', 'Connection pooling', 'Sharding: split the data — late, and only if you must', 'Consistency trade-offs'],
            notes: ['system-design/databases', 'system-design/cap'],
          },
          {
            id: 'decouple',
            title: 'Queues and events',
            idea: 'Let parts talk through a queue, so one slow or failed part doesn’t stop the rest.',
            concepts: ['Producers and consumers', 'Absorb spikes with a queue', 'Events: tell others what happened', 'At-least-once delivery and duplicates'],
            notes: ['system-design/messaging'],
          },
        ],
      },
      {
        id: 'observability',
        n: 12,
        name: 'Error Tracking & Logs',
        plain: 'Know what broke, and why.',
        chapter: 'observe',
        topics: [
          {
            id: 'logs',
            title: 'Logs',
            idea: 'Structured logs with a request id let you follow one request through every service.',
            concepts: ['Structured logs: fields, not sentences', 'A request id on every line', 'Log levels', 'Never log passwords, tokens or personal data'],
            learn: { lesson: 'observability', step: 2 },
            read: 'observe',
          },
          {
            id: 'metrics',
            title: 'Metrics',
            idea: 'A few numbers — rate, errors, duration — tell you whether the app is healthy right now.',
            concepts: ['RED: rate, errors, duration', 'Percentiles: p50, p95, p99', 'Dashboards for the few numbers that matter'],
            learn: { lesson: 'observability', step: 3 },
          },
          {
            id: 'traces-errors',
            title: 'Traces and error tracking',
            idea: 'A trace shows where one request spent its time; error tracking groups every crash with its stack trace.',
            concepts: ['Traces and spans: where the time went', 'Error tracking: every crash, grouped, with context', 'OpenTelemetry: one standard for all three signals'],
            learn: { lesson: 'observability', step: 4 },
            docs: [{ title: 'OpenTelemetry: what is it?', href: 'https://opentelemetry.io/docs/what-is-opentelemetry/' }],
          },
          {
            id: 'alerts',
            title: 'Alerts',
            idea: 'Alert on what users feel, not on every blip — or people stop listening.',
            concepts: ['Alert on symptoms users feel', 'Every alert needs an action', 'Avoid alert fatigue'],
            learn: { lesson: 'observability', step: 5 },
          },
          {
            id: 'listen',
            title: 'Learn from real use',
            idea: 'After launch, what people actually do tells you what to build next.',
            concepts: ['Watch what people actually do', 'Ask them, and read every complaint', 'Measure whether a change helped', 'Ship small, often'],
            read: 'iterate',
          },
        ],
      },
      {
        id: 'availability',
        n: 13,
        name: 'Availability & Recovery',
        plain: 'Stay up, and come back after a crash.',
        chapter: 'scale',
        topics: [
          {
            id: 'stay-up',
            title: 'Stay up',
            idea: 'Uptime is a number you choose and design for: no single part may take everything down.',
            concepts: ['Uptime as a number: 99.9% is about 8.8 hours down a year', 'No single point of failure', 'Health checks and automatic restarts', 'Degrade gracefully when a part fails'],
            read: 'scale',
            notes: ['system-design/reliability'],
          },
          {
            id: 'release-safely',
            title: 'Release safely',
            idea: 'Most outages start with a change: release in small steps you can undo in a minute.',
            concepts: ['Rollbacks', 'Blue-green and canary releases', 'Feature flags', 'Database changes that can be undone'],
            learn: { lesson: 'cicd', step: 6 },
            notes: ['cicd/strategies'],
          },
          {
            id: 'recover',
            title: 'Backups and recovery',
            idea: 'A backup counts only once you’ve restored it — and you decide in advance how much you can lose.',
            concepts: ['Backups you have restored at least once', 'How much data you can lose, how long you can be down', 'Point-in-time recovery', 'A written plan for when things break'],
            read: 'scale',
          },
        ],
      },
    ],
    project: 'briefs',
  },
];

/* ---------------- helpers (no need to edit below) ---------------- */

/** All 13 layers in order, each with the stage it belongs to. */
export const LAYERS: (Layer & { stage: Stage })[] = STAGES.flatMap((s) => s.layers.map((l) => ({ ...l, stage: s })));

export const layerHref = (l: Layer & { stage: Stage }) => `/stage/${l.stage.id}/${l.id}`;
export const getLayer = (stageId: string | undefined, layerId: string | undefined) => LAYERS.find((l) => l.stage.id === stageId && l.id === layerId);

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

/** The notebook pages a topic offers: its own, or else those of the lesson that teaches it. */
export const topicNotes = (t: Topic): string[] => t.notes ?? (t.learn ? (LESSON_NOTES[t.learn.lesson] ?? []) : []);

/** What a topic points at, as stage references: its lesson, its chapter, its notebooks. */
export const topicRefs = (t: Topic): Ref[] => [
  ...(t.learn ? [`lesson:${t.learn.lesson}` as Ref] : []),
  ...(t.read ? [`chapter:${t.read}` as Ref] : []),
  ...[...new Set(topicNotes(t).map((n) => n.split('/')[0]))].map((b): Ref => `notebook:${b}`),
];

/** What a subject holds, as stage references: its topics (or parts), notebooks, chapters and practice. */
export const subjectRefs = (sub: Subject): Ref[] => [
  ...(sub.topics ?? []).flatMap(topicRefs),
  ...(sub.topics ? [] : (sub.sections ?? []).map((x): Ref => `part:${x.part}`)),
  ...(sub.notebooks ?? []).map((b): Ref => `notebook:${b}`),
  ...(sub.chapters ?? []).map((c): Ref => `chapter:${c}`),
  ...(sub.practice ?? []).map((d): Ref => ({ href: d.href, title: d.title })),
];

/** Every item a stage holds, in order, without repeats: subjects, layers (chapter, then topics), its own topics, its project. */
export function stageRefs(s: Stage): Ref[] {
  const all: Ref[] = [
    ...(s.subjects ?? []).flatMap(subjectRefs),
    ...s.layers.flatMap((l): Ref[] => [`chapter:${l.chapter}`, ...l.topics.flatMap(topicRefs)]),
    ...(s.topics ?? []).flatMap(topicRefs),
    ...(s.project ? [`chapter:${s.project}` as Ref] : []),
  ];
  const seen = new Set<string>();
  return all.filter((r) => {
    const k = typeof r === 'string' ? r : r.href;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/** Every chapter id a stage mentions: its layers' chapters, then the chapters in its subjects and groups. */
export function stageChapterIds(s: Stage): string[] {
  const ids = [...s.layers.map((l) => l.chapter), ...stageRefs(s).map(splitRef).flatMap((r) => (r?.[0] === 'chapter' ? [r[1]] : []))];
  return [...new Set(ids)];
}

const CHAPTER_STAGE = new Map<string, Stage>();
for (const s of STAGES) for (const id of stageChapterIds(s)) if (!CHAPTER_STAGE.has(id)) CHAPTER_STAGE.set(id, s);

/** The stage a chapter belongs to (the first that mentions it). */
export const stageOfChapter = (chapterId: string) => CHAPTER_STAGE.get(chapterId);
