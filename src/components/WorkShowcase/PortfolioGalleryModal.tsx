import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, ChevronUp, List, X } from 'lucide-react';
import type { LightboxGalleryEntry } from '../../types/profile';
import { isSafeExternalUrl, isValidGallerySheet } from '../../data/validators';
import styles from './PortfolioGalleryModal.module.css';

export interface PortfolioGalleryModalProps {
  galleries: LightboxGalleryEntry[];
  activeGalleryId: string | null;
  brandMark?: string;
  authorName?: string;
  reducedMotion: boolean;
  onSelectGallery: (galleryId: string) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PortfolioGalleryModal({
  galleries,
  activeGalleryId,
  brandMark = 'CL',
  authorName,
  reducedMotion,
  onSelectGallery,
  onClose,
}: PortfolioGalleryModalProps) {
  const activeGalleryIndex = useMemo(
    () => (activeGalleryId ? galleries.findIndex((g) => g.id === activeGalleryId) : -1),
    [galleries, activeGalleryId],
  );
  const activeGallery = activeGalleryIndex >= 0 ? galleries[activeGalleryIndex] ?? null : null;

  const sheets = useMemo(
    () => (activeGallery ? activeGallery.sheets.filter(isValidGallerySheet) : []),
    [activeGallery],
  );
  const isOpen = Boolean(activeGallery && sheets.length > 0);
  const canSwitchGallery = galleries.length > 1;
  const safeExternalUrl =
    activeGallery && isSafeExternalUrl(activeGallery.externalUrl)
      ? activeGallery.externalUrl.trim()
      : undefined;
  const safeRepoUrl =
    activeGallery && isSafeExternalUrl(activeGallery.repoUrl)
      ? activeGallery.repoUrl.trim()
      : undefined;
  const relatedGallery = useMemo(
    () =>
      activeGallery?.relatedGalleryId
        ? galleries.find((g) => g.id === activeGallery.relatedGalleryId) ?? null
        : null,
    [activeGallery, galleries],
  );

  const [activeSheetId, setActiveSheetId] = useState<string>('');
  const [tocOpen, setTocOpen] = useState<boolean>(false);
  const [tocClosing, setTocClosing] = useState<boolean>(false);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [slideDir, setSlideDir] = useState<'none' | 'next' | 'prev'>('none');

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const sheetRefs = useRef<Record<string, HTMLElement | null>>({});
  const programmaticScrollUntilRef = useRef<number>(0);
  const closeTimerRef = useRef<number | null>(null);
  const tocTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (tocTimerRef.current !== null) {
      window.clearTimeout(tocTimerRef.current);
      tocTimerRef.current = null;
    }
  }, []);

  const closeTocImmediate = useCallback(() => {
    if (tocTimerRef.current !== null) {
      window.clearTimeout(tocTimerRef.current);
      tocTimerRef.current = null;
    }
    setTocClosing(false);
    setTocOpen(false);
  }, []);

  const toggleToc = useCallback(() => {
    if (tocOpen && !tocClosing) {
      if (reducedMotion) {
        closeTocImmediate();
        return;
      }
      setTocClosing(true);
      if (tocTimerRef.current !== null) window.clearTimeout(tocTimerRef.current);
      tocTimerRef.current = window.setTimeout(() => {
        setTocOpen(false);
        setTocClosing(false);
        tocTimerRef.current = null;
      }, 160);
    } else {
      if (tocTimerRef.current !== null) {
        window.clearTimeout(tocTimerRef.current);
        tocTimerRef.current = null;
      }
      setTocClosing(false);
      setTocOpen(true);
    }
  }, [tocOpen, tocClosing, reducedMotion, closeTocImmediate]);

  const requestClose = useCallback(() => {
    if (isClosing) return;
    closeTocImmediate();
    if (reducedMotion) {
      onClose();
      return;
    }
    setIsClosing(true);
    if (closeTimerRef.current !== null) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setIsClosing(false);
      setSlideDir('none');
      onClose();
    }, 180);
  }, [isClosing, closeTocImmediate, reducedMotion, onClose]);

  useEffect(() => {
    if (!isOpen) {
      clearTimers();
      setIsClosing(false);
      setSlideDir('none');
      setTocOpen(false);
      setTocClosing(false);
    }
    return clearTimers;
  }, [isOpen, clearTimers]);

  const switchToGallery = useCallback(
    (targetId: string) => {
      if (isClosing || targetId === activeGalleryId) return;
      const targetIndex = galleries.findIndex((g) => g.id === targetId);
      if (targetIndex < 0) return;
      closeTocImmediate();
      setSlideDir(targetIndex < activeGalleryIndex ? 'prev' : 'next');
      const scroller = scrollContainerRef.current;
      if (scroller) {
        if (typeof scroller.scrollTo === 'function') {
          scroller.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
        scroller.scrollTop = 0;
      }
      onSelectGallery(targetId);
    },
    [isClosing, activeGalleryId, galleries, activeGalleryIndex, closeTocImmediate, onSelectGallery],
  );

  const stepGallery = useCallback(
    (delta: -1 | 1) => {
      if (galleries.length <= 1 || activeGalleryIndex < 0 || isClosing) return;
      const nextIndex = (activeGalleryIndex + delta + galleries.length) % galleries.length;
      const nextEntry = galleries[nextIndex];
      if (nextEntry) {
        closeTocImmediate();
        setSlideDir(delta > 0 ? 'next' : 'prev');
        const scroller = scrollContainerRef.current;
        if (scroller) {
          if (typeof scroller.scrollTo === 'function') {
            scroller.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
          }
          scroller.scrollTop = 0;
        }
        onSelectGallery(nextEntry.id);
      }
    },
    [galleries, activeGalleryIndex, isClosing, closeTocImmediate, onSelectGallery],
  );

  // Reset scroll (cancelling any in-flight smooth scroll), active sheet & TOC whenever gallery changes
  useEffect(() => {
    if (!isOpen || !sheets[0]) {
      sheetRefs.current = {};
      return undefined;
    }
    setActiveSheetId(sheets[0].id);
    closeTocImmediate();
    sheetRefs.current = {};
    const scroller = scrollContainerRef.current;
    if (scroller) {
      if (typeof scroller.scrollTo === 'function') {
        scroller.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      scroller.scrollTop = 0;
    }
    return () => {
      sheetRefs.current = {};
    };
  }, [isOpen, activeGalleryId, sheets, closeTocImmediate]);

  // Body scroll lock & initial focus when Lightbox opens
  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  // Keyboard navigation strictly isolated to open state (never intercepts TopNav when closed)
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        requestClose();
        return;
      }

      if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && canSwitchGallery) {
        const activeTag = document.activeElement?.tagName;
        if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA' && activeTag !== 'SELECT') {
          event.preventDefault();
          stepGallery(event.key === 'ArrowRight' ? 1 : -1);
          return;
        }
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
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, canSwitchGallery, stepGallery, requestClose]);

  // Observe visible sheet in scroll container to sync real-time progress
  useEffect(() => {
    if (!isOpen || typeof IntersectionObserver !== 'function') return undefined;
    const root = scrollContainerRef.current;
    if (!root) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < programmaticScrollUntilRef.current) return;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-sheet-id');
            if (id) {
              setActiveSheetId(id);
            }
          }
        }
      },
      {
        root,
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0.01,
      },
    );

    for (const sheet of sheets) {
      const el = sheetRefs.current[sheet.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isOpen, activeGalleryId, sheets]);

  if (!isOpen || !activeGallery || typeof document === 'undefined') {
    return null;
  }

  const activeSheetIndex = Math.max(
    0,
    sheets.findIndex((s) => s.id === activeSheetId),
  );
  const currentSheet = sheets[activeSheetIndex] ?? sheets[0];
  const currentNum = String(activeSheetIndex + 1).padStart(2, '0');
  const totalCount = String(sheets.length).padStart(2, '0');

  const lastRange = sheets[sheets.length - 1]?.pageRange ?? '';
  const pageCountMatch = lastRange.match(/P(\d+)\s*$/i);
  const totalPages = pageCountMatch ? Number(pageCountMatch[1]) : null;
  const countBadgeText = totalPages
    ? `${totalPages} 页 · ${sheets.length} 卷高清`
    : sheets.length === 1
      ? '1P 完整长图'
      : `${sheets.length} 页全链路图卷`;
  const subtitleText = activeGallery.subtitle
    ? authorName
      ? `${authorName} · ${activeGallery.subtitle}`
      : activeGallery.subtitle
    : authorName
      ? `${authorName} · ${countBadgeText}`
      : countBadgeText;

  const firstSheet = sheets[0];
  const dimsSummary = firstSheet ? `${sheets.length}P · ${firstSheet.width}×${firstSheet.height}` : `${sheets.length}P`;

  const handleJumpToSheet = (sheetId: string) => {
    programmaticScrollUntilRef.current = Date.now() + 550;
    setActiveSheetId(sheetId);
    closeTocImmediate();
    const el = sheetRefs.current[sheetId];
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  };

  const handleBackToTop = () => {
    if (sheets[0]) {
      programmaticScrollUntilRef.current = Date.now() + 550;
      setActiveSheetId(sheets[0].id);
    }
    closeTocImmediate();
    const scroller = scrollContainerRef.current;
    if (scroller && typeof scroller.scrollTo === 'function') {
      scroller.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    } else if (scroller) {
      scroller.scrollTop = 0;
    }
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      requestClose();
    }
  };

  const handleCanvasClick = () => {
    if (tocOpen && !tocClosing) {
      toggleToc();
    }
  };

  const stageDirClass =
    slideDir === 'next'
      ? styles.stageSlideNext
      : slideDir === 'prev'
        ? styles.stageSlidePrev
        : '';

  const modalNode = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-gallery-title"
      data-testid="portfolio-gallery-modal"
      data-state={isClosing ? 'closing' : 'open'}
      className={`${styles.backdrop} ${isClosing ? styles.backdropClosing : ''}`}
      onClick={handleBackdropClick}
    >
      <div
        key={activeGallery.id}
        ref={scrollContainerRef}
        data-testid="lightbox-backdrop"
        className={styles.scrollContainer}
        onClick={handleBackdropClick}
      >
        <div className={styles.stageWrap} onClick={handleBackdropClick}>
          <div
            data-slide-dir={slideDir}
            className={`${styles.stageColumn} ${stageDirClass} ${
              isClosing ? styles.stageClosing : ''
            }`}
          >
            {/* Lightweight Floating Header aligned strictly with canvas */}
            <header data-testid="lightbox-header" className={styles.floatingHeader}>
              <div className={styles.identityGroup}>
                <span className={styles.monogram} aria-hidden="true">
                  {brandMark}
                </span>
                <div className={styles.titleBlock}>
                  <div className={styles.titleRow}>
                    <h2 id="portfolio-gallery-title" className={styles.title}>
                      {activeGallery.title}
                    </h2>
                    <span className={styles.countBadge}>{countBadgeText}</span>
                  </div>
                  <p className={styles.subtitle}>{subtitleText}</p>
                </div>
              </div>

              <div className={styles.metaGroup}>
                {relatedGallery ? (
                  <button
                    type="button"
                    className={styles.relatedGalleryBtn}
                    data-testid="lightbox-related-gallery"
                    onClick={() => switchToGallery(relatedGallery.id)}
                    aria-label={`切换至 ${relatedGallery.title}`}
                  >
                    <span>{activeGallery.relatedGalleryLabel || '预览设计语言'}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                ) : null}

                {safeRepoUrl ? (
                  <a
                    href={safeRepoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.repoPillLink}
                    data-testid="lightbox-repo-link"
                    aria-label={`在新标签页查看 ${activeGallery.title} ${activeGallery.repoLabel || 'GitHub'} 仓库`}
                  >
                    <svg
                      width="13"
                      height="13"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                      aria-hidden="true"
                      className={styles.repoIcon}
                    >
                      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                    </svg>
                    <span>{activeGallery.repoLabel || 'GitHub'}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ) : null}

                {canSwitchGallery ? (
                  <div className={styles.galleryIndicator} aria-label={`当前第 ${activeGalleryIndex + 1} 个展厅，共 ${galleries.length} 个`}>
                    <span className={styles.galleryDots} aria-hidden="true">
                      {galleries.map((g, idx) => (
                        <span
                          key={g.id}
                          className={`${styles.galleryDot} ${
                            idx === activeGalleryIndex ? styles.galleryDotActive : ''
                          }`}
                        />
                      ))}
                    </span>
                    <span className={styles.galleryCountText}>
                      {activeGalleryIndex + 1}/{galleries.length} 展厅
                    </span>
                  </div>
                ) : null}

                <span data-testid="lightbox-progress" className={styles.progressPill}>
                  <span className={styles.progressNum}>
                    {currentNum} / {totalCount}
                  </span>
                  {currentSheet ? (
                    <span className={styles.progressLabel}>· {currentSheet.label}</span>
                  ) : null}
                </span>
              </div>
            </header>

            {/* Seamless Vertical High-Res Artwork Canvas (zero redundant sheetHeader bars) */}
            <div
              data-testid="lightbox-canvas"
              className={styles.canvas}
              onClick={handleCanvasClick}
            >
              {sheets.map((sheet, index) => {
                const altBase = sheet.caption
                  ? `${activeGallery.title} ${sheet.pageRange}：${sheet.caption}`
                  : `${activeGallery.title} ${sheet.label}`;
                const hasTiles = Boolean(sheet.tiles && sheet.tiles.length > 0);
                return (
                  <section
                    key={sheet.id}
                    ref={(el) => {
                      sheetRefs.current[sheet.id] = el;
                    }}
                    data-sheet-id={sheet.id}
                    data-testid={`gallery-sheet-${sheet.id}`}
                    className={styles.sheetSection}
                  >
                    {hasTiles && sheet.tiles ? (
                      <div className={styles.sheetTileStack} data-tile-count={sheet.tiles.length}>
                        {sheet.tiles.map((tile, tileIdx) => (
                          <img
                            key={tile.src}
                            src={tile.src}
                            alt={
                              tileIdx === 0
                                ? altBase
                                : `${altBase}（续 ${tileIdx + 1}/${sheet.tiles!.length}）`
                            }
                            width={tile.width}
                            height={tile.height}
                            loading={index === 0 && tileIdx === 0 ? 'eager' : 'lazy'}
                            decoding="async"
                            className={styles.sheetImg}
                          />
                        ))}
                      </div>
                    ) : (
                      <img
                        src={sheet.src}
                        alt={altBase}
                        width={sheet.width}
                        height={sheet.height}
                        loading={index === 0 ? 'eager' : 'lazy'}
                        decoding="async"
                        className={styles.sheetImg}
                      />
                    )}
                  </section>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Independent Top-Right Circular Close Button */}
      <div className={styles.closeCluster}>
        <button
          ref={closeBtnRef}
          type="button"
          className={styles.closeBtn}
          data-testid="gallery-close"
          aria-label="关闭作品预览"
          onClick={requestClose}
        >
          <X size={18} aria-hidden="true" />
        </button>
        <span className={styles.escHint} aria-hidden="true">
          ESC
        </span>
      </div>

      {/* Single-DOM Responsive Action Rail (Desktop right floating rail / Mobile bottom pill dock) */}
      <div
        data-testid="lightbox-mobile-dock"
        className={styles.actionDock}
        aria-label="预览操作工具栏"
      >
        {canSwitchGallery ? (
          <button
            type="button"
            className={`${styles.edgeArrowBtn} ${styles.edgeArrowPrev}`}
            data-testid="lightbox-prev-gallery"
            aria-label="切换至上一个作品展厅"
            onClick={() => stepGallery(-1)}
          >
            <span className={styles.edgeArrowCircle}>
              <ChevronLeft size={20} aria-hidden="true" />
            </span>
            <span className={styles.edgeArrowCaption}>上一作品</span>
          </button>
        ) : null}

        <button
          type="button"
          className={`${styles.railItem} ${styles.railTocBtn} ${tocOpen && !tocClosing ? styles.railTocBtnActive : ''}`}
          data-testid="lightbox-toc-toggle"
          aria-expanded={tocOpen && !tocClosing}
          aria-controls="lightbox-toc-panel"
          aria-label="展开或收起作品章节目录"
          onClick={toggleToc}
        >
          <span className={`${styles.railCircle} ${styles.railCircleCobalt}`}>
            <List size={18} aria-hidden="true" />
          </span>
          <span className={styles.railLabel}>目录</span>
          <span className={styles.mobileTocCount} aria-hidden="true">
            {currentNum}/{totalCount}
          </span>
        </button>

        {safeExternalUrl ? (
          <a
            href={safeExternalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`${styles.railItem} ${styles.railExternalLink}`}
            data-testid="lightbox-external-link"
            aria-label={`在新标签页体验 ${activeGallery.title}`}
          >
            <span className={`${styles.railCircle} ${styles.railCircleEmerald}`}>
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
            <span className={styles.railLabel}>
              {activeGallery.externalCtaLabel || '体验'} ↗
            </span>
          </a>
        ) : null}

        <button
          type="button"
          className={`${styles.railItem} ${styles.railTopBtn}`}
          data-testid="lightbox-back-to-top"
          aria-label="返回作品顶部"
          onClick={handleBackToTop}
        >
          <span className={`${styles.railCircle} ${styles.railCircleDark}`}>
            <ChevronUp size={18} aria-hidden="true" />
          </span>
          <span className={styles.railLabel}>顶部</span>
        </button>

        {canSwitchGallery ? (
          <button
            type="button"
            className={`${styles.edgeArrowBtn} ${styles.edgeArrowNext}`}
            data-testid="lightbox-next-gallery"
            aria-label="切换至下一个作品展厅"
            onClick={() => stepGallery(1)}
          >
            <span className={styles.edgeArrowCircle}>
              <ChevronRight size={20} aria-hidden="true" />
            </span>
            <span className={styles.edgeArrowCaption}>下一作品</span>
          </button>
        ) : null}
      </div>

      {/* Chapter TOC Popover (Desktop) / Bottom Sheet (Mobile) — uses role="navigation", NEVER <nav> */}
      {tocOpen ? (
        <div
          id="lightbox-toc-panel"
          role="navigation"
          aria-label="作品章节目录"
          data-testid="lightbox-toc-panel"
          data-toc-state={tocClosing ? 'closing' : 'open'}
          className={`${styles.tocPanel} ${tocClosing ? styles.tocPanelClosing : styles.tocPanelOpen}`}
        >
          <div className={styles.tocHandle} aria-hidden="true" />
          <div className={styles.tocHeader}>
            <span className={styles.tocTitle}>作品章节目录</span>
            <span className={styles.tocMeta}>{dimsSummary}</span>
          </div>
          <div className={styles.tocList}>
            {sheets.map((sheet) => {
              const isActive = currentSheet?.id === sheet.id;
              return (
                <button
                  key={sheet.id}
                  type="button"
                  data-testid={`gallery-anchor-${sheet.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  className={`${styles.tocItem} ${isActive ? styles.tocItemActive : ''}`}
                  onClick={() => handleJumpToSheet(sheet.id)}
                >
                  <span className={styles.tocItemLabel}>{sheet.label}</span>
                  <span className={styles.tocItemRange}>{sheet.pageRange}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );

  return createPortal(modalNode, document.body);
}

export default PortfolioGalleryModal;
