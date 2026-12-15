import { useEffect, useRef } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { DeskEasterEgg } from '../../types/profile';
import styles from './StampFloatingPill.module.css';

interface StampFloatingPillProps {
  visible: boolean;
  collectedCount: number;
  targetCount: number;
  hasUnlockedEgg: boolean;
  isEggModalOpen: boolean;
  easterEgg?: DeskEasterEgg;
  onPillClick: () => void;
  onCloseModal: () => void;
}

export function StampFloatingPill({
  visible,
  collectedCount,
  targetCount,
  hasUnlockedEgg,
  isEggModalOpen,
  easterEgg,
  onPillClick,
  onCloseModal,
}: StampFloatingPillProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isEggModalOpen) return undefined;
    closeBtnRef.current?.focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isEggModalOpen, onCloseModal]);

  if (!visible || targetCount <= 0) return null;

  return (
    <>
      <button
        type="button"
        className={styles.pill}
        data-testid="stamp-floating-pill"
        onClick={onPillClick}
        aria-label={`书桌探索印章进度 ${collectedCount}/${targetCount}`}
      >
        <span className={styles.dots} aria-hidden="true">
          {Array.from({ length: targetCount }).map((_, idx) => (
            <span
              key={idx}
              className={`${styles.dot} ${idx < collectedCount ? styles.dotLit : ''}`}
            />
          ))}
        </span>
        <span className={styles.progressText} data-testid="stamp-progress-text">
          书桌印章 {collectedCount}/{targetCount}
        </span>
        <span className={styles.pillAction}>
          {hasUnlockedEgg ? '· 查看彩蛋' : '· 解锁彩蛋'}
        </span>
      </button>

      {isEggModalOpen && easterEgg ? (
        <div
          className={styles.modalBackdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onCloseModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="easter-egg-title"
            className={styles.modalCard}
            data-testid="easter-egg-modal"
          >
            <div className={styles.modalHead}>
              <div>
                <div className={styles.modalBadge}>
                  <Sparkles size={12} aria-hidden="true" />
                  <span>STAMP {collectedCount}/{targetCount} UNLOCKED</span>
                </div>
                <h2 id="easter-egg-title" className={styles.modalTitle}>
                  {easterEgg.title}
                </h2>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.modalClose}
                data-testid="easter-egg-close"
                aria-label="关闭彩蛋寄语"
                onClick={onCloseModal}
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>

            <p className={styles.modalMessage}>{easterEgg.message}</p>

            {easterEgg.secretKeyword ? (
              <div className={styles.keywordBox}>
                隐藏暗号：{easterEgg.secretKeyword}
              </div>
            ) : null}

            <button
              type="button"
              className={styles.modalFooterBtn}
              onClick={onCloseModal}
            >
              收下暗号
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}

export default StampFloatingPill;
