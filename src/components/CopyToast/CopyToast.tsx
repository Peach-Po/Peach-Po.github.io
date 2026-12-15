import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import { COPY_TOAST_EVENT } from '../../hooks/useMotionInteractions';
import styles from './CopyToast.module.css';

interface CopyToastProps {
  reducedMotion: boolean;
}

export function CopyToast({ reducedMotion }: CopyToastProps) {
  const [message, setMessage] = useState<string | null>(null);
  const [phase, setPhase] = useState<'open' | 'closing'>('open');
  const hideTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const clearTimers = () => {
      if (hideTimerRef.current !== null) {
        window.clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (unmountTimerRef.current !== null) {
        window.clearTimeout(unmountTimerRef.current);
        unmountTimerRef.current = null;
      }
    };

    const handleToast = (event: Event) => {
      const customEvent = event as CustomEvent<{ message?: string }>;
      const nextMsg = customEvent.detail?.message?.trim();
      if (!nextMsg) return;

      clearTimers();
      setMessage(nextMsg);
      setPhase('open');

      hideTimerRef.current = window.setTimeout(() => {
        if (reducedMotion) {
          setMessage(null);
          return;
        }
        setPhase('closing');
        unmountTimerRef.current = window.setTimeout(() => {
          setMessage(null);
        }, 190);
      }, 2000);
    };

    window.addEventListener(COPY_TOAST_EVENT, handleToast);
    return () => {
      window.removeEventListener(COPY_TOAST_EVENT, handleToast);
      clearTimers();
    };
  }, [reducedMotion]);

  if (!message || typeof document === 'undefined') return null;

  return createPortal(
    <div
      role="status"
      aria-live="polite"
      data-testid="copy-toast"
      data-state={phase}
      className={`${styles.toast} ${phase === 'closing' ? styles.toastClosing : styles.toastOpen}`}
    >
      <span className={styles.iconWrap} aria-hidden="true">
        <Check size={13} strokeWidth={2.6} />
      </span>
      <span className={styles.text}>{message}</span>
    </div>,
    document.body,
  );
}
