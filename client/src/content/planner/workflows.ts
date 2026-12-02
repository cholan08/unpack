/**
 * THE PLANNER'S WORKFLOWS — how each feature actually works, step by step, across the parts of the
 * app (site/planner/PlannerPage.tsx, step 5). Drawn as swimlanes: one lane per actor, top to bottom.
 *
 * Each flow appears when its feature is on, and uses the names of the stack picks.
 * The last flow, "Ship a change", is how *you* work: branch → pull request → checks → deploy.
 *
 * TEMPLATE: copy a flow. `when` decides if it shows; `steps` returns [actor, what happens] pairs.
 * Actors are the lanes in ACTORS. Keep each step short enough to read on a sticky note.
 */
import type { Tone } from '@/engine/types';
import type { Choice } from './stack';

export type ActorId = 'person' | 'browser' | 'host' | 'api' | 'db' | 'service' | 'worker' | 'dev' | 'git' | 'ci';

export const ACTORS: Record<ActorId, { label: string; tone: Tone }> = {
  person: { label: 'Person', tone: 'neutral' },
  browser: { label: 'Browser', tone: 'client' },
  host: { label: 'Host', tone: 'net' },
  api: { label: 'Server', tone: 'server' },
  db: { label: 'Database', tone: 'data' },
  service: { label: 'Outside service', tone: 'ai' },
  worker: { label: 'Worker', tone: 'warn' },
  dev: { label: 'You', tone: 'neutral' },
  git: { label: 'GitHub', tone: 'net' },
  ci: { label: 'CI checks', tone: 'ok' },
};

export type Step = [ActorId, string];

export interface FlowDef {
  id: string;
  title: string;
  /** One line: what this flow shows. */
  text: string;
  when: (features: Set<string>, pick: (slot: string) => string | undefined) => boolean;
  steps: (pick: (slot: string) => string | undefined, name: (slot: string, fallback: string) => string, features: Set<string>) => Step[];
}

export const FLOWS: FlowDef[] = [
  {
    id: 'open',
    title: 'Open the app',
    text: 'From the link to the first screen with real data.',
    when: () => true,
    steps: (pick, name) => [
      ['person', 'Opens the link'],
      ['host', `${name('hostWeb', 'The host')} sends the HTML, CSS and JavaScript`],
      ['browser', pick('frontend') === 'static' ? 'Draws the page' : 'Starts the app and draws the screen'],
      ...(pick('backend')
        ? ([
            ['browser', 'Asks the server for data: GET /api/…'],
            ['api', 'Checks who is asking'],
            ['db', 'Finds the records'],
            ['api', 'Answers with JSON'],
            ['browser', 'Draws the data'],
          ] as Step[])
        : []),
    ],
  },
  {
    id: 'signup',
    title: 'Sign up and stay signed in',
    text: 'How a stranger becomes a user the app remembers.',
    when: (f) => f.has('accounts'),
    steps: (pick) =>
      pick('auth') === 'managed'
        ? [
            ['person', 'Clicks “Sign up”'],
            ['browser', 'Opens the sign-in service’s form'],
            ['service', 'Checks the email and password (or Google)'],
            ['browser', 'Gets a short-lived token'],
            ['browser', 'Sends it with every request'],
            ['api', 'Verifies the token’s signature'],
            ['db', 'Creates or loads their profile'],
          ]
        : [
            ['person', 'Fills in email and password'],
            ['browser', 'POST /api/auth/signup'],
            ['api', 'Validates the input'],
            ['api', 'Hashes the password (bcrypt)'],
            ['db', 'Saves the user — never the password itself'],
            ['api', 'Sets a session cookie (httpOnly)'],
            ['browser', 'Sends the cookie with every request'],
            ['api', 'Middleware checks it before each private route'],
          ],
  },
  {
    id: 'save',
    title: 'Save something',
    text: 'A form becomes a record that’s still there tomorrow.',
    when: (f) => f.has('data'),
    steps: () => [
      ['person', 'Fills in the form, presses Save'],
      ['browser', 'Checks the fields, then POST /api/items'],
      ['api', 'Checks who is signed in'],
      ['api', 'Validates the body again — never trust the browser'],
      ['db', 'Inserts the record with the owner’s id'],
      ['api', 'Answers 201 with the new record'],
      ['browser', 'Adds it to the list'],
    ],
  },
  {
    id: 'upload',
    title: 'Upload a file',
    text: 'Big files go straight to storage; the database keeps a key.',
    when: (f) => f.has('files'),
    steps: (_p, name) => [
      ['person', 'Picks a file'],
      ['browser', 'Asks the server for an upload URL'],
      ['api', 'Checks the user, the file type and the size'],
      ['service', `${name('files', 'Storage')} signs a short-lived URL`],
      ['browser', 'Uploads the file straight to storage'],
      ['browser', 'Tells the server it’s done'],
      ['db', 'Saves the file’s key and owner'],
    ],
  },
  {
    id: 'pay',
    title: 'Take a payment',
    text: 'The money moves on their page; your server learns about it from a webhook.',
    when: (f) => f.has('payments'),
    steps: (_p, name, f) => [
      ['person', 'Clicks Pay'],
      ['api', `Creates a checkout with ${name('payments', 'the provider')}`],
      ['browser', 'Goes to the provider’s payment page'],
      ['service', 'Takes the payment'],
      ['service', 'Calls your webhook: “paid”'],
      ['api', 'Verifies the webhook’s signature'],
      ['db', 'Marks the order paid — once, even if the webhook repeats'],
      ...(f.has('notify') ? ([['service', 'Sends the receipt email']] as Step[]) : []),
    ],
  },
  {
    id: 'live',
    title: 'Update live',
    text: 'One person’s change appears on everyone’s screen.',
    when: (f) => f.has('realtime'),
    steps: (pick) => [
      ['browser', pick('realtime') === 'socketio' ? 'Opens a WebSocket to the server' : 'Subscribes to a channel'],
      ['api', 'Joins them to a room (a chat, a board)'],
      ['person', 'Someone sends a message'],
      ['api', 'Checks it and saves it'],
      ['db', 'Stores the message'],
      [pick('realtime') === 'socketio' ? 'api' : 'service', 'Broadcasts it to the room'],
      ['browser', 'Every open screen shows it'],
    ],
  },
  {
    id: 'notify',
    title: 'Send a notification',
    text: 'Sending happens in the background, and failures are retried.',
    when: (f) => f.has('notify'),
    steps: (pick, name) => [
      ['api', 'Something happens: a booking, a reply'],
      ...(pick('jobs') === 'queue'
        ? ([
            ['api', 'Adds a “send email” job to the queue'],
            ['worker', 'Takes the job'],
            ['service', `${name('email', 'The email service')} sends it`],
            ['worker', 'If it fails, tries again later'],
          ] as Step[])
        : ([
            ['service', 'The jobs service runs the send step'],
            ['service', `${name('email', 'The email service')} sends it`],
          ] as Step[])),
      ['person', 'Gets the email'],
    ],
  },
  {
    id: 'ai',
    title: 'Ask the AI',
    text: 'The answer is grounded in your data, limited, and checked.',
    when: (f) => f.has('ai'),
    steps: (_p, name) => [
      ['person', 'Asks a question'],
      ['browser', 'POST /api/ask'],
      ['api', 'Checks the user and their daily limit'],
      ['db', 'Finds the most relevant passages (RAG)'],
      ['service', `${name('ai', 'The model')} answers, using only those passages`],
      ['api', 'Checks the answer, streams it back'],
      ['db', 'Records the tokens used'],
    ],
  },
  {
    id: 'heavy',
    title: 'Do slow work',
    text: 'The request answers at once; the work happens after.',
    when: (f) => f.has('heavy'),
    steps: () => [
      ['person', 'Uploads a big file or asks for a report'],
      ['api', 'Queues a job, answers 202 Accepted'],
      ['worker', 'Takes the job and does the work'],
      ['db', 'Saves the result and the status'],
      ['browser', 'Shows progress, then the result'],
    ],
  },
  {
    id: 'search',
    title: 'Search',
    text: 'Results while they type, without asking the server on every key.',
    when: (f) => f.has('search'),
    steps: (pick) => [
      ['person', 'Types in the search box'],
      ['browser', 'Waits 300 ms after the last key (debounce)'],
      ['browser', 'GET /api/search?q=…'],
      [pick('search') === 'db' ? 'db' : 'service', 'Looks it up in the index'],
      ['api', 'Answers the first 20, and how many more'],
      ['browser', 'Shows the results'],
    ],
  },
  {
    id: 'automate',
    title: 'Run on a trigger',
    text: 'Work that happens with nobody clicking.',
    when: (f) => f.has('automate'),
    steps: () => [
      ['service', 'A trigger fires: a form, a webhook, 9 a.m.'],
      ['worker', 'The workflow runs its steps'],
      ['service', 'Calls the apps it connects'],
      ['worker', 'Retries a failed step'],
      ['dev', 'Gets an alert if it still fails'],
    ],
  },
  {
    id: 'ship',
    title: 'Ship a change',
    text: 'How you work: every change reviewed, tested and deployed the same way.',
    when: () => true,
    steps: (pick, name) => [
      ['dev', 'Makes a branch: git switch -c fix-login'],
      ['dev', 'Commits small, clear changes'],
      ['git', 'Push, then open a pull request'],
      ['ci', 'Lint, tests and build run on their own'],
      ['host', `${name('hostWeb', 'The host')} builds a preview link`],
      ['dev', 'Checks the preview; someone reviews the code'],
      ['git', 'Merge to main'],
      ['host', 'Deploys to production'],
      ...(pick('observe') === 'sentry' ? ([['service', 'Error tracking watches the new version']] as Step[]) : []),
    ],
  },
];

export interface FlowDraft {
  id: string;
  title: string;
  text: string;
  lanes: ActorId[];
  steps: Step[];
}

/** The flows this product needs, with the stack's names filled in. */
export function draftFlows(choices: Choice[], features: Set<string>): FlowDraft[] {
  const pick = (slot: string) => choices.find((c) => c.slot.id === slot)?.option.id;
  const name = (slot: string, fallback: string) => {
    const n = choices.find((c) => c.slot.id === slot)?.option.name;
    return n ? n.replace(/\s*\(.*\)\s*/, '').replace(/^(A|An) /, 'The ') : fallback;
  };
  return FLOWS.filter((f) => f.when(features, pick)).map((f) => {
    const steps = f.steps(pick, name, features);
    const lanes = (Object.keys(ACTORS) as ActorId[]).filter((a) => steps.some(([x]) => x === a));
    return { id: f.id, title: f.title, text: f.text, lanes, steps };
  });
}
