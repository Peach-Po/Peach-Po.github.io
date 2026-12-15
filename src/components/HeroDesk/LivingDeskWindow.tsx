import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
import type { DeskConfig, DeskItem, ProjectItem } from '../../types/profile';
import { resolveProjectAction } from '../../data/selectors';
import { isSafeUrl } from '../../data/validators';
import styles from './HeroDesk.module.css';

interface LivingDeskWindowProps {
  desk?: DeskConfig;
  deskItems: DeskItem[];
  flagshipProject: ProjectItem | null;
  clockText: string;
  activeItem: DeskItem | null;
  collectedCount: number;
  targetCount: number;
  hasUnlockedEgg: boolean;
  isCollected: (id: string) => boolean;
  onSelectItem: (id: string) => void;
  onClosePopover: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onStampBarClick: () => void;
}

export function LivingDeskWindow({
  desk,
  deskItems,
  flagshipProject,
  clockText,
  activeItem,
  collectedCount,
  targetCount,
  hasUnlockedEgg,
  isCollected,
  onSelectItem,
  onClosePopover,
  onOpenProject,
  onStampBarClick,
}: LivingDeskWindowProps) {
  useEffect(() => {
    if (!activeItem) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClosePopover();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeItem, onClosePopover]);

  const hasDeskPhoto = isSafeUrl(desk?.deskImageUrl);
  const flagshipAction = flagshipProject ? resolveProjectAction(flagshipProject) : null;
  const polaroidMetric = flagshipProject
    ? flagshipProject.polaroidNote || flagshipProject.impactMetric
    : '';
  const flagshipPeriod = flagshipProject
    ? flagshipProject.displayPeriod || String(flagshipProject.year)
    : '';

  const renderPolaroidInner = () => {
    if (!flagshipProject || !flagshipAction) return null;
    return (
      <>
        <div className={styles.polaroidEyebrow}>
          <span>★ FLAGSHIP · {flagshipPeriod}</span>
          <span>
            {flagshipAction.kind === 'direct'
              ? `${flagshipAction.ctaLabel} ↗`
              : flagshipAction.kind === 'drawer'
                ? '查看 →'
                : ''}
          </span>
        </div>
        <div className={styles.polaroidTitle}>{flagshipProject.title}</div>
        <div className={styles.polaroidMetric}>{polaroidMetric}</div>
      </>
    );
  };

  return (
    <div className={styles.deskWindow} data-testid="living-desk-window">
      <div className={styles.deskBar}>
        <div className={styles.windowDots} aria-hidden="true">
          <span className={styles.dotRed} />
          <span className={styles.dotAmber} />
          <span className={styles.dotGreen} />
        </div>
        <span className={styles.deskBarTitle}>{desk?.windowTitle || 'portfolio.design'}</span>
        <span className={styles.deskClock} data-testid="desk-clock">
          {clockText}
        </span>
      </div>

      <div className={styles.deskStage}>
        {hasDeskPhoto && desk?.deskImageUrl ? (
          <>
            <img
              src={desk.deskImageUrl}
              alt="暖光暮色设计工作台氛围主视觉"
              className={styles.deskPhoto}
            />
            <div className={styles.deskVignette} aria-hidden="true" />
          </>
        ) : (
          <div className={styles.deskFallbackGlow} aria-hidden="true" />
        )}

        {/* Interactive Desk Item Hotspots — strictly zero rendered when deskItems is empty */}
        {deskItems.length > 0
          ? deskItems.map((item) => {
              const collected = isCollected(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`desk-hotspot-${item.id}`}
                  aria-label={`探索书桌小物：${item.name}`}
                  aria-pressed={collected}
                  className={`${styles.hotspotBtn} ${collected ? styles.hotspotCollected : ''}`}
                  style={{
                    left: `${item.hotspot.xPct}%`,
                    top: `${item.hotspot.yPct}%`,
                  }}
                  onClick={() => onSelectItem(item.id)}
                >
                  <span className={styles.hotspotPulse} aria-hidden="true" />
                  <span className={styles.hotspotEmoji} aria-hidden="true">
                    {item.emoji}
                  </span>
                </button>
              );
            })
          : null}

        {/* Sticky Note — strictly zero rendered when stickyNote is omitted */}
        {desk?.stickyNote ? (
          <div className={styles.stickyNote} data-testid="desk-sticky-note">
            <div className={styles.stickyTitle}>{desk.stickyNote.title}</div>
            <p className={styles.stickyBody}>{desk.stickyNote.body}</p>
            {desk.stickyNote.signature ? (
              <div className={styles.stickySignature}>{desk.stickyNote.signature}</div>
            ) : null}
          </div>
        ) : null}

        {/* Bottom-Left Frosted Polaroid Flagship Card (native <a> direct link) */}
        {flagshipProject && flagshipAction && !activeItem ? (
          flagshipAction.kind === 'direct' ? (
            <a
              href={flagshipAction.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={flagshipAction.ariaLabel}
              className={styles.polaroidCard}
              data-testid="desk-polaroid-card"
              data-project-action="direct"
            >
              {renderPolaroidInner()}
            </a>
          ) : flagshipAction.kind === 'drawer' ? (
            <button
              type="button"
              aria-label={flagshipAction.ariaLabel}
              className={styles.polaroidCard}
              data-testid="desk-polaroid-card"
              data-project-action="drawer"
              onClick={() => onOpenProject(flagshipProject)}
            >
              {renderPolaroidInner()}
            </button>
          ) : (
            <div
              className={styles.polaroidCard}
              data-testid="desk-polaroid-card"
              data-project-action="static"
            >
              {renderPolaroidInner()}
            </div>
          )
        ) : null}

        {/* Active Desk Item Note Popover */}
        {activeItem ? (
          <div
            className={styles.itemPopover}
            role="status"
            aria-live="polite"
            data-testid="desk-item-popover"
          >
            <div className={styles.popoverHeader}>
              <div className={styles.popoverTitle}>
                <span aria-hidden="true">{activeItem.emoji}</span>
                <span>{activeItem.name}</span>
                <span className={styles.popoverTag}>已点亮印章</span>
              </div>
              <button
                type="button"
                className={styles.popoverClose}
                aria-label="关闭小物注脚"
                onClick={onClosePopover}
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <p className={styles.popoverNote}>{activeItem.note}</p>
          </div>
        ) : null}
      </div>

      {/* Built-in Desk Window Footer Bar — strictly hidden when deskItems is empty */}
      {deskItems.length > 0 && targetCount > 0 ? (
        <div className={styles.deskFooterBar}>
          <span className={styles.deskFooterHint}>点击图中脉冲点探索书桌小物</span>
          <button
            type="button"
            className={styles.deskStampChip}
            data-testid="desk-stamp-inline"
            onClick={onStampBarClick}
          >
            <Sparkles size={12} aria-hidden="true" />
            <span>
              彩蛋 {collectedCount}/{targetCount}
              {hasUnlockedEgg ? ' · 已解锁' : ''}
            </span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
