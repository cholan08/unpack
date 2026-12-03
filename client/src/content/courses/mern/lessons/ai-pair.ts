import { actor, box, callout, chip, defineLesson, flow, keys, link, table, walk } from '@/content/dsl';
import type { NodeSpec } from '@/engine/types';

/* ---------- layout: you, the assistant, your project — and the checks in between ---------- */
const you = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...actor(130, 300, 'You'), ...o }) as NodeSpec;
const ai = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(480, 170, 'AI assistant', { sub: 'fast, fluent, sometimes wrong', icon: 'bolt', tone: 'ai', w: 320 }), ...o }) as NodeSpec;
const project = (o: Partial<NodeSpec> = {}): NodeSpec => ({ ...box(480, 430, 'Your project', { sub: 'files you’re responsible for', icon: 'boxes', tone: 'client', w: 320 }), ...o }) as NodeSpec;
const checks = (on: number) => {
  const c = (i: number, label: string) => chip(840, 140 + i * 105, label, { tone: i < on ? 'ok' : 'neutral', state: i < on ? 'ok' : 'dim', icon: i < on ? 'shield' : undefined });
  return { c0: c(0, '1 · Read it'), c1: c(1, '2 · Explain it'), c2: c(2, '3 · Run it'), c3: c(3, '4 · Test the edges') };
};

export default defineLesson({
  goals: [
    { text: 'Three kinds of AI coding tools', step: 1 },
    { text: 'Ask with context and constraints', step: 2 },
    { text: 'What AI gets wrong, and how to catch it', step: 4 },
    { text: 'Read, run, test — before you keep it', step: 5 },
    { text: 'What never to paste', step: 7 },
  ],
  steps: [
    {
      short: 'A pair',
      beat: 'setup',
      title: 'A pair who types fast — and is sometimes confidently wrong',
      body: [
        'AI assistants write code in seconds, explain errors, and know a little about almost everything. They come in three kinds: **chat assistants** (Claude, ChatGPT, Gemini) you talk to in a browser; **assistants in your editor** (GitHub Copilot, Cursor) that suggest code as you type; and **agents** (Claude Code, Codex, Copilot’s agent mode) that edit files and run commands on their own.',
        'In this course AI is your pair from day one, with one rule: **understand it before you accept it**. The assistant writes; you stay responsible for every line that ships.',
      ],
      detail: [table(['Kind', 'Works by', 'Good for'], ['Chat assistant', 'you paste, it answers', 'explanations, ideas, one function'], ['In the editor', 'suggests as you type, chats about your files', 'small edits in context'], ['Agent', 'edits files and runs commands itself', 'multi-file changes — with your review']), keys('Chat, in-editor, agent: more power, more to check.', 'You own the code, whoever typed it.')],
      scene: { nodes: { you: you(), ai: ai(), project: project() }, links: [link('you', 'ai', { tone: 'ai' }), link('ai', 'project', { tone: 'client', style: 'dashed' }), link('you', 'project', { tone: 'client' })], flows: [flow(['you', 'ai'], { kind: 'req', label: 'a request', back: 'res', backLabel: 'code', every: 4 })] },
    },
    {
      short: 'Ask well',
      beat: 'technique',
      title: 'Ask with context: what, where, and what not to touch',
      body: [
        'The assistant only knows what you tell it (plus what an editor tool can see). A vague request gets a generic answer that may not fit your project at all. A good request says **what** you want, **where** it goes, the **stack** you use, and the **limits**: what not to change, what to keep simple.',
        'If you have an error, paste the whole message and the code around it — and say what you expected to happen.',
      ],
      code: {
        file: 'prompts',
        lang: 'text',
        code: `❌ make a contact form\n\n✅ In index.html (plain HTML and CSS, no frameworks),\n   add a contact form with name, email and message.\n   Every input needs a <label>. Use type="email".\n   Don't change the header or the CSS file.\n   Explain each part in one line.`,
        err: [1],
        hl: [3, 4, 5, 6, 7],
      },
      detail: [walk(['What', 'the result, in plain words — what it should do, not how'], ['Where', 'the file, the stack, the versions'], ['Limits', 'what not to change, what to keep simple, no new libraries'], ['Check', 'ask it to explain, or to list what you should test']), keys('Context in, useful code out.', 'Say what *not* to touch — assistants love to “improve” everything.')],
      scene: { nodes: { you: you(), ai: ai({ state: 'active' }), project: project() }, links: [link('you', 'ai', { tone: 'ai', state: 'active' }), link('ai', 'project', { tone: 'client', style: 'dashed' })], flows: [flow(['you', 'ai'], { kind: 'req', label: 'what · where · limits', every: 3.8 })] },
    },
    {
      short: 'Looks right',
      beat: 'problem',
      title: 'The answer looks perfect — and doesn’t work',
      body: [
        'Assistants don’t look things up by default; they predict likely-sounding code. So they sometimes **invent** things: a function that doesn’t exist, an option a library never had, a package name that sounds right. This is called [[hallucination|hallucination]], and the code around it looks just as confident as the code that works.',
        'They also mix up versions (old syntax that was replaced years ago), skip the boring parts (error handling, validation, `alt` text), and happily “fix” a bug by hiding it.',
      ],
      check: {
        q: 'An assistant tells you to run `npm install express-validate-pro` and use it in your server. What should you do first?',
        options: ['Run it — the assistant knows the package', 'Check on npmjs.com that the package exists, is the one you think, and is widely used and maintained', 'Ask the assistant if it’s sure', 'Install it with sudo so it definitely works'],
        answer: 1,
        explain: 'Invented package names are a real risk: attackers publish malware under names that AI tools tend to make up. Look it up yourself — the name, the publisher, weekly downloads, the last update — before installing anything.',
      },
      code: { file: 'server.js', lang: 'js', code: `import validate from 'express-validate-pro'; // does this exist?\n\napp.post('/orders', validate.strict(), (req, res) => { … });`, err: [1] },
      scene: { nodes: { you: you(), ai: ai({ state: 'error', badge: { text: 'invented a package', tone: 'danger' } }), project: project({ state: 'error' }) }, links: [link('you', 'ai'), link('ai', 'project', { tone: 'danger', state: 'error' })], flows: [flow(['ai', 'project'], { kind: 'err', label: 'npm install ???', every: 3.8 })] },
    },
    {
      short: 'Read it',
      beat: 'solution',
      title: 'Read every line before you accept it',
      body: [
        'The fix is a habit, not a tool. Before code goes into your project: **read** every line, and make sure you could explain it to someone else. If you can’t, ask the assistant to explain it — line by line — and look up anything that still sounds odd in the official docs.',
        'This is slower for a week and much faster forever. It’s also how you learn: you see a lot of code, and you understand each piece.',
      ],
      detail: [callout('picture', 'Treat AI code like a pull request from a fast, eager new teammate: probably mostly right, occasionally subtly wrong, never merged unread.'), keys('If you can’t explain it, don’t keep it.', 'Docs settle arguments — not the assistant’s confidence.')],
      scene: { nodes: { you: you({ state: 'active' }), ai: ai(), project: project({ state: 'dim' }), ...checks(2) }, links: [link('ai', 'c0', { tone: 'ai', style: 'dashed' }), link('c0', 'c1', { arrow: false }), link('c1', 'c2', { arrow: false }), link('c2', 'c3', { arrow: false })] },
    },
    {
      short: 'Run & test',
      beat: 'technique',
      title: 'Run it, then try to break it',
      body: [
        'Reading isn’t enough: **run** it and see it work. Then test the edges the assistant didn’t think about — an empty form, a very long name, a phone screen, no internet, a second click. Check the browser’s console and the terminal for warnings.',
        'Work in **small steps**: one change, run, check, next change. If you use an agent that edits many files, save a checkpoint first (a Git commit — you’ll learn it in Git & GitHub) so you can undo everything it did.',
      ],
      code: { file: 'checklist', lang: 'text', code: `☐ It runs, and does what I asked\n☐ Empty input, huge input, wrong type\n☐ Phone width and keyboard only\n☐ No errors in the console or terminal\n☐ Nothing else changed that I didn't ask for`, hl: [2, 5] },
      scene: { nodes: { you: you(), ai: ai(), project: project({ state: 'ok' }), ...checks(4) }, links: [link('c0', 'c1', { arrow: false }), link('c1', 'c2', { arrow: false }), link('c2', 'c3', { arrow: false }), link('c3', 'project', { tone: 'ok', label: 'then keep it' })] },
    },
    {
      short: 'Errors',
      beat: 'technique',
      title: 'With errors: ask for the cause, not just a fix',
      body: [
        'When something breaks, give the assistant what a person would need: the **full** error message (not a summary), the code it points at, what you did just before, and what you expected. Then ask “what is causing this?” before “fix it”.',
        'A fix without a cause often hides the problem — a `try/catch` that swallows the error, a check that skips the bad case. Knowing the cause means you can judge the fix.',
      ],
      code: { file: 'prompt', lang: 'text', code: `I run \`npm run dev\` and get:\n\n  Error: listen EADDRINUSE: address already in use :::3000\n\nI started the server earlier in another terminal.\nWhat does this error mean, and what are my options?`, hl: [3, 5] },
      scene: { nodes: { you: you(), ai: ai({ state: 'active' }), project: project({ state: 'error', sub: 'EADDRINUSE :3000' }) }, links: [link('project', 'you', { tone: 'danger', style: 'dashed' }), link('you', 'ai', { tone: 'ai' })], flows: [flow(['you', 'ai'], { kind: 'req', label: 'full error + context', back: 'res', backLabel: 'the cause', every: 4.2 })] },
    },
    {
      short: 'Never paste',
      beat: 'tradeoff',
      title: 'What never goes into a prompt',
      body: [
        'Whatever you paste leaves your computer. **Never paste secrets**: API keys, passwords, database URLs, the contents of a `.env` file. Don’t paste other people’s personal data (customers’ names, emails, messages). If code belongs to an employer or client, follow their rules on AI tools.',
        'Agents can read your files on their own. Keep secrets in files the agent is told to ignore, and read what it plans to run before you approve it.',
      ],
      code: { file: '.env', lang: 'bash', code: `# ❌ never paste this file into a chat\nDATABASE_URL=mongodb+srv://admin:hunter2@…\nSTRIPE_SECRET_KEY=sk_live_…`, err: [2, 3] },
      detail: [callout('warn', 'If a secret was pasted or committed by accident, treat it as public: **rotate it** (make a new one and delete the old one) — deleting the message isn’t enough.'), keys('Secrets and personal data never go into prompts.', 'A leaked key is replaced, not hidden.')],
      scene: { nodes: { you: you(), ai: ai(), project: project(), env: chip(840, 300, '.env  (secrets)', { tone: 'danger', icon: 'lock', badge: { text: 'never paste', tone: 'danger' } }) }, links: [link('env', 'ai', { tone: 'danger', state: 'off', label: 'no' }), link('you', 'ai', { tone: 'ai' })] },
    },
    {
      short: 'Learn with it',
      beat: 'insight',
      title: 'Use it to learn, not to skip learning',
      body: [
        'The same assistant can do your thinking or sharpen it. Ask it to **explain** before it writes, to give a **hint** instead of the answer, to **quiz** you on what you just learned, or to **review** code you wrote yourself.',
        'Each building block in this course is also built **by hand once**. That’s not nostalgia: it’s what lets you spot when the AI is wrong — which is the skill that makes AI useful.',
      ],
      code: { file: 'prompts', lang: 'text', code: `"Don't write it — give me a hint for the next step."\n"Explain this line as if I'm new to JavaScript."\n"Quiz me with 3 questions on what we just did."\n"Review my function: what would break it?"`, hl: [1, 4] },
      scene: { nodes: { you: you({ state: 'ok' }), ai: ai({ sub: 'explains · hints · quizzes', state: 'ok' }), project: project() }, links: [link('you', 'ai', { tone: 'ok' }), link('you', 'project', { tone: 'client', label: 'you build it' })], flows: [flow(['ai', 'you'], { kind: 'res', label: 'a hint, not the answer', every: 4 })] },
    },
    {
      short: 'Your turn',
      beat: 'try',
      title: 'Your first session with an AI pair',
      body: [
        'Pick an assistant you can use (most have a free tier). Ask it to explain what `pwd`, `cd ..` and `mkdir` do — then check each answer in your own terminal. Then ask it for “a one-page HTML site about me with only these facts: …”, and go through the checklist: read every line, run it, look for invented facts, missing `alt` text, a missing viewport line.',
        'Write down one thing it got wrong or left out. There will usually be one.',
      ],
      callout: { kind: 'tip', text: 'Keep a short “AI got this wrong” list as you go through the course. It turns into your personal checklist for reviewing AI code.' },
      scene: { nodes: { you: you(), ai: ai(), project: project({ state: 'ok' }), ...checks(4) }, links: [link('you', 'ai', { tone: 'ai' }), link('c0', 'c1', { arrow: false }), link('c1', 'c2', { arrow: false }), link('c2', 'c3', { arrow: false })] },
    },
    {
      short: 'Recap',
      beat: 'recap',
      title: 'Coding with an AI assistant',
      body: [
        'Chat assistants, in-editor assistants and agents all write fast and sometimes {danger:invent things}: functions, options, whole packages. Ask with context — what, where, the stack, the limits — and paste full errors, asking for the cause.',
        'Before you keep anything: {ok:read it, explain it, run it, test the edges}, in small steps, with a checkpoint before big changes. Never paste secrets or personal data. Use it to explain, hint and quiz — and build each block by hand once.',
      ],
      scene: { nodes: { you: you(), ai: ai(), project: project(), ...checks(4) }, links: [link('you', 'ai', { tone: 'ai' }), link('ai', 'project', { tone: 'client', style: 'dashed' }), link('c0', 'c1', { arrow: false }), link('c1', 'c2', { arrow: false }), link('c2', 'c3', { arrow: false })] },
    },
  ],
});
