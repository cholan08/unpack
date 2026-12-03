/**
 * One stage of the Manual (/stage/<id>): everything in it, in the order to meet it.
 *
 *   the six stages as a strip (you are here) → the stage's question → its production layers →
 *   its subjects, if it has them (Fundamentals: fundamentals/SubjectGrid.tsx) → each group from
 *   content/stages.ts as a grid of cards → previous / next stage.
 *
 * Nothing here is written by hand: add or move an item in content/stages.ts and this page follows.
 */
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Flag } from 'lucide-react';
import { STAGES, getStage, stageHref, stageNum, type Group, type Ref, type Stage } from '@/content/stages';
import { getChapter } from '@/content/manual';
import { useProgress } from '@/lib/progress';
import { COURSES } from '@/content/registry';
import { chapterHref } from './manual/shared';
import { KIND_LABEL, refKey, resolveRef, stageCounts, type StageItem } from './stageItems';
import { NotFound } from './NotFound';
import { SubjectGrid } from './fundamentals/SubjectGrid';
import './stage-page.css';

const course = COURSES[0];
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

function Strip({ current }: { current: Stage }) {
  const ref = useRef<HTMLElement>(null);
  // on a narrow screen the strip scrolls: keep "you are here" in view
  useEffect(() => {
    const nav = ref.current;
    const on = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  }, [current.id]);
  return (
    <nav className="sg-strip" ref={ref} aria-label="The six stages">
      <ol>
        {STAGES.map((s) => {
          const Icon = s.icon;
          const on = s.id === current.id;
          return (
            <li key={s.id}>
              <Link to={stageHref(s)} className="sg-strip-a" data-tone={s.tone} aria-current={on ? 'page' : undefined}>
                <span className="sg-strip-ico" aria-hidden>
                  <Icon size={15} strokeWidth={2.3} />
                </span>
                <span className="sg-strip-t">
                  <span className="sg-strip-n">{stageNum(s)}</span> {s.name}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Layers({ s }: { s: Stage }) {
  if (!s.layers.length) return null;
  return (
    <section className="sg-sec" aria-labelledby="sg-layers-h">
      <header className="sg-sec-head">
        <h2 id="sg-layers-h">The layers</h2>
        <p>
          Layers {s.layers[0].n}–{s.layers[s.layers.length - 1].n} of the 13 a production app stands on. Each opens the chapter that teaches it.
        </p>
      </header>
      <ol className="sg-layers">
        {s.layers.map((l) => {
          const c = getChapter(l.chapter);
          return (
            <li key={l.n}>
              <Link to={c ? chapterHref(c) : stageHref(s)} className="sg-layer card">
                <span className="sg-layer-n">{String(l.n).padStart(2, '0')}</span>
                <span className="sg-layer-t">
                  <strong>{l.name}</strong>
                  <span>{l.plain}</span>
                  {c && <em>Chapter: {c.title}</em>}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Missing({ r }: { r: Ref }) {
  if (!import.meta.env.DEV) return null;
  return (
    <li className="sg-missing" data-missing>
      Missing: <code>{refKey(r)}</code> points at nothing — fix it in content/stages.ts
    </li>
  );
}

function Card({ it, done }: { it: StageItem; done: (id: string) => boolean }) {
  const finished = it.lessons?.filter((l) => done(l.id)).length ?? 0;
  const many = it.kind === 'part';
  return (
    <li className="sg-item card" data-kind={it.kind} data-done={(it.lessons?.length && finished === it.lessons.length) || undefined}>
      <Link to={it.href} className="sg-item-main">
        <span className="sg-kind">{KIND_LABEL[it.kind]}</span>
        <strong className="sg-item-t">{it.title}</strong>
        {it.text && <span className="sg-item-x">{it.text}</span>}
        <span className="sg-item-meta">
          {it.meta}
          {it.lessons && it.lessons.length > 0 && finished > 0 && (
            <>
              {' · '}
              <b>
                {finished}/{it.lessons.length} done
              </b>
            </>
          )}
        </span>
      </Link>
      {many && it.lessons && (
        <ol className="sg-lessons">
          {it.lessons.map((l) => (
            <li key={l.id}>
              {l.ready ? (
                <Link to={l.href} data-done={done(l.id) || undefined}>
                  {done(l.id) ? <Check size={12} strokeWidth={3} aria-label="done" /> : <span className="sg-dot" aria-hidden />}
                  {l.title}
                </Link>
              ) : (
                <span className="sg-soon">
                  <span className="sg-dot" aria-hidden />
                  {l.title} <em>soon</em>
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
    </li>
  );
}

function GroupSection({ g, i, done }: { g: Group; i: number; done: (id: string) => boolean }) {
  const items = g.items.map((r) => [r, resolveRef(r)] as const);
  if (!items.some(([, it]) => it) && !import.meta.env.DEV) return null; // no empty rooms
  if (!g.items.length) return null;
  const id = `sg-g${i}`;
  return (
    <section className="sg-sec" data-project={g.project || undefined} aria-labelledby={id}>
      <header className="sg-sec-head">
        <h2 id={id}>
          {g.project && <Flag size={17} aria-hidden />} {g.title}
        </h2>
        {g.note && <p>{g.note}</p>}
      </header>
      <ul className="sg-grid">{items.map(([r, it]) => (it ? <Card key={it.key} it={it} done={done} /> : <Missing key={refKey(r)} r={r} />))}</ul>
    </section>
  );
}

export function StagePage() {
  const { stageId } = useParams();
  const s = getStage(stageId);
  const progress = useProgress();
  useEffect(() => {
    if (s) document.title = `Stage ${stageNum(s)} · ${s.name} — Code Manual`;
  }, [s]);
  if (!s) return <NotFound />;
  const n = stageNum(s);
  const prev = STAGES[n - 1];
  const next = STAGES[n + 1];
  const Icon = s.icon;
  const c = stageCounts(s);
  const done = (id: string) => !!progress.lessons[`${course?.id}/${id}`]?.done;

  return (
    <main className="sg" data-tone={s.tone}>
      <div className="wrap">
        <nav className="sg-crumbs" aria-label="Breadcrumb">
          <Link to="/">Manual</Link>
          <ChevronRight size={13} />
          <span>
            Stage {n} · {s.name}
          </span>
        </nav>

        <Strip current={s} />

        <header className="sg-head">
          <span className="sg-ico" aria-hidden>
            <Icon size={26} strokeWidth={2.1} />
          </span>
          <div>
            <span className="eyebrow">
              Stage {n} of {STAGES.length - 1} · {s.job}
            </span>
            <h1 className="page-title">{s.name}</h1>
            <p className="sg-q">“{s.question}”</p>
            <p className="page-lede">{s.text}</p>
            <ul className="sg-facts" aria-label="In this stage">
              {s.subjects && <li>{plural(s.subjects.length, 'subject')}</li>}
              {s.layers.length > 0 && <li>{plural(s.layers.length, 'layer')}</li>}
              <li>{plural(c.chapters, 'chapter')}</li>
              {c.lessons > 0 && <li>{plural(c.lessons, 'lesson')}</li>}
              {c.notebooks > 0 && <li>{plural(c.notebooks, 'notebook')}</li>}
            </ul>
          </div>
        </header>

        <Layers s={s} />
        <SubjectGrid stage={s} />
        {s.groups.map((g, i) => (
          <GroupSection key={g.title} g={g} i={i} done={done} />
        ))}

        <nav className="sg-pager" aria-label="Stages">
          {prev ? (
            <Link to={stageHref(prev)} className="sg-pager-a card">
              <ArrowLeft size={16} />
              <span>
                <em>Stage {n - 1}</em>
                {prev.name}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link to={stageHref(next)} className="sg-pager-a sg-pager-a--next card">
              <span>
                <em>Next · Stage {n + 1}</em>
                {next.name}
              </span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link to="/briefs" className="sg-pager-a sg-pager-a--next card">
              <span>
                <em>You’ve seen every stage</em>
                Solve a real client’s problem
              </span>
              <ArrowRight size={16} />
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
