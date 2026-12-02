/**
 * /playground — write HTML, CSS, JavaScript, React, an Express server or TypeScript, and run it here.
 *
 *   examples (content/playground.ts) │ the editor (files as tabs, Run, Check my work) │ the result:
 *                                    │                                               │ preview · console · server
 *
 * Code runs in a sandboxed iframe (compile.ts builds it; runtime/bridge.js talks back). The frame has
 * no access to this page, its storage or its cookies. Drafts are saved per example in this browser.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import {
  BookOpen,
  Check,
  CircleAlert,
  Eye,
  FlaskConical,
  ListChecks,
  Play,
  RotateCcw,
  Send,
  Server,
  Terminal,
  Trash2,
  X,
} from 'lucide-react';
import { EXAMPLES, RUNTIMES, getExample, getRuntime, type Example, type Request, type RuntimeId } from '@/content/playground';
import { saved, isRecord } from '@/lib/saved';
import { resolveRef } from '../stageItems';
import { CodeArea } from './CodeArea';
import { build, mapLine, type CompileError, type ScriptMap } from './compile';
import '@/engine/stage.css';
import './playground.css';

/* ---------------- saved: drafts and solved exercises ---------------- */

interface Saved {
  last?: string;
  drafts: Record<string, Record<string, string>>;
  solved: string[];
}
const isSaved = (v: unknown): v is Saved => isRecord(v) && isRecord(v.drafts) && Array.isArray(v.solved);
const store = saved<Saved>('unpacked:playground:v1', { drafts: {}, solved: [] }, isSaved);

/** Set while a run is starting; cleared when the frame says its scripts finished. Still set on load = the last run froze. */
const RUNNING_KEY = 'unpacked:playground:running';

/* ---------------- what the frame tells us ---------------- */

interface LogLine {
  n: number;
  level: 'log' | 'info' | 'warn' | 'error' | 'system';
  text: string;
  where?: string;
}
interface Exchange {
  n: number;
  req: Request;
  res?: { status?: number; headers?: Record<string, string>; text?: string; json?: unknown; timeout?: boolean; error?: string };
  ms?: number;
}
type CheckResult = { label: string; pass: boolean; message?: string };

const pretty = (r: NonNullable<Exchange['res']>) => {
  if (r.json !== undefined) return JSON.stringify(r.json, null, 2);
  return r.text ?? '';
};

const statusTone = (s?: number) => (!s ? 'danger' : s < 300 ? 'ok' : s < 400 ? 'net' : s < 500 ? 'warn' : 'danger');

function parseHeaders(text: string): Record<string, string> | undefined {
  const out: Record<string, string> = {};
  for (const line of text.split('\n')) {
    const i = line.indexOf(':');
    if (i > 0) out[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return Object.keys(out).length ? out : undefined;
}

/* ---------------- the page ---------------- */

export function PlaygroundPage() {
  const [params, setParams] = useSearchParams();
  const data = store.use();
  const example: Example = getExample(params.get('ex')) ?? getExample(data.last) ?? EXAMPLES[0];
  const runtime = getRuntime(example.runtime);
  const files = data.drafts[example.id] ?? example.files;
  const [tab, setTab] = useState(runtime.files[0].name);
  const [filter, setFilter] = useState<RuntimeId | 'all'>('all');

  const frameRef = useRef<HTMLIFrameElement>(null);
  const runRef = useRef({ id: '', scripts: [] as ScriptMap[], started: 0 });
  const [doc, setDoc] = useState<{ id: string; html: string } | null>(null);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [out, setOut] = useState<'preview' | 'console' | 'server' | 'checks'>(runtime.output);
  const [listening, setListening] = useState<number | null>(null);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [checks, setChecks] = useState<CheckResult[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [froze, setFroze] = useState(() => {
    try {
      return !!sessionStorage.getItem(RUNNING_KEY);
    } catch {
      return false;
    }
  });
  const pendingChecks = useRef(false);
  const counter = useRef(0);
  const reqWaiters = useRef(new Map<number, (r: NonNullable<Exchange['res']>) => void>());

  useEffect(() => {
    document.title = `${example.title} · Playground — Code Manual`;
  }, [example.title]);

  // a new example: first file, its natural output, a clean result
  useEffect(() => {
    setTab(runtime.files[0].name);
    setOut(runtime.output);
    setChecks(null);
    setExchanges([]);
    if (data.last !== example.id) store.set({ ...store.get(), last: example.id });
  }, [example.id]);

  const log = useCallback((level: LogLine['level'], text: string, where?: string) => {
    setLogs((l) => [...l.slice(-499), { n: ++counter.current, level, text, where }]);
  }, []);

  const run = useCallback(
    (forChecks = false) => {
      const id = Math.random().toString(36).slice(2);
      setLogs([]);
      setListening(null);
      if (forChecks) setChecks(null);
      pendingChecks.current = forChecks;
      try {
        const built = build(example.runtime, files, id, window.location.origin);
        runRef.current = { id, scripts: built.scripts, started: performance.now() };
        try {
          sessionStorage.setItem(RUNNING_KEY, id);
        } catch {
          /* storage off: no freeze protection */
        }
        setFroze(false);
        setDoc({ id, html: built.html });
      } catch (e) {
        const err = e as CompileError;
        runRef.current = { id, scripts: [], started: 0 };
        setDoc(null);
        setLogs([{ n: ++counter.current, level: 'error', text: `SyntaxError: ${err.message}`, where: err.line ? `${err.file}:${err.line}` : err.file }]);
        setOut('console');
        if (forChecks) {
          setChecking(false);
          setChecks([{ label: 'Your code runs', pass: false, message: 'Fix the syntax error first.' }]);
        }
      }
    },
    [example.runtime, files],
  );

  // run once when an example opens — unless the last run froze the page
  useEffect(() => {
    if (froze) return;
    const t = setTimeout(() => run(), 60);
    return () => clearTimeout(t);
  }, [example.id]);

  // messages from the frame
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      const m = e.data;
      if (!m || m.__cm !== runRef.current.id || e.source !== frameRef.current?.contentWindow) return;
      switch (m.type) {
        case 'console':
          log(m.level, m.text);
          break;
        case 'clear':
          setLogs([]);
          break;
        case 'error': {
          const at = mapLine(runRef.current.scripts, m.line);
          log('error', m.text, at ? `${at.file}:${at.line}` : undefined);
          break;
        }
        case 'ran':
          try {
            sessionStorage.removeItem(RUNNING_KEY);
          } catch {
            /* fine */
          }
          if (pendingChecks.current && example.checks) {
            pendingChecks.current = false;
            // React draws on the next frame: give it a moment before checking
            setTimeout(() => frameRef.current?.contentWindow?.postMessage({ __cm: runRef.current.id, type: 'checks', checks: example.checks }, '*'), 120);
          }
          break;
        case 'listening':
          setListening(m.port);
          break;
        case 'response':
          reqWaiters.current.get(m.id)?.(m.response);
          reqWaiters.current.delete(m.id);
          break;
        case 'checks': {
          const results: CheckResult[] = m.results;
          setChecks(results);
          setChecking(false);
          setOut('checks');
          if (results.length && results.every((r) => r.pass)) {
            const s = store.get();
            if (!s.solved.includes(example.id)) store.set({ ...s, solved: [...s.solved, example.id] });
          }
          break;
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [log, example.checks, example.id]);

  const setFile = (name: string, value: string) => {
    const s = store.get();
    store.set({ ...s, drafts: { ...s.drafts, [example.id]: { ...files, [name]: value } } });
  };
  const reset = () => {
    const s = store.get();
    const drafts = { ...s.drafts };
    delete drafts[example.id];
    store.set({ ...s, drafts });
    setChecks(null);
  };
  const changed = !!data.drafts[example.id] && Object.keys(example.files).some((k) => data.drafts[example.id][k] !== example.files[k]);

  const checkWork = () => {
    setChecking(true);
    run(true);
  };

  const send = (req: Request) => {
    const n = ++counter.current;
    const started = performance.now();
    setExchanges((x) => [{ n, req }, ...x].slice(0, 30));
    setOut('server');
    const win = frameRef.current?.contentWindow;
    const done = (res: NonNullable<Exchange['res']>) =>
      setExchanges((x) => x.map((ex) => (ex.n === n ? { ...ex, res, ms: Math.round(performance.now() - started) } : ex)));
    if (!win || !doc) return done({ error: 'The server isn’t running. Press Run first.' });
    reqWaiters.current.set(n, done);
    win.postMessage({ __cm: runRef.current.id, type: 'request', id: n, method: req.method, path: req.path, body: req.body, headers: req.headers }, '*');
    setTimeout(() => {
      if (reqWaiters.current.has(n)) {
        reqWaiters.current.delete(n);
        done({ error: 'No answer from the frame. Press Run to restart the server.' });
      }
    }, 4500);
  };

  const pick = (id: string) => setParams({ ex: id }, { replace: false });
  const shown = EXAMPLES.filter((e) => filter === 'all' || e.runtime === filter);
  const errors = logs.filter((l) => l.level === 'error').length;
  const outputs: { id: typeof out; label: string; icon: typeof Eye; count?: number }[] = [
    ...(runtime.output === 'preview' ? [{ id: 'preview' as const, label: 'Preview', icon: Eye }] : []),
    ...(runtime.output === 'server' ? [{ id: 'server' as const, label: 'Requests', icon: Server }] : []),
    { id: 'console', label: runtime.output === 'server' ? 'Server log' : 'Console', icon: Terminal, count: errors || undefined },
    ...(example.checks ? [{ id: 'checks' as const, label: 'Checks', icon: ListChecks }] : []),
  ];

  return (
    <main className="pg">
      <div className="wrap pg-wrap">
        <header className="pg-head">
          <span className="eyebrow">
            <FlaskConical size={14} /> Tool · Practise
          </span>
          <h1 className="page-title">Playground</h1>
          <p className="page-lede">Write HTML, CSS, JavaScript, React or an Express server and run it right here. Change anything — you can always reset.</p>
        </header>

        <div className="pg-app">
          {/* ---------- the examples ---------- */}
          <nav className="pg-list" aria-label="Examples">
            <div className="pg-filter" role="group" aria-label="Show">
              <button className="pg-chip" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
                All
              </button>
              {RUNTIMES.map((r) => (
                <button key={r.id} className="pg-chip" data-tone={r.tone} aria-pressed={filter === r.id} onClick={() => setFilter(r.id)}>
                  {r.name}
                </button>
              ))}
            </div>
            <ul>
              {shown.map((e) => {
                const r = getRuntime(e.runtime);
                return (
                  <li key={e.id}>
                    <button className="pg-ex" data-tone={r.tone} aria-current={e.id === example.id ? 'true' : undefined} onClick={() => pick(e.id)}>
                      <span className="pg-ex-rt">{r.name}</span>
                      <span className="pg-ex-t">{e.title}</span>
                      {e.kind === 'exercise' && (
                        <span className="pg-ex-badge" data-solved={data.solved.includes(e.id) || undefined}>
                          {data.solved.includes(e.id) ? (
                            <>
                              <Check size={11} strokeWidth={3} /> Solved
                            </>
                          ) : (
                            'Exercise'
                          )}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
          <label className="pg-pick">
            <span className="sr-only">Example</span>
            <select value={example.id} onChange={(e) => pick(e.target.value)}>
              {RUNTIMES.map((r) => (
                <optgroup key={r.id} label={r.name}>
                  {EXAMPLES.filter((e) => e.runtime === r.id).map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                      {e.kind === 'exercise' ? (data.solved.includes(e.id) ? ' ✓' : ' · exercise') : ''}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>

          {/* ---------- the editor ---------- */}
          <section className="pg-edit" aria-label="Code" data-tone={runtime.tone}>
            <div className="pg-brief">
              <h2>{example.title}</h2>
              <p>{example.summary}</p>
              {example.task && (
                <p className="pg-task">
                  <strong>Your task:</strong> {example.task}
                </p>
              )}
              {example.tryThis && (
                <ul className="pg-try" aria-label="Try this">
                  {example.tryThis.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              )}
              {runtime.note && <p className="pg-note">{runtime.note}</p>}
              {example.learn && example.learn.length > 0 && (
                <p className="pg-learn">
                  <BookOpen size={13} aria-hidden /> Learn it:{' '}
                  {example.learn
                    .map(resolveRef)
                    .filter((x) => !!x)
                    .map((it, i) => (
                      <span key={it!.key}>
                        {i > 0 && ' · '}
                        <Link to={it!.href}>{it!.title}</Link>
                      </span>
                    ))}
                </p>
              )}
            </div>

            <div className="pg-bar">
              <div className="pg-tabs" role="tablist" aria-label="Files">
                {runtime.files.map((f) => (
                  <button key={f.name} role="tab" aria-selected={tab === f.name} className="pg-tab" onClick={() => setTab(f.name)}>
                    {f.name}
                  </button>
                ))}
              </div>
              <div className="pg-actions">
                {changed && (
                  <button className="btn btn--ghost btn--sm" onClick={reset} title="Put the starting code back">
                    <RotateCcw size={14} /> Reset
                  </button>
                )}
                {example.checks && (
                  <button className="btn btn--sm" onClick={checkWork} disabled={checking}>
                    <ListChecks size={14} /> {checking ? 'Checking…' : 'Check my work'}
                  </button>
                )}
                <button className="btn btn--primary btn--sm" onClick={() => run()}>
                  <Play size={14} /> Run
                </button>
              </div>
            </div>
            {runtime.files
              .filter((f) => f.name === tab)
              .map((f) => (
                <CodeArea key={`${example.id}/${f.name}`} value={files[f.name] ?? ''} onChange={(v) => setFile(f.name, v)} lang={f.lang} label={`${f.name} — code`} onRun={() => run()} />
              ))}
            <p className="pg-keys" id="ca-keys">
              <kbd>Ctrl</kbd>+<kbd>Enter</kbd> runs · <kbd>Tab</kbd> indents · <kbd>Esc</kbd> then <kbd>Tab</kbd> leaves the editor
            </p>
          </section>

          {/* ---------- the result ---------- */}
          <section className="pg-out" aria-label="Result">
            <div className="pg-bar">
              <div className="pg-tabs" role="tablist" aria-label="Result">
                {outputs.map((o) => (
                  <button key={o.id} role="tab" aria-selected={out === o.id} className="pg-tab" onClick={() => setOut(o.id)}>
                    <o.icon size={13} /> {o.label}
                    {o.count ? <span className="pg-count">{o.count}</span> : null}
                  </button>
                ))}
              </div>
              {out === 'console' && logs.length > 0 && (
                <button className="btn btn--ghost btn--sm" onClick={() => setLogs([])}>
                  <Trash2 size={13} /> Clear
                </button>
              )}
            </div>

            {froze && (
              <p className="pg-froze" role="status">
                <CircleAlert size={15} /> Your last run didn’t finish — it may have had a loop that never stops. Check the code, then press Run.
              </p>
            )}

            {/* the frame is always there (the server lives in it); only the preview shows it */}
            <div className="pg-frame" hidden={out !== 'preview'}>
              {doc && (
                <iframe
                  key={doc.id}
                  ref={frameRef}
                  title="Result of your code"
                  sandbox="allow-scripts allow-modals allow-forms"
                  srcDoc={doc.html}
                />
              )}
            </div>

            {out === 'console' && <Console logs={logs} />}
            {out === 'server' && <Requests example={example} listening={listening} exchanges={exchanges} onSend={send} />}
            {out === 'checks' && <Checks results={checks} checking={checking} onCheck={checkWork} />}
          </section>
        </div>
      </div>
    </main>
  );
}

/* ---------------- result panels ---------------- */

function Console({ logs }: { logs: LogLine[] }) {
  const end = useRef<HTMLDivElement>(null);
  // braces on purpose: scrollIntoView may return a promise, and an effect must return nothing or a cleanup
  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [logs.length]);
  if (!logs.length) return <p className="pg-empty">Nothing printed yet. Use console.log(…) and press Run.</p>;
  return (
    <div className="pg-console" role="log" aria-live="polite">
      {logs.map((l) => (
        <div key={l.n} className="pg-log" data-level={l.level}>
          {l.level === 'error' ? <X size={12} aria-label="error" /> : l.level === 'warn' ? <CircleAlert size={12} aria-label="warning" /> : <span aria-hidden>›</span>}
          <pre>{l.text}</pre>
          {l.where && <span className="pg-where">{l.where}</span>}
        </div>
      ))}
      <div ref={end} />
    </div>
  );
}

function Requests({
  example,
  listening,
  exchanges,
  onSend,
}: {
  example: Example;
  listening: number | null;
  exchanges: Exchange[];
  onSend: (r: Request) => void;
}) {
  const [method, setMethod] = useState('GET');
  const [path, setPath] = useState(example.requests?.[0]?.path ?? '/');
  const [body, setBody] = useState('');
  const [headers, setHeaders] = useState('');
  useEffect(() => {
    setPath(example.requests?.[0]?.path ?? '/');
    setMethod('GET');
    setBody('');
    setHeaders('');
  }, [example.id, example.requests]);
  const hasBody = !['GET', 'DELETE', 'HEAD'].includes(method);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSend({ method, path: path.startsWith('/') ? path : `/${path}`, body: hasBody && body.trim() ? body : undefined, headers: parseHeaders(headers) });
  };
  return (
    <div className="pg-server">
      <p className="pg-listen" data-on={listening !== null || undefined}>
        <span className="pg-dot" aria-hidden /> {listening !== null ? `Listening on port ${listening}` : 'Not listening — press Run (and call app.listen)'}
      </p>
      {example.requests && example.requests.length > 0 && (
        <div className="pg-quick" aria-label="Try these requests">
          {example.requests.map((r, i) => (
            <button key={i} className="pg-quick-a" onClick={() => onSend(r)}>
              <b>{r.method}</b> {r.path}
              {r.headers ? ' + header' : ''}
              {r.body ? ` ${r.body.replace(/\s+/g, ' ').slice(0, 24)}` : ''}
            </button>
          ))}
        </div>
      )}
      <form className="pg-req" onSubmit={submit}>
        <div className="pg-req-line">
          <label className="sr-only" htmlFor="pg-method">
            Method
          </label>
          <select id="pg-method" value={method} onChange={(e) => setMethod(e.target.value)}>
            {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
          <label className="sr-only" htmlFor="pg-path">
            Path
          </label>
          <input id="pg-path" value={path} onChange={(e) => setPath(e.target.value)} spellCheck={false} />
          <button className="btn btn--primary btn--sm">
            <Send size={13} /> Send
          </button>
        </div>
        <details className="pg-req-more">
          <summary>Headers{hasBody ? ' and body' : ''}</summary>
          <label>
            Headers <span>one per line — x-api-key: secret</span>
            <textarea value={headers} onChange={(e) => setHeaders(e.target.value)} rows={2} spellCheck={false} />
          </label>
          {hasBody && (
            <label>
              Body <span>JSON, sent with Content-Type: application/json</span>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={3} spellCheck={false} placeholder='{ "title": "Ship it" }' />
            </label>
          )}
        </details>
      </form>
      <ol className="pg-exchanges" aria-live="polite">
        {exchanges.map((x) => (
          <li key={x.n} className="pg-x">
            <div className="pg-x-head">
              <b>{x.req.method}</b> <code>{x.req.path}</code>
              {x.res && !x.res.error && !x.res.timeout && (
                <span className="pg-status" data-tone={statusTone(x.res.status)}>
                  {x.res.status}
                </span>
              )}
              {x.ms !== undefined && <span className="pg-ms">{x.ms} ms</span>}
            </div>
            {!x.res ? (
              <p className="pg-x-wait">Waiting…</p>
            ) : x.res.error ? (
              <p className="pg-x-err">{x.res.error}</p>
            ) : x.res.timeout ? (
              <p className="pg-x-err">No answer after 3 seconds. Does every path through your handler end with res.send(), res.json() or next()?</p>
            ) : (
              <>
                {x.res.headers?.['content-type'] && <p className="pg-x-type">{x.res.headers['content-type']}</p>}
                <pre className="pg-x-body">{pretty(x.res) || '(empty body)'}</pre>
              </>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Checks({ results, checking, onCheck }: { results: CheckResult[] | null; checking: boolean; onCheck: () => void }) {
  if (checking) return <p className="pg-empty">Running your code and checking it…</p>;
  if (!results)
    return (
      <div className="pg-empty">
        <p>When you think it works, check it.</p>
        <button className="btn btn--sm" onClick={onCheck}>
          <ListChecks size={14} /> Check my work
        </button>
      </div>
    );
  const all = results.length > 0 && results.every((r) => r.pass);
  return (
    <div className="pg-checks">
      <p className="pg-verdict" data-pass={all || undefined} role="status">
        {all ? 'All checks pass. Nicely done.' : `${results.filter((r) => r.pass).length} of ${results.length} checks pass.`}
      </p>
      <ul>
        {results.map((r) => (
          <li key={r.label} data-pass={r.pass || undefined}>
            {r.pass ? <Check size={14} strokeWidth={3} aria-label="pass" /> : <X size={14} strokeWidth={3} aria-label="fail" />}
            <span>
              {r.label}
              {r.message && <em>{r.message}</em>}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
