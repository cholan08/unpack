/**
 * The Planner's last step: the whole plan as one Markdown file — to keep in the repo as
 * docs/PLAN.md, to share, or to hand to an AI assistant as the spec it must follow.
 *
 * The architecture is also written as a Mermaid flowchart, which GitHub draws in place.
 */
import { kindOf } from '@/content/planner/architecture';
import { treeText, type TreeNode } from '@/content/planner/folders';
import type { Answers, Choice } from '@/content/planner/stack';
import { QUESTIONS } from '@/content/planner/stack';
import { flowSteps, type BlockData, type Drawing } from './state';

export interface SpecInput {
  name: string;
  features: string[];
  answers: Answers;
  choices: Choice[];
  arch: Drawing;
  tree: TreeNode;
  flows: { title: string; drawing: Drawing }[];
  chapters: { title: string; href: string }[];
  origin: string;
}

const mermaidText = (s: string) => s.replace(/["[\]{}|<>]/g, ' ').replace(/\s+/g, ' ').trim();

/** The architecture as a Mermaid flowchart. */
export function mermaid(arch: Drawing): string {
  const ids = new Map(arch.nodes.map((n, i) => [n.id, `n${i + 1}`]));
  const lines = ['flowchart LR'];
  for (const n of arch.nodes) {
    const d = n.data as BlockData;
    const label = [d.title, d.sub].filter(Boolean).map(mermaidText).join('<br/>');
    lines.push(`  ${ids.get(n.id)}["${label}"]`);
  }
  for (const e of arch.edges) {
    const a = ids.get(e.source);
    const b = ids.get(e.target);
    if (!a || !b) continue;
    const arrow = e.async ? '-.->' : '-->';
    lines.push(e.label ? `  ${a} ${arrow}|${mermaidText(e.label)}| ${b}` : `  ${a} ${arrow} ${b}`);
  }
  return lines.join('\n');
}

export function specMarkdown(s: SpecInput): string {
  const title = s.name.charAt(0).toUpperCase() + s.name.slice(1);
  const answer = (id: keyof Answers) => QUESTIONS.find((q) => q.id === id)?.options.find((o) => o.value === s.answers[id])?.label;
  const block = (id: string) => {
    const n = s.arch.nodes.find((x) => x.id === id);
    return n ? (n.data as BlockData).title : id;
  };
  const out: string[] = [];
  out.push(`# ${title} — the plan`, '', '_Made with the Code Manual Planner._', '');

  out.push('## What it does', '');
  out.push(...(s.features.length ? s.features.map((f) => `- ${f}`) : ['- A page people can open with a link']), '');
  out.push(`**Who uses it:** ${answer('audience')}  `, `**How many at once:** ${answer('scale')}  `, `**Found on Google:** ${answer('seo')}`, '');

  out.push('## The stack', '', '| Decision | Choice | Why |', '| --- | --- | --- |');
  for (const c of s.choices) {
    const why = c.recommended ? c.because : `picked by hand (the Planner suggested ${c.suggestion?.name})`;
    out.push(`| ${c.slot.layer ? `Layer ${c.slot.layer} · ` : ''}${c.slot.label} | ${c.option.name} | ${why} |`);
  }
  out.push('');

  out.push('## Architecture', '', '```mermaid', mermaid(s.arch), '```', '');
  out.push('Blocks:', '');
  for (const n of s.arch.nodes) {
    const d = n.data as BlockData;
    out.push(`- **${d.title}** (${kindOf(d.kind).label})${d.sub ? ` — ${d.sub}` : ''}`);
  }
  out.push('', 'Connections:', '');
  for (const e of s.arch.edges) out.push(`- ${block(e.source)} → ${block(e.target)}${e.label ? `: ${e.label}` : ''}${e.async ? ' _(comes back later)_' : ''}`);
  out.push('');

  out.push('## Folder structure', '', '```', treeText(s.tree), '```', '');

  out.push('## How it works', '');
  for (const f of s.flows) {
    out.push(`### ${f.title}`, '');
    flowSteps(f.drawing).forEach((st, i) => out.push(`${i + 1}. **${st.actor}** — ${st.text}`));
    out.push('');
  }

  if (s.chapters.length) {
    out.push('## Read before you build', '');
    for (const c of s.chapters) out.push(`- [${c.title}](${s.origin}${c.href})`);
    out.push('');
  }
  return out.join('\n');
}

/** The plan wrapped as instructions for an AI coding assistant. */
export function aiPrompt(s: SpecInput): string {
  return [
    `I'm building ${s.name}. Below is my plan: the stack, the architecture, the folder structure and how each feature works.`,
    '',
    'How I want you to help:',
    '- Follow this plan. If you think part of it is wrong, say so and why before changing it.',
    '- Build in small steps, starting with the folder structure and one working feature end to end.',
    '- After each step, tell me how to check it works, and what you assumed.',
    '- Keep secrets in environment variables and add a .env.example. Validate every request on the server.',
    '- Explain any code I might not understand. I will read every line before I accept it.',
    '',
    '---',
    '',
    specMarkdown(s),
  ].join('\n');
}
