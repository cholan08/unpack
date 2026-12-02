/**
 * Where the page is scrolled, for every visit.
 *
 *  - Following a link (push / replace to a new page) starts at the top, or lands on the #anchor —
 *    waiting a few frames for it if the page renders it a moment later.
 *  - Back / Forward (pop) returns to exactly where the reader left that page. Pages that load in
 *    chunks start short, so the position is re-applied frame by frame until the page is tall enough
 *    (or ~2 s pass, or the reader scrolls on their own).
 *  - A reload keeps the position too: it is kept per history entry in sessionStorage.
 */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

type Spot = { p: string; y: number };

const STORE = 'unpacked:scroll';
const KEEP = 150; // history entries remembered (oldest dropped first)

const spots: Record<string, Spot> = (() => {
  try {
    return JSON.parse(sessionStorage.getItem(STORE) || '{}') as Record<string, Spot>;
  } catch {
    return {};
  }
})();

function persist() {
  try {
    const keys = Object.keys(spots);
    for (const k of keys.slice(0, Math.max(0, keys.length - KEEP))) delete spots[k];
    sessionStorage.setItem(STORE, JSON.stringify(spots));
  } catch {
    /* positions just won't survive a reload */
  }
}

// The router decides where a page is scrolled, not the browser (it would restore too early).
if (typeof history !== 'undefined' && 'scrollRestoration' in history) history.scrollRestoration = 'manual';

/** Scroll to the element a #hash names, retrying for a few frames until the page renders it. */
function seek(hash: string, until: () => boolean) {
  let tries = 0;
  let raf = 0;
  const step = () => {
    if (!until()) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (el) el.scrollIntoView({ block: 'start' });
    else if (tries++ < 40) raf = requestAnimationFrame(step);
  };
  step();
  return () => cancelAnimationFrame(raf);
}

/** Return to `y`, retrying while the page is still too short to scroll that far. */
function restore(y: number, until: () => boolean) {
  const t0 = performance.now();
  let raf = 0;
  const step = () => {
    if (!until()) return;
    window.scrollTo(0, y);
    if (Math.abs(window.scrollY - y) > 1 && performance.now() - t0 < 2000) raf = requestAnimationFrame(step);
  };
  step();
  return () => cancelAnimationFrame(raf);
}

export function ScrollMemory() {
  const { pathname, search, hash, key } = useLocation();
  const nav = useNavigationType();
  const where = pathname + search;
  const prev = useRef<{ pathname: string; hash: string } | null>(null);

  // Remember this entry's position as the reader scrolls; write it down when leaving the page.
  useEffect(() => {
    const onScroll = () => {
      spots[key] = { p: where, y: Math.round(window.scrollY) };
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persist);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persist);
      persist();
    };
  }, [key, where]);

  // Arriving on an entry: back where it was (Back / Forward / reload), or the top of a new page.
  useEffect(() => {
    const before = prev.current;
    prev.current = { pathname, hash };

    // Stop restoring the moment the reader takes over.
    let live = true;
    const stop = () => {
      live = false;
    };
    const opts = { passive: true, capture: true } as const;
    const events = ['wheel', 'touchstart', 'keydown', 'mousedown'] as const;
    events.forEach((e) => window.addEventListener(e, stop, opts));
    const until = () => live;
    const done = (cancel?: () => void) => () => {
      cancel?.();
      events.forEach((e) => window.removeEventListener(e, stop, opts));
    };

    const spot = spots[key];
    if (nav === 'POP' && spot && spot.p === where) return done(restore(spot.y, until));
    const moved = !before || before.pathname !== pathname || before.hash !== hash;
    if (hash && (moved || nav === 'POP')) return done(seek(hash, until));
    // A new page starts at the top, and so does an entry with no position on record. A change of
    // ?query on the same page (a tab, a filter, a Playground example) doesn't move it.
    if (before && (before.pathname !== pathname || nav === 'POP')) window.scrollTo(0, 0);
    return done();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
}
