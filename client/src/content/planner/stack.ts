/**
 * THE PLANNER'S STACK CHOICES — one slot per decision, its options, and a rule that recommends one.
 * (site/planner/PlannerPage.tsx, step 2.)
 *
 * The recommendation always says *why* in plain words, and the learner can pick another option.
 * The home stack (React, Node/Express, MongoDB — docs/VISION.md §7 #3) is the default unless the
 * product gives a reason to choose differently; each option links to where it is taught.
 *
 * ─────────────────────────────────────────────────────────────────────────────────────────────
 * THIS FILE IS A TEMPLATE — to add an option, copy one in a slot's `options`; to add a slot, copy a
 * slot. `when` decides if a slot is shown (from the features and answers); `recommend` returns
 * { pick, because } and must pick one of the slot's option ids.
 * Claims about services must be true today: name what it is, avoid prices that change.
 * AI drafted these; the owner reviews them.
 * ─────────────────────────────────────────────────────────────────────────────────────────────
 */
import type { Ref } from '../stages';

/** What the planner knows about the product. */
export interface Facts {
  /** Feature ids from the Build door (content/doors/build.ts): 'data', 'accounts', 'payments', … */
  features: Set<string>;
  answers: Answers;
  /** The option chosen in each slot so far (recommended, or picked by hand). */
  picks: Record<string, string>;
}

export interface Answers {
  /** Who will use it. */
  audience: 'me' | 'client' | 'public';
  /** How many people at the same time. */
  scale: 'few' | 'many' | 'huge';
  /** Must its pages be found on Google? */
  seo: 'no' | 'yes';
  /** Where the paying customers are (asked only when it takes money). */
  region: 'india' | 'global';
}

export const DEFAULT_ANSWERS: Answers = { audience: 'public', scale: 'few', seo: 'no', region: 'global' };

export interface Question<K extends keyof Answers = keyof Answers> {
  id: K;
  label: string;
  options: { value: Answers[K]; label: string }[];
  when?: (f: Facts) => boolean;
}

export const QUESTIONS: Question[] = [
  {
    id: 'audience',
    label: 'Who will use it?',
    options: [
      { value: 'me', label: 'Just me — I’m learning' },
      { value: 'client', label: 'A client or a small team' },
      { value: 'public', label: 'The public' },
    ],
  },
  {
    id: 'scale',
    label: 'How many people at the same time?',
    options: [
      { value: 'few', label: 'A few' },
      { value: 'many', label: 'Hundreds' },
      { value: 'huge', label: 'Thousands or more' },
    ],
  },
  {
    id: 'seo',
    label: 'Must its pages be found on Google?',
    options: [
      { value: 'no', label: 'No — people use it after they sign in' },
      { value: 'yes', label: 'Yes — shop, blog or public pages' },
    ],
  },
  {
    id: 'region',
    label: 'Where are your paying customers?',
    options: [
      { value: 'india', label: 'India' },
      { value: 'global', label: 'Elsewhere, or everywhere' },
    ],
    when: (f) => f.features.has('payments'),
  },
] as Question[];

export interface Option {
  id: string;
  name: string;
  /** What it is, in one sentence. */
  what: string;
  /** When it is the right choice. */
  pickWhen: string;
  /** Roughly what it costs to start (no prices — they change). */
  cost: string;
  /** Part of the stack this Manual teaches in depth. */
  home?: boolean;
  learn?: Ref;
}

export interface Slot {
  id: string;
  label: string;
  /** The production layer it decides (content/stages.ts), if any. */
  layer?: number;
  question: string;
  when?: (f: Facts) => boolean;
  options: Option[];
  recommend: (f: Facts) => { pick: string; because: string };
}

const SERVER_FEATURES = ['data', 'accounts', 'files', 'realtime', 'search', 'notify', 'payments', 'ai', 'integrate', 'heavy', 'scale', 'reliable'];
/** Something has to run on a server: saving, signing in, paying, calling AI… */
export const needsServer = (f: Facts) => SERVER_FEATURES.some((x) => f.features.has(x));
const has = (f: Facts, ...ids: string[]) => ids.some((x) => f.features.has(x));
const serverless = (f: Facts) => f.picks.backend === 'next-api' || f.picks.backend === 'baas';

export const SLOTS: Slot[] = [
  {
    id: 'frontend',
    label: 'Frontend',
    layer: 1,
    question: 'What draws the screens?',
    options: [
      {
        id: 'react-vite',
        name: 'React + Vite',
        what: 'A single-page app: components run in the browser and fetch data from your API.',
        pickWhen: 'Apps people use after they arrive — dashboards, tools, booking systems.',
        cost: 'Free, open source',
        home: true,
        learn: 'part:react',
      },
      {
        id: 'nextjs',
        name: 'Next.js',
        what: 'React with pages rendered on the server, and server code in the same project.',
        pickWhen: 'Pages must be found on Google or show before any JavaScript runs — shops, blogs, public pages.',
        cost: 'Free, open source',
        learn: 'notebook:nextjs',
      },
      {
        id: 'static',
        name: 'Plain HTML, CSS & JavaScript',
        what: 'Files a host serves exactly as they are. No framework, no build step.',
        pickWhen: 'A personal page or a small site with no sign-in and nothing to save.',
        cost: 'Free',
        learn: 'chapter:first-ship',
      },
    ],
    recommend: (f) =>
      !needsServer(f) && !has(f, 'interact')
        ? { pick: 'static', because: 'nobody signs in and nothing is saved, so plain files are enough' }
        : f.answers.seo === 'yes'
          ? { pick: 'nextjs', because: 'its pages need to be found by search engines, and server rendering helps with that' }
          : { pick: 'react-vite', because: 'people use it after they arrive, and it’s the frontend this Manual teaches in depth' },
  },
  {
    id: 'backend',
    label: 'Backend',
    layer: 2,
    question: 'What answers requests and keeps the secrets?',
    when: needsServer,
    options: [
      {
        id: 'express',
        name: 'Node + Express',
        what: 'Your own server: routes, middleware, any database, any service.',
        pickWhen: 'You want to understand and control every request.',
        cost: 'Free, open source (you pay for hosting)',
        home: true,
        learn: 'chapter:answer-requests',
      },
      {
        id: 'next-api',
        name: 'Next.js route handlers',
        what: 'Server code inside the Next.js app: one project, one deploy.',
        pickWhen: 'You chose Next.js and the server work is short requests — no long-lived connections or long jobs.',
        cost: 'Free, open source',
        learn: 'notebook:nextjs',
      },
      {
        id: 'baas',
        name: 'Supabase (backend as a service)',
        what: 'A Postgres database, sign-in, storage and APIs behind one SDK, with security rules instead of your own server.',
        pickWhen: 'A prototype or a small team that wants to ship without running a server.',
        cost: 'Free tier, then paid plans',
        learn: 'chapter:protect',
      },
    ],
    recommend: (f) =>
      f.picks.frontend === 'nextjs' && !has(f, 'realtime', 'heavy')
        ? { pick: 'next-api', because: 'you chose Next.js, and the server work fits in short requests — one project to build and deploy' }
        : { pick: 'express', because: 'it handles every feature you picked, and you’ll know exactly what each request does' },
  },
  {
    id: 'database',
    label: 'Database',
    layer: 3,
    question: 'Where is the data kept?',
    when: (f) => needsServer(f) && f.picks.backend !== 'baas',
    options: [
      {
        id: 'mongodb',
        name: 'MongoDB',
        what: 'Documents shaped like your JavaScript objects.',
        pickWhen: 'Records that mostly stand alone — posts, tasks, profiles, messages.',
        cost: 'Free tier (MongoDB Atlas)',
        home: true,
        learn: 'chapter:remember',
      },
      {
        id: 'postgres',
        name: 'PostgreSQL',
        what: 'Tables, relations and SQL, strict about the shape of every row.',
        pickWhen: 'Orders, payments and reports that join many tables.',
        cost: 'Free tiers (Supabase, Neon)',
        learn: 'notebook:dbms',
      },
      {
        id: 'sqlite',
        name: 'SQLite',
        what: 'A whole database in one file next to your server.',
        pickWhen: 'A small tool on one server with little traffic.',
        cost: 'Free',
        learn: 'notebook:dbms',
      },
    ],
    recommend: (f) =>
      f.features.has('payments')
        ? { pick: 'postgres', because: 'orders, payments and refunds point at each other, and SQL joins and transactions fit that shape' }
        : { pick: 'mongodb', because: 'your data is mostly records that stand alone, and it’s the database this Manual teaches' },
  },
  {
    id: 'auth',
    label: 'Sign-in',
    layer: 4,
    question: 'How do people sign in?',
    when: (f) => f.features.has('accounts'),
    options: [
      {
        id: 'own',
        name: 'Your own: sessions or JWT',
        what: 'Passwords hashed with bcrypt, and a session or token you check on every request.',
        pickWhen: 'You’re learning, or it’s a small app where you want to know every line.',
        cost: 'Free',
        home: true,
        learn: 'chapter:identity',
      },
      {
        id: 'library',
        name: 'An auth library (Auth.js, Better Auth)',
        what: 'Sign-in flows in your own code and database, with the hard parts already written.',
        pickWhen: 'You want control and your own database, without writing it all.',
        cost: 'Free, open source',
        learn: 'chapter:identity',
      },
      {
        id: 'managed',
        name: 'A managed service (Clerk, Auth0, Supabase Auth)',
        what: 'Sign-in screens, password resets, Google sign-in and MFA, run for you.',
        pickWhen: 'Real users and real data: you’d rather not own password resets and breaches.',
        cost: 'Free tier, then priced per user',
        learn: 'chapter:identity',
      },
    ],
    recommend: (f) =>
      f.picks.backend === 'baas'
        ? { pick: 'managed', because: 'Supabase includes sign-in — use it' }
        : f.answers.audience === 'me'
          ? { pick: 'own', because: 'you’re learning, and writing it once teaches you what every sign-in does' }
          : f.answers.audience === 'client'
            ? { pick: 'library', because: 'you keep the users in your own database, without writing the risky parts yourself' }
            : { pick: 'managed', because: 'the public will use it: resets, MFA and abuse protection come built in' },
  },
  {
    id: 'files',
    label: 'File storage',
    question: 'Where do uploads go?',
    when: (f) => f.features.has('files'),
    options: [
      {
        id: 'object',
        name: 'Object storage (Amazon S3, Cloudflare R2)',
        what: 'Files in a bucket, each found by a key your database keeps.',
        pickWhen: 'Any uploads: documents, attachments, exports.',
        cost: 'Pay per GB stored; R2 has a free tier',
        learn: 'chapter:files',
      },
      {
        id: 'cloudinary',
        name: 'An image service (Cloudinary, ImageKit)',
        what: 'Uploads, resizing and fast delivery of images and video.',
        pickWhen: 'Pictures people look at: profile photos, product images.',
        cost: 'Free tier',
        learn: 'chapter:files',
      },
    ],
    recommend: (f) =>
      f.picks.backend === 'baas'
        ? { pick: 'object', because: 'Supabase Storage is object storage, and it comes with your project' }
        : { pick: 'object', because: 'big files belong outside the database; a bucket is cheap and works for any file' },
  },
  {
    id: 'realtime',
    label: 'Live updates',
    question: 'How do changes reach everyone instantly?',
    when: (f) => f.features.has('realtime'),
    options: [
      {
        id: 'socketio',
        name: 'Socket.IO on your server',
        what: 'WebSockets with rooms and automatic reconnects.',
        pickWhen: 'You run your own Node server.',
        cost: 'Free, open source',
        home: true,
        learn: 'chapter:realtime',
      },
      {
        id: 'managed',
        name: 'A managed service (Ably, Pusher)',
        what: 'Their servers hold the connections; your server publishes events.',
        pickWhen: 'A serverless backend, or many thousands of people connected at once.',
        cost: 'Free tier, then priced per message or connection',
        learn: 'chapter:realtime',
      },
    ],
    recommend: (f) =>
      serverless(f) || f.answers.scale === 'huge'
        ? { pick: 'managed', because: serverless(f) ? 'serverless functions can’t hold connections open' : 'holding thousands of connections is their whole job' }
        : { pick: 'socketio', because: 'your Express server can hold the connections itself' },
  },
  {
    id: 'payments',
    label: 'Payments',
    question: 'Who takes the money?',
    when: (f) => f.features.has('payments'),
    options: [
      {
        id: 'stripe',
        name: 'Stripe',
        what: 'Checkout pages, subscriptions, refunds and webhooks.',
        pickWhen: 'Cards and subscriptions for customers in most countries.',
        cost: 'A fee on each payment',
        learn: 'chapter:payments',
      },
      {
        id: 'razorpay',
        name: 'Razorpay',
        what: 'Checkout with UPI, cards and netbanking, and webhooks.',
        pickWhen: 'A business in India taking payments from customers in India.',
        cost: 'A fee on each payment',
        learn: 'chapter:payments',
      },
    ],
    recommend: (f) =>
      f.answers.region === 'india'
        ? { pick: 'razorpay', because: 'your customers are in India, and UPI comes built in' }
        : { pick: 'stripe', because: 'it works for customers in most countries, with checkout and subscriptions built in' },
  },
  {
    id: 'email',
    label: 'Email',
    question: 'What sends the emails?',
    when: (f) => f.features.has('notify'),
    options: [
      { id: 'resend', name: 'Resend', what: 'An email API with a simple Node SDK.', pickWhen: 'Sign-up emails, receipts and reminders from your app.', cost: 'Free tier', learn: 'chapter:notify' },
      { id: 'postmark', name: 'Postmark', what: 'An email API focused on getting important email delivered fast.', pickWhen: 'Receipts and password resets that must arrive.', cost: 'Paid, with a free trial', learn: 'chapter:notify' },
      { id: 'ses', name: 'Amazon SES', what: 'Low-cost sending inside AWS.', pickWhen: 'Large volumes, and you already use AWS.', cost: 'Pay per email', learn: 'chapter:notify' },
    ],
    recommend: (f) =>
      f.answers.scale === 'huge'
        ? { pick: 'ses', because: 'at high volume, cost per email matters most' }
        : { pick: 'resend', because: 'it’s quick to set up from Node and has a free tier to start' },
  },
  {
    id: 'jobs',
    label: 'Background work',
    layer: 6,
    question: 'What runs slow or scheduled work?',
    when: (f) => has(f, 'heavy', 'automate', 'notify'),
    options: [
      {
        id: 'queue',
        name: 'A queue and a worker (BullMQ + Redis)',
        what: 'Jobs wait in Redis; a separate worker process runs them and retries failures.',
        pickWhen: 'You run your own server and want control.',
        cost: 'Free, open source; Redis has free tiers (Upstash)',
        home: true,
        learn: 'chapter:background',
      },
      {
        id: 'managed',
        name: 'A managed job service (Inngest, Trigger.dev)',
        what: 'You write functions; they run them, retry them and schedule them.',
        pickWhen: 'A serverless backend, or you’d rather not run a worker.',
        cost: 'Free tier, then usage-based',
        learn: 'chapter:background',
      },
      {
        id: 'workflow',
        name: 'A workflow tool (n8n, Make, Zapier)',
        what: 'Triggers and steps that connect apps, mostly without code.',
        pickWhen: 'Business workflows across forms, sheets, email and AI.',
        cost: 'n8n can be self-hosted free; the others are paid after a free tier',
        learn: 'chapter:automate',
      },
    ],
    recommend: (f) =>
      f.features.has('automate') && !has(f, 'data', 'accounts')
        ? { pick: 'workflow', because: 'the product is the workflow itself — a workflow tool gets it running fastest' }
        : serverless(f)
          ? { pick: 'managed', because: 'serverless functions stop when the request ends, so something else must run the jobs' }
          : { pick: 'queue', because: 'slow work leaves the request, and failed jobs are retried' },
  },
  {
    id: 'ai',
    label: 'AI model',
    question: 'Which model answers?',
    when: (f) => f.features.has('ai'),
    options: [
      { id: 'anthropic', name: 'Claude (Anthropic API)', what: 'Strong at writing, reasoning and following long instructions.', pickWhen: 'Answers grounded in documents, assistants, tools that write.', cost: 'Pay per token', learn: 'chapter:ai' },
      { id: 'openai', name: 'OpenAI API', what: 'GPT models, plus image and speech models.', pickWhen: 'You need images or speech from the same provider.', cost: 'Pay per token', learn: 'chapter:ai' },
      { id: 'gemini', name: 'Gemini API (Google)', what: 'Gemini models, with long context and Google Cloud integration.', pickWhen: 'You’re already on Google Cloud.', cost: 'Free tier, then pay per token', learn: 'chapter:ai' },
    ],
    recommend: () => ({ pick: 'anthropic', because: 'a strong default for answering from your own documents — keep every call behind one function so you can switch' }),
  },
  {
    id: 'search',
    label: 'Search',
    question: 'What finds things fast?',
    when: (f) => f.features.has('search'),
    options: [
      { id: 'db', name: 'Your database’s own search', what: 'Text indexes or Atlas Search in MongoDB, full-text search in Postgres.', pickWhen: 'Thousands to a few million records. Start here.', cost: 'Included', learn: 'chapter:search' },
      { id: 'meilisearch', name: 'Meilisearch', what: 'A fast, typo-tolerant search engine you can host yourself or rent.', pickWhen: 'Search is the heart of the product: shops, catalogues.', cost: 'Open source; paid cloud', learn: 'chapter:search' },
      { id: 'algolia', name: 'Algolia', what: 'Hosted search with instant results and analytics.', pickWhen: 'Large catalogues, and no time to run search yourself.', cost: 'Free tier, then usage-based', learn: 'chapter:search' },
    ],
    recommend: (f) =>
      f.answers.scale === 'huge'
        ? { pick: 'meilisearch', because: 'with heavy traffic, a dedicated search engine keeps searches off your database' }
        : { pick: 'db', because: 'your database can search well at this size — one less thing to run' },
  },
  {
    id: 'cache',
    label: 'Cache',
    layer: 10,
    question: 'Do you keep answers in memory?',
    when: (f) => needsServer(f) && (f.answers.scale !== 'few' || f.features.has('scale')),
    options: [
      { id: 'redis', name: 'Redis (Upstash, Redis Cloud)', what: 'Answers kept in memory, read in a millisecond.', pickWhen: 'The same slow query runs again and again.', cost: 'Free tiers to start', learn: 'chapter:fast' },
      { id: 'none', name: 'No cache yet', what: 'Measure first; add a cache where a query is slow and repeated.', pickWhen: 'Until you have measured a slow, repeated query.', cost: 'Free', learn: 'chapter:fast' },
    ],
    recommend: (f) =>
      f.answers.scale === 'huge' || f.features.has('scale')
        ? { pick: 'redis', because: 'many people asking for the same things — answer from memory' }
        : { pick: 'none', because: 'hundreds of people at once is fine without one; measure before you add it' },
  },
  {
    id: 'hostWeb',
    label: 'Frontend hosting',
    layer: 5,
    question: 'Where does the frontend live?',
    options: [
      { id: 'vercel', name: 'Vercel', what: 'Push to Git; it builds and serves your site from a global network.', pickWhen: 'React and Next.js frontends.', cost: 'Free Hobby plan for personal projects', learn: 'chapter:ship' },
      { id: 'netlify', name: 'Netlify', what: 'Push to Git; it builds and serves your site, with forms and functions.', pickWhen: 'Static sites and React apps.', cost: 'Free tier', learn: 'chapter:ship' },
      { id: 'cloudflare', name: 'Cloudflare Pages', what: 'Static sites served from Cloudflare’s network.', pickWhen: 'You already use Cloudflare, or want generous free bandwidth.', cost: 'Free tier', learn: 'chapter:ship' },
    ],
    recommend: (f) =>
      f.picks.frontend === 'static'
        ? { pick: 'netlify', because: 'drop in the files or connect Git — nothing to configure' }
        : { pick: 'vercel', because: f.picks.frontend === 'nextjs' ? 'the company behind Next.js runs it, so every feature works' : 'push to Git and it’s live, with a preview link for every branch' },
  },
  {
    id: 'hostApi',
    label: 'Server hosting',
    layer: 5,
    question: 'Where does your server run?',
    when: (f) => needsServer(f) && f.picks.backend === 'express',
    options: [
      { id: 'render', name: 'Render', what: 'Runs your Node server from Git, with databases and workers alongside.', pickWhen: 'A first deploy of an Express API.', cost: 'Free instances sleep when idle; paid ones don’t', learn: 'chapter:ship' },
      { id: 'railway', name: 'Railway', what: 'Deploy servers, workers and databases together from one project.', pickWhen: 'An API plus a worker and Redis in one place.', cost: 'Usage-based, with a trial', learn: 'chapter:ship' },
      { id: 'fly', name: 'Fly.io', what: 'Runs containers close to your users, in many regions.', pickWhen: 'Users in several countries, or you want Docker.', cost: 'Usage-based', learn: 'chapter:how-code-ships' },
    ],
    recommend: (f) =>
      f.picks.jobs === 'queue'
        ? { pick: 'railway', because: 'your API, its worker and Redis live side by side in one project' }
        : { pick: 'render', because: 'connect the repo and it runs your Express server — the simplest first deploy' },
  },
  {
    id: 'observe',
    label: 'Error tracking',
    layer: 12,
    question: 'How do you hear when it breaks?',
    when: needsServer,
    options: [
      { id: 'sentry', name: 'Sentry', what: 'Errors from the browser and the server, with the stack and what the user did.', pickWhen: 'Before real users arrive.', cost: 'Free developer plan', learn: 'chapter:observe' },
      { id: 'logs', name: 'Your host’s logs', what: 'What your server printed, in your host’s dashboard.', pickWhen: 'Learning, or the first days of a project.', cost: 'Included', learn: 'chapter:observe' },
    ],
    recommend: (f) =>
      f.answers.audience === 'me' && !f.features.has('reliable')
        ? { pick: 'logs', because: 'while you’re the only user, your host’s logs are enough' }
        : { pick: 'sentry', because: 'other people depend on it — you should hear about errors before they do' },
  },
];

export interface Choice {
  slot: Slot;
  option: Option;
  /** Recommended by the rule (not picked by hand). */
  recommended: boolean;
  because: string;
  /** What the rule would pick, when the learner picked something else. */
  suggestion?: Option;
}

/**
 * Resolve every slot in order — later slots see earlier picks (the backend depends on the frontend…).
 * `chosen` holds the learner's own picks; anything else follows the recommendation.
 */
export function resolveStack(features: Set<string>, answers: Answers, chosen: Record<string, string>): Choice[] {
  const picks: Record<string, string> = {};
  const out: Choice[] = [];
  for (const slot of SLOTS) {
    const facts: Facts = { features, answers, picks };
    if (slot.when && !slot.when(facts)) continue;
    const rec = slot.recommend(facts);
    const recOption = slot.options.find((o) => o.id === rec.pick) ?? slot.options[0];
    const mine = slot.options.find((o) => o.id === chosen[slot.id]);
    const option = mine ?? recOption;
    picks[slot.id] = option.id;
    out.push({
      slot,
      option,
      recommended: option.id === recOption.id,
      because: rec.because,
      suggestion: option.id === recOption.id ? undefined : recOption,
    });
  }
  return out;
}

/** The picks as a plain map: slot id → option id. */
export const picksOf = (choices: Choice[]) => Object.fromEntries(choices.map((c) => [c.slot.id, c.option.id]));
