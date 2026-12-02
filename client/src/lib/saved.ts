/**
 * A value kept in this browser (localStorage) that React components can read and watch.
 * Progress stays in the browser until accounts exist (docs/VISION.md §7 #6), so the tools save here.
 *
 *   const store = saved('unpacked:thing:v1', fallback, isThing);
 *   const value = store.use();          // in a component: re-renders when it changes
 *   store.set(next);                    // anywhere
 *
 * `valid` guards against an old or hand-edited save: anything that fails it falls back.
 */
import { useSyncExternalStore } from 'react';

export function saved<T>(key: string, fallback: T, valid: (v: unknown) => v is T) {
  let value: T = fallback;
  try {
    const raw = localStorage.getItem(key);
    const parsed: unknown = raw ? JSON.parse(raw) : undefined;
    if (valid(parsed)) value = parsed;
  } catch {
    /* nothing saved, or storage is off: start empty */
  }
  const subs = new Set<() => void>();
  const subscribe = (fn: () => void) => {
    subs.add(fn);
    return () => subs.delete(fn);
  };
  return {
    get: () => value,
    set(next: T) {
      value = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* kept for this visit only */
      }
      subs.forEach((fn) => fn());
    },
    use: () => useSyncExternalStore(subscribe, () => value),
  };
}

export const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
