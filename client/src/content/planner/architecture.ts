/**
 * THE PLANNER'S ARCHITECTURE — the kinds of block a diagram is drawn with, and the first drawing,
 * made from the features and the stack picks (site/planner/PlannerPage.tsx, step 3).
 *
 * The learner can then move, rename, add, connect and delete blocks; their edits are kept until they
 * ask to redraw from the plan.
 *
 * Columns, left to right — the order a request travels:
 *   people → the screens → the server → where data lives → services you don't run
 *
 * TEMPLATE: to add a kind of block, add it to KINDS (icon from lucide-react, a tone, one line of help).
 * To change the first drawing, edit `draft()` — each block and arrow is one line.
 */
import type { LucideIcon } from 'lucide-react';
import {
  Bell,
  Bot,
  Boxes,
  Cloud,
  CreditCard,
  Database,
  FolderUp,
  Gauge,
  Globe,
  ListOrdered,
  Monitor,
  Radio,
  Search,
  Server,
  ShieldCheck,
  Siren,
  User,
  Workflow,
  Cpu,
} from 'lucide-react';
import type { Tone } from '@/engine/types';
import type { Choice } from './stack';

export type KindId =
  | 'user'
  | 'frontend'
  | 'api'
  | 'db'
  | 'cache'
  | 'storage'
  | 'search'
  | 'queue'
  | 'worker'
  | 'auth'
  | 'realtime'
  | 'payments'
  | 'email'
  | 'ai'
  | 'workflow'
  | 'monitor'
  | 'cdn'
  | 'service';

export interface Kind {
  label: string;
  icon: LucideIcon;
  tone: Tone;
  /** What this block does, for the "add a block" menu. */
  help: string;
}

export const KINDS: Record<KindId, Kind> = {
  user: { label: 'People', icon: User, tone: 'neutral', help: 'Who uses it, on which device' },
  frontend: { label: 'Frontend', icon: Monitor, tone: 'client', help: 'The screens: runs in the browser' },
  api: { label: 'Server / API', icon: Server, tone: 'server', help: 'Answers requests, holds the secrets' },
  db: { label: 'Database', icon: Database, tone: 'data', help: 'Where the records live' },
  cache: { label: 'Cache', icon: Gauge, tone: 'data', help: 'Answers kept in memory' },
  storage: { label: 'File storage', icon: FolderUp, tone: 'data', help: 'Uploads and big files' },
  search: { label: 'Search index', icon: Search, tone: 'data', help: 'Finds things fast' },
  queue: { label: 'Queue', icon: ListOrdered, tone: 'warn', help: 'Jobs waiting their turn' },
  worker: { label: 'Worker', icon: Cpu, tone: 'warn', help: 'Runs jobs outside the request' },
  auth: { label: 'Sign-in service', icon: ShieldCheck, tone: 'auth', help: 'Checks who people are' },
  realtime: { label: 'Live updates', icon: Radio, tone: 'net', help: 'Pushes changes instantly' },
  payments: { label: 'Payments', icon: CreditCard, tone: 'ok', help: 'Takes the money, reports back' },
  email: { label: 'Email / messages', icon: Bell, tone: 'net', help: 'Reaches people outside the app' },
  ai: { label: 'AI model', icon: Bot, tone: 'ai', help: 'Answers, writes, sorts' },
  workflow: { label: 'Workflow / jobs service', icon: Workflow, tone: 'warn', help: 'Runs steps on a trigger or schedule' },
  monitor: { label: 'Error tracking', icon: Siren, tone: 'danger', help: 'Tells you what broke' },
  cdn: { label: 'Host / CDN', icon: Globe, tone: 'net', help: 'Serves files from near the user' },
  service: { label: 'Other service', icon: Cloud, tone: 'neutral', help: 'Maps, calendars, any outside API' },
};

export const kindOf = (id: string): Kind => KINDS[id as KindId] ?? { label: 'Block', icon: Boxes, tone: 'neutral', help: '' };

export interface ArchBlock {
  id: string;
  kind: KindId;
  title: string;
  sub: string;
  x: number;
  y: number;
}

export interface ArchLink {
  id: string;
  from: string;
  to: string;
  label: string;
  /** Comes back later, on its own (a webhook, an event): drawn dashed and moving. */
  async?: boolean;
  /** Which sides the arrow leaves and enters: r → l by default. */
  sides?: [string, string];
}

const COL = [0, 300, 600, 920, 1240];
const ROW = 118;

/** The first drawing of this product. */
export function draft(choices: Choice[], features: Set<string>): { blocks: ArchBlock[]; links: ArchLink[] } {
  const pick = (slot: string) => choices.find((c) => c.slot.id === slot)?.option;
  const blocks: ArchBlock[] = [];
  const links: ArchLink[] = [];
  const rows = [0, 0, 0, 0, 0];
  const add = (id: string, kind: KindId, col: number, title: string, sub: string) => {
    blocks.push({ id, kind, title, sub, x: COL[col], y: rows[col]++ * ROW });
    return id;
  };
  const link = (from: string, to: string, label: string, opts: Partial<ArchLink> = {}) =>
    links.push({ id: `${from}-${to}-${links.length}`, from, to, label, ...opts });
  const short = (s?: string) => (s ?? '').replace(/\s*\(.*\)\s*/, '').trim();

  const fe = pick('frontend');
  const be = pick('backend');
  const host = pick('hostWeb');
  const apiHost = pick('hostApi');

  add('user', 'user', 0, 'People', 'phone or laptop browser');
  add('frontend', 'frontend', 1, fe?.id === 'static' ? 'Web page' : 'The app (frontend)', [short(fe?.name), host && `on ${short(host.name)}`].filter(Boolean).join(' · '));
  link('user', 'frontend', 'opens the link');

  let api: string | undefined;
  if (be) {
    if (be.id === 'baas') {
      api = add('api', 'api', 2, 'Supabase', 'Postgres · sign-in · storage · APIs');
      link('frontend', 'api', 'SDK calls, checked by row-level security');
    } else {
      api = add('api', 'api', 2, be.id === 'next-api' ? 'Server code (Next.js)' : 'API server', [short(be.name), apiHost && `on ${short(apiHost.name)}`].filter(Boolean).join(' · '));
      link('frontend', 'api', 'HTTPS · JSON');
    }
  }

  // Leave the first row of the data column empty: the API's long arrows to the services on the far
  // right run along that row, and would otherwise pass behind the database.
  if (api) rows[3] = 1;

  const db = pick('database');
  if (api && db) {
    add('db', 'db', 3, 'Database', db.id === 'mongodb' ? 'MongoDB Atlas' : short(db.name));
    link(api, 'db', 'reads & writes');
  }

  const auth = pick('auth');
  if (auth?.id === 'managed' && be?.id !== 'baas') {
    add('auth', 'auth', 4, 'Sign-in service', 'Clerk, Auth0 or similar');
    link('frontend', 'auth', 'sign in');
    if (api) link(api, 'auth', 'verify the token');
  }

  const files = pick('files');
  if (files) {
    add('storage', 'storage', 3, 'File storage', be?.id === 'baas' ? 'Supabase Storage' : short(files.name));
    if (api) link(api, 'storage', 'signs an upload URL');
    link('frontend', 'storage', 'uploads directly', { sides: ['b', 'l'] });
  }

  const cache = pick('cache');
  if (api && cache?.id === 'redis') {
    add('cache', 'cache', 3, 'Cache', 'Redis');
    link(api, 'cache', 'get / set');
  }

  const search = pick('search');
  if (api && search && search.id !== 'db') {
    add('search', 'search', 3, 'Search index', short(search.name));
    link(api, 'search', 'index & query');
  }

  const rt = pick('realtime');
  if (rt?.id === 'socketio' && api) {
    link('frontend', api, 'WebSocket (Socket.IO)', { async: true, sides: ['b', 'b'] });
  } else if (rt) {
    add('realtime', 'realtime', 4, 'Live updates', 'Ably / Pusher');
    link('frontend', 'realtime', 'subscribes', { async: true });
    if (api) link(api, 'realtime', 'publishes');
  }

  const jobs = pick('jobs');
  let worker: string | undefined;
  if (jobs?.id === 'queue' && api) {
    add('queue', 'queue', 3, 'Job queue', 'BullMQ on Redis');
    link(api, 'queue', 'adds a job');
    worker = add('worker', 'worker', 2, 'Worker', 'runs the jobs, retries failures');
    link('queue', 'worker', 'takes the next job', { sides: ['l', 'r'] });
    if (db) link(worker, 'db', 'saves results');
  } else if (jobs) {
    add('jobs', 'workflow', 4, jobs.id === 'workflow' ? 'Workflow tool' : 'Jobs service', jobs.id === 'workflow' ? 'n8n / Make / Zapier' : 'Inngest / Trigger.dev');
    if (api) {
      link(api, 'jobs', 'sends an event');
      link('jobs', api, 'runs your step', { async: true });
    }
  }
  const runner = worker ?? api;

  const pay = pick('payments');
  if (pay) {
    add('payments', 'payments', 4, 'Payments', short(pay.name));
    if (api) link(api, 'payments', 'creates a checkout');
    link('frontend', 'payments', 'pays on their page');
    if (api) link('payments', api, 'webhook: paid', { async: true });
  }

  const email = pick('email');
  if (email && runner) {
    add('email', 'email', 4, 'Email', short(email.name));
    link(runner, 'email', 'sends');
  }

  const ai = pick('ai');
  if (ai && runner) {
    add('ai', 'ai', 4, 'AI model', short(ai.name));
    link(features.has('heavy') && worker ? worker : api!, 'ai', 'prompt → answer');
  }

  if (features.has('integrate') && api) {
    add('service', 'service', 4, 'Other services', 'maps, calendars, other APIs');
    link(api, 'service', 'calls their API');
  }

  const mon = pick('observe');
  if (mon?.id === 'sentry') {
    add('monitor', 'monitor', 4, 'Error tracking', 'Sentry');
    link('frontend', 'monitor', 'errors', { async: true, sides: ['t', 'l'] });
    if (api) link(api, 'monitor', 'errors', { async: true });
  }

  return { blocks, links };
}
