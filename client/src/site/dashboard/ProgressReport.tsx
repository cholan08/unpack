/**
 * The top of the dashboard: a progress report, laid out like a personal-finance dashboard — a
 * gauge, a bento of metric tiles, and a dark row of "offers" — and built from frosted-glass cards.
 * Adapted to Code Manual's rules rather than copied:
 *  - The hero is the learner's LEVEL, drawn as the six-rung ladder (identity, docs/VISION.md §2) —
 *    never a score or a percentage of the learner.
 *  - Colour is meaning (docs/PLAN.md §4): the glow behind the glass is the tone of the part you are
 *    in, and each "Up next" card is tinted by where its lesson runs.
 *  - Every tile is a real number with a small picture of the same number, and opens the page
 *    behind it. Nothing is decoration-only.
 */
import { useMemo } from 'react';
import { Link } from 'react-router';
import { ArrowUpRight, BookOpenCheck, Clock, Flame, Globe, LayoutGrid, Play, Repeat, ShieldCheck, Sparkles } from 'lucide-react';
import type { Course } from '@/engine/types';
import { lessonEntries } from '@/content/registry';
import { CHAPTERS } from '@/content/manual';
import { useDash, useDueReviews, useGates, useProgress, useShips } from '@/lib/progress';
import { continueTarget, courseDone } from '../learner';
import { levelsOf, nextStep } from '../doors/levelState';
import { viewOf } from '../doors/model';
import './report.css';

type Store = ReturnType<typeof useProgress>;

/* ---------------- numbers ---------------- */

/** A UTC calendar day, `offset` days ago — the same clock the streak is recorded with. */
const dayAgo = (offset: number) => new Date(Date.now() - offset * 86_400_000).toISOString().slice(0, 10);

/** The streak as it stands today: it only counts if you were here today or yesterday. */
function streakNow(dash: ReturnType<typeof useDash>) {
  const last = dash.lastActiveDate;
  const since = last === dayAgo(0) ? 0 : last === dayAgo(1) ? 1 : -1;
  return { days: since < 0 ? 0 : Math.max(1, dash.streakDays || 1), since };
}

/** The last seven days, oldest first, marked when they belong to the current streak. */
function week(days: number, since: number) {
  return Array.from({ length: 7 }, (_, k) => {
    const ago = 6 - k;
    const date = dayAgo(ago);
    return {
      date,
      on: since >= 0 && ago >= since && ago < since + days,
      today: ago === 0,
      label: new Date(`${date}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'narrow', timeZone: 'UTC' }),
    };
  });
}

const minutesText = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`);

function useReport(course: Course, progress: Store) {
  const gates = useGates();
  const ships = useShips();
  return useMemo(() => {
    const done = (id: string) => !!progress.lessons[`${course.id}/${id}`]?.done;
    const entries = lessonEntries(course);
    const parts = course.parts
      .map((p) => {
        const ready = p.lessons.filter((l) => course.lessons[l.id]);
        return { part: p, ready: ready.length, done: ready.filter((l) => done(l.id)).length };
      })
      .filter((x) => x.ready);
    const minutes = entries.reduce((m, e) => m + (e.meta && done(e.stub.id) ? e.meta.minutes : 0), 0);
    const chapters = CHAPTERS.map((c) => viewOf(c, progress)).filter((v) => v.open && v.measurable);
    const gateList = course.parts.map((p) => ({ part: p, passed: !!gates[`${course.id}/${p.id}`]?.passed }));
    return { entries, parts, minutes, chapters, gateList, ships: Object.keys(ships).length, done };
  }, [course, progress, gates, ships]);
}

/* ---------------- the report ---------------- */

export function ProgressReport({ course }: { course: Course }) {
  const progress = useProgress();
  const dash = useDash();
  const due = useDueReviews();
  const r = useReport(course, progress);
  const levels = useMemo(() => levelsOf(progress), [progress]);
  const t = continueTarget(progress);
  const c = courseDone(course, progress);
  const streak = streakNow(dash);
  const tone = t?.part?.tone ?? 'client';

  // Up next: the lessons after the one you are on, in course order, that you haven't finished.
  const from = t?.lesson ? r.entries.findIndex((e) => e.stub.id === t.lesson!.id) : -1;
  const upcoming = r.entries.slice(from + 1).filter((e) => e.meta && !r.done(e.stub.id)).slice(0, 8);
  const left = r.entries.filter((e) => e.meta && !r.done(e.stub.id)).length;
  const finishedChapters = r.chapters.filter((v) => v.finished).length;
  const gatesPassed = r.gateList.filter((g) => g.passed).length;

  return (
    <section className="pr plat" data-tone={tone} aria-label="Your progress report">
      <div className="pr-aura" aria-hidden />
      <div className="pr-main">
        {/* left: who you are, and where you left off */}
        <div className="pr-left">
          <Link to="#levels" className="pr-hero pr-glass pb" aria-label={`Level ${levels.current.level.n}, ${levels.current.level.name}. See every level.`}>
            <LevelGauge n={levels.ladder.length} current={levels.current.level.n} />
            <span className="pr-hero-row">
              <span className="pr-hero-n">{levels.current.level.n}</span>
              <span className="pr-hero-id">
                <span className="pr-hero-k">Level · you are here</span>
                <strong className="pr-hero-name">{levels.current.level.name}</strong>
              </span>
            </span>
            <span className="pr-hero-can">{levels.current.level.canNow}</span>
            {levels.next && (
              <span className="pr-hero-next">
                Next: <b>{levels.next.level.name}</b>
                {nextStep(levels.next) && ` · ${nextStep(levels.next)}`}
              </span>
            )}
          </Link>
          <ContinueTile t={t} />
        </div>

        {/* right: the bento */}
        <div className="pr-bento">
          <Tile to={`/${course.id}`} feature icon={BookOpenCheck} label="Lessons finished" value={c.done} unit={`/${c.ready}`} title="Open the course map">
            <span className="pr-bars" aria-label={`Lessons finished in each part`}>
              {r.parts.map((x) => (
                <i key={x.part.id} title={`${x.part.num} ${x.part.title}: ${x.done}/${x.ready}`} style={{ height: `${4 + Math.round((x.done / x.ready) * 22)}px` }} data-on={x.done > 0 || undefined} />
              ))}
            </span>
          </Tile>
          <Tile to={t?.href ?? '/stage/fundamentals'} icon={Flame} label="Day streak" value={streak.days} unit={streak.days === 1 ? 'day' : 'days'} title="Keep it going: open your next lesson">
            <span className="pr-week" aria-label="The last seven days">
              {week(streak.days, streak.since).map((d) => (
                <span key={d.date} data-on={d.on || undefined} data-today={d.today || undefined} title={d.date}>
                  <i />
                  {d.label}
                </span>
              ))}
            </span>
          </Tile>
          <Tile to="/review" icon={Repeat} label="To review" value={due.length} unit={due.length === 1 ? 'card' : 'cards'} title="Open Review">
            {due.length ? (
              <span className="pr-dots" aria-hidden>
                {Array.from({ length: Math.min(due.length, 10) }, (_, i) => (
                  <i key={i} data-on />
                ))}
              </span>
            ) : (
              <span className="pr-note">All caught up</span>
            )}
          </Tile>
          <Tile to="#gates" icon={ShieldCheck} label="Part gates passed" value={gatesPassed} unit={`/${r.gateList.length}`} title="See every part gate">
            <span className="pr-rungs" aria-hidden>
              {r.gateList.map((g) => (
                <i key={g.part.id} data-on={g.passed || undefined} />
              ))}
            </span>
          </Tile>
          <Tile to="/manual" icon={LayoutGrid} label="Chapters finished" value={finishedChapters} unit={`/${r.chapters.length}`} title="Open all chapters">
            <span className="pr-grid" aria-hidden>
              {r.chapters.map((v) => (
                <i key={v.chapter.id} data-on={v.finished || undefined} data-started={(!v.finished && v.done > 0) || undefined} />
              ))}
            </span>
          </Tile>
          <Tile to={r.ships ? '#levels' : '/manual/first-ship'} icon={Globe} label="Live builds" value={r.ships} unit={r.ships === 1 ? 'link' : 'links'} title={r.ships ? 'See your levels' : 'Put your first page online'}>
            {r.ships ? (
              <span className="pr-dots pr-dots--big" aria-hidden>
                {Array.from({ length: Math.min(r.ships, 8) }, (_, i) => (
                  <i key={i} data-on />
                ))}
              </span>
            ) : (
              <span className="pr-note">Your first one earns Level 1</span>
            )}
          </Tile>
        </div>
      </div>

      {/* the dark band: what to open next */}
      <div className="pr-band">
        <div className="pr-band-head">
          <h2>Up next</h2>
          <span className="pr-band-count">
            <b>{left}</b> {left === 1 ? 'lesson' : 'lessons'} to go
            {r.minutes > 0 && <span> · {minutesText(r.minutes)} of lessons finished</span>}
          </span>
          <Link to={`/${course.id}`} className="pr-go pr-go--light" aria-label="Open the course map" title="Open the course map">
            <ArrowUpRight size={16} />
          </Link>
        </div>
        {upcoming.length ? (
          <ol className="pr-offers">
            {upcoming.map((e) => (
              <li key={e.stub.id}>
                <Link to={`/${course.id}/${e.stub.id}`} className="pr-offer pb pb--sm" data-tone={e.part.tone}>
                  <span className="pr-offer-head">
                    <span className="pr-offer-ring" aria-hidden>
                      <Play size={13} />
                    </span>
                    <strong>{e.meta!.title}</strong>
                  </span>
                  <span className="pr-offer-stats">
                    <span>
                      <small>Part</small>
                      <b>{e.part.num}</b>
                    </span>
                    <span>
                      <small>Time</small>
                      <b>
                        {e.meta!.minutes}
                        <em>min</em>
                      </b>
                    </span>
                  </span>
                  <span className="pr-offer-part">{e.part.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="pr-band-done">
            <Sparkles size={16} /> Every written lesson is finished. Time to build something of your own.
          </p>
        )}
      </div>
    </section>
  );
}

/* ---------------- pieces ---------------- */

function Tile({
  to,
  icon: Icon,
  label,
  value,
  unit,
  title,
  feature,
  children,
}: {
  to: string;
  icon: typeof Flame;
  label: string;
  value: number;
  unit?: string;
  title: string;
  feature?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <Link to={to} className={`pr-tile pb${feature ? ' pr-tile--feature' : ' pr-glass'}`} title={title} aria-label={`${label}: ${value}${unit ? ` ${unit.replace('/', 'of ')}` : ''}. ${title}.`}>
      <span className="pr-ico" aria-hidden>
        <Icon size={17} />
      </span>
      <span className="pr-go" aria-hidden>
        <ArrowUpRight size={16} />
      </span>
      <span className="pr-label">{label}</span>
      <span className="pr-val">
        <b>{value}</b>
        {unit && <small>{unit}</small>}
      </span>
      <span className="pr-viz">{children}</span>
    </Link>
  );
}

/** The lesson you are on, like a balance card: the step you reached, as a big number. */
function ContinueTile({ t }: { t: ReturnType<typeof continueTarget> }) {
  if (!t || t.kind === 'start' || !t.lesson) {
    return (
      <Link to="/stage/fundamentals" className="pr-tile pr-glass pr-cont pb">
        <span className="pr-ico" aria-hidden>
          <Play size={16} />
        </span>
        <span className="pr-go" aria-hidden>
          <ArrowUpRight size={16} />
        </span>
        <span className="pr-label">Start here</span>
        <strong className="pr-cont-title">The fundamentals</strong>
        <span className="pr-note">How the web, JavaScript and data work — before you build.</span>
      </Link>
    );
  }
  const step = t.kind === 'resume' ? Math.max(1, t.step ?? 1) : 0;
  return (
    <Link to={t.href} className="pr-tile pr-glass pr-cont pb" data-tone={t.part?.tone}>
      <span className="pr-ico" aria-hidden>
        <Clock size={16} />
      </span>
      <span className="pr-go" aria-hidden>
        <ArrowUpRight size={16} />
      </span>
      <span className="pr-label">
        {t.kind === 'resume' ? 'Continue' : 'Up next'} · Part {t.part?.num}
      </span>
      <strong className="pr-cont-title">{t.lesson.title}</strong>
      {t.kind === 'resume' && t.total ? (
        <>
          <span className="pr-val">
            <small>step</small>
            <b>{step}</b>
            <small>/{t.total}</small>
          </span>
          <span className="pr-line" aria-hidden>
            <i style={{ width: `${(step / t.total) * 100}%` }} />
          </span>
        </>
      ) : (
        <span className="pr-val">
          <b>{t.lesson.minutes}</b>
          <small>min</small>
        </span>
      )}
    </Link>
  );
}

/** The level ladder as a gauge: one arc segment per level, filled up to yours, the needle on it. */
function LevelGauge({ n, current }: { n: number; current: number }) {
  const cx = 100;
  const cy = 100;
  const rad = 84;
  const span = 180 / n;
  const pt = (deg: number, r = rad) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)] as const;
  const seg = (i: number) => {
    const [x0, y0] = pt(180 - i * span - 2);
    const [x1, y1] = pt(180 - (i + 1) * span + 2);
    return `M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${rad} ${rad} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  };
  const [nx, ny] = pt(180 - (current + 0.5) * span, rad - 18);
  return (
    <svg className="pr-gauge" viewBox="0 0 200 108" aria-hidden>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={seg(i)} data-state={i < current ? 'held' : i === current ? 'current' : 'later'} />
      ))}
      <line x1={cx} y1={cy} x2={nx} y2={ny} className="pr-needle" />
      <circle cx={cx} cy={cy} r={4.5} className="pr-hub" />
    </svg>
  );
}
