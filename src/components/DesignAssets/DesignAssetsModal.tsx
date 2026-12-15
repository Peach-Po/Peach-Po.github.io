import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import type { DesignAssetsTab, SanitizedDesignAssets } from '../../types/profile';
import { SkillArchiveTab } from './SkillArchiveTab';
import { CuratedToolsTab } from './CuratedToolsTab';
import styles from './DesignAssets.module.css';

interface DesignAssetsModalProps {
  assets: SanitizedDesignAssets | null;
  activeTab: DesignAssetsTab | null;
  onTabChange: (tab: DesignAssetsTab) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function DesignAssetsModal({
  assets,
  activeTab,
  onTabChange,
  onClose,
}: DesignAssetsModalProps) {
  const isOpen = Boolean(assets && activeTab);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const bodyScrollRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  // Resolve effective tab safely if only one side is populated
  const resolvedTab: DesignAssetsTab | null =
    !assets || !activeTab
      ? null
      : activeTab === 'skill' && !assets.hasSkillAsset && assets.hasToolsAsset
        ? 'tools'
        : activeTab === 'tools' && !assets.hasToolsAsset && assets.hasSkillAsset
          ? 'skill'
          : activeTab;

  // Reset scroll top when switching tabs
  useEffect(() => {
    if (isOpen && bodyScrollRef.current) {
      bodyScrollRef.current.scrollTop = 0;
    }
  }, [isOpen, resolvedTab]);

  // Body scroll lock, initial focus, Escape close & Focus Trap
  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (!first || !last) return;

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !assets || !resolvedTab || typeof document === 'undefined') {
    return null;
  }

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const modalNode = (
    <div
      className={styles.modalBackdrop}
      onClick={handleBackdropClick}
      data-testid="design-assets-backdrop"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="design-assets-modal-title"
        data-testid="design-assets-modal"
        className={styles.modalPanel}
      >
        {/* Sticky Editorial Header — uses role="tablist", NEVER <nav> (W5-A03) */}
        <header className={styles.modalHeader}>
          <div className={styles.modalHeaderTop}>
            <div className={styles.modalTitleGroup}>
              <h2 id="design-assets-modal-title" className={styles.modalTitle}>
                {assets.sectionTitle}
              </h2>
            </div>

            <div
              role="tablist"
              aria-label="设计资产分类"
              className={styles.modalTabsDesktop}
            >
              {assets.hasSkillAsset ? (
                <button
                  type="button"
                  role="tab"
                  aria-selected={resolvedTab === 'skill'}
                  data-testid="assets-tab-skill"
                  className={`${styles.modalTabBtn} ${
                    resolvedTab === 'skill' ? styles.modalTabBtnActive : ''
                  }`}
                  onClick={() => onTabChange('skill')}
                >
                  Skill 审美品味库
                </button>
              ) : null}

              {assets.hasToolsAsset ? (
                <button
                  type="button"
                  role="tab"
                  aria-selected={resolvedTab === 'tools'}
                  data-testid="assets-tab-tools"
                  className={`${styles.modalTabBtn} ${
                    resolvedTab === 'tools' ? styles.modalTabBtnActive : ''
                  }`}
                  onClick={() => onTabChange('tools')}
                >
                  工具与灵感库 · {assets.totalToolsCount}
                </button>
              ) : null}
            </div>

            <div className={styles.modalCloseGroup}>
              <span className={styles.modalEscBadge} aria-hidden="true">
                ESC
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.modalCloseBtn}
                data-testid="assets-modal-close"
                aria-label="关闭设计资产阅读器"
                onClick={onClose}
              >
                <span>关闭</span>
                <X size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Mobile 2nd Row: Equal-width 2-Column Segmented Tabs */}
          {assets.hasSkillAsset && assets.hasToolsAsset ? (
            <div
              role="tablist"
              aria-label="移动端设计资产分类"
              className={styles.modalTabsMobile}
            >
              <button
                type="button"
                role="tab"
                aria-selected={resolvedTab === 'skill'}
                className={`${styles.modalTabBtn} ${
                  resolvedTab === 'skill' ? styles.modalTabBtnActive : ''
                }`}
                onClick={() => onTabChange('skill')}
              >
                Skill 审美品味库
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={resolvedTab === 'tools'}
                className={`${styles.modalTabBtn} ${
                  resolvedTab === 'tools' ? styles.modalTabBtnActive : ''
                }`}
                onClick={() => onTabChange('tools')}
              >
                工具与灵感 · {assets.totalToolsCount}
              </button>
            </div>
          ) : null}
        </header>

        {/* Independent Warm-Paper Scroll Body */}
        <div ref={bodyScrollRef} className={styles.modalBody} role="tabpanel">
          {resolvedTab === 'skill' && assets.skillArchive ? (
            <SkillArchiveTab skill={assets.skillArchive} />
          ) : null}

          {resolvedTab === 'tools' && assets.curatedTools ? (
            <CuratedToolsTab
              vibeCodingTools={assets.vibeCodingTools}
              goodCaseTools={assets.goodCaseTools}
            />
          ) : null}
        </div>
      </div>
    </div>
  );

  return createPortal(modalNode, document.body);
}
