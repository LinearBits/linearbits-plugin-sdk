import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

export interface Player {
  index: number;
  total: number;
  isPlaying: boolean;
  next: () => void;
  prev: () => void;
  reset: () => void;
  togglePlay: () => void;
  goTo: (i: number) => void;
  /** Playback speed multiplier (1 = base). */
  speed: number;
  setSpeed: (s: number) => void;
  /** A–B repeat segment (inclusive). null when unset. */
  loopStart: number | null;
  loopEnd: number | null;
  setLoopStart: (i: number | null) => void;
  setLoopEnd: (i: number | null) => void;
  clearLoop: () => void;
  /** Frame indices that auto-pause playback when reached. */
  breakpoints: Set<number>;
  toggleBreakpoint: (i: number) => void;
  /** Frame index → annotation note (bookmarks). */
  bookmarks: Map<number, string>;
  setBookmark: (i: number, note: string) => void;
  removeBookmark: (i: number) => void;
  /** Play backwards toward frame 0 (#109). */
  reversed: boolean;
  toggleReverse: () => void;
}

const BASE_MS = 1100;
const MIN_MS = 80;
const MIN_SPEED = 0.25;
const MAX_SPEED = 4;

const EMPTY_BREAKPOINTS = new Set<number>();
const EMPTY_BOOKMARKS = new Map<number, string>();

function safeTotal(total: number): number {
  return Number.isFinite(total) ? Math.max(0, Math.round(total)) : 0;
}

function clampFrameIndex(i: number, total: number): number {
  const max = Math.max(0, total - 1);
  return Number.isFinite(i) ? Math.max(0, Math.min(Math.round(i), max)) : 0;
}

function clampSpeed(s: number): number {
  return Number.isFinite(s) ? Math.max(MIN_SPEED, Math.min(MAX_SPEED, s)) : 1;
}

/**
 * @param total Frame count.
 * @param sequenceKey Identity of the sequence being played, compared by reference.
 *   Two different sequences — another animation variant, another sample input —
 *   often share a frame count, and watching `total` alone leaves the scrubber and
 *   any breakpoints from the previous timeline in place. Pass the memoized frame
 *   array (or any value whose identity changes with the sequence) to reset then.
 */
export function usePlayer(total: number, sequenceKey?: unknown): Player {
  const frameTotal = safeTotal(total);
  const [index, setIndex] = useState(0);
  const [isPlaying, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [loopStart, setLoopStart] = useState<number | null>(null);
  const [loopEnd, setLoopEnd] = useState<number | null>(null);
  const [breakpoints, setBreakpoints] = useState<Set<number>>(EMPTY_BREAKPOINTS);
  const [bookmarks, setBookmarks] = useState<Map<number, string>>(EMPTY_BOOKMARKS);
  const [reversed, setReversed] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The playback tick and togglePlay read through this instead of closing over
  // state directly, so toggling a breakpoint/loop/direction mid-playback doesn't
  // reset the timer, and togglePlay keeps a stable identity like next/prev/goTo
  // — only total/speed (below) should restart the loop.
  const latest = useRef({ index, isPlaying, loopStart, loopEnd, breakpoints, reversed, frameTotal });
  latest.current = { index, isPlaying, loopStart, loopEnd, breakpoints, reversed, frameTotal };

  const clear = useCallback(() => {
    if (timer.current !== null) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  // New sequence: rewind and drop frame-specific loop + breakpoints (speed is a user preference, kept).
  useEffect(() => {
    clear();
    setIndex(0);
    setPlaying(false);
    setLoopStart(null);
    setLoopEnd(null);
    setBreakpoints(EMPTY_BREAKPOINTS);
    setBookmarks(EMPTY_BOOKMARKS);
    setReversed(false);
  }, [frameTotal, sequenceKey, clear]);

  // Auto-stop at the boundary: frame 0 when reversed, the last frame otherwise.
  // An A–B loop wraps instead of stopping — reverse wraps at loopStart, forward at loopEnd.
  useEffect(() => {
    if (!isPlaying) return;
    if (reversed && loopStart === null && index <= 0) setPlaying(false);
    else if (!reversed && loopEnd === null && loopStart === null && index >= frameTotal - 1)
      setPlaying(false);
  }, [index, isPlaying, frameTotal, loopStart, loopEnd, reversed]);

  useEffect(() => {
    if (!isPlaying) return;
    const safeSpeed = Number.isFinite(speed) ? Math.max(MIN_SPEED, Math.min(MAX_SPEED, speed)) : 1;
    const ms = Math.max(MIN_MS, Math.round(BASE_MS / safeSpeed));

    let last = performance.now();
    let acc = 0;
    // Local mirror so multi-threshold catch-up steps see the updated index
    // before React re-renders `latest.current`.
    let cursor = latest.current.index;
    let alive = true;

    const stepOnce = (): boolean => {
      const {
        loopStart: ls,
        loopEnd: le,
        breakpoints: bps,
        reversed: rev,
      } = latest.current;
      let nextI: number;
      if (rev) {
        // A–B loop wraps in reverse too: at loopStart, jump back to loopEnd.
        if (ls !== null && cursor <= ls) {
          nextI = clampFrameIndex(le ?? frameTotal - 1, frameTotal);
        } else {
          nextI = clampFrameIndex(cursor - 1, frameTotal);
        }
      } else if ((le !== null && cursor >= le) || (le === null && ls !== null && cursor >= frameTotal - 1)) {
        nextI = clampFrameIndex(ls ?? 0, frameTotal);
      } else {
        nextI = clampFrameIndex(cursor + 1, frameTotal);
      }
      if (nextI === cursor) {
        setPlaying(false);
        return false;
      }
      cursor = nextI;
      setIndex(nextI);
      if (bps.has(nextI)) {
        setPlaying(false); // hit a breakpoint
        return false;
      }
      return true;
    };

    const schedule = () => {
      timer.current = setTimeout(tick, Math.max(1, ms - acc));
    };

    const tick = () => {
      if (!alive) return;
      timer.current = null;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        acc = 0;
        return;
      }
      const now = performance.now();
      const dt = Math.max(0, now - last);
      last = now;
      // A long main-thread stall must not replay an entire A–B loop in one task.
      acc = Math.min(acc + dt, ms * 4);
      while (acc >= ms) {
        acc -= ms;
        if (!stepOnce()) {
          return;
        }
      }
      schedule();
    };

    const syncVisibility = () => {
      last = performance.now();
      acc = 0;
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
        clear();
      } else if (timer.current === null) {
        schedule();
      }
    };
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', syncVisibility);
    }
    syncVisibility();
    return () => {
      alive = false;
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', syncVisibility);
      }
      clear();
    };
  }, [isPlaying, frameTotal, speed, clear]);

  const next = useCallback(() => {
    setPlaying(false);
    setIndex((i) => clampFrameIndex(i + 1, latest.current.frameTotal));
  }, []);

  const prev = useCallback(() => {
    setPlaying(false);
    setIndex((i) => clampFrameIndex(i - 1, latest.current.frameTotal));
  }, []);

  const reset = useCallback(() => {
    setPlaying(false);
    setIndex(0);
  }, []);

  const goTo = useCallback((i: number) => {
    setPlaying(false);
    setIndex(clampFrameIndex(i, latest.current.frameTotal));
  }, []);

  const togglePlay = useCallback(() => {
    const total = latest.current.frameTotal;
    if (total <= 1) {
      setPlaying(false);
      return;
    }
    // Resuming (not pausing): rewind into the loop segment, or from the boundary
    // playback last stopped at — frame 0 when reversed, the last frame otherwise.
    if (!latest.current.isPlaying) {
      setIndex((i) => {
        const { loopStart: ls, loopEnd: le, reversed: rev } = latest.current;
        const last = total - 1;
        if (rev) {
          if (ls !== null && (i <= ls || i > (le ?? last))) return le ?? last;
          return i <= 0 ? last : i;
        }
        if (le !== null && (i >= le || i < (ls ?? 0))) return ls ?? 0;
        if (ls !== null && (i >= last || i < ls)) return ls;
        return i >= last ? 0 : i;
      });
    }
    setPlaying((p) => !p);
  }, []);

  const clearLoop = useCallback(() => {
    setLoopStart(null);
    setLoopEnd(null);
  }, []);

  const setClampedLoopStart = useCallback((i: number | null) => {
    if (i == null) {
      setLoopStart(null);
      return;
    }
    const clamped = clampFrameIndex(i, latest.current.frameTotal);
    setLoopStart(clamped);
    setLoopEnd((le) => (le !== null && clamped > le ? clamped : le));
  }, []);

  const setClampedLoopEnd = useCallback((i: number | null) => {
    if (i == null) {
      setLoopEnd(null);
      return;
    }
    const clamped = clampFrameIndex(i, latest.current.frameTotal);
    setLoopEnd(clamped);
    setLoopStart((ls) => (ls !== null && clamped < ls ? clamped : ls));
  }, []);

  const toggleBreakpoint = useCallback((i: number) => {
    setBreakpoints((prev) => {
      const frame = clampFrameIndex(i, latest.current.frameTotal);
      const next = new Set(prev);
      if (next.has(frame)) next.delete(frame);
      else next.add(frame);
      return next;
    });
  }, []);

  const setBookmark = useCallback((i: number, note: string) => {
    setBookmarks((prev) => {
      const frame = clampFrameIndex(i, latest.current.frameTotal);
      const cleanNote = note.trim();
      const next = new Map(prev);
      if (cleanNote) next.set(frame, cleanNote);
      else next.delete(frame);
      return next;
    });
  }, []);

  const removeBookmark = useCallback((i: number) => {
    setBookmarks((prev) => {
      const frame = clampFrameIndex(i, latest.current.frameTotal);
      const next = new Map(prev);
      next.delete(frame);
      return next;
    });
  }, []);

  const toggleReverse = useCallback(() => setReversed((r) => !r), []);

  const setClampedSpeed = useCallback((s: number) => setSpeed(clampSpeed(s)), []);

  return useMemo(
    () => ({
      index,
      total: frameTotal,
      isPlaying,
      next,
      prev,
      reset,
      togglePlay,
      goTo,
      speed,
      setSpeed: setClampedSpeed,
      loopStart,
      loopEnd,
      setLoopStart: setClampedLoopStart,
      setLoopEnd: setClampedLoopEnd,
      clearLoop,
      breakpoints,
      toggleBreakpoint,
      bookmarks,
      setBookmark,
      removeBookmark,
      reversed,
      toggleReverse,
    }),
    [
      index,
      frameTotal,
      isPlaying,
      next,
      prev,
      reset,
      togglePlay,
      goTo,
      speed,
      setClampedSpeed,
      loopStart,
      loopEnd,
      setClampedLoopStart,
      setClampedLoopEnd,
      clearLoop,
      breakpoints,
      toggleBreakpoint,
      bookmarks,
      setBookmark,
      removeBookmark,
      reversed,
      toggleReverse,
    ],
  );
}
