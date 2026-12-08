/**
 * One production layer (/stage/<stage>/<layer>): its topics, in order — nothing else.
 *
 *   breadcrumbs (Manual › stage › layer) → the layer: name, what it is, progress, start/continue →
 *   the topics, each with what to understand, its concepts, and Learn · Read · Notes · Docs →
 *   previous / next layer, across all 13.
 *
 * Nothing here is written by hand: the layer's topics come from content/stages.ts.
 */
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, ChevronRight, Play } from 'lucide-react';
import { LAYERS, STAGES, getLayer, layerHref, stageHref, stageNum } from '@/content/stages';
import { useProgress } from '@/lib/progress';
import { NotFound } from './NotFound';
import { topicsView } from './fundamentals/model';
import { TopicList } from './fundamentals/TopicList';
import './stage-page.css';
import './fundamentals/fundamentals.css';

const pad = (n: number) => String(n).padStart(2, '0');

export function LayerPage() {
  const { stageId, layerId } = useParams();
  const layer = getLayer(stageId, layerId);
  const progress = useProgress();
  useEffect(() => {
    if (layer) document.title = `${layer.name} · ${layer.stage.name} — Code Manual`;
  }, [layer]);
  if (!layer) return <NotFound />;
  const s = layer.stage;
  const Icon = s.icon;
  const v = topicsView(layer.topics, progress);
  const i = LAYERS.indexOf(layer);
  const prev = LAYERS[i - 1];
  const next = LAYERS[i + 1];
  const after = STAGES[stageNum(s) + 1];
  const pct = v.ready ? Math.round((v.done / v.ready) * 100) : 0;
  // nothing done yet: start at topic 1; then continue at the next live diagram not done
  const go = v.done === 0 ? v.topics.find((t) => t.open) : (v.next ?? v.topics.find((t) => t.open));

  return (
    <main className="sg sj" data-tone={s.tone}>
      <div className="wrap">
        <nav className="sg-crumbs" aria-label="Breadcrumb">
          <Link to="/">Manual</Link>
          <ChevronRight size={13} />
          <Link to={stageHref(s)}>
            Stage {stageNum(s)} · {s.name}
          </Link>
          <ChevronRight size={13} />
          <span>{layer.name}</span>
        </nav>

        <header className="sj-head">
          <span className="sj-ico sj-ico--num" aria-hidden>
            {pad(layer.n)}
          </span>
          <div className="sj-head-t">
            <span className="eyebrow">
              <Icon size={12} aria-hidden /> {s.name} · layer {layer.n} of 13
            </span>
            <h1 className="page-title">{layer.name}</h1>
            <p className="sg-q">{layer.plain}</p>
            <div className="sj-status">
              <span className="sj-facts">{layer.topics.length} topics</span>
              {v.done > 0 && (
                <span className="sj-prog">
                  <span className="bar" aria-hidden>
                    <i style={{ width: `${pct}%` }} />
                  </span>
                  <span>
                    {v.done} of {v.ready} done
                  </span>
                </span>
              )}
              {go && (
                <Link to={go.open} className="btn btn--tone btn--sm">
                  <Play size={14} /> {v.done === 0 ? 'Start' : v.next ? 'Continue' : 'Review'}: {go.title}
                </Link>
              )}
            </div>
          </div>
        </header>

        <section className="sj-main" aria-labelledby="layer-topics-h">
          <h2 id="layer-topics-h" className="sr-only">
            Topics
          </h2>
          <TopicList topics={v.topics} label={`${layer.name} topics`} />
        </section>

        <nav className="sg-pager" aria-label="Layers">
          {prev ? (
            <Link to={layerHref(prev)} className="sg-pager-a card">
              <ArrowLeft size={16} />
              <span>
                <em>Layer {pad(prev.n)}</em>
                {prev.name}
              </span>
            </Link>
          ) : (
            <Link to={stageHref(s)} className="sg-pager-a card">
              <ArrowLeft size={16} />
              <span>
                <em>Back to</em>
                {s.name}
              </span>
            </Link>
          )}
          {next ? (
            <Link to={layerHref(next)} className="sg-pager-a sg-pager-a--next card">
              <span>
                <em>
                  Next · layer {pad(next.n)}
                  {next.stage !== s && ` · ${next.stage.name}`}
                </em>
                {next.name}
              </span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            <Link to={stageHref(s)} className="sg-pager-a sg-pager-a--next card">
              <span>
                <em>{after ? `Stage ${stageNum(after)}` : 'Back to'}</em>
                {after ? after.name : `${s.name}: the project`}
              </span>
              <ArrowRight size={16} />
            </Link>
          )}
        </nav>
      </div>
    </main>
  );
}
