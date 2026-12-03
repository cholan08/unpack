/**
 * The Fundamentals stage page's main block: every subject as a card, in the recommended order.
 *
 *   "Continue where you left off" (once you've opened a topic) → the subject cards: number, name,
 *   what it is, its first topics, how many there are and how many you've done. Every subject is open;
 *   the numbers are only the recommended order. A card opens the subject's page.
 */
import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import type { Stage } from '@/content/stages';
import { useProgress } from '@/lib/progress';
import { allSubjects, continueFrom, type SubjectView } from './model';
import './fundamentals.css';

const pad = (n: number) => String(n).padStart(2, '0');
const PREVIEW = 5;

function SubjectCard({ v }: { v: SubjectView }) {
  const Icon = v.subject.icon;
  const coming = v.topics.length - v.ready;
  const complete = v.ready > 0 && v.done === v.ready && !coming;
  const pct = v.ready ? Math.round((v.done / v.ready) * 100) : 0;
  return (
    <li>
      <Link to={v.href} className="fd-card card" data-tone={v.subject.tone} data-complete={complete || undefined}>
        <span className="fd-card-top">
          <span className="fd-num" aria-hidden>
            {pad(v.n)}
          </span>
          <span className="fd-ico" aria-hidden>
            <Icon size={18} strokeWidth={2.2} />
          </span>
          {complete && (
            <span className="fd-done">
              <Check size={12} strokeWidth={3} /> Done
            </span>
          )}
        </span>
        <strong className="fd-name">{v.subject.name}</strong>
        <span className="fd-tag">{v.subject.tagline}</span>
        <ul className="fd-topics" aria-label={`${v.subject.name} topics`}>
          {v.topics.slice(0, PREVIEW).map((t) => (
            <li key={t.id} data-done={t.done || undefined} data-soon={!t.ready || undefined}>
              {t.done ? <Check size={11} strokeWidth={3} aria-label="done" /> : <span className="fd-dot" aria-hidden />}
              {t.title}
            </li>
          ))}
          {v.topics.length > PREVIEW && <li className="fd-more">+ {v.topics.length - PREVIEW} more</li>}
        </ul>
        <span className="fd-foot">
          <span className="fd-count">
            {v.topics.length} topics{coming ? ` · ${coming} coming soon` : ''}
          </span>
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
}

export function SubjectGrid({ stage }: { stage: Stage }) {
  const progress = useProgress();
  if (!stage.subjects?.length) return null;
  const views = allSubjects(progress);
  const cont = continueFrom(views);
  return (
    <section className="sg-sec fd" aria-labelledby="fd-h">
      <header className="sg-sec-head">
        <h2 id="fd-h">The subjects</h2>
        <p>
          {views.length} subjects, in the recommended order — start at 01, or open any one. Every topic starts with a live diagram, then handwritten notes, then the official docs.
        </p>
      </header>

      {cont && (
        <Link to={cont.topic.href} className="fd-continue plat" data-tone={cont.view.subject.tone}>
          <span className="fd-continue-t">
            <em>Continue where you left off</em>
            <strong>{cont.topic.title}</strong>
            <span>
              {pad(cont.view.n)} · {cont.view.subject.name} · topic {cont.topic.n} of {cont.view.topics.length}
            </span>
          </span>
          <span className="btn btn--tone btn--sm">
            Continue <ArrowRight size={14} />
          </span>
        </Link>
      )}

      <ol className="fd-grid">
        {views.map((v) => (
          <SubjectCard key={v.subject.id} v={v} />
        ))}
      </ol>
    </section>
  );
}
