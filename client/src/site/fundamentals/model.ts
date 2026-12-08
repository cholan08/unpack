/**
 * What the Fundamentals pages draw, worked out from content/fundamentals.ts, course.ts, the notebooks
 * and the learner's progress: every subject's topics (written? done?), their notes and docs, and where
 * to continue.
 */
import { SUBJECTS, TOPICS, subjectHref, type Doc, type Subject, type Topic } from '@/content/fundamentals';
import { COURSES } from '@/content/registry';
import { noteLinks, type NoteLink } from '@/content/notebooks/registry';
import { topicNotes } from '@/content/stages';
import { getChapter } from '@/content/manual';
import { chapterHref } from '../manual/shared';
import type { useProgress } from '@/lib/progress';

type Store = ReturnType<typeof useProgress>;
const course = COURSES[0];

export type { NoteLink };

export interface TopicView {
  id: string;
  /** 1-based, across the whole subject. */
  n: number;
  title: string;
  /** What to understand (a written-out topic), or the lesson's summary. */
  summary?: string;
  /** The concepts inside it (written-out topics only). */
  concepts: string[];
  /** The lesson that teaches it, when it teaches more than this topic. */
  lessonTitle?: string;
  /** The chapter that explains it as a whole problem. */
  chapter?: { title: string; href: string };
  /** A tool page to do it in. */
  tool?: Doc;
  /** Where "start" goes: the live diagram, or else the chapter, or else the tool ('' if nothing yet). */
  open: string;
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
}

/** A written-out topic (a subject's, a layer's or a stage's): its lesson opened at its step, its chapter, its notes. */
export function topicView(t: Topic, n: number, progress: Store): TopicView {
  const id = t.learn?.lesson;
  const stub = id ? course?.parts.flatMap((p) => p.lessons).find((l) => l.id === id) : undefined;
  if (id && !stub && import.meta.env.DEV) console.warn(`[fundamentals] topic "${t.id}" learns from "${id}", which isn't a lesson in course.ts`);
  const lp = stub ? progress.lessons[`${course.id}/${stub.id}`] : undefined;
  const ch = t.read ? getChapter(t.read) : undefined;
  if (t.read && !ch && import.meta.env.DEV) console.warn(`[topics] topic "${t.id}" reads "${t.read}", which isn't a chapter`);
  const href = stub ? `/${course.id}/${stub.id}${t.learn?.step ? `?s=${t.learn.step}` : ''}` : '';
  const ready = !!stub && !!course.lessons[stub.id];
  return {
    id: t.id,
    n,
    title: t.title,
    summary: t.idea,
    concepts: t.concepts,
    lessonTitle: stub?.title,
    chapter: ch && { title: ch.title, href: chapterHref(ch) },
    tool: t.tool,
    open: (ready ? href : '') || (ch ? chapterHref(ch) : '') || t.tool?.href || '',
    href,
    ready,
    done: !!lp?.done,
    updated: lp?.updated ?? 0,
    notes: noteLinks(topicNotes(t), 'topics'),
    docs: t.docs ?? [],
  };
}

/** A list of written-out topics with the learner's progress: how many have a live diagram, how many are done, what's next. */
export function topicsView(topics: Topic[], progress: Store) {
  const views = topics.map((t, i) => topicView(t, i + 1, progress));
  const ready = views.filter((t) => t.ready);
  return { topics: views, ready: ready.length, done: ready.filter((t) => t.done).length, next: ready.find((t) => !t.done) };
}

export function subjectView(subject: Subject, progress: Store): SubjectView {
  let n = 0;
  const sections: SectionView[] = subject.topics
    ? [{ part: subject.id, title: subject.name, topics: subject.topics.map((t) => topicView(t, ++n, progress)) }]
    : (subject.sections ?? []).flatMap((sec) => {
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
            concepts: [],
            open: course.lessons[stub.id] ? `/${course.id}/${stub.id}` : '',
            minutes: stub.minutes,
            href: `/${course.id}/${stub.id}`,
            ready: !!course.lessons[stub.id],
            done: !!lp?.done,
            updated: lp?.updated ?? 0,
            notes: noteLinks(extras.notes, 'fundamentals'),
            docs: extras.docs ?? [],
          };
        });
        return [{ part: part.id, title: sec.title ?? part.title, topics }];
      });
  const topics = sections.flatMap((s) => s.topics);
  const ready = topics.filter((t) => t.ready);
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

/** The subject and the topics a lesson teaches (for the end of a lesson: notes, docs, back to the subject).
 *  A lesson of a written-out subject may teach several topics; a lesson of a part-based subject is one. */
export function topicsOfLesson(lessonId: string, progress: Store): { view: SubjectView; topics: TopicView[] } | undefined {
  for (const subject of SUBJECTS) {
    const has = subject.topics
      ? subject.topics.some((t) => t.learn?.lesson === lessonId)
      : (subject.sections ?? []).some((sec) => course?.parts.find((p) => p.id === sec.part)?.lessons.some((l) => l.id === lessonId));
    if (!has) continue;
    const view = subjectView(subject, progress);
    const topics = subject.topics ? view.topics.filter((_, i) => subject.topics![i].learn?.lesson === lessonId) : view.topics.filter((t) => t.id === lessonId);
    if (topics.length) return { view, topics };
  }
  return undefined;
}
