/**
 * The Fundamentals stage page's main block: every subject as a card, in the recommended order.
 *
 *   "Continue where you left off" (once you've opened a topic) → the subject cards: number, name,
 *   what it is, how many topics and how many you've done. Every subject is open; the numbers are only
 *   the recommended order. A card opens the subject's page, where its topics are.
 */
import { Link } from 'react-router';
import { ArrowRight, Check } from 'lucide-react';
import type { Stage } from '@/content/stages';
import { useProgress } from '@/lib/progress';
import { allSubjects, continueFrom, type SubjectView } from './model';
import './fundamentals.css';

const pad = (n: number) => String(n).padStart(2, '0');

function SubjectCard({ v }: { v: SubjectView }) {
  const Icon = v.subject.icon;
  const complete = v.ready > 0 && v.done === v.ready && v.ready === v.topics.length;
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
        <span className="fd-foot">
          <span className="fd-count">
            {v.topics.length} topics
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
      <h2 id="fd-h" className="sr-only">
        The subjects
      </h2>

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
