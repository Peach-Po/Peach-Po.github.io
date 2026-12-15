import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useCopyText } from '../hooks/useCopyText';

describe('useCopyText: independent dual-channel copy with fallback & auto-reset (TC-W4-EDGE-03)', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('maintains independent states for email and phone/wechat and resets after delay', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { result: emailHook } = renderHook(() =>
      useCopyText('lilexuan0809@gmail.com', 2000),
    );
    const { result: phoneHook } = renderHook(() => useCopyText('18631497373', 2000));

    await act(async () => {
      await emailHook.current.copy();
    });

    expect(writeText).toHaveBeenCalledWith('lilexuan0809@gmail.com');
    expect(emailHook.current.status).toBe('copied');
    expect(phoneHook.current.status).toBe('idle');

    await act(async () => {
      await phoneHook.current.copy();
    });

    expect(writeText).toHaveBeenCalledWith('18631497373');
    expect(phoneHook.current.status).toBe('copied');

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(emailHook.current.status).toBe('idle');
    expect(phoneHook.current.status).toBe('idle');
  });

  it('falls back to execCommand when clipboard API rejects, and degrades to fallback status if both fail', async () => {
    const writeText = vi.fn().mockRejectedValue(new Error('NotAllowedError'));
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const execSpy = vi.fn().mockReturnValueOnce(true).mockReturnValueOnce(false);
    document.execCommand = execSpy;

    const { result } = renderHook(() => useCopyText('18631497373', 2000));

    await act(async () => {
      await result.current.copy();
    });
    expect(result.current.status).toBe('copied');

    await act(async () => {
      await result.current.copy();
    });
    expect(result.current.status).toBe('fallback');
  });
});
