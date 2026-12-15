import { useCallback, useEffect, useState } from 'react';
import type { ViewMode } from '../types/profile';

const STORAGE_KEY = 'living_desk_mode';

function readInitialMode(): ViewMode {
  if (typeof window === 'undefined') return 'story';

  try {
    const params = new URLSearchParams(window.location.search);
    const queryMode = params.get('mode');
    if (queryMode === 'brief' || queryMode === 'story') {
      return queryMode;
    }
  } catch {
    // ignore malformed search
  }

  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === 'brief' || stored === 'story') {
      return stored;
    }
  } catch {
    // ignore storage blocked
  }

  return 'story';
}

function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export interface UseViewModeResult {
  mode: ViewMode;
  reducedMotion: boolean;
  setMode: (next: ViewMode) => void;
  toggleMode: () => void;
}

export function useViewMode(): UseViewModeResult {
  const [mode, setModeState] = useState<ViewMode>(() => readInitialMode());
  const [reducedMotion, setReducedMotion] = useState<boolean>(() => readReducedMotion());

  // Sync <html data-mode> immediately
  useEffect(() => {
    document.documentElement.setAttribute('data-mode', mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // ignore storage quota / privacy mode
    }
  }, [mode]);

  // Listen to prefers-reduced-motion live updates
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      document.documentElement.setAttribute('data-reduced-motion', 'false');
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = (matches: boolean) => {
      setReducedMotion(matches);
      document.documentElement.setAttribute('data-reduced-motion', matches ? 'true' : 'false');
    };
    sync(mq.matches);

    const handleChange = (event: MediaQueryListEvent) => sync(event.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    return undefined;
  }, []);

  const setMode = useCallback((next: ViewMode) => {
    setModeState(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => (prev === 'story' ? 'brief' : 'story'));
  }, []);

  return { mode, reducedMotion, setMode, toggleMode };
}
