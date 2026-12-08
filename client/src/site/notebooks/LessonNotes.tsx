/**
 * The end of a Stage 1–5 lesson: the handwritten notebook pages that go with it (content/lessonNotes.ts).
 * Fundamentals lessons end with TopicMore instead — their notes, docs and the way back to the subject.
 * Written pages are links; while none is written yet, one quiet "coming soon" says the notes are on the way.
 */
import { Link } from 'react-router';
import { NotebookPen } from 'lucide-react';
import { LESSON_NOTES } from '@/content/lessonNotes';
import { SUBJECTS } from '@/content/fundamentals';
import { COURSES } from '@/content/registry';
import { noteLinks } from '@/content/notebooks/registry';
import '../fundamentals/topic-more.css';

const course = COURSES[0];
const partOf = (lessonId: string) => course?.parts.find((p) => p.lessons.some((l) => l.id === lessonId));

if (import.meta.env.DEV) {
  const fundamentals = new Set(SUBJECTS.flatMap((s) => (s.sections ?? []).map((sec) => sec.part)));
  for (const [lessonId, refs] of Object.entries(LESSON_NOTES)) {
    const part = partOf(lessonId);
    if (!part) console.warn(`[lessonNotes] "${lessonId}" is not a lesson in course.ts`);
    else if (fundamentals.has(part.id)) console.warn(`[lessonNotes] "${lessonId}" is a Fundamentals topic — give it notes in TOPICS (content/fundamentals.ts)`);
    noteLinks(refs, 'lessonNotes'); // reports any ref that isn't a notebook page
  }
}

export function LessonNotes({ lessonId }: { lessonId: string }) {
  const refs = LESSON_NOTES[lessonId];
  if (!refs?.length) return null;
  const notes = noteLinks(refs, 'lessonNotes');
  if (!notes.length) return null;
  const written = notes.filter((n) => n.written);
  return (
    <div className="topic-more" data-tone={partOf(lessonId)?.tone}>
      <span className="topic-more-h">Keep going · the handwritten notes</span>
      <div className="topic-more-acts">
        {written.length ? (
          written.map((n) => (
            <Link key={n.href} to={n.href} className="btn btn--sm">
              <NotebookPen size={14} aria-hidden /> {n.book} notes · {n.title}
            </Link>
          ))
        ) : (
          <span className="btn btn--sm" aria-disabled="true" title={`Coming: ${notes.map((n) => n.title).join(', ')}`}>
            <NotebookPen size={14} aria-hidden /> Notes coming soon
          </span>
        )}
      </div>
    </div>
  );
}
