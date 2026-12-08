/**
 * The end of a lesson that teaches Fundamentals topics: the live diagram is done, so the next two moves
 * — the handwritten notes and the official docs — and the way back to the subject. One lesson may teach
 * several topics (Python's "Decisions, Loops & Functions" teaches four): each one's notes are offered.
 */
import { Link } from 'react-router';
import { BookOpen, ExternalLink, LayoutList, NotebookPen } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { topicsOfLesson } from './model';
import './topic-more.css';

export function TopicMore({ lessonId }: { lessonId: string }) {
  const progress = useProgress();
  const found = topicsOfLesson(lessonId, progress);
  if (!found) return null;
  const { view, topics } = found;
  const notes = topics.flatMap((t) => t.notes.filter((n) => n.written).slice(0, 1));
  const doc = topics[0].docs[0];
  const names = topics.map((t) => t.title).join(', ');
  return (
    <div className="topic-more" data-tone={view.subject.tone}>
      <span className="topic-more-h">
        Keep going · {view.subject.name}: {names}
      </span>
      <div className="topic-more-acts">
        {notes.length ? (
          notes.map((n) => (
            <Link key={n.href} to={n.href} className="btn btn--sm">
              <NotebookPen size={14} aria-hidden /> Notes · {n.title}
            </Link>
          ))
        ) : (
          <span className="btn btn--sm" aria-disabled="true" title="Handwritten notes are coming">
            <NotebookPen size={14} aria-hidden /> Notes coming soon
          </span>
        )}
        {doc &&
          (doc.href.startsWith('/') ? (
            <Link to={doc.href} className="btn btn--sm">
              <BookOpen size={14} aria-hidden /> {doc.title}
            </Link>
          ) : (
            <a href={doc.href} target="_blank" rel="noreferrer" className="btn btn--sm">
              <ExternalLink size={14} aria-hidden /> Docs: {doc.title}
            </a>
          ))}
        <Link to={`${view.href}#topic-${topics[0].id}`} className="btn btn--sm btn--ghost">
          <LayoutList size={14} aria-hidden /> All {view.subject.name} topics
        </Link>
      </div>
    </div>
  );
}
