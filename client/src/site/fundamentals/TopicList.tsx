/**
 * A list of topics, each learned for understanding — the one list every page uses: a Fundamentals subject,
 * a layer of stages 2–5, and the Plan stage.
 *
 *   number · title · the idea → the concepts inside it → Learn (live diagram) · Read (the chapter) ·
 *   Open (a tool) · Notes (handwritten) · Docs (official)
 *
 * A topic with nothing to open yet says "Soon" instead of hiding (no empty rooms).
 */
import { useState } from 'react';
import { Link } from 'react-router';
import { BookOpen, BookText, Check, ChevronDown, ExternalLink, NotebookPen, Play, Wrench } from 'lucide-react';
import type { Doc } from '@/content/fundamentals';
import type { TopicView } from './model';
import './fundamentals.css';

const pad = (n: number) => String(n).padStart(2, '0');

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

function meta(t: TopicView) {
  if (t.ready) return t.lessonTitle ? `Live diagram in “${t.lessonTitle}”` : `${t.minutes} min live diagram`;
  if (t.chapter) return `Chapter: ${t.chapter.title}`;
  if (t.tool) return 'Do it in the tool';
  return 'Live diagram coming soon';
}

export function TopicRow({ t }: { t: TopicView }) {
  const [open, setOpen] = useState(false);
  const notes = t.notes.filter((n) => n.written);
  const id = `topic-${t.id}`;
  const nothing = !t.ready && !t.chapter && !t.tool;
  return (
    <li className="sj-topic pb pb--sm" id={id} data-ready={!nothing || undefined} data-done={t.done || undefined}>
      <div className="sj-topic-row">
        <span className="sj-topic-n" aria-hidden>
          {t.done ? <Check size={15} strokeWidth={3} /> : pad(t.n)}
        </span>
        <span className="sj-topic-t">
          <span className="sj-topic-title">{t.title}</span>
          {t.summary && <span className="sj-topic-sum">{t.summary}</span>}
        </span>
      </div>
      {t.concepts.length > 0 && (
        <ul className="sj-concepts" aria-label={`Concepts in ${t.title}`}>
          {t.concepts.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
      )}
      <div className="sj-topic-foot">
        <span className="sj-topic-meta">
          {t.done ? 'Done · ' : ''}
          {meta(t)}
        </span>
        <span className="sj-acts">
          {t.ready && (
            <Link to={t.href} className="btn btn--sm btn--tone sj-act" aria-label={`Learn: ${t.title}`}>
              <Play size={13} aria-hidden /> Learn
            </Link>
          )}
          {t.chapter && (
            <Link to={t.chapter.href} className={`btn btn--sm sj-act${t.ready ? '' : ' btn--tone'}`} aria-label={`Read the chapter: ${t.chapter.title}`}>
              <BookText size={13} aria-hidden /> Read
            </Link>
          )}
          {t.tool && (
            <Link to={t.tool.href} className="btn btn--sm btn--tone sj-act">
              <Wrench size={13} aria-hidden /> {t.tool.title}
            </Link>
          )}
          {nothing && (
            <span className="btn btn--sm sj-act" aria-disabled="true">
              <Play size={13} aria-hidden /> Soon
            </span>
          )}
          {notes.length ? (
            <Link to={notes[0].href} className="btn btn--sm sj-act" aria-label={`Handwritten notes: ${t.title}`}>
              <NotebookPen size={13} aria-hidden /> Notes
            </Link>
          ) : (
            t.notes.length > 0 && (
              <span className="btn btn--sm sj-act" aria-disabled="true" title="Handwritten notes are coming">
                <NotebookPen size={13} aria-hidden /> Notes
              </span>
            )
          )}
          {t.docs.length > 0 && (
            <button type="button" className="btn btn--sm sj-act" aria-expanded={open} aria-controls={`${id}-docs`} onClick={() => setOpen(!open)}>
              <BookOpen size={13} aria-hidden /> Docs <ChevronDown size={13} className="sj-chev" aria-hidden />
            </button>
          )}
        </span>
      </div>
      {open && (
        <div className="sj-docs" id={`${id}-docs`}>
          <span className="sj-docs-h">Docs for {t.title}</span>
          <ul>
            {t.docs.map((d) => (
              <li key={d.href + d.title}>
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

export function TopicList({ topics, label = 'Topics' }: { topics: TopicView[]; label?: string }) {
  return (
    <ol className="sj-topics" aria-label={label}>
      {topics.map((t) => (
        <TopicRow key={t.id} t={t} />
      ))}
    </ol>
  );
}
