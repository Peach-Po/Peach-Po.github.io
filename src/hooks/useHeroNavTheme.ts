import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import type { ViewMode } from '../types/profile';

export type NavTheme = 'darkroom' | 'paper';

const HERO_SCROLL_THRESHOLD_PX = 80;

/**
 * Adaptive TopNav theme hook (Wave 8 VHC-W8-07):
 * - Brief Mode always returns 'paper' immediately.
 * - Story Mode returns 'darkroom' while the darkroom cover is above the threshold,
 *   and switches cleanly to 'paper' once scrolled past the torn paper edge.
 */
export function useHeroNavTheme(
  heroRef: RefObject<HTMLElement>,
  mode: ViewMode,
): NavTheme {
  const [theme, setTheme] = useState<NavTheme>(() => (mode === 'story' ? 'darkroom' : 'paper'));

  useEffect(() => {
    if (mode === 'brief') {
      setTheme('paper');
      return undefined;
    }

    const evaluate = () => {
      const el = heroRef.current;
      if (!el) {
        setTheme('darkroom');
        return;
      }
      const rect = el.getBoundingClientRect();
      // In JSDOM rect.height & rect.bottom are both 0; treat scrollY === 0 as darkroom
      if (rect.height === 0 && window.scrollY === 0) {
        setTheme('darkroom');
        return;
      }
      setTheme(rect.bottom > HERO_SCROLL_THRESHOLD_PX ? 'darkroom' : 'paper');
    };

    evaluate();

    window.addEventListener('scroll', evaluate, { passive: true });
    window.addEventListener('resize', evaluate, { passive: true });

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver === 'function' && heroRef.current) {
      ro = new ResizeObserver(evaluate);
      ro.observe(heroRef.current);
    }

    return () => {
      window.removeEventListener('scroll', evaluate);
      window.removeEventListener('resize', evaluate);
      ro?.disconnect();
    };
  }, [heroRef, mode]);

  return mode === 'brief' ? 'paper' : theme;
}
