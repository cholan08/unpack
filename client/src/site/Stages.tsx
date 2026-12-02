/**
 * The Manual's map: the six stages a product goes through (content/stages.ts).
 *
 *   Stage 0, Fundamentals, is the ground: one wide block across the top, "everything starts here".
 *   Stages 1–5 — Plan → Build → Ship → Protect → Survive — stand on it as five columns joined by
 *   arrows, with the 13 production layers inside the stage they belong to.
 *
 * Each stage is a paper block with hatched sides, like the blocks in the lessons and in "How one app
 * works". Every layer opens its chapter; every block opens its stage page (/stage/<id>), which lists
 * everything in it. Narrow screens: the same blocks stacked, the arrows pointing down.
 */
import { useEffect } from 'react';
import { Link } from 'react-router';
import { ArrowDown, ArrowRight, Flag } from 'lucide-react';
import { STAGES, stageHref, stageNum, type Stage } from '@/content/stages';
import { getChapter } from '@/content/manual';
import { chapterHref } from './manual/shared';
import { stageCounts, stageProjects, unplaced } from './stageItems';
import { Sides } from './AppAnatomy';
import '@/engine/stage.css';
import './stages.css';

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

function Counts({ s }: { s: Stage }) {
  const c = stageCounts(s);
  const parts = [c.chapters && plural(c.chapters, 'chapter'), c.lessons && plural(c.lessons, 'lesson'), c.notebooks && plural(c.notebooks, 'notebook')].filter(Boolean);
  return <p className="st-counts">{parts.join(' · ')}</p>;
}

function Projects({ s }: { s: Stage }) {
  const ps = stageProjects(s);
  if (!ps.length) return null;
  return (
    <div className="st-projects">
      {ps.map((p) => (
        <Link key={p.key} to={p.href} className="st-project">
          <Flag size={13} aria-hidden /> <span>Project: {p.title}</span>
        </Link>
      ))}
    </div>
  );
}

function Head({ s }: { s: Stage }) {
  const Icon = s.icon;
  return (
    <header className="st-head">
      <span className="st-ico" aria-hidden>
        <Icon size={19} strokeWidth={2.2} />
      </span>
      <span className="st-name">
        <span className="st-num">Stage {stageNum(s)}</span>
        <strong id={`stage-${s.id}-h`}>{s.name}</strong>
      </span>
    </header>
  );
}

/** Stage 0: the wide block everything stands on. */
function Ground({ s }: { s: Stage }) {
  return (
    <div className="st-ground st-stage paper" data-tone={s.tone} id={`stage-${s.id}`} aria-labelledby={`stage-${s.id}-h`}>
      <Sides r={14} />
      <div className="st-face">
        <div className="st-about">
          <Head s={s} />
          <p className="st-job">{s.job}</p>
          <p className="st-q">“{s.question}”</p>
          <p className="st-text">{s.text}</p>
        </div>
        <div className="st-parts">
          <Counts s={s} />
          <Projects s={s} />
          <Link to={stageHref(s)} className="btn btn--primary st-start">
            Start here <ArrowRight size={15} />
          </Link>
        </div>
      </div>
      <span className="st-down" aria-hidden>
        <ArrowDown size={14} strokeWidth={2.6} />
      </span>
    </div>
  );
}

function StageCard({ s, last }: { s: Stage; last: boolean }) {
  return (
    <li className="st-stage paper" data-tone={s.tone} id={`stage-${s.id}`} aria-labelledby={`stage-${s.id}-h`}>
      <Sides r={14} />
      <div className="st-face">
        <div className="st-about">
          <Head s={s} />
          <p className="st-job">{s.job}</p>
          <p className="st-q">“{s.question}”</p>
          <p className="st-text">{s.text}</p>
        </div>

        <div className="st-parts">
          {s.layers.length > 0 ? (
            <ol className="st-layers" aria-label={`${s.name}: layers ${s.layers[0].n}–${s.layers[s.layers.length - 1].n}`}>
              {s.layers.map((l) => {
                const c = getChapter(l.chapter);
                const row = (
                  <>
                    <span className="st-n" aria-hidden>
                      {String(l.n).padStart(2, '0')}
                    </span>
                    <span className="st-layer-name">
                      <strong>{l.name}</strong>
                      <span>{l.plain}</span>
                    </span>
                  </>
                );
                return (
                  <li key={l.n}>
                    {c ? (
                      <Link to={chapterHref(c)} className="st-layer" title={`Layer ${l.n} · read “${c.title}”`}>
                        {row}
                      </Link>
                    ) : (
                      <span className="st-layer">{row}</span>
                    )}
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="st-none">No layer yet — this stage happens on paper, before the stack.</p>
          )}

          <div className="st-foot">
            <Counts s={s} />
            <Projects s={s} />
            <Link to={stageHref(s)} className="st-open">
              Open {s.name} <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
      {!last && (
        <span className="st-arrow" aria-hidden>
          <ArrowRight size={14} strokeWidth={2.6} />
        </span>
      )}
    </li>
  );
}

export function Stages() {
  const [ground, ...rest] = STAGES;
  useEffect(() => {
    if (!import.meta.env.DEV) return;
    const u = unplaced();
    const lost = [...u.chapters.map((x) => `chapter:${x}`), ...u.lessons.map((x) => `lesson:${x}`), ...u.notebooks.map((x) => `notebook:${x}`)];
    if (lost.length) console.warn(`stages: not in any stage yet (add them to content/stages.ts): ${lost.join(', ')}`);
  }, []);
  return (
    <section className="wrap hm-sec st" id="stages" aria-labelledby="stages-h">
      <div className="st-intro">
        <span className="eyebrow">Where everything starts</span>
        <h2 id="stages-h">Six stages, 13 layers</h2>
        <p>
          Start with the <strong>fundamentals</strong>, then every product goes through the same five stages. The last four stand on{' '}
          <strong>13 production layers</strong>, numbered in the order you meet them. Open a stage to see everything in it.
        </p>
      </div>
      <Ground s={ground} />
      <ol className="st-track">
        {rest.map((s, i) => (
          <StageCard key={s.id} s={s} last={i === rest.length - 1} />
        ))}
      </ol>
    </section>
  );
}
