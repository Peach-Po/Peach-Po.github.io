import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, RefObject } from 'react';

export const COPY_TOAST_EVENT = 'living-desk:copy-toast';

export function emitCopyToast(message: string): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<{ message: string }>(COPY_TOAST_EVENT, { detail: { message } }));
}

function isFinePointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(pointer: fine)').matches;
}

/**
 * 60fps GPU-composited spotlight follower.
 * Caches bounding rect on pointerenter/resize/scroll to avoid forced sync reflow on pointermove,
 * and coalesces style writes into a single pending rAF (zero React setState).
 */
export function useSpotlightVars(
  containerRef: RefObject<HTMLElement>,
  reducedMotion: boolean,
  onNormalizedMove?: (nx: number, ny: number) => void,
): void {
  const rafRef = useRef<number | null>(null);
  const moveCbRef = useRef(onNormalizedMove);
  moveCbRef.current = onNormalizedMove;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;

    if (reducedMotion || !isFinePointer()) {
      el.style.setProperty('--spot-active', '0');
      el.style.setProperty('--par-x', '0px');
      el.style.setProperty('--par-y', '0px');
      return undefined;
    }

    let cachedRect: DOMRect | null = null;
    let pendingX = 0;
    let pendingY = 0;
    let pendingNx = 0;
    let pendingNy = 0;

    const refreshRect = () => {
      cachedRect = el.getBoundingClientRect();
    };

    const invalidateRect = () => {
      cachedRect = null;
    };

    const flush = () => {
      rafRef.current = null;
      el.style.setProperty('--spot-x', `${pendingX}px`);
      el.style.setProperty('--spot-y', `${pendingY}px`);
      el.style.setProperty('--spot-active', '1');
      moveCbRef.current?.(pendingNx, pendingNy);
    };

    const handleMove = (event: PointerEvent) => {
      const rect = cachedRect ?? (cachedRect = el.getBoundingClientRect());
      if (rect.width <= 0 || rect.height <= 0) return;
      pendingX = Math.round(event.clientX - rect.left);
      pendingY = Math.round(event.clientY - rect.top);
      pendingNx = (event.clientX - rect.left) / rect.width - 0.5;
      pendingNy = (event.clientY - rect.top) / rect.height - 0.5;

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(flush);
      }
    };

    const handleLeave = () => {
      cachedRect = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      el.style.setProperty('--spot-active', '0');
      moveCbRef.current?.(0, 0);
    };

    el.addEventListener('pointerenter', refreshRect, { passive: true });
    el.addEventListener('pointermove', handleMove, { passive: true });
    el.addEventListener('pointerleave', handleLeave, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });
    window.addEventListener('scroll', invalidateRect, { passive: true });

    return () => {
      el.removeEventListener('pointerenter', refreshRect);
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
      window.removeEventListener('resize', invalidateRect);
      window.removeEventListener('scroll', invalidateRect);
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [containerRef, reducedMotion]);
}

/**
 * 60fps warm-paper card sheen pointer handlers (writes --card-x / --card-y via coalesced rAF,
 * with unmount rAF cancellation to prevent orphan frames on mode switch).
 */
export function useCardGlowHandlers(reducedMotion: boolean) {
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ el: HTMLElement; x: number; y: number } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      pendingRef.current = null;
    };
  }, []);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || !isFinePointer()) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pendingRef.current = {
        el,
        x: Math.round(event.clientX - rect.left),
        y: Math.round(event.clientY - rect.top),
      };

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const next = pendingRef.current;
          if (!next) return;
          next.el.style.setProperty('--card-x', `${next.x}px`);
          next.el.style.setProperty('--card-y', `${next.y}px`);
          next.el.style.setProperty('--card-glow', '1');
        });
      }
    },
    [reducedMotion],
  );

  const onPointerLeave = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    event.currentTarget.style.setProperty('--card-glow', '0');
  }, []);

  return { onPointerMove, onPointerLeave };
}

/**
 * Subtle magnetic button nudge (strictly clamped <= 3px, coalesced rAF,
 * with unmount rAF cancellation and zero React setState).
 */
export function useMagneticHandlers(reducedMotion: boolean, maxPx = 3) {
  const rafRef = useRef<number | null>(null);
  const pendingRef = useRef<{ el: HTMLElement; x: string; y: string } | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      pendingRef.current = null;
    };
  }, []);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || !isFinePointer()) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 2 * maxPx;
      const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 2 * maxPx;
      pendingRef.current = {
        el,
        x: Math.max(-maxPx, Math.min(maxPx, dx)).toFixed(2),
        y: Math.max(-maxPx, Math.min(maxPx, dy)).toFixed(2),
      };

      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const next = pendingRef.current;
          if (!next) return;
          next.el.style.setProperty('--mag-x', `${next.x}px`);
          next.el.style.setProperty('--mag-y', `${next.y}px`);
        });
      }
    },
    [reducedMotion, maxPx],
  );

  const onPointerLeave = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    pendingRef.current = null;
    event.currentTarget.style.setProperty('--mag-x', '0px');
    event.currentTarget.style.setProperty('--mag-y', '0px');
  }, []);

  return { onPointerMove, onPointerLeave };
}

/**
 * 60fps reading progress hairline driven directly on barRef (--read-progress 0..1).
 */
export function useReadingProgress(barRef: RefObject<HTMLDivElement>): void {
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return undefined;

    const update = () => {
      rafRef.current = null;
      const el = barRef.current;
      if (!el) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight);
      const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
      el.style.setProperty('--read-progress', progress.toFixed(4));
      el.setAttribute('data-progress', progress.toFixed(3));
    };

    const schedule = () => {
      if (rafRef.current !== null) return;
      rafRef.current = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [barRef]);
}

/**
 * Lightweight once-only IntersectionObserver scroll reveal.
 * Defaults to revealed immediately when reducedMotion is true or IO is unavailable.
 */
export function useScrollReveal(reducedMotion: boolean) {
  const canObserve =
    !reducedMotion &&
    typeof window !== 'undefined' &&
    typeof IntersectionObserver === 'function';

  const [revealed, setRevealed] = useState<boolean>(!canObserve);
  const nodeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!canObserve) {
      setRevealed(true);
      return undefined;
    }
    const el = nodeRef.current;
    if (!el || revealed) return undefined;

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.96) {
      setRevealed(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true);
            observer.unobserve(entry.target);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [canObserve, revealed]);

  const setRef = useCallback((el: HTMLElement | null) => {
    nodeRef.current = el;
  }, []);

  return { revealRef: setRef, isRevealed: revealed || reducedMotion };
}
