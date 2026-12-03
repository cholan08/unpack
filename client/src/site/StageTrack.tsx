/**
 * A stage's track (content/stages.ts → `track`): numbered steps in the one order to learn them.
 * Fundamentals is the first and, for now, only stage with one.
 *
 *   "Up next" — the first step you haven't finished, and the lesson to open →
 *   the steps as a numbered rail. Each step: the tool, the problem, what you can do afterwards,
 *   an honest status (ready / partly written / coming soon) and your progress. Open one to see
 *   its lessons, its chapter, Playground exercises, notebooks and the gate to test out.
 *
 * Only the next step is open at first: the whole map is visible, one step is lit.
 * A step is finished when every lesson in it is written and done, when you've tested out of every
 * part in it, or — for a project step — when the chapter is finished (its build shipped).
 */
import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, BookOpen, Check, ChevronDown, Flag, NotebookPen, ShieldCheck, SquareTerminal, type LucideIcon } from 'lucide-react';
import type { Stage } from '@/content/stages';
import type { Tone } from '@/engine/types';
import { getChapter } from '@/content/manual';
import { COURSES } from '@/content/registry';
import { useProgress } from '@/lib/progress';
import { viewOf } from './doors/model';
import { refKey, stepView, type ItemKind, type StageItem, type StepView } from './stageItems';
import './stage-track.css';

const course = COURSES[0];
type Store = ReturnType<typeof useProgress>;

/** The gates that exist (gates/<partId>.ts), found without loading them. */
const GATES = new Set(Object.keys(import.meta.glob('../content/courses/mern/gates/*.ts')).map((p) => p.split('/').pop()!.replace(/\.ts$/, '')));

const pad = (n: number) => String(n).padStart(2, '0');

interface StepState extends StepView {
  tone: Tone;
  done: number;
  /** Finished: written and done, tested out, or shipped. */
  finished: boolean;
  testedOut: boolean;
  /** Something to finish yet: written lessons, or a project. */
  measurable: boolean;
  gates: { partId: string; title: string; passed: boolean }[];
  /** Where "continue" goes: the first lesson not done yet, or the step's first item. */
  href?: string;
}

function stateOf(v: StepView, progress: Store): StepState {
  const parts = v.items.flatMap((it) => (it.kind === 'part' ? (course?.parts.filter((p) => `part:${p.id}` === it.key) ?? []) : []));
  const tone: Tone = v.step.project ? 'ok' : (parts[0]?.tone ?? 'neutral');
  const isDone = (id: string) => !!progress.lessons[`${course?.id}/${id}`]?.done;
  const done = v.lessons.filter((l) => l.ready && isDone(l.id)).length;
  const gates = parts.filter((p) => GATES.has(p.id)).map((p) => ({ partId: p.id, title: p.title, passed: !!progress.gates[`${course?.id}/${p.id}`]?.passed }));
  const testedOut = parts.length > 0 && gates.length === parts.length && gates.every((g) => g.passed);
  let finished: boolean;
  let measurable: boolean;
  if (v.step.project) {
    const chapter = v.items.find((it) => it.kind === 'chapter');
    const c = chapter && getChapter(chapter.key.slice('chapter:'.length));
    finished = !!c && viewOf(c, progress).finished;
    measurable = !!c;
  } else {
    measurable = v.written > 0;
    finished = testedOut || (v.status === 'ready' && v.written > 0 && done === v.written);
  }
  const nextLesson = v.lessons.find((l) => l.ready && !isDone(l.id));
  return { ...v, tone, done, finished, testedOut, measurable, gates, href: nextLesson?.href ?? v.items[0]?.href };
}

const STATUS: Record<StepView['status'], string> = { ready: 'Ready', partly: 'Partly written', planned: 'Coming soon' };

function statusLine(s: StepState) {
  if (s.step.project) return s.finished ? 'Shipped' : 'Project';
  if (!s.lessons.length) return STATUS[s.status];
  if (s.status === 'ready') return `${s.lessons.length} lessons`;
  if (s.status === 'partly') return `${s.written} of ${s.lessons.length} lessons written`;
  return `${s.lessons.length} lessons coming`;
}

const EXTRA_ICON: Partial<Record<ItemKind, LucideIcon>> = { chapter: BookOpen, notebook: NotebookPen, link: SquareTerminal };
const EXTRA_LABEL: Partial<Record<ItemKind, string>> = { chapter: 'Chapter', notebook: 'Notebook', link: 'Practise', tool: 'Tool guide', lesson: 'Lesson' };

function Extras({ items }: { items: StageItem[] }) {
  const extras = items.filter((it) => it.kind !== 'part' && it.kind !== 'lesson');
  if (!extras.length) return null;
  return (
    <ul className="tk-extras" aria-label="Also in this step">
      {extras.map((it) => {
        const Icon = EXTRA_ICON[it.kind] ?? BookOpen;
        return (
          <li key={it.key}>
            <Link to={it.href} className="tk-extra pb pb--sm" data-kind={it.kind}>
              <span className="tk-extra-ico" aria-hidden>
                <Icon size={15} strokeWidth={2.2} />
              </span>
              <span className="tk-extra-t">
                <em>{EXTRA_LABEL[it.kind]}</em>
                <strong>{it.title}</strong>
                {it.meta && <span>{it.meta}</span>}
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function Lessons({ s, done }: { s: StepState; done: (id: string) => boolean }) {
  const groups = s.items.filter((it) => (it.kind === 'part' || it.kind === 'lesson') && it.lessons?.length);
  if (!groups.length) return null;
  return (
    <div className="tk-parts">
      {groups.map((g) => (
        <div key={g.key} className="tk-part">
          {groups.length > 1 && <h4 className="tk-part-h">{g.title}</h4>}
          <ol className="tk-lessons">
            {g.lessons!.map((l) => (
              <li key={l.id}>
                {l.ready ? (
                  <Link to={l.href} data-done={done(l.id) || undefined}>
                    {done(l.id) ? <Check size={13} strokeWidth={3} aria-label="done" /> : <span className="tk-dot" aria-hidden />}
                    <span>{l.title}</span>
                  </Link>
                ) : (
                  <span className="tk-soon">
                    <span className="tk-dot" aria-hidden />
                    <span>{l.title}</span> <em>soon</em>
                  </span>
                )}
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
}

function StepCard({ s, next, done }: { s: StepState; next: boolean; done: (id: string) => boolean }) {
  const [open, setOpen] = useState(next);
  const pct = s.written ? Math.round((s.done / s.written) * 100) : 0;
  const state = s.finished ? 'done' : next ? 'next' : 'later';
  return (
    <li className="tk-step" id={`step-${s.step.id}`} data-tone={s.tone} data-state={state} data-status={s.status} data-project={s.step.project || undefined}>
      <span className="tk-rail" aria-hidden>
        <span className="tk-n">{s.finished ? <Check size={16} strokeWidth={3} /> : s.step.project ? <Flag size={15} strokeWidth={2.4} /> : pad(s.n)}</span>
      </span>
      <div className="tk-card card">
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
        <summary className="tk-sum">
          <span className="tk-head">
            <span className="tk-eyebrow">
              <span className="tk-step-n">Step {s.n}</span>
              <span className="tk-tool">{s.step.tool}</span>
              {next && !s.finished && <span className="tk-next-flag">Up next</span>}
            </span>
            <strong className="tk-problem">{s.step.problem}</strong>
            <span className="tk-can">{s.step.canDo}</span>
          </span>
          <span className="tk-side">
            <span className="tk-status" data-status={s.status}>
              {s.finished && s.testedOut && !s.done ? 'Tested out' : statusLine(s)}
            </span>
            {s.measurable && !s.step.project && (
              <span className="tk-prog">
                <span className="bar bar--sm" aria-hidden>
                  <i style={{ width: `${pct}%` }} />
                </span>
                <span className="tk-prog-t">
                  {s.done}/{s.written} done
                </span>
              </span>
            )}
            <ChevronDown className="tk-chev" size={18} aria-hidden />
          </span>
        </summary>
        <div className="tk-body">
          {s.status === 'planned' && !s.step.project && (
            <p className="tk-planned">
              The lessons for this step are being written. {s.items.some((it) => it.kind !== 'part') ? 'Until then, start with what’s already here:' : 'They’ll appear here as each one is ready.'}
            </p>
          )}
          <Lessons s={s} done={done} />
          <Extras items={s.items} />
          {s.missing.length > 0 && import.meta.env.DEV && (
            <ul className="tk-extras">
              {s.missing.map((r) => (
                <li key={refKey(r)} className="sg-missing" data-missing>
                  Missing: <code>{refKey(r)}</code> points at nothing — fix it in content/stages.ts
                </li>
              ))}
            </ul>
          )}
          {(s.href || s.gates.length > 0) && (
            <div className="tk-actions">
              {s.href && s.status !== 'planned' && (
                <Link to={s.href} className="btn btn--sm btn--tone">
                  {s.finished ? 'Revisit' : s.done ? 'Continue' : 'Start'} step {s.n} <ArrowRight size={14} />
                </Link>
              )}
              {s.gates.map((g) => (
                <Link key={g.partId} to={`/${course?.id}/gate/${g.partId}`} className="btn btn--sm" data-passed={g.passed || undefined}>
                  <ShieldCheck size={14} /> {g.passed ? `${g.title}: passed` : `Test out of ${g.title}`}
                </Link>
              ))}
            </div>
          )}
        </div>
      </details>
      </div>
    </li>
  );
}

export function StageTrack({ stage }: { stage: Stage }) {
  const progress = useProgress();
  if (!stage.track?.length) return null;
  const steps = stage.track.map((st, i) => stateOf(stepView(st, i + 1), progress));
  // the step that's lit: the first one with something to finish that isn't finished yet
  const next = steps.find((s) => s.measurable && !s.finished);
  const finished = steps.filter((s) => s.finished).length;
  const done = (id: string) => !!progress.lessons[`${course?.id}/${id}`]?.done;
  const firstLesson = next?.lessons.find((l) => l.ready && !done(l.id));

  return (
    <section className="sg-sec tk" aria-labelledby="tk-h">
      <header className="sg-sec-head">
        <h2 id="tk-h">The track</h2>
        <p>
          {steps.length} steps, in the order to learn them. Each one is a problem, the tool that answers it, and what you can do once it’s done. Already know a step? Skip it, or test
          out with its gate.
        </p>
      </header>

      {next && (
        <Link to={next.href ?? `#step-${next.step.id}`} className="tk-upnext plat" data-tone={next.tone}>
          <span className="tk-upnext-n" aria-hidden>
            {next.step.project ? <Flag size={18} /> : pad(next.n)}
          </span>
          <span className="tk-upnext-t">
            <em>
              {finished ? `${finished} of ${steps.length} steps done · ` : ''}Up next · Step {next.n} · {next.step.tool}
            </em>
            <strong>{firstLesson ? firstLesson.title : next.step.problem}</strong>
            <span>{firstLesson ? next.step.problem : next.step.canDo}</span>
          </span>
          <span className="btn btn--tone btn--sm tk-upnext-go">
            {next.done || finished ? 'Continue' : 'Start'} <ArrowRight size={14} />
          </span>
        </Link>
      )}

      <ol className="tk-steps">
        {steps.map((s) => (
          <StepCard key={s.step.id} s={s} next={s === next} done={done} />
        ))}
      </ol>
    </section>
  );
}
