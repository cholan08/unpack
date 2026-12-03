/**
 * Turns the references in content/stages.ts ('chapter:identity', 'part:react', 'notebook:html', …) into
 * what a page can draw: a title, a line of text, a link, and — for lessons — whether they're done.
 * A reference that points at nothing resolves to `undefined`; the stage page shows it as "missing" in dev.
 */
import { CHAPTERS, getChapter, statusLabel } from '@/content/manual';
import { COURSES, findEntry, lessonEntries } from '@/content/registry';
import { NOTEBOOKS, getNotebook, writtenPages } from '@/content/notebooks/registry';
import { STAGES, splitRef, stageChapterIds, stageRefs, type Ref, type Stage, type Step } from '@/content/stages';
import { SKILL_TRACKS } from './skillpack/data';
import { chapterHref } from './manual/shared';

const course = COURSES[0];

export type ItemKind = 'chapter' | 'lesson' | 'part' | 'notebook' | 'tool' | 'link';

export interface ItemLesson {
  id: string;
  title: string;
  href: string;
  /** Written and openable. */
  ready: boolean;
}

export interface StageItem {
  key: string;
  kind: ItemKind;
  title: string;
  text?: string;
  /** Small fact under the text: "8 lessons", "12 of 14 pages", "Draft". */
  meta?: string;
  href: string;
  /** For a lesson or a part: the lessons it holds, for progress and the list. */
  lessons?: ItemLesson[];
}

export const KIND_LABEL: Record<ItemKind, string> = {
  chapter: 'Chapter',
  lesson: 'Lesson',
  part: 'Lessons',
  notebook: 'Notebook',
  tool: 'Tool guide',
  link: 'Page',
};

export const refKey = (ref: Ref) => (typeof ref === 'string' ? ref : `link:${ref.href}`);

const lessonHref = (id: string) => `/${course.id}/${id}`;

const TOOLS = new Map(SKILL_TRACKS.flatMap((t) => t.groups.flatMap((g) => g.tools)).map((tool) => [tool.id, tool]));

export function resolveRef(ref: Ref): StageItem | undefined {
  const key = refKey(ref);
  if (typeof ref !== 'string') return { key, kind: 'link', title: ref.title, text: ref.text, href: ref.href };
  const [kind, id] = splitRef(ref)!;
  switch (kind) {
    case 'chapter': {
      const c = getChapter(id);
      if (!c) return undefined;
      return { key, kind, title: c.title, text: c.question, meta: statusLabel(c), href: chapterHref(c) };
    }
    case 'lesson': {
      const e = course && findEntry(course, id);
      if (!e) return undefined;
      const lesson = { id, title: e.stub.title, href: lessonHref(id), ready: !!e.meta };
      return {
        key,
        kind,
        title: e.stub.title,
        text: e.stub.summary,
        meta: `${e.part.title}${e.meta ? ` · ${e.meta.minutes} min` : ' · coming soon'}`,
        href: lesson.href,
        lessons: [lesson],
      };
    }
    case 'part': {
      const p = course?.parts.find((x) => x.id === id);
      if (!p) return undefined;
      const lessons = p.lessons.map((s) => ({ id: s.id, title: s.title, href: lessonHref(s.id), ready: !!course.lessons[s.id] }));
      const first = lessons.find((l) => l.ready) ?? lessons[0];
      return { key, kind, title: p.title, text: p.blurb, meta: `${lessons.length} lessons`, href: first?.href ?? `/${course.id}`, lessons };
    }
    case 'notebook': {
      const b = getNotebook(id);
      if (!b) return undefined;
      const w = writtenPages(b);
      return { key, kind, title: b.name, text: b.tagline, meta: w.status === 'complete' ? `${w.total} pages` : `${w.written} of ${w.total} pages written`, href: `/notebooks/${b.id}` };
    }
    case 'tool': {
      const t = TOOLS.get(id);
      if (!t) return undefined;
      return { key, kind, title: t.name, text: t.sub, meta: 'Skill Pack', href: `/skillpack/${t.id}` };
    }
    default:
      return undefined;
  }
}

/** How much a stage holds, counted the way a learner would: chapters (layers included), lessons, notebooks. */
export function stageCounts(s: Stage) {
  const lessons = new Set<string>();
  const notebooks = new Set<string>();
  for (const ref of stageRefs(s)) {
    const r = splitRef(ref);
    if (!r) continue;
    if (r[0] === 'notebook') notebooks.add(r[1]);
    if (r[0] === 'lesson' || r[0] === 'part') resolveRef(ref)?.lessons?.forEach((l) => lessons.add(l.id));
  }
  return { chapters: stageChapterIds(s).length, lessons: lessons.size, notebooks: notebooks.size };
}

/** The projects a stage holds (track steps and groups marked `project`), for the flags on the map. */
export const stageProjects = (s: Stage) =>
  [...(s.track ?? []).filter((st) => st.project).flatMap((st) => st.items), ...s.groups.filter((g) => g.project).flatMap((g) => g.items)]
    .map(resolveRef)
    .filter((x): x is StageItem => !!x);

/* ---------------- a track step: what it holds and how far along it is ---------------- */

/** How ready a step's lessons are: all written, some, or none yet (it may still have a chapter or notes). */
export type StepStatus = 'ready' | 'partly' | 'planned';

export interface StepView {
  step: Step;
  /** 1-based place on the track. */
  n: number;
  items: StageItem[];
  /** Refs that point at nothing (dev shows them as missing). */
  missing: Ref[];
  /** Every lesson in the step, in order, written or not. */
  lessons: ItemLesson[];
  written: number;
  status: StepStatus;
}

export function stepView(step: Step, n: number): StepView {
  const items: StageItem[] = [];
  const missing: Ref[] = [];
  for (const r of step.items) {
    const it = resolveRef(r);
    if (it) items.push(it);
    else missing.push(r);
  }
  const seen = new Set<string>();
  const lessons = items.flatMap((it) => it.lessons ?? []).filter((l) => !seen.has(l.id) && seen.add(l.id));
  const written = lessons.filter((l) => l.ready).length;
  // a project step is ready when its chapter is; a lesson step when every lesson is written
  const status: StepStatus = step.project || !lessons.length ? (items.length ? 'ready' : 'planned') : written === lessons.length ? 'ready' : written ? 'partly' : 'planned';
  return { step, n, items, missing, lessons, written, status };
}

/** Dev only: what no stage mentions yet, so nothing gets lost when the template changes. */
export function unplaced() {
  const refs = new Set(STAGES.flatMap((s) => [...s.layers.map((l) => `chapter:${l.chapter}`), ...stageRefs(s).map(refKey)]));
  const lessonsIn = new Set(
    STAGES.flatMap(stageRefs)
      .filter((r) => typeof r === 'string' && (r.startsWith('lesson:') || r.startsWith('part:')))
      .flatMap((r) => resolveRef(r)?.lessons?.map((l) => l.id) ?? []),
  );
  return {
    chapters: CHAPTERS.filter((c) => !refs.has(`chapter:${c.id}`)).map((c) => c.id),
    lessons: course ? lessonEntries(course).filter((e) => !lessonsIn.has(e.stub.id)).map((e) => e.stub.id) : [],
    notebooks: NOTEBOOKS.filter((b) => !refs.has(`notebook:${b.id}`)).map((b) => b.id),
  };
}

/** The stage a page belongs to, for the sidebar: a stage page, or a chapter (or the page a chapter opens). */
export function stageOfPath(pathname: string): Stage | undefined {
  const m = pathname.match(/^\/stage\/([^/]+)/);
  if (m) return STAGES.find((s) => s.id === m[1]);
  for (const s of STAGES)
    for (const id of stageChapterIds(s)) {
      const c = getChapter(id);
      if (!c) continue;
      const href = chapterHref(c);
      if (pathname === href || (c.href && pathname.startsWith(`${href}/`))) return s;
    }
  return undefined;
}
