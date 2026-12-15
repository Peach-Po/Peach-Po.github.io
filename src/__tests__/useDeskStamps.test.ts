import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useDeskStamps } from '../hooks/useDeskStamps';
import type { DeskItem } from '../types/profile';

const SAMPLE_DESK_ITEMS: DeskItem[] = [
  {
    id: 'sketchbook',
    name: '速写本',
    emoji: '📓',
    note: '记录早期交互草图。',
    hotspot: { xPct: 24, yPct: 50 },
    accent: 'coral',
  },
  {
    id: 'lamp',
    name: '暖光台灯',
    emoji: '💡',
    note: '晚间专注模式光源。',
    hotspot: { xPct: 45, yPct: 48 },
    accent: 'amber',
  },
  {
    id: 'monitor',
    name: '主显示器',
    emoji: '🖥️',
    note: '原型与代码双屏对照。',
    hotspot: { xPct: 64, yPct: 44 },
    accent: 'cobalt',
  },
  {
    id: 'stylus',
    name: '数位笔',
    emoji: '✏️',
    note: '细调动效曲线与标注。',
    hotspot: { xPct: 80, yPct: 60 },
    accent: 'emerald',
  },
];

describe('useDeskStamps: deduplicated collection & non-blocking easter egg unlock', () => {
  it('deduplicates repeated clicks and unlocks easter egg when hitting threshold', () => {
    const { result } = renderHook(() => useDeskStamps(SAMPLE_DESK_ITEMS, 4, true));

    expect(result.current.collectedCount).toBe(0);
    expect(result.current.hasUnlockedEgg).toBe(false);
    expect(result.current.isEggModalOpen).toBe(false);

    // Clicking the same item twice must only count once
    act(() => {
      result.current.selectItem('sketchbook');
      result.current.selectItem('sketchbook');
    });
    expect(result.current.collectedCount).toBe(1);
    expect(result.current.activeItem?.id).toBe('sketchbook');

    // Collect remaining 3 items
    act(() => {
      result.current.selectItem('lamp');
      result.current.selectItem('monitor');
      result.current.selectItem('stylus');
    });

    expect(result.current.collectedCount).toBe(4);
    expect(result.current.hasUnlockedEgg).toBe(true);
    expect(result.current.isEggModalOpen).toBe(true);

    act(() => {
      result.current.closeEggModal();
    });
    expect(result.current.isEggModalOpen).toBe(false);

    // Can re-open easter egg modal once unlocked
    act(() => {
      result.current.openEggModal();
    });
    expect(result.current.isEggModalOpen).toBe(true);
  });
});
