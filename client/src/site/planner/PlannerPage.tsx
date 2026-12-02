/**
 * /planner — plan an app before building it, in six steps:
 *
 *   1 Idea          what it does (shared with the Build door) and three questions
 *   2 Stack         one decision per slot, a recommendation with its reason, any option can be picked
 *   3 Architecture  the blocks and arrows, drawn from the plan, then yours to move and change
 *   4 Folders       the project's folders and files, with what goes where
 *   5 Workflows     how each feature works, step by step, in swimlanes — and how you ship a change
 *   6 Your plan     all of it as Markdown: copy it, download it, or hand it to an AI assistant
 *
 * Content: content/planner/*. Saved in this browser (state.ts).
 */
import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  ClipboardCopy,
  Compass,
  Download,
  FolderTree as FolderIcon,
  Layers,
  Lightbulb,
  PenTool,
  RefreshCw,
  Route,
  ScrollText,
  Sparkles,
} from 'lucide-react';
import { IDEAS } from '@/content/doors';
import { QUESTIONS, resolveStack, picksOf, type Answers, type Choice } from '@/content/planner/stack';
import { draft } from '@/content/planner/architecture';
import { folderTree, slug, treeScript, treeText } from '@/content/planner/folders';
import { draftFlows } from '@/content/planner/workflows';
import { useProgress } from '@/lib/progress';
import { buildName, planOf, setBuildState, toggleFeature, useBuildState } from '../doors/model';
import { chapterHref } from '../manual/shared';
import { resolveRef } from '../stageItems';
import { Canvas, useCanvasKey } from './Canvas';
import { FolderTree } from './FolderTree';
import { aiPrompt, specMarkdown } from './spec';
import { archDrawing, flowDrawing, plannerStore, updatePlanner, type Drawing } from './state';
import './planner.css';

const STEPS = [
  { id: 'idea', label: 'Idea', icon: Lightbulb },
  { id: 'stack', label: 'Stack', icon: Layers },
  { id: 'architecture', label: 'Architecture', icon: PenTool },
  { id: 'folders', label: 'Folders', icon: FolderIcon },
  { id: 'workflows', label: 'Workflows', icon: Route },
  { id: 'plan', label: 'Your plan', icon: ScrollText },
] as const;
type StepId = (typeof STEPS)[number]['id'];

export function PlannerPage() {
  const [params, setParams] = useSearchParams();
  const step: StepId = STEPS.some((s) => s.id === params.get('step')) ? (params.get('step') as StepId) : 'idea';
  const go = (id: StepId) => {
    setParams({ step: id });
    window.scrollTo({ top: 0 });
  };

  const build = useBuildState();
  const progress = useProgress();
  const plan = planOf(build, progress);
  const saved = plannerStore.use();
  const features = useMemo(() => new Set(plan.features.filter((f) => f.on).map((f) => f.feature.id)), [plan.features]);
  const choices = useMemo(() => resolveStack(features, saved.answers, saved.picks), [features, saved.answers, saved.picks]);
  const name = buildName(build, plan);
  /** The plan in one string: a drawing made from another plan says so. */
  const planKey = JSON.stringify({ f: [...features].sort(), p: picksOf(choices) });

  useEffect(() => {
    document.title = `${STEPS.find((s) => s.id === step)?.label} · Planner — Code Manual`;
  }, [step]);

  const i = STEPS.findIndex((s) => s.id === step);
  const prev = STEPS[i - 1];
  const next = STEPS[i + 1];

  return (
    <main className="pl">
      <div className="wrap">
        <header className="pl-head">
          <span className="eyebrow">
            <Compass size={14} /> Tool · Plan
          </span>
          <h1 className="page-title">Planner</h1>
          <p className="page-lede">
            Plan an app before you build it: choose the stack, draw the architecture, lay out the folders and walk through how each feature works. Then
            take the whole plan with you.
          </p>
          <p className="pl-planning">
            Planning: <strong>{name}</strong>
          </p>
        </header>

        <nav className="pl-steps" aria-label="Planner steps">
          <ol>
            {STEPS.map((s, n) => (
              <li key={s.id}>
                <button className="pl-step-a" aria-current={s.id === step ? 'step' : undefined} onClick={() => go(s.id)}>
                  <span className="pl-step-n">{n + 1}</span>
                  <s.icon size={15} aria-hidden />
                  <span className="pl-step-t">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>
        </nav>

        {step === 'idea' && <IdeaStep />}
        {step === 'stack' && <StackStep choices={choices} />}
        {step === 'architecture' && <ArchStep choices={choices} features={features} planKey={planKey} saved={saved.arch} />}
        {step === 'folders' && <FoldersStep choices={choices} features={features} planKey={planKey} name={name} />}
        {step === 'workflows' && <FlowsStep choices={choices} features={features} planKey={planKey} />}
        {step === 'plan' && (
          <PlanStep
            name={name}
            choices={choices}
            features={features}
            planKey={planKey}
            chapters={plan.rows.map((r) => ({ title: r.chapter.title, href: chapterHref(r.chapter) }))}
          />
        )}

        <nav className="pl-pager" aria-label="Previous and next step">
          {prev ? (
            <button className="btn" onClick={() => go(prev.id)}>
              <ArrowLeft size={15} /> {prev.label}
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button className="btn btn--primary" onClick={() => go(next.id)}>
              Next: {next.label} <ArrowRight size={15} />
            </button>
          )}
        </nav>
      </div>
    </main>
  );
}

/* ---------------- 1 · Idea ---------------- */

function IdeaStep() {
  const build = useBuildState();
  const progress = useProgress();
  const plan = planOf(build, progress);
  const saved = plannerStore.use();
  const features = new Set(plan.features.filter((f) => f.on).map((f) => f.feature.id));
  const facts = { features, answers: saved.answers, picks: {} };
  const setAnswer = <K extends keyof Answers>(k: K, v: Answers[K]) => updatePlanner((s) => ({ ...s, answers: { ...s.answers, [k]: v } }));

  return (
    <section className="pl-sec" aria-labelledby="pl-idea-h">
      <h2 id="pl-idea-h">What are you building?</h2>
      <label className="pl-ask">
        <span>I want to build</span>
        <input value={build.text} onChange={(e) => setBuildState({ ...build, text: e.target.value })} placeholder="a booking site for my salon" />
      </label>
      <div className="pl-ideas" aria-label="Or start from one of these">
        {IDEAS.map((idea) => (
          <button
            key={idea.id}
            className="pl-idea"
            aria-pressed={plan.idea?.id === idea.id && build.text === idea.phrase}
            onClick={() => setBuildState({ text: idea.phrase, adds: [], removes: [] })}
          >
            <idea.icon size={14} aria-hidden /> {idea.title}
          </button>
        ))}
      </div>

      <h3 className="pl-h3">What does it do?</h3>
      <p className="pl-sub">Switch on everything it needs. Your words already switched some on.</p>
      <div className="pl-feats">
        {plan.features.map((f) => (
          <button key={f.feature.id} className="pl-feat" aria-pressed={f.on} onClick={() => setBuildState(toggleFeature(build, f))}>
            <span className="pl-feat-box" aria-hidden>
              {f.on && <Check size={12} strokeWidth={3} />}
            </span>
            <f.feature.icon size={15} aria-hidden />
            {f.feature.label}
          </button>
        ))}
      </div>

      <h3 className="pl-h3">A few questions</h3>
      <div className="pl-qs">
        {QUESTIONS.filter((q) => !q.when || q.when(facts)).map((q) => (
          <fieldset key={q.id} className="pl-q">
            <legend>{q.label}</legend>
            {q.options.map((o) => (
              <label key={String(o.value)} className="pl-radio">
                <input type="radio" name={q.id} checked={saved.answers[q.id] === o.value} onChange={() => setAnswer(q.id, o.value)} />
                {o.label}
              </label>
            ))}
          </fieldset>
        ))}
      </div>
    </section>
  );
}

/* ---------------- 2 · Stack ---------------- */

function StackStep({ choices }: { choices: Choice[] }) {
  const pick = (c: Choice, optionId: string) =>
    updatePlanner((s) => {
      const picks = { ...s.picks };
      // picking the suggestion hands the slot back to the rule, so it follows later changes
      const suggested = c.suggestion?.id ?? c.option.id;
      if (optionId === suggested) delete picks[c.slot.id];
      else picks[c.slot.id] = optionId;
      return { ...s, picks };
    });

  return (
    <section className="pl-sec" aria-labelledby="pl-stack-h">
      <h2 id="pl-stack-h">Choose the stack</h2>
      <p className="pl-sub">
        One decision at a time. Each has a suggestion and the reason for it — pick another option whenever you have a reason of your own. <em>Taught here</em>{' '}
        marks the stack this Manual teaches in depth.
      </p>
      <div className="pl-slots">
        {choices.map((c) => (
          <fieldset key={c.slot.id} className="pl-slot">
            <legend>
              {c.slot.layer && <span className="pl-layer">Layer {c.slot.layer}</span>}
              <strong>{c.slot.label}</strong>
              <span>{c.slot.question}</span>
            </legend>
            <p className="pl-because">
              <Sparkles size={13} aria-hidden />
              {c.recommended ? (
                <>
                  Suggested: <b>{c.option.name}</b> — {c.because}.
                </>
              ) : (
                <>
                  You picked <b>{c.option.name}</b>. The suggestion was {c.suggestion?.name}, because {c.because}.{' '}
                  <button className="pl-link" onClick={() => pick(c, c.suggestion!.id)}>
                    Use the suggestion
                  </button>
                </>
              )}
            </p>
            <div className="pl-options">
              {c.slot.options.map((o) => {
                const learn = o.learn ? resolveRef(o.learn) : undefined;
                return (
                  <label key={o.id} className="pl-option" data-on={o.id === c.option.id || undefined}>
                    <input type="radio" name={`slot-${c.slot.id}`} checked={o.id === c.option.id} onChange={() => pick(c, o.id)} />
                    <span className="pl-option-name">
                      {o.name}
                      {o.home && <em className="pl-home">Taught here</em>}
                    </span>
                    <span className="pl-option-what">{o.what}</span>
                    <span className="pl-option-when">
                      <b>Pick it when:</b> {o.pickWhen}
                    </span>
                    <span className="pl-option-cost">{o.cost}</span>
                    {learn && (
                      <Link className="pl-option-learn" to={learn.href}>
                        Learn: {learn.title}
                      </Link>
                    )}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  );
}

/* ---------------- 3 · Architecture ---------------- */

function Stale({ what, onRedraw }: { what: string; onRedraw: () => void }) {
  return (
    <p className="pl-stale" role="status">
      Your plan changed since you edited this {what}. Your edits are kept.{' '}
      <button className="pl-link" onClick={onRedraw}>
        Redraw it from the plan
      </button>
    </p>
  );
}

function ArchStep({ choices, features, planKey, saved }: { choices: Choice[]; features: Set<string>; planKey: string; saved?: Drawing }) {
  const drawing = saved ?? archDrawing(planKey, draft(choices, features));
  const { key, bump } = useCanvasKey(['arch', saved ? saved.key : planKey]);
  const redraw = () => {
    updatePlanner((s) => ({ ...s, arch: undefined }));
    bump();
  };
  return (
    <section className="pl-sec" aria-labelledby="pl-arch-h">
      <div className="pl-sec-head">
        <div>
          <h2 id="pl-arch-h">Draw the architecture</h2>
          <p className="pl-sub">
            Every block is a part of the app; every arrow is something that travels between them. It starts from your plan — move, rename, add and
            connect until it matches what you’ll build. Dashed arrows come back later, on their own: webhooks, events.
          </p>
        </div>
        <button className="btn btn--sm" onClick={redraw}>
          <RefreshCw size={14} /> Redraw from plan
        </button>
      </div>
      {saved && saved.key !== planKey && <Stale what="drawing" onRedraw={redraw} />}
      <Canvas
        key={key}
        mode="arch"
        label="Architecture diagram"
        drawing={drawing}
        onChange={(d) => updatePlanner((s) => ({ ...s, arch: { key: s.arch?.key ?? planKey, ...d } }))}
      />
    </section>
  );
}

/* ---------------- 4 · Folders ---------------- */

function useCopy() {
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied((c) => (c === id ? null : c)), 1800);
    } catch {
      setCopied(null);
    }
  };
  return { copied, copy };
}

function FoldersStep({ choices, features, planKey, name }: { choices: Choice[]; features: Set<string>; planKey: string; name: string }) {
  const saved = plannerStore.use().folders;
  const tree = saved?.tree ?? folderTree(choices, features, name);
  const { copied, copy } = useCopy();
  return (
    <section className="pl-sec" aria-labelledby="pl-folders-h">
      <div className="pl-sec-head">
        <div>
          <h2 id="pl-folders-h">Lay out the folders</h2>
          <p className="pl-sub">
            Where each kind of code lives, so you — and your AI assistant — always know where a change belongs. Double-click a name to rename it; the
            buttons on each row add and delete.
          </p>
        </div>
        <div className="pl-btns">
          <button className="btn btn--sm" onClick={() => copy('tree', treeText(tree))}>
            <ClipboardCopy size={14} /> {copied === 'tree' ? 'Copied' : 'Copy as text'}
          </button>
          <button className="btn btn--sm" onClick={() => copy('sh', treeScript(tree))} title="mkdir and touch commands that create these folders and files">
            <ClipboardCopy size={14} /> {copied === 'sh' ? 'Copied' : 'Copy commands'}
          </button>
          <button className="btn btn--sm" onClick={() => updatePlanner((s) => ({ ...s, folders: undefined }))}>
            <RefreshCw size={14} /> Rebuild from plan
          </button>
        </div>
      </div>
      {saved && saved.key !== planKey && <Stale what="tree" onRedraw={() => updatePlanner((s) => ({ ...s, folders: undefined }))} />}
      <FolderTree tree={tree} onChange={(t) => updatePlanner((s) => ({ ...s, folders: { key: s.folders?.key ?? planKey, tree: t } }))} />
    </section>
  );
}

/* ---------------- 5 · Workflows ---------------- */

function FlowsStep({ choices, features, planKey }: { choices: Choice[]; features: Set<string>; planKey: string }) {
  const flows = draftFlows(choices, features);
  const savedFlows = plannerStore.use().flows ?? {};
  const [id, setId] = useState(flows[0]?.id);
  const flow = flows.find((f) => f.id === id) ?? flows[0];
  const saved = savedFlows[flow.id];
  const drawing = saved ?? flowDrawing(planKey, flow);
  const { key, bump } = useCanvasKey(['flow', flow.id, saved ? saved.key : planKey]);
  const redraw = () => {
    updatePlanner((s) => {
      const fl = { ...(s.flows ?? {}) };
      delete fl[flow.id];
      return { ...s, flows: fl };
    });
    bump();
  };
  return (
    <section className="pl-sec" aria-labelledby="pl-flows-h">
      <div className="pl-sec-head">
        <div>
          <h2 id="pl-flows-h">Walk through the workflows</h2>
          <p className="pl-sub">How each feature works, step by step: one lane for each part of the system, top to bottom. Edit the steps until they match your app.</p>
        </div>
        <button className="btn btn--sm" onClick={redraw}>
          <RefreshCw size={14} /> Redraw this flow
        </button>
      </div>
      <div className="pl-flow-tabs" role="tablist" aria-label="Workflows">
        {flows.map((f) => (
          <button key={f.id} role="tab" aria-selected={f.id === flow.id} className="pl-flow-tab" onClick={() => setId(f.id)}>
            {f.title}
          </button>
        ))}
      </div>
      <p className="pl-flow-text">{flow.text}</p>
      {saved && saved.key !== planKey && <Stale what="flow" onRedraw={redraw} />}
      <Canvas
        key={key}
        mode="flow"
        label={`Workflow: ${flow.title}`}
        drawing={drawing}
        onChange={(d) => updatePlanner((s) => ({ ...s, flows: { ...(s.flows ?? {}), [flow.id]: { key: s.flows?.[flow.id]?.key ?? planKey, ...d } } }))}
      />
    </section>
  );
}

/* ---------------- 6 · Your plan ---------------- */

function PlanStep({
  name,
  choices,
  features,
  planKey,
  chapters,
}: {
  name: string;
  choices: Choice[];
  features: Set<string>;
  planKey: string;
  chapters: { title: string; href: string }[];
}) {
  const saved = plannerStore.use();
  const build = useBuildState();
  const progress = useProgress();
  const plan = planOf(build, progress);
  const input = {
    name,
    features: plan.features.filter((f) => f.on).map((f) => f.feature.label),
    answers: saved.answers,
    choices,
    arch: saved.arch ?? archDrawing(planKey, draft(choices, features)),
    tree: saved.folders?.tree ?? folderTree(choices, features, name),
    flows: draftFlows(choices, features).map((f) => ({ title: f.title, drawing: saved.flows?.[f.id] ?? flowDrawing(planKey, f) })),
    chapters,
    origin: window.location.origin,
  };
  const md = specMarkdown(input);
  const { copied, copy } = useCopy();
  const download = () => {
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug(name)}-plan.md`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  return (
    <section className="pl-sec" aria-labelledby="pl-plan-h">
      <div className="pl-sec-head">
        <div>
          <h2 id="pl-plan-h">Your plan</h2>
          <p className="pl-sub">
            Everything in one Markdown file. Keep it in your repository as <code>docs/PLAN.md</code> — GitHub draws the diagram — or give it to your AI
            assistant as the spec to follow. Read what it builds before you accept it.
          </p>
        </div>
        <div className="pl-btns">
          <button className="btn btn--sm btn--primary" onClick={() => copy('ai', aiPrompt(input))}>
            <Bot size={14} /> {copied === 'ai' ? 'Copied' : 'Copy as an AI prompt'}
          </button>
          <button className="btn btn--sm" onClick={() => copy('md', md)}>
            <ClipboardCopy size={14} /> {copied === 'md' ? 'Copied' : 'Copy Markdown'}
          </button>
          <button className="btn btn--sm" onClick={download}>
            <Download size={14} /> Download .md
          </button>
        </div>
      </div>
      <div className="pl-plan">
        <pre className="pl-md" tabIndex={0} aria-label="The plan as Markdown">
          {md}
        </pre>
        {chapters.length > 0 && (
          <aside className="pl-read">
            <h3>Read before you build</h3>
            <p>The chapters this app needs, in order.</p>
            <ol>
              {chapters.map((c) => (
                <li key={c.href}>
                  <Link to={c.href}>{c.title}</Link>
                </li>
              ))}
            </ol>
            <p className="pl-read-try">
              Rusty on the basics? <Link to="/playground">Practise in the Playground</Link>.
            </p>
          </aside>
        )}
      </div>
    </section>
  );
}
