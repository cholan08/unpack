/**
 * One subject of the Fundamentals (/fundamentals/<subject>): its topics in order, section by section.
 *
 *   breadcrumbs → every subject as a strip (you are here) → the subject: what you'll be able to do,
 *   progress, start/continue → how a topic works (Learn → Notes → Docs) → the topics, each with
 *   Learn (the live diagram), Notes (handwritten) and Docs (official) → beside them: practice,
 *   notebooks, the chapter, the gate, the subject's docs, where you'll use it → previous / next subject.
 *
 * Nothing here is written by hand: content/fundamentals.ts and course.ts decide what appears.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, ChevronRight, ExternalLink, FlaskConical, Hammer, NotebookPen, Play, ShieldCheck, SquareTerminal, type LucideIcon } from 'lucide-react';
import { SUBJECTS, getSubject, subjectHref, type Doc, type Subject } from '@/content/fundamentals';
import { LAYERS, STAGES, stageHref, stageNum, stageOfChapter } from '@/content/stages';
import { getChapter, statusLabel } from '@/content/manual';
import { getNotebook, writtenPages } from '@/content/notebooks/registry';
import { COURSES } from '@/content/registry';
import { useProgress } from '@/lib/progress';
import { chapterHref } from '../manual/shared';
import { NotFound } from '../NotFound';
import { subjectView, type TopicView } from './model';
import '../stage-page.css';
import './fundamentals.css';

const course = COURSES[0];
const pad = (n: number) => String(n).padStart(2, '0');
const stage = STAGES.find((s) => s.subjects)!;

/** A docs link: official docs open in a new tab; a page of ours opens here. */
export function DocLink({ doc, className }: { doc: Doc; className?: string }) {
  if (doc.href.startsWith('/'))
    return (
      <Link to={doc.href} className={className}>
        <BookOpen size={14} aria-hidden /> <span>{doc.title}</span>
      </Link>
    );
  return (
    <a href={doc.href} target="_blank" rel="noreferrer" className={className}>
      <ExternalLink size={14} aria-hidden /> <span>{doc.title}</span>
    </a>
  );
}

function Strip({ current }: { current: Subject }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    const on = nav?.querySelector<HTMLElement>('[aria-current="page"]');
    if (nav && on && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  }, [current.id]);
  return (
    <nav className="sj-strip" ref={ref} aria-label="Fundamentals subjects">
      <ol>
        {SUBJECTS.map((s, i) => {
          const Icon = s.icon;
          return (
            <li key={s.id}>
              <Link to={subjectHref(s)} data-tone={s.tone} aria-current={s.id === current.id ? 'page' : undefined}>
                <Icon size={14} strokeWidth={2.3} aria-hidden />
                <span className="sj-strip-n">{pad(i + 1)}</span> {s.name}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function TopicRow({ t }: { t: TopicView }) {
  const [open, setOpen] = useState(false);
  const notes = t.notes.filter((n) => n.written);
  const id = `topic-${t.id}`;
  return (
    <li className="sj-topic pb pb--sm" id={id} data-ready={t.ready || undefined} data-done={t.done || undefined}>
      <div className="sj-topic-row">
        <span className="sj-topic-n" aria-hidden>
          {t.done ? <Check size={15} strokeWidth={3} /> : pad(t.n)}
        </span>
        <span className="sj-topic-t">
          {t.ready ? (
            <Link to={t.href} className="sj-topic-title">
              {t.title}
            </Link>
          ) : (
            <span className="sj-topic-title">{t.title}</span>
          )}
          {t.summary && <span className="sj-topic-sum">{t.summary}</span>}
          <span className="sj-topic-meta">
            {t.done ? 'Done · ' : ''}
            {t.ready ? `${t.minutes} min live diagram` : 'Live diagram coming soon'}
            {t.notes.length > 0 && ` · ${notes.length ? 'handwritten notes' : 'notes coming soon'}`}
          </span>
        </span>
        <span className="sj-acts">
          {t.ready ? (
            <Link to={t.href} className="btn btn--sm btn--tone sj-act" aria-label={`Learn: ${t.title}`}>
              <Play size={13} aria-hidden /> Learn
            </Link>
          ) : (
            <span className="btn btn--sm sj-act" aria-disabled="true">
              <Play size={13} aria-hidden /> Soon
            </span>
          )}
          {notes.length ? (
            <Link to={notes[0].href} className="btn btn--sm sj-act" aria-label={`Handwritten notes: ${t.title}`}>
              <NotebookPen size={13} aria-hidden /> Notes
            </Link>
          ) : (
            <span className="btn btn--sm sj-act" aria-disabled="true" title="Handwritten notes are coming">
              <NotebookPen size={13} aria-hidden /> Notes
            </span>
          )}
          {t.docs.length > 0 ? (
            <button type="button" className="btn btn--sm sj-act" aria-expanded={open} aria-controls={`${id}-docs`} onClick={() => setOpen(!open)}>
              <BookOpen size={13} aria-hidden /> Docs <ChevronDown size={13} className="sj-chev" aria-hidden />
            </button>
          ) : (
            <span className="btn btn--sm sj-act" aria-disabled="true">
              <BookOpen size={13} aria-hidden /> Docs
            </span>
          )}
        </span>
      </div>
      {open && (
        <div className="sj-docs" id={`${id}-docs`}>
          <span className="sj-docs-h">Official docs for {t.title}</span>
          <ul>
            {t.docs.map((d) => (
              <li key={d.href}>
                <DocLink doc={d} />
              </li>
            ))}
          </ul>
          {notes.length > 1 && (
            <>
              <span className="sj-docs-h">More handwritten notes</span>
              <ul>
                {notes.slice(1).map((n) => (
                  <li key={n.href}>
                    <Link to={n.href}>
                      <NotebookPen size={14} aria-hidden /> <span>{n.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function Box({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children: ReactNode }) {
  return (
    <section className="sj-box card">
      <h3>
        <Icon size={15} aria-hidden /> {title}
      </h3>
      {children}
    </section>
  );
}

function Aside({ subject, gates }: { subject: Subject; gates: { part: string; title: string; passed: boolean }[] }) {
  const books = (subject.notebooks ?? []).map(getNotebook).filter((b) => !!b);
  const chapters = (subject.chapters ?? []).map(getChapter).filter((c) => !!c);
  const used = (subject.usedIn ?? []).map(getChapter).filter((c) => !!c);
  return (
    <aside className="sj-aside" aria-label={`More for ${subject.name}`}>
      {subject.practice?.length ? (
        <Box title="Practise" icon={SquareTerminal}>
          <ul>
            {subject.practice.map((d) => (
              <li key={d.href}>
                <Link to={d.href}>{d.title}</Link>
                <span>Playground</span>
              </li>
            ))}
          </ul>
        </Box>
      ) : null}
      {books.length > 0 && (
        <Box title="Handwritten notebooks" icon={NotebookPen}>
          <ul>
            {books.map((b) => {
              const w = writtenPages(b);
              return (
                <li key={b.id}>
                  <Link to={`/notebooks/${b.id}`}>{b.name}</Link>
                  <span>{w.status === 'complete' ? `${w.total} pages` : `${w.written} of ${w.total} pages written`}</span>
                </li>
              );
            })}
          </ul>
        </Box>
      )}
      {chapters.length > 0 && (
        <Box title="Read the chapter" icon={BookOpen}>
          <ul>
            {chapters.map((c) => (
              <li key={c.id}>
                <Link to={chapterHref(c)}>{c.title}</Link>
                <span>{statusLabel(c)}</span>
              </li>
            ))}
          </ul>
        </Box>
      )}
      {gates.length > 0 && (
        <Box title="Test yourself" icon={ShieldCheck}>
          <ul>
            {gates.map((g) => (
              <li key={g.part}>
                <Link to={`/${course?.id}/gate/${g.part}`}>{g.title} gate</Link>
                <span>{g.passed ? 'Passed' : 'Know it already? Test out'}</span>
              </li>
            ))}
          </ul>
        </Box>
      )}
      {subject.docs?.length ? (
        <Box title="Official docs" icon={FlaskConical}>
          <ul className="sj-doclist">
            {subject.docs.map((d) => (
              <li key={d.href}>
                <DocLink doc={d} />
              </li>
            ))}
          </ul>
        </Box>
      ) : null}
      {used.length > 0 && (
        <Box title="Where you’ll use it" icon={Hammer}>
          <ul>
            {used.map((c) => {
              const st = stageOfChapter(c.id);
              const layer = LAYERS.find((l) => l.chapter === c.id);
              return (
                <li key={c.id}>
                  <Link to={chapterHref(c)}>{c.title}</Link>
                  <span>{[st && `Stage ${stageNum(st)} · ${st.name}`, layer && `layer ${pad(layer.n)}`].filter(Boolean).join(' · ')}</span>
                </li>
              );
            })}
          </ul>
        </Box>
      )}
    </aside>
  );
}

export function SubjectPage() {
  const { subjectId } = useParams();
  const subject = getSubject(subjectId);
  const progress = useProgress();
  useEffect(() => {
    if (subject) document.title = `${subject.name} · Fundamentals — Code Manual`;
  }, [subject]);
  if (!subject) return <NotFound />;
  const v = subjectView(subject, progress);
  const Icon = subject.icon;
  const prev = SUBJECTS[v.n - 2];
  const next = SUBJECTS[v.n];
  const after = STAGES[stageNum(stage) + 1];
  const first = v.topics.find((t) => t.ready);
  const pct = v.ready ? Math.round((v.done / v.ready) * 100) : 0;
  const go = v.next ?? first;

  return (
    <main className="sg sj" data-tone={subject.tone}>
      <div className="wrap">
        <nav className="sg-crumbs" aria-label="Breadcrumb">
          <Link to="/">Manual</Link>
          <ChevronRight size={13} />
          <Link to={stageHref(stage)}>
            Stage {stageNum(stage)} · {stage.name}
          </Link>
          <ChevronRight size={13} />
          <span>{subject.name}</span>
        </nav>

        <Strip current={subject} />

        <header className="sj-head">
          <span className="sj-ico" aria-hidden>
            <Icon size={26} strokeWidth={2.1} />
          </span>
          <div className="sj-head-t">
            <span className="eyebrow">
              Subject {pad(v.n)} of {SUBJECTS.length} · Fundamentals
            </span>
            <h1 className="page-title">{subject.name}</h1>
            <p className="sg-q">{subject.tagline}</p>
            <p className="page-lede">
              <strong>After this subject you can:</strong> {subject.canDo}
            </p>
            <div className="sj-status">
              <span className="sj-facts">
                {v.topics.length} topics{v.ready < v.topics.length ? ` · ${v.ready} ready, ${v.topics.length - v.ready} coming soon` : ''}
                {v.minutes > 0 && ` · about ${Math.round(v.minutes / 5) * 5} min of live diagrams`}
              </span>
              {v.ready > 0 && (
                <span className="sj-prog">
                  <span className="bar" aria-hidden>
                    <i style={{ width: `${pct}%` }} />
                  </span>
                  <span>
                    {v.done} of {v.ready} done
                  </span>
                </span>
              )}
            </div>
            {go && (
              <div className="page-actions">
                <Link to={go.href} className="btn btn--tone">
                  <Play size={15} /> {v.done === 0 ? 'Start with' : v.next ? 'Continue with' : 'Review'}: {go.title}
                </Link>
              </div>
            )}
          </div>
        </header>

        <ol className="sj-how" aria-label="How each topic works">
          <li>
            <span className="sj-how-n">1</span>
            <span>
              <strong>Learn</strong> Watch it move in a live diagram, step by step.
            </span>
          </li>
          <li>
            <span className="sj-how-n">2</span>
            <span>
              <strong>Notes</strong> Read the handwritten notes to keep it.
            </span>
          </li>
          <li>
            <span className="sj-how-n">3</span>
            <span>
              <strong>Docs</strong> Open the official docs when you build.
            </span>
          </li>
        </ol>

        <div className="sj-layout">
          <div className="sj-main">
            {v.sections.map((sec) => (
              <section key={sec.part} className="sj-sec" aria-labelledby={`sec-${sec.part}`}>
                {v.sections.length > 1 && (
                  <header className="sj-sec-head">
                    <h2 id={`sec-${sec.part}`}>{sec.title}</h2>
                    <span>{sec.topics.length} topics</span>
                  </header>
                )}
                {v.sections.length === 1 && (
                  <h2 id={`sec-${sec.part}`} className="sr-only">
                    Topics
                  </h2>
                )}
                <ol className="sj-topics">
                  {sec.topics.map((t) => (
                    <TopicRow key={t.id} t={t} />
                  ))}
                </ol>
              </section>
            ))}
          </div>
          <Aside subject={subject} gates={v.gates} />
        </div>

        <nav className="sg-pager" aria-label="Subjects">
          {prev ? (
            <Link to={subjectHref(prev)} className="sg-pager-a card">
              <ArrowLeft size={16} />
              <span>
                <em>Subject {pad(v.n - 1)}</em>
                {prev.name}
              </span>
            </Link>
          ) : (
            <Link to={stageHref(stage)} className="sg-pager-a card">
              <ArrowLeft size={16} />
              <span>
                <em>Back to</em>
                All subjects
              </span>
            </Link>
          )}
          {next ? (
            <Link to={subjectHref(next)} className="sg-pager-a sg-pager-a--next card">
              <span>
                <em>Next · Subject {pad(v.n + 1)}</em>
                {next.name}
              </span>
              <ArrowRight size={16} />
            </Link>
          ) : (
            after && (
              <Link to={stageHref(after)} className="sg-pager-a sg-pager-a--next card">
                <span>
                  <em>Next · Stage {stageNum(after)}</em>
                  {after.name}: put it to work
                </span>
                <ArrowRight size={16} />
              </Link>
            )
          )}
        </nav>
      </div>
    </main>
  );
}
