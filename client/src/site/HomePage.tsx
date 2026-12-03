/**
 * Home, top to bottom:
 *  1. the pitch for a new learner, or the lesson to continue for a returning one;
 *  2. the five stages — Plan → Build → Ship → Production → Survive — with the 13 production
 *     layers inside them (Stages.tsx, content/stages.ts), then the lessons by topic (TopicCards.tsx);
 *  3. how one app works, start to finish (AppAnatomy.tsx);
 *  4. more ways in: the doors Explore, Build an idea, Path (doors/Doors.tsx);
 *  5. who made it.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Clock, Flame, Repeat, RotateCcw } from 'lucide-react';
import { Stage } from '@/engine/Stage';
import { frameOf } from '@/engine/geometry';
import { stepScene, stepScenes } from '@/engine/sandbox';
import type { Course, Lesson, Scene } from '@/engine/types';
import { COURSES, courseStats, loadLesson, peekLesson } from '@/content/registry';
import { LAYERS, STAGES, stageHref } from '@/content/stages';
import { prefetchLessonPage } from './prefetch';
import { useDash, useDueReviews, useProgress } from '@/lib/progress';
import { usePrefersReducedMotion } from '@/lib/media';
import { continueTarget, courseDone, hasStarted, type ContinueTarget } from './learner';
import { Ring } from './ui';
import { AppAnatomy } from './AppAnatomy';
import { MAKER } from './AboutPage';
import { Doors } from './doors/Doors';
import { Stages } from './Stages';
import { TopicCards } from './TopicCards';

/* ---------------- lesson content on demand ---------------- */

/** A lesson's content, loaded once (it's a small chunk) — undefined until it arrives. */
function useLessonContent(course: Course | undefined, lessonId: string | undefined): Lesson | undefined {
  const [lesson, setLesson] = useState<Lesson | undefined>(() => (course && lessonId ? peekLesson(course, lessonId) : undefined));
  useEffect(() => {
    if (!course || !lessonId) return;
    const cached = peekLesson(course, lessonId);
    if (cached) return setLesson(cached);
    let live = true;
    loadLesson(course, lessonId)
      .then((l) => live && setLesson(l))
      .catch(() => {}); // the preview just stays empty
    return () => {
      live = false;
    };
  }, [course, lessonId]);
  return lesson?.id === lessonId ? lesson : undefined;
}

/** Scenes the hero cycles through — straight from a real lesson. */
function useHeroScenes(): Scene[] {
  const course = COURSES.find((c) => c.hero && c.lessons[c.hero.lesson]);
  const lesson = useLessonContent(course, course?.hero?.lesson);
  return useMemo(
    () => (lesson && course?.hero ? course.hero.steps.filter((n) => lesson.steps[n - 1]).map((n) => stepScene(lesson.steps[n - 1])) : []),
    [lesson, course],
  );
}

/** A number that counts up from zero the first time it is drawn (instantly under "reduce motion"). */
function CountUp({ to, decimals = 0, ms = 1100 }: { to: number; decimals?: number; ms?: number }) {
  const reduced = usePrefersReducedMotion();
  const [v, setV] = useState(reduced ? to : 0);
  const started = useRef(false);
  useEffect(() => {
    if (reduced || started.current) return setV(to);
    started.current = true;
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / ms);
      setV(to * (1 - Math.pow(1 - p, 3))); // ease out
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      started.current = false;
    };
  }, [to, ms, reduced]);
  return <>{v.toFixed(decimals)}</>;
}

/** "Good evening": the hub greets you for the time of day. */
function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5 || h >= 23) return 'Late-night session';
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

/* ---------------- new learner: the pitch ---------------- */

function Hero() {
  const scenes = useHeroScenes();
  const view = useMemo(() => frameOf(scenes, 16), [scenes]);
  const reduced = usePrefersReducedMotion();
  const [i, setI] = useState(0);
  const course = COURSES[0];
  const stats = course ? courseStats(course) : undefined;
  useEffect(() => {
    if (reduced || scenes.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % scenes.length), 6400);
    return () => clearInterval(t);
  }, [reduced, scenes.length]);

  return (
    <section className="hm-hero">
      <div className="wrap hm-hero-in">
        <div className="hm-hero-copy">
          <span className="eyebrow hm-kicker">
            <i aria-hidden /> The manual of technology for building products
          </span>
          <h1 className="hm-hero-title">
            Code <em>Manual.</em>
          </h1>
          <p className="hm-hero-lede">
            Learn the <span className="tone-text" data-tone={STAGES[0].tone}>fundamentals</span>, then every product, from a booking site to an AI
            assistant, goes through the same five stages. You{' '}
            {STAGES.slice(1).map((st, n, rest) => (
              <span key={st.id}>
                <span className="tone-text" data-tone={st.tone}>
                  {st.name.toLowerCase()}
                </span>
                {n < rest.length - 2 ? ', ' : n === rest.length - 2 ? ' and ' : ''}
              </span>
            ))}{' '}
            it. See how each part works as a live diagram, then build it yourself, with AI as your pair.
          </p>
          <div className="hm-hero-cta">
            <Link className="btn btn--primary btn--lg" to={stageHref(STAGES[0])}>
              Start with the fundamentals <ArrowRight size={16} />
            </Link>
            <a className="btn btn--lg" href="#stages">
              See all six stages
            </a>
          </div>
          {stats && (
            <dl className="hm-hero-facts">
              <div>
                <dt>stages</dt>
                <dd>
                  <CountUp to={STAGES.length} />
                </dd>
              </div>
              <div>
                <dt>production layers</dt>
                <dd>
                  <CountUp to={LAYERS.length} />
                </dd>
              </div>
              <div>
                <dt>visual lessons</dt>
                <dd>
                  <CountUp to={stats.ready} />
                </dd>
              </div>
            </dl>
          )}
        </div>
        <div className="hm-hero-stage" aria-hidden>
          <div className="hm-stage-card plat">
            {scenes.length > 0 && <Stage scene={scenes[i]} playing={!reduced} stepKey={i} instant={reduced} view={view} />}
          </div>
          <div className="hm-stage-dots">
            {scenes.map((_, n) => (
              <i key={n} data-on={n === i || undefined} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- returning learner: the hub ---------------- */

function Welcome({ t }: { t: ContinueTarget }) {
  const progress = useProgress();
  const due = useDueReviews().length;
  const dash = useDash();
  const c = courseDone(t.course, progress);
  return (
    <section className="wrap hm-welcome">
      <header className="hm-welcome-head">
        <div>
          <span className="eyebrow">{greeting()}</span>
          <h1 className="page-title">{t.kind === 'resume' ? 'Pick up where you left off' : 'Ready for the next one?'}</h1>
        </div>
        <ul className="hm-chips" aria-label="At a glance">
          <li>
            <Ring pct={c.pct} size={18} stroke={2.6} />
            <span>
              <strong>{c.done}</strong>/{c.ready} lessons
            </span>
          </li>
          {dash.streakDays > 0 && (
            <li>
              <Flame size={15} className="hm-chip-flame" />
              <span>
                <strong>{dash.streakDays}</strong>-day streak
              </span>
            </li>
          )}
          {due > 0 && (
            <li>
              <Link to="/review">
                <Repeat size={15} />
                <span>
                  <strong>{due}</strong> {due === 1 ? 'card' : 'cards'} to review
                </span>
              </Link>
            </li>
          )}
        </ul>
      </header>
      <ContinueHero t={t} />
    </section>
  );
}

/** The lesson to continue, drawn at the exact step the learner left. */
function ContinueHero({ t }: { t: ContinueTarget }) {
  const lesson = useLessonContent(t.course, t.lesson?.id);
  const reduced = usePrefersReducedMotion();
  const step = t.kind === 'resume' ? Math.max(1, t.step ?? 1) : 1;
  const view = useMemo(() => (lesson ? frameOf(lesson.steps.flatMap(stepScenes)) : undefined), [lesson]);
  const scene = lesson ? stepScene(lesson.steps[Math.min(step, lesson.steps.length) - 1]) : undefined;
  const meta = t.lesson!;
  const warm = () => prefetchLessonPage(t.course, meta.id);
  const total = lesson?.steps.length ?? t.total;

  return (
    <article className="hm-cont card" data-tone={t.part?.tone}>
      <div className="hm-cont-copy">
        <span className="hm-cont-crumb">
          <i aria-hidden /> {t.kind === 'resume' ? 'Continue' : 'Up next'} · {t.part?.num} {t.part?.title}
        </span>
        <h2 className="hm-cont-title">{meta.title}</h2>
        <p className="hm-cont-sum">{meta.summary}</p>
        {lesson && (
          <ol className="hm-cont-steps" aria-label={`Step ${t.kind === 'resume' ? step : 0} of ${total}`}>
            {lesson.steps.map((st, n) => (
              <li key={n} data-beat={st.beat} data-state={t.kind !== 'resume' ? undefined : n + 1 < step ? 'done' : n + 1 === step ? 'current' : undefined} />
            ))}
          </ol>
        )}
        <p className="hm-cont-meta">
          {t.kind === 'resume' && total ? (
            <>
              <strong>
                Step {step} of {total}
              </strong>
              {lesson && <span> · {lesson.steps[step - 1]?.short}</span>}
              <span className="hm-cont-left">
                <Clock size={13} /> about {Math.max(1, Math.round((meta.minutes * (total - step + 1)) / total))} min to finish
              </span>
            </>
          ) : (
            <>
              <Clock size={13} /> {meta.minutes} min · {total ? `${total} steps` : meta.level}
            </>
          )}
        </p>
        <div className="hm-cont-cta">
          <Link className="btn btn--primary btn--lg" to={t.href} onMouseEnter={warm} onFocus={warm}>
            {t.kind === 'resume' ? `Resume at step ${step}` : 'Start lesson'} <ArrowRight size={16} />
          </Link>
          {t.kind === 'resume' && (
            <Link className="btn btn--lg btn--ghost" to={`/${t.course.id}/${meta.id}`} onMouseEnter={warm}>
              <RotateCcw size={15} /> Lesson overview
            </Link>
          )}
        </div>
      </div>
      <Link to={t.href} className="hm-cont-stage" aria-label={`Open ${meta.title}`} tabIndex={-1} onMouseEnter={warm}>
        {scene && view && <Stage scene={scene} w={lesson!.stage?.w} h={lesson!.stage?.h} playing={!reduced} stepKey={step} instant view={view} />}
      </Link>
    </article>
  );
}

/* ---------------- both: who made it ---------------- */

/** The reason behind it all, and who made it — a short note that opens the About page. */
function MadeBy() {
  return (
    <section className="wrap hm-sec">
      <Link to="/about" className="hm-maker card spot" data-tone="client">
        <span className="hm-maker-mark" aria-hidden>
          {MAKER.name.charAt(0)}
        </span>
        <span className="hm-maker-text">
          <span className="eyebrow">Why this exists</span>
          <strong>Built by {MAKER.name}, so you can see what tutorials only describe.</strong>
          <span>The story behind Code Manual, what it stands for, and the person who made it.</span>
        </span>
        <span className="hm-maker-go">
          Read the story <ArrowRight size={15} />
        </span>
      </Link>
    </section>
  );
}

export function HomePage() {
  const progress = useProgress();
  const t = continueTarget(progress);
  const returning = hasStarted(progress) && t && t.kind !== 'start';
  useEffect(() => {
    document.title = 'Code Manual — the manual of technology for building products';
  }, []);
  return (
    <main className="home">
      {returning ? <Welcome t={t} /> : <Hero />}
      <Stages />
      <TopicCards />
      <AppAnatomy />
      <Doors />
      <MadeBy />
    </main>
  );
}
