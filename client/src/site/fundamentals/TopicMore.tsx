/**
 * The end of a lesson that is a Fundamentals topic: the live diagram is done, so the next two moves
 * for this topic — its handwritten notes and its official docs — and the way back to the subject.
 */
import { Link } from 'react-router';
import { BookOpen, ExternalLink, LayoutList, NotebookPen } from 'lucide-react';
import { useProgress } from '@/lib/progress';
import { topicOfLesson } from './model';
import './topic-more.css';

export function TopicMore({ lessonId }: { lessonId: string }) {
  const progress = useProgress();
  const found = topicOfLesson(lessonId, progress);
  if (!found) return null;
  const { view, topic } = found;
  const notes = topic.notes.find((n) => n.written);
  const doc = topic.docs[0];
  return (
    <div className="topic-more" data-tone={view.subject.tone}>
      <span className="topic-more-h">
        Keep going with this topic · {view.subject.name}, topic {topic.n} of {view.topics.length}
      </span>
      <div className="topic-more-acts">
        {notes ? (
          <Link to={notes.href} className="btn btn--sm">
            <NotebookPen size={14} aria-hidden /> 2 · Handwritten notes
          </Link>
        ) : (
          <span className="btn btn--sm" aria-disabled="true" title="Handwritten notes are coming">
            <NotebookPen size={14} aria-hidden /> 2 · Notes coming soon
          </span>
        )}
        {doc &&
          (doc.href.startsWith('/') ? (
            <Link to={doc.href} className="btn btn--sm">
              <BookOpen size={14} aria-hidden /> 3 · {doc.title}
            </Link>
          ) : (
            <a href={doc.href} target="_blank" rel="noreferrer" className="btn btn--sm">
              <ExternalLink size={14} aria-hidden /> 3 · Docs: {doc.title}
            </a>
          ))}
        <Link to={`${view.href}#topic-${topic.id}`} className="btn btn--sm btn--ghost">
          <LayoutList size={14} aria-hidden /> All {view.subject.name} topics
        </Link>
      </div>
    </div>
  );
}
