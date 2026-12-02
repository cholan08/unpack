import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, ArrowRight, Check, KeyRound, ShieldCheck, StickyNote, X } from 'lucide-react';
import { COURSES } from '@/content/registry';
import { MAIN_PILLARS, type Pillar } from '@/content/pillars';
import { useProgress, useGates, useSettings, saveTutorKey, setNoAiMode } from '@/lib/progress';
import { PILLAR_ICON } from './AppShell';
import { LevelLadder, ChapterBins } from './doors/Levels';
import { ProgressReport } from './dashboard/ProgressReport';
import { topicGroups, topicStats } from './learner';
import { PageHead, fmtHours } from './ui';
import './dashboard.css';

/** A topic as bins: one square per lesson, filled as far as you've got (done = full). */
function TopicBins({ p }: { p: Pillar }) {
  const progress = useProgress();
  const groups = topicGroups(p.id);
  const s = topicStats(groups, progress);
  const items = groups.flatMap((g) => g.items.map((e) => ({ course: g.course, e })));
  const Icon = PILLAR_ICON[p.id];
  const started = items.filter((x) => {
    const st = progress.lessons[`${x.course.id}/${x.e.stub.id}`];
    return st && !st.done;
  }).length;
  return (
    <article className="card dash-bin" data-tone={p.tone}>
      <header className="dash-bin-head">
        <span className="dash-bin-icon">
          <Icon size={17} strokeWidth={2.2} />
        </span>
        <Link to={`/${p.id}`} className="dash-bin-name">
          {p.label}
        </Link>
        <span className="dash-bin-pct mono">{s.ready ? `${Math.round(s.pct * 100)}%` : 'soon'}</span>
      </header>
      {s.ready ? (
        <>
          <p className="dash-bin-line">
            <b>{s.done}</b>/{s.ready} done{started ? ` · ${started} in progress` : ''} · {fmtHours(s.minutes)}
          </p>
          <ol className="dash-bin-grid" aria-label={`${p.label} lessons`}>
            {items.map((x, i) => {
              const st = progress.lessons[`${x.course.id}/${x.e.stub.id}`];
              const state = !x.e.meta ? 'soon' : st?.done ? 'done' : st ? 'started' : 'new';
              const fill = state === 'done' ? 1 : state === 'started' && st?.total ? st.step / st.total : 0;
              const label = `${x.e.stub.title} — ${state === 'done' ? 'done' : state === 'started' ? `step ${st!.step}${st!.total ? ` of ${st!.total}` : ''}` : state === 'soon' ? 'coming soon' : 'not started'}`;
              return (
                <li key={x.e.stub.id} style={{ '--i': i, '--fill': fill } as React.CSSProperties}>
                  {x.e.meta ? (
                    <Link to={`/${x.course.id}/${x.e.stub.id}`} className="dash-bin-sq" data-state={state} title={label} aria-label={label} />
                  ) : (
                    <span className="dash-bin-sq" data-state={state} title={label} />
                  )}
                </li>
              );
            })}
          </ol>
          <div className="dash-bin-foot">
            {s.next?.e.meta && (
              <Link to={`/${s.next.course.id}/${s.next.e.stub.id}${s.resumeStep ? `?s=${s.resumeStep}` : ''}`}>
                <span>
                  {s.started ? 'Continue' : s.done ? 'Next' : 'Start'}: {s.next.e.meta.title}
                </span>
                <ArrowRight size={13} />
              </Link>
            )}
          </div>
        </>
      ) : (
        <p className="dash-bin-line dash-bin-soon">Lessons on the way.</p>
      )}
    </article>
  );
}

export function DashboardPage() {
  const course = COURSES[0];
  const gates = useGates();
  const settings = useSettings();
  const [keyInput, setKeyInput] = useState(settings.tutorKey ?? '');
  const [showKeyModal, setShowKeyModal] = useState(false);

  useEffect(() => {
    document.title = 'Dashboard — Code Manual';
  }, []);

  if (!course) return null;


  // Collect weak topics across all gate results
  const weakTopics: { id: string; partId: string; lessonId: string; step: number }[] = [];
  for (const [key, gate] of Object.entries(gates)) {
    if (gate.weakTopics) {
      const partId = key.split('/')[1];
      for (const [qid, teach] of Object.entries(gate.weakTopics)) {
        weakTopics.push({ id: qid, partId, ...teach });
      }
    }
  }

  function handleSaveKey(e: React.FormEvent) {
    e.preventDefault();
    saveTutorKey(keyInput.trim());
    setShowKeyModal(false);
  }

  return (
    <main className="wrap dash">
      <PageHead
        eyebrow="You"
        title="Dashboard"
        lede="Everything you've done so far, and what to do next. It all lives in this browser."
        actions={
          <>
            <Link className="btn" to="/handnote">
              <StickyNote size={15} /> My notes
            </Link>
            <button className="btn" onClick={() => setShowKeyModal(true)}>
              <KeyRound size={15} /> AI tutor
            </button>
          </>
        }
      />

      {/* the progress report: your level, the numbers that matter, and what to open next */}
      <ProgressReport course={course} />

      <LevelLadder />

      {/* progress counted by chapter — the Manual's way of counting */}
      <ChapterBins />

      {/* by topic: one bin per lesson */}
      <section className="dash-sec">
        <div className="sec-head">
          <h2>By topic</h2>
          <ul className="dash-bin-key" aria-label="Key">
            <li data-k="done">Done</li>
            <li data-k="started">In progress</li>
            <li data-k="new">Not started</li>
          </ul>
        </div>
        <div className="dash-bins">
          {MAIN_PILLARS.map((p) => (
            <TopicBins key={p.id} p={p} />
          ))}
        </div>
      </section>

      {/* weak topics */}
      {weakTopics.length > 0 && (
        <section className="dash-sec">
          <div className="sec-head">
            <h2>Worth another look</h2>
            <p>From questions you missed in a gate.</p>
          </div>
          <ul className="dash-weak-list">
            {weakTopics.slice(0, 6).map((wt) => {
              const l = course.lessons[wt.lessonId];
              return (
                <li key={wt.id}>
                  <Link to={`/${course.id}/${wt.lessonId}?s=${wt.step}`} className="dash-weak-item">
                    <AlertTriangle size={15} className="dash-weak-icon" />
                    <div>
                      <strong>{l?.title ?? wt.lessonId}</strong>
                      <span className="muted">Step {wt.step} explains it</span>
                    </div>
                    <ArrowRight size={15} style={{ marginLeft: 'auto' }} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* gates */}
      <section className="dash-sec" id="gates">
        <div className="sec-head">
          <h2>Part gates</h2>
          <p>Questions and a small coding task at the end of each part: proof you can do it, not just that you watched it.</p>
        </div>
        <ol className="card dash-gates">
          {course.parts.map((p) => {
            const g = gates[`${course.id}/${p.id}`];
            const state = g?.passed ? 'passed' : g?.skipped ? 'skipped' : g?.attempts ? 'tried' : 'open';
            return (
              <li key={p.id} data-tone={p.tone} data-state={state}>
                <span className="dash-gate-num mono">{p.num}</span>
                <span className="dash-gate-title">{p.title}</span>
                <span className="dash-gate-state">
                  {state === 'passed' ? (
                    <span className="badge badge--ok">
                      <Check size={11} strokeWidth={3} /> Passed
                    </span>
                  ) : state === 'skipped' ? (
                    <span className="badge badge--warn">Skipped</span>
                  ) : state === 'tried' ? (
                    <span className="badge">Not yet</span>
                  ) : (
                    <span className="badge">Not taken</span>
                  )}
                  {g?.attempts ? (
                    <span className="dash-gate-score mono">
                      best {Math.round(g.bestScore * 100)}% · {g.attempts}×
                    </span>
                  ) : null}
                </span>
                <Link to={`/${course.id}/gate/${p.id}`} className="btn btn--sm">
                  <ShieldCheck size={13} /> {state === 'passed' ? 'Retake' : 'Take gate'}
                </Link>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Key Settings Modal */}
      {showKeyModal && (
        <div className="modal-wrap" onClick={() => setShowKeyModal(false)}>
          <div className="modal" role="dialog" aria-modal="true" aria-label="AI tutor settings" onClick={(e) => e.stopPropagation()}>
            <div className="modal-head">
              <strong>AI tutor settings</strong>
              <button className="btn btn--ghost btn--icon" onClick={() => setShowKeyModal(false)} aria-label="Close">
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleSaveKey} className="dash-modal-form">
              <p className="muted" style={{ fontSize: '.875rem' }}>
                Provide your own API key to enable the Socratic AI tutor. Your key is stored strictly in your browser (localStorage) and is never logged or saved on our servers.
              </p>
              <label className="dash-input-group">
                <span>xAI (Grok) or Anthropic (Claude) API key</span>
                <input type="password" value={keyInput} onChange={(e) => setKeyInput(e.target.value)} placeholder="xai-... or sk-ant-..." className="dash-text-input" />
              </label>
              <label className="dash-checkbox-label">
                <input type="checkbox" checked={!!settings.noAiMode} onChange={(e) => setNoAiMode(e.target.checked)} />
                <span>No-AI Mode (disable tutor prompts for independent practice)</span>
              </label>
              <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
                <button type="button" className="btn btn--ghost" onClick={() => setShowKeyModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn--primary">
                  Save settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
