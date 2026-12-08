/**
 * One stage of the Manual (/stage/<id>): what's in it, and nothing else.
 *
 *   the six stages as a strip (you are here) → the stage's question →
 *     Fundamentals: the subject cards (fundamentals/SubjectGrid.tsx)
 *     Build, Ship, Protect, Survive: the layer cards — each opens its layer page (LayerPage.tsx)
 *     Plan (no layers): its topics
 *   → the stage's own topics, if it has them as well ("while you build") → its project → previous / next stage.
 *
 * Nothing here is written by hand: content/stages.ts decides what appears.
 */
import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, Check, ChevronRight, Flag } from 'lucide-react';
import { LAYERS, STAGES, getStage, layerHref, stageHref, stageNum, type Stage } from '@/content/stages';
import { getChapter } from '@/content/manual';
import { useProgress } from '@/lib/progress';
import { chapterHref } from './manual/shared';
import { NotFound } from './NotFound';
import { SubjectGrid } from './fundamentals/SubjectGrid';
import { topicsView } from './fundamentals/model';
import { TopicList } from './fundamentals/TopicList';
import './stage-page.css';
import './fundamentals/fundamentals.css';

const pad = (n: number) => String(n).padStart(2, '0');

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

/** The stage's layers as cards: number, name, what it is, how many topics, how many done. */
function LayerGrid({ s }: { s: Stage }) {
  const progress = useProgress();
  if (!s.layers.length) return null;
  return (
    <section className="sg-sec fd" aria-labelledby="sg-layers-h">
      <h2 id="sg-layers-h" className="sr-only">
        The layers
      </h2>
      <ol className="fd-grid">
        {LAYERS.filter((l) => l.stage.id === s.id).map((l) => {
          const v = topicsView(l.topics, progress);
          const complete = v.ready > 0 && v.done === v.ready;
          const pct = v.ready ? Math.round((v.done / v.ready) * 100) : 0;
          return (
            <li key={l.id}>
              <Link to={layerHref(l)} className="fd-card card" data-tone={s.tone} data-complete={complete || undefined}>
                <span className="fd-card-top">
                  <span className="fd-num" aria-hidden>
                    {pad(l.n)}
                  </span>
                  <span className="fd-layer">Layer {l.n} of 13</span>
                  {complete && (
                    <span className="fd-done">
                      <Check size={12} strokeWidth={3} /> Done
                    </span>
                  )}
                </span>
                <strong className="fd-name">{l.name}</strong>
                <span className="fd-tag">{l.plain}</span>
                <span className="fd-foot">
                  <span className="fd-count">{l.topics.length} topics</span>
                  {v.done > 0 && (
                    <span className="fd-prog">
                      <span className="bar bar--sm" aria-hidden>
                        <i style={{ width: `${pct}%` }} />
                      </span>
                      <span>
                        {v.done}/{v.ready}
                      </span>
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

/** The stage's own topics: all of Plan, or "while you build" under Build's layers. */
function StageTopics({ s }: { s: Stage }) {
  const progress = useProgress();
  if (!s.topics?.length) return null;
  const v = topicsView(s.topics, progress);
  const titled = s.layers.length > 0;
  return (
    <section className="sg-sec sj-main" aria-labelledby="sg-topics-h">
      {titled ? (
        <header className="sg-sec-head">
          <h2 id="sg-topics-h">While you build</h2>
          <p>How you work in every layer.</p>
        </header>
      ) : (
        <h2 id="sg-topics-h" className="sr-only">
          Topics
        </h2>
      )}
      <TopicList topics={v.topics} label={titled ? 'While you build' : `${s.name} topics`} />
    </section>
  );
}

function Project({ s }: { s: Stage }) {
  const c = s.project ? getChapter(s.project) : undefined;
  if (!c) return null;
  return (
    <section className="sg-sec" aria-label="The project">
      <Link to={chapterHref(c)} className="fd-continue plat" data-tone={s.tone}>
        <span className="fd-continue-t">
          <em>
            <Flag size={12} aria-hidden /> Project
          </em>
          <strong>{c.title}</strong>
          <span>{c.question}</span>
        </span>
        <span className="btn btn--tone btn--sm">
          Open <ArrowRight size={14} />
        </span>
      </Link>
    </section>
  );
}

export function StagePage() {
  const { stageId } = useParams();
  const s = getStage(stageId);
  useEffect(() => {
    if (s) document.title = `Stage ${stageNum(s)} · ${s.name} — Code Manual`;
  }, [s]);
  if (!s) return <NotFound />;
  const n = stageNum(s);
  const prev = STAGES[n - 1];
  const next = STAGES[n + 1];
  const Icon = s.icon;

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
              {s.layers.length > 0 && ` · layers ${s.layers[0].n}–${s.layers[s.layers.length - 1].n}`}
            </span>
            <h1 className="page-title">{s.name}</h1>
            <p className="sg-q">“{s.question}”</p>
            <p className="page-lede">{s.text}</p>
          </div>
        </header>

        <SubjectGrid stage={s} />
        <LayerGrid s={s} />
        <StageTopics s={s} />
        <Project s={s} />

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
            <span />
          )}
        </nav>
      </div>
    </main>
  );
}
