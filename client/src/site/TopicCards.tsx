/**
 * "Lessons by topic" on the Manual home: one card per topic (Frontend, Backend, Database, DevOps,
 * AI/ML, Projects) with its lessons and progress — the same cards the Library used to hold
 * (styles in topic.css). Topics are a lens on the lessons, not the way in (docs/VISION.md §3).
 */
import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { PILLARS } from '@/content/pillars';
import { useProgress } from '@/lib/progress';
import { PILLAR_ICON } from './pillarIcons';
import { statsFor } from './learner';
import './topic.css';

const TOPICS = PILLARS.filter((p) => p.id !== 'start');

export function TopicCards() {
  const progress = useProgress();
  return (
    <section className="wrap hm-sec" id="topics" aria-labelledby="topics-h">
      <h2 id="topics-h" className="lib-h">
        Lessons by topic
      </h2>
      <div className="lib-grid">
        {TOPICS.map((p) => {
          const Icon = PILLAR_ICON[p.id];
          const st = statsFor(p.id, progress);
          return (
            <Link key={p.id} to={`/${p.id}`} className="lib-item card" data-tone={p.tone}>
              <span className="lib-icon">
                <Icon size={20} strokeWidth={2.1} aria-hidden />
              </span>
              <span className="lib-text">
                <strong>{p.label}</strong>
                <span>{p.blurb}</span>
              </span>
              <span className="lib-count mono">{st.ready ? `${st.ready} lessons${st.done ? ` · ${st.done} done` : ''}` : 'coming soon'}</span>
              <ArrowRight size={16} className="lib-go" aria-hidden />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
