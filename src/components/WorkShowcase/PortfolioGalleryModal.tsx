import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowUp, X } from 'lucide-react';
import type { GalleryModalPayload } from '../../types/profile';
import { isValidGallerySheet } from '../../data/validators';
import styles from './PortfolioGalleryModal.module.css';

interface PortfolioGalleryModalProps {
  gallery: GalleryModalPayload | null;
  reducedMotion: boolean;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function PortfolioGalleryModal({
  gallery,
  reducedMotion,
  onClose,
}: PortfolioGalleryModalProps) {
  const sheets = useMemo(
    () => (gallery ? gallery.sheets.filter(isValidGallerySheet) : []),
    [gallery],
  );
  const isOpen = Boolean(gallery && sheets.length > 0);

  const [activeSheetId, setActiveSheetId] = useState<string>('');
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const sheetRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (isOpen && sheets[0]) {
      setActiveSheetId(sheets[0].id);
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollTop = 0;
      }
    }
  }, [isOpen, sheets]);

  // Body scroll lock, initial focus, Escape close & lightweight Focus Trap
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

  // Observe visible sheet in scroll container to highlight active chapter pill
  useEffect(() => {
    if (!isOpen || typeof IntersectionObserver !== 'function') return undefined;
    const root = scrollContainerRef.current;
    if (!root) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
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
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0.01,
      },
    );

    for (const sheet of sheets) {
      const el = sheetRefs.current[sheet.id];
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [isOpen, sheets]);

  if (!isOpen || !gallery || typeof document === 'undefined') {
    return null;
  }

  const totalCount = String(sheets.length).padStart(2, '0');
  const lastRange = sheets[sheets.length - 1]?.pageRange ?? '';
  const pageCountMatch = lastRange.match(/P(\d+)\s*$/i);
  const totalPages = pageCountMatch ? Number(pageCountMatch[1]) : null;
  const badgeText = gallery.subtitle
    ? gallery.subtitle
    : `${totalPages ? `${totalPages} 页 · ` : ''}${sheets.length} 卷高清`;

  const handleJumpToSheet = (sheetId: string) => {
    setActiveSheetId(sheetId);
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
      setActiveSheetId(sheets[0].id);
    }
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
      onClose();
    }
  };

  const modalNode = (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-gallery-title"
      data-testid="portfolio-gallery-modal"
      className={styles.backdrop}
      onClick={handleBackdropClick}
    >
      <div
        ref={scrollContainerRef}
        className={styles.scrollContainer}
        onClick={handleBackdropClick}
      >
        {/* Sticky Chapter Navigation Bar */}
        <header className={styles.header}>
          <div className={styles.headerTopRow}>
            <div className={styles.titleGroup}>
              <h2 id="portfolio-gallery-title" className={styles.title}>
                {gallery.title}
              </h2>
              <span className={styles.badge}>{badgeText}</span>
            </div>

            <div
              role="navigation"
              className={styles.navDesktop}
              aria-label="作品集章节导航"
              data-testid="gallery-nav"
            >
              {sheets.map((sheet) => {
                const isActive = activeSheetId === sheet.id;
                return (
                  <button
                    key={sheet.id}
                    type="button"
                    data-testid={`gallery-anchor-${sheet.id}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={`${styles.anchorBtn} ${isActive ? styles.anchorBtnActive : ''}`}
                    onClick={() => handleJumpToSheet(sheet.id)}
                  >
                    {sheet.label}
                  </button>
                );
              })}
            </div>

            <div className={styles.closeGroup}>
              <span className={styles.escBadge} aria-hidden="true">
                ESC
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className={styles.closeBtn}
                data-testid="gallery-close"
                aria-label="关闭画册预览"
                onClick={onClose}
              >
                <span>关闭</span>
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Mobile 2nd Row: Independently Scrollable Chapter Strip (zero viewport overflow) */}
          <div
            className={styles.navMobileRow}
            role="navigation"
            aria-label="移动端作品集章节导航"
          >
            {sheets.map((sheet) => {
              const isActive = activeSheetId === sheet.id;
              return (
                <button
                  key={`${sheet.id}-mobile`}
                  type="button"
                  aria-current={isActive ? 'true' : undefined}
                  className={`${styles.anchorBtn} ${isActive ? styles.anchorBtnActive : ''}`}
                  onClick={() => handleJumpToSheet(sheet.id)}
                >
                  {sheet.label}
                </button>
              );
            })}
          </div>
        </header>

        {/* Centered High-Res Scroll Canvas */}
        <div className={styles.canvasWrap} onClick={handleBackdropClick}>
          <div className={styles.canvas}>
            {sheets.map((sheet, index) => {
              const sheetNum = String(index + 1).padStart(2, '0');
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
                  <div className={styles.sheetHeader}>
                    <span className={styles.sheetMeta}>
                      {sheetNum} / {totalCount} · {sheet.label}
                    </span>
                    <span className={styles.sheetDims}>
                      {sheet.width} × {sheet.height}
                    </span>
                  </div>

                  <div className={styles.sheetFrame}>
                    <img
                      src={sheet.src}
                      alt={
                        sheet.caption
                          ? `${gallery.title} ${sheet.pageRange}：${sheet.caption}`
                          : `${gallery.title} ${sheet.label}`
                      }
                      width={sheet.width}
                      height={sheet.height}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      decoding={index === 0 ? 'sync' : 'async'}
                      className={styles.sheetImg}
                    />
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </div>

      {/* Floating Back-to-Top Action */}
      <button
        type="button"
        className={styles.backTopBtn}
        data-testid="gallery-back-top"
        aria-label="返回顶部"
        onClick={handleBackToTop}
      >
        <ArrowUp size={15} aria-hidden="true" />
        <span>返回顶部</span>
      </button>
    </div>
  );

  return createPortal(modalNode, document.body);
}
