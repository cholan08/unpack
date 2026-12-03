/**
 * What the Fundamentals pages draw, worked out from content/fundamentals.ts, course.ts, the notebooks
 * and the learner's progress: every subject's topics (written? done?), their notes and docs, and where
 * to continue.
 */
import { SUBJECTS, TOPICS, subjectHref, type Doc, type Subject } from '@/content/fundamentals';
import { COURSES } from '@/content/registry';
import { getNotebook } from '@/content/notebooks/registry';
import type { useProgress } from '@/lib/progress';

type Store = ReturnType<typeof useProgress>;
const course = COURSES[0];

/** Every gate that exists (gates/<partId>.ts), found without loading them. */
const GATES = new Set(Object.keys(import.meta.glob('../../content/courses/mern/gates/*.ts')).map((p) => p.split('/').pop()!.replace(/\.ts$/, '')));

export interface NoteLink {
  title: string;
  href: string;
  /** The page has been written; until then it's shown as "coming". */
  written: boolean;
}

export interface TopicView {
  id: string;
  /** 1-based, across the whole subject. */
  n: number;
  title: string;
  summary?: string;
  minutes?: number;
  href: string;
  /** The lesson (the live diagram) is written. */
  ready: boolean;
  done: boolean;
  /** Last time the learner was in this lesson (0 if never). */
  updated: number;
  notes: NoteLink[];
  docs: Doc[];
}

export interface SectionView {
  part: string;
  title: string;
  topics: TopicView[];
}

export interface SubjectView {
  subject: Subject;
  /** 1-based place in the recommended order. */
  n: number;
  href: string;
  sections: SectionView[];
  topics: TopicView[];
  ready: number;
  done: number;
  minutes: number;
  /** The first written topic not done yet. */
  next?: TopicView;
  gates: { part: string; title: string; passed: boolean }[];
}

function notesOf(refs: string[] = []): NoteLink[] {
  return refs.flatMap((ref) => {
    const [bookId, pageId] = ref.split('/');
    const book = getNotebook(bookId);
    const page = book?.pages.find((p) => p.id === pageId);
    if (!book || !page) {
      if (import.meta.env.DEV) console.warn(`[fundamentals] notes "${ref}" is not a notebook page`);
      return [];
    }
    return [{ title: page.title, href: `/notebooks/${book.id}/${page.id}`, written: page.written }];
  });
}

export function subjectView(subject: Subject, progress: Store): SubjectView {
  let n = 0;
  const sections: SectionView[] = subject.sections.flatMap((sec) => {
    const part = course?.parts.find((p) => p.id === sec.part);
    if (!part) {
      if (import.meta.env.DEV) console.warn(`[fundamentals] "${subject.id}" lists part "${sec.part}", which isn't in course.ts`);
      return [];
    }
    const topics = part.lessons.map((stub): TopicView => {
      const lp = progress.lessons[`${course.id}/${stub.id}`];
      const extras = TOPICS[stub.id] ?? {};
      return {
        id: stub.id,
        n: ++n,
        title: stub.title,
        summary: stub.summary,
        minutes: stub.minutes,
        href: `/${course.id}/${stub.id}`,
        ready: !!course.lessons[stub.id],
        done: !!lp?.done,
        updated: lp?.updated ?? 0,
        notes: notesOf(extras.notes),
        docs: extras.docs ?? [],
      };
    });
    return [{ part: part.id, title: sec.title ?? part.title, topics }];
  });
  const topics = sections.flatMap((s) => s.topics);
  const ready = topics.filter((t) => t.ready);
  const gates = subject.sections
    .filter((sec) => GATES.has(sec.part))
    .map((sec) => ({ part: sec.part, title: sections.find((s) => s.part === sec.part)?.title ?? sec.part, passed: !!progress.gates[`${course?.id}/${sec.part}`]?.passed }));
  return {
    subject,
    n: SUBJECTS.indexOf(subject) + 1,
    href: subjectHref(subject),
    sections,
    topics,
    ready: ready.length,
    done: ready.filter((t) => t.done).length,
    minutes: ready.reduce((m, t) => m + (t.minutes ?? 0), 0),
    next: ready.find((t) => !t.done),
    gates,
  };
}

export const allSubjects = (progress: Store) => SUBJECTS.map((s) => subjectView(s, progress));

/** Where the learner left off: the topic they were in most recently — or, if they finished it, the next one in that subject. */
export function continueFrom(views: SubjectView[]): { view: SubjectView; topic: TopicView } | undefined {
  let best: { view: SubjectView; topic: TopicView } | undefined;
  for (const view of views) for (const topic of view.topics) if (topic.updated && (!best || topic.updated > best.topic.updated)) best = { view, topic };
  if (!best) return undefined;
  if (!best.topic.done) return best;
  return best.view.next ? { view: best.view, topic: best.view.next } : undefined;
}

/** The subject and topic a lesson belongs to (for the end of a lesson: notes, docs, back to the subject). */
export function topicOfLesson(lessonId: string, progress: Store): { view: SubjectView; topic: TopicView } | undefined {
  for (const subject of SUBJECTS) {
    if (!subject.sections.some((sec) => course?.parts.find((p) => p.id === sec.part)?.lessons.some((l) => l.id === lessonId))) continue;
    const view = subjectView(subject, progress);
    const topic = view.topics.find((t) => t.id === lessonId);
    if (topic) return { view, topic };
  }
  return undefined;
}
