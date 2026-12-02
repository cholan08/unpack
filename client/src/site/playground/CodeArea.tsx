/**
 * The Playground's editor: a plain <textarea> with the same code drawn, highlighted, underneath it.
 * Both grow to fit the code and scroll together inside one box, so the caret and the colours line up.
 *
 * Keys: Tab indents (Shift+Tab outdents); Enter keeps the line's indent; Ctrl/⌘+Enter runs.
 * Esc, then Tab, moves focus out of the editor — the textarea never traps the keyboard.
 */
import { memo, useRef, type KeyboardEvent } from 'react';
import { Highlight, Prism } from 'prism-react-renderer';
import '@/lib/highlight'; // registers the extra grammars on Prism

const theme = { plain: {}, styles: [] };

const Lines = memo(function Lines({ code, lang }: { code: string; lang: string }) {
  return (
    <Highlight prism={Prism} theme={theme} code={code} language={Prism.languages[lang] ? lang : 'plain'}>
      {({ tokens, getTokenProps }) => (
        <>
          {tokens.map((line, i) => (
            <div key={i} className="ca-line">
              {line.length === 1 && line[0].empty ? '​' : line.map((t, j) => <span key={j} {...getTokenProps({ token: t })} />)}
            </div>
          ))}
        </>
      )}
    </Highlight>
  );
});

/** Replace the selection with text, keeping the browser's undo history where it can. */
function insert(el: HTMLTextAreaElement, text: string, onChange: (v: string) => void) {
  el.focus();
  // execCommand is the only way to keep Ctrl+Z working in a textarea; fall back when it's gone
  const ok = typeof document.execCommand === 'function' && document.execCommand('insertText', false, text);
  if (!ok) {
    const { selectionStart: s, selectionEnd: e, value } = el;
    onChange(value.slice(0, s) + text + value.slice(e));
    requestAnimationFrame(() => (el.selectionStart = el.selectionEnd = s + text.length));
  }
}

export function CodeArea({
  value,
  onChange,
  lang,
  label,
  onRun,
}: {
  value: string;
  onChange: (v: string) => void;
  lang: string;
  label: string;
  onRun?: () => void;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const escaped = useRef(false);
  const lines = value.split('\n');
  const cols = Math.max(...lines.map((l) => l.length));

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun?.();
      return;
    }
    if (e.key === 'Escape') {
      escaped.current = true;
      return;
    }
    if (e.key === 'Tab') {
      if (escaped.current) {
        escaped.current = false;
        return; // let focus move on
      }
      e.preventDefault();
      const { selectionStart: s, selectionEnd: end, value: v } = el;
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      if (e.shiftKey) {
        const take = v.slice(lineStart, lineStart + 2).match(/^ {1,2}/)?.[0].length ?? 0;
        if (!take) return;
        el.setSelectionRange(lineStart, lineStart + take);
        insert(el, '', onChange);
        el.setSelectionRange(Math.max(lineStart, s - take), Math.max(lineStart, end - take));
        return;
      }
      if (s !== end && v.slice(s, end).includes('\n')) {
        // indent every selected line
        const block = v.slice(lineStart, end);
        el.setSelectionRange(lineStart, end);
        insert(el, block.replace(/^/gm, '  '), onChange);
        return;
      }
      insert(el, '  ', onChange);
      return;
    }
    escaped.current = false;
    if (e.key === 'Enter' && !e.shiftKey && !e.altKey) {
      const { selectionStart: s, value: v } = el;
      const lineStart = v.lastIndexOf('\n', s - 1) + 1;
      const line = v.slice(lineStart, s);
      let indent = line.match(/^\s*/)?.[0] ?? '';
      if (/[{([>]\s*$/.test(line) && !/<\/[^>]*>\s*$/.test(line) && !/\/>\s*$/.test(line)) indent += '  ';
      e.preventDefault();
      insert(el, '\n' + indent, onChange);
    }
  };

  return (
    <div className="ca" data-lang={lang}>
      <div className="ca-gutter" aria-hidden>
        {lines.map((_, i) => (
          <div key={i}>{i + 1}</div>
        ))}
      </div>
      <div className="ca-scroll">
        <div className="ca-sheet" style={{ minWidth: `calc(${cols + 2}ch + 28px)` }}>
          <pre className="ca-hl" aria-hidden>
            <Lines code={value} lang={lang} />
          </pre>
          <textarea
            ref={ref}
            className="ca-input"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            wrap="off"
            aria-label={label}
            aria-describedby="ca-keys"
            style={{ height: `calc(${lines.length} * var(--ca-lh) + 28px)` }}
          />
        </div>
      </div>
    </div>
  );
}
