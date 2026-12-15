import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useViewMode } from '../hooks/useViewMode';

describe('useViewMode: Story <-> Brief state machine & reduced-motion sync', () => {
  it('defaults to story mode and persists toggle to html[data-mode] and localStorage', () => {
    const { result } = renderHook(() => useViewMode());

    expect(result.current.mode).toBe('story');
    expect(document.documentElement.getAttribute('data-mode')).toBe('story');

    act(() => {
      result.current.setMode('brief');
    });

    expect(result.current.mode).toBe('brief');
    expect(document.documentElement.getAttribute('data-mode')).toBe('brief');
    expect(window.localStorage.getItem('living_desk_mode')).toBe('brief');

    act(() => {
      result.current.toggleMode();
    });

    expect(result.current.mode).toBe('story');
    expect(document.documentElement.getAttribute('data-mode')).toBe('story');
  });

  it('syncs prefers-reduced-motion: reduce to html[data-reduced-motion]', () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    const { result } = renderHook(() => useViewMode());
    expect(result.current.reducedMotion).toBe(true);
    expect(document.documentElement.getAttribute('data-reduced-motion')).toBe('true');

    window.matchMedia = originalMatchMedia;
  });
});
