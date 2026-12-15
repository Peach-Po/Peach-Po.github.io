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
 * 60fps GPU-composited darkroom spotlight follower.
 * Writes --spot-x / --spot-y / --spot-active directly to element style via rAF (zero React setState).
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

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = Math.round(event.clientX - rect.left);
      const y = Math.round(event.clientY - rect.top);
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--spot-x', `${x}px`);
        el.style.setProperty('--spot-y', `${y}px`);
        el.style.setProperty('--spot-active', '1');
        moveCbRef.current?.(nx, ny);
      });
    };

    const handleLeave = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      el.style.setProperty('--spot-active', '0');
      moveCbRef.current?.(0, 0);
    };

    el.addEventListener('pointermove', handleMove, { passive: true });
    el.addEventListener('pointerleave', handleLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [containerRef, reducedMotion]);
}

/**
 * 60fps warm-paper card sheen pointer handlers (writes --card-x / --card-y via rAF, zero React setState).
 */
export function useCardGlowHandlers(reducedMotion: boolean) {
  const rafRef = useRef<number | null>(null);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || !isFinePointer()) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const x = Math.round(event.clientX - rect.left);
      const y = Math.round(event.clientY - rect.top);

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--card-x', `${x}px`);
        el.style.setProperty('--card-y', `${y}px`);
        el.style.setProperty('--card-glow', '1');
      });
    },
    [reducedMotion],
  );

  const onPointerLeave = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    event.currentTarget.style.setProperty('--card-glow', '0');
  }, []);

  return { onPointerMove, onPointerLeave };
}

/**
 * Subtle magnetic button nudge (strictly clamped <= 3px, rAF-throttled, zero React setState).
 */
export function useMagneticHandlers(reducedMotion: boolean, maxPx = 3) {
  const rafRef = useRef<number | null>(null);

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLElement>) => {
      if (reducedMotion || !isFinePointer()) return;
      const el = event.currentTarget;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dx = ((event.clientX - rect.left) / rect.width - 0.5) * 2 * maxPx;
      const dy = ((event.clientY - rect.top) / rect.height - 0.5) * 2 * maxPx;
      const clampedX = Math.max(-maxPx, Math.min(maxPx, dx)).toFixed(2);
      const clampedY = Math.max(-maxPx, Math.min(maxPx, dy)).toFixed(2);

      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        el.style.setProperty('--mag-x', `${clampedX}px`);
        el.style.setProperty('--mag-y', `${clampedY}px`);
      });
    },
    [reducedMotion, maxPx],
  );

  const onPointerLeave = useCallback((event: ReactPointerEvent<HTMLElement>) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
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
