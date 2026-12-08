/**
 * One subject of the Fundamentals (/fundamentals/<subject>): its topics, in order — nothing else.
 *
 *   breadcrumbs → the subject: name, what it is, progress, start/continue → the topics, each with
 *   what to understand, the concepts inside it, and Learn (live diagram) · Notes (handwritten) ·
 *   Docs (official) → previous / next subject.
 *
 * Nothing here is written by hand: content/fundamentals.ts and course.ts decide what appears.
 */
import { useEffect } from 'react';
import { Link, useParams } from 'react-router';
import { ArrowLeft, ArrowRight, ChevronRight, Play } from 'lucide-react';
import { SUBJECTS, getSubject, subjectHref } from '@/content/fundamentals';
import { STAGES, stageHref, stageNum } from '@/content/stages';
import { useProgress } from '@/lib/progress';
import { NotFound } from '../NotFound';
import { subjectView } from './model';
import { TopicList } from './TopicList';
import '../stage-page.css';
import './fundamentals.css';

const pad = (n: number) => String(n).padStart(2, '0');
const stage = STAGES.find((s) => s.subjects)!;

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
  const pct = v.ready ? Math.round((v.done / v.ready) * 100) : 0;
  // nothing done yet: start at topic 1; then continue at the next live diagram not done
  const go = v.done === 0 ? v.topics.find((t) => t.open) : (v.next ?? v.topics.find((t) => t.open));

  return (
    <main className="sg sj" data-tone={subject.tone}>
      <div className="wrap">
        <nav className="sg-crumbs" aria-label="Breadcrumb">
          <Link to="/">Manual</Link>
          <ChevronRight size={13} />
          <Link to={stageHref(stage)}>Fundamentals</Link>
          <ChevronRight size={13} />
          <span>{subject.name}</span>
        </nav>

        <header className="sj-head">
          <span className="sj-ico" aria-hidden>
            <Icon size={26} strokeWidth={2.1} />
          </span>
          <div className="sj-head-t">
            <span className="eyebrow">Fundamentals · subject {pad(v.n)}</span>
            <h1 className="page-title">{subject.name}</h1>
            <p className="sg-q">{subject.tagline}</p>
            <div className="sj-status">
              <span className="sj-facts">{v.topics.length} topics</span>
              {v.done > 0 && (
                <span className="sj-prog">
                  <span className="bar" aria-hidden>
                    <i style={{ width: `${pct}%` }} />
                  </span>
                  <span>
                    {v.done} of {v.ready} done
                  </span>
                </span>
              )}
              {go && (
                <Link to={go.open} className="btn btn--tone btn--sm">
                  <Play size={14} /> {v.done === 0 ? 'Start' : v.next ? 'Continue' : 'Review'}: {go.title}
                </Link>
              )}
            </div>
          </div>
        </header>

        <div className="sj-main">
          {v.sections.map((sec) => (
            <section key={sec.part} className="sj-sec" aria-labelledby={`sec-${sec.part}`}>
              {v.sections.length > 1 ? (
                <header className="sj-sec-head">
                  <h2 id={`sec-${sec.part}`}>{sec.title}</h2>
                  <span>{sec.topics.length} topics</span>
                </header>
              ) : (
                <h2 id={`sec-${sec.part}`} className="sr-only">
                  Topics
                </h2>
              )}
              <TopicList topics={sec.topics} label={sec.title} />
            </section>
          ))}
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
                <em>Next · subject {pad(v.n + 1)}</em>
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
