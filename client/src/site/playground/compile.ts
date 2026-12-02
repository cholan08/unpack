/**
 * Turns the learner's files into one HTML document for the Playground's sandboxed iframe.
 *
 *   1. compile: Sucrase strips JSX / TypeScript / import syntax. It keeps line numbers, so an error
 *      on line 7 of the frame is line 7 of the learner's file.
 *   2. guard loops: every `for`, `while` and `do` body gets a `__guard()` call, which throws when the
 *      page has been busy for two seconds — an infinite loop stops instead of freezing the tab.
 *   3. build the document: the bridge (console, errors, checks, the Express runtime) first, then the
 *      learner's code, each script tagged with the file it came from so errors map back to it.
 */
import { transform } from 'sucrase';
import type { RuntimeId } from '@/content/playground';
import bridgeSrc from './runtime/bridge.js?raw';
import expressSrc from './runtime/express.js?raw';

export interface CompileError {
  file: string;
  line?: number;
  column?: number;
  message: string;
}

/** Where each learner script starts in the frame document, for mapping error lines back. */
export interface ScriptMap {
  file: string;
  /** 1-based line of the frame document where the file's line 1 is. */
  start: number;
  lines: number;
}

export interface Built {
  html: string;
  scripts: ScriptMap[];
}

const TRANSFORMS: Record<string, ('jsx' | 'typescript' | 'imports')[]> = {
  js: [],
  web: [],
  react: ['jsx', 'imports'],
  express: ['imports'],
  ts: ['typescript', 'imports'],
};

/** Compile one file. Throws a CompileError with the learner's line and column. */
export function compile(code: string, runtime: RuntimeId, file: string): string {
  try {
    const out = transform(code, { transforms: TRANSFORMS[runtime] ?? [], production: true, jsxRuntime: 'classic' }).code;
    return guardLoops(out);
  } catch (e) {
    const err = e as Error & { loc?: { line: number; column: number } };
    const message = err.message.replace(/^Error transforming [^:]*: /, '').replace(/\s*\(\d+:\d+\)\s*$/, '');
    throw { file, line: err.loc?.line, column: err.loc ? err.loc.column + 1 : undefined, message } satisfies CompileError;
  }
}

/**
 * Put `__guard();` at the start of every braced loop body. A small scanner, not a parser: it skips
 * strings, template literals and comments, finds `for (…)` / `while (…)` / `do`, and inserts the call
 * right after the body's `{`. A loop without braces isn't guarded — the call stays on the same line,
 * so line numbers never move.
 */
export function guardLoops(src: string): string {
  let out = '';
  let i = 0;
  const n = src.length;
  /** Index just past the string/comment that starts at j, or j if none starts there. */
  const skip = (j: number): number => {
    const c = src[j];
    const d = src[j + 1];
    if (c === '/' && d === '/') {
      const e = src.indexOf('\n', j);
      return e === -1 ? n : e;
    }
    if (c === '/' && d === '*') {
      const e = src.indexOf('*/', j + 2);
      return e === -1 ? n : e + 2;
    }
    if (c === '"' || c === "'" || c === '`') {
      let k = j + 1;
      while (k < n && src[k] !== c) k += src[k] === '\\' ? 2 : 1;
      return k + 1;
    }
    return j;
  };
  const isWord = (ch: string | undefined) => !!ch && /[\w$]/.test(ch);
  while (i < n) {
    const s = skip(i);
    if (s !== i) {
      out += src.slice(i, s);
      i = s;
      continue;
    }
    const m = /^(for|while|do)\b/.exec(src.slice(i, i + 6));
    if (m && !isWord(src[i - 1]) && src[i - 1] !== '.') {
      let j = i + m[1].length;
      if (m[1] !== 'do') {
        // skip whitespace, then the (…) header with nested parentheses
        while (j < n && /\s/.test(src[j])) j++;
        if (src[j] === '(') {
          let depth = 0;
          while (j < n) {
            const t = skip(j);
            if (t !== j) {
              j = t;
              continue;
            }
            if (src[j] === '(') depth++;
            else if (src[j] === ')' && --depth === 0) {
              j++;
              break;
            }
            j++;
          }
        } else {
          out += src[i++];
          continue;
        }
      }
      let k = j;
      while (k < n && /[ \t]/.test(src[k])) k++;
      if (src[k] === '{') {
        out += src.slice(i, k + 1) + ' __guard();';
        i = k + 1;
        continue;
      }
      out += src.slice(i, j);
      i = j;
      continue;
    }
    out += src[i++];
  }
  return out;
}

const esc = (s: string) => s.replace(/<\/script/gi, '<\\/script');

/** Learner CSS goes in a <style>; `</style` inside it would end the tag early. */
const cssBlock = (css: string) => `<style>\n${css.replace(/<\/style/gi, '<\\/style')}\n</style>`;

const BASE_CSS = `html{color-scheme:light}body{margin:0;padding:16px;font:15px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif;color:#1f1d1a;background:#fff}`;

/**
 * Build the frame document. `runId` tags every message the frame sends, so replies from an
 * older run are ignored. `origin` is where /vendor/react*.js are served from.
 */
export function build(runtime: RuntimeId, files: Record<string, string>, runId: string, origin: string): Built {
  const lines: string[] = [];
  const scripts: ScriptMap[] = [];
  const push = (chunk: string) => lines.push(...chunk.split('\n'));
  const script = (file: string, code: string) => {
    // CommonJS globals for require/import output — only now, after any library scripts have loaded
    lines.push('<script>window.module={exports:{}};window.exports=window.module.exports;</script>');
    lines.push(`<script data-file="${file}">`);
    scripts.push({ file, start: lines.length + 1, lines: code.split('\n').length });
    push(esc(code));
    lines.push('</script>');
  };

  push(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`);
  push(`<style>${BASE_CSS}</style>`);
  push(`<script>window.__CM_RUN=${JSON.stringify(runId)};window.__CM_RUNTIME=${JSON.stringify(runtime)};</script>`);
  push(`<script>${esc(bridgeSrc)}</script>`);
  if (runtime === 'express') push(`<script>${esc(expressSrc)}</script>`);
  if (runtime === 'react') {
    push(`<script src="${origin}/vendor/react.js"></script>`);
    push(`<script src="${origin}/vendor/react-dom.js"></script>`);
  }
  if (files['style.css'] !== undefined) push(cssBlock(files['style.css']));
  push('</head><body>');

  if (runtime === 'web') {
    push(files['index.html'] ?? '');
    script('script.js', compile(files['script.js'] ?? '', runtime, 'script.js'));
  } else if (runtime === 'react') {
    push('<div id="root"></div>');
    script('App.jsx', compile(files['App.jsx'] ?? '', runtime, 'App.jsx'));
    push('<script>__cm.mountReact();</script>');
  } else {
    const file = runtime === 'express' ? 'server.js' : runtime === 'ts' ? 'main.ts' : 'main.js';
    script(file, compile(files[file] ?? '', runtime, file));
  }
  push('<script>__cm.ran();</script>');
  push('</body></html>');
  return { html: lines.join('\n'), scripts };
}

/** A frame error line → the learner's file and line. */
export function mapLine(scripts: ScriptMap[], line: number | undefined): { file: string; line: number } | undefined {
  if (!line) return undefined;
  const s = scripts.find((x) => line >= x.start && line < x.start + x.lines);
  return s ? { file: s.file, line: line - s.start + 1 } : undefined;
}
