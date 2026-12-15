import { useCallback, useEffect, useRef, useState } from 'react';
import { emitCopyToast } from './useMotionInteractions';

export type CopyStatus = 'idle' | 'copied' | 'fallback';

export interface UseCopyTextResult {
  status: CopyStatus;
  copied: boolean;
  copy: () => Promise<void>;
}

function legacyExecCopy(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') {
    return false;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.top = '-9999px';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  } finally {
    document.body.removeChild(textarea);
  }
  return ok;
}

export function useCopyText(
  value: string,
  resetDelayMs = 2000,
  toastMessage?: string,
): UseCopyTextResult {
  const [status, setStatus] = useState<CopyStatus>('idle');
  const timerRef = useRef<number | null>(null);

  const scheduleReset = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setStatus('idle');
      timerRef.current = null;
    }, resetDelayMs);
  }, [resetDelayMs]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const copy = useCallback(async () => {
    let copiedOk = false;

    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      try {
        await navigator.clipboard.writeText(value);
        copiedOk = true;
      } catch {
        copiedOk = false;
      }
    }

    if (!copiedOk) {
      copiedOk = legacyExecCopy(value);
    }

    setStatus(copiedOk ? 'copied' : 'fallback');
    if (toastMessage) {
      emitCopyToast(copiedOk ? toastMessage : `请手动复制：${value}`);
    }
    scheduleReset();
  }, [value, scheduleReset, toastMessage]);

  return {
    status,
    copied: status === 'copied',
    copy,
  };
}
