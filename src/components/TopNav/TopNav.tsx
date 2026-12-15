import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import type { NavAnchor, ViewMode } from '../../types/profile';
import type { NavTheme } from '../../hooks/useHeroNavTheme';
import { useReadingProgress } from '../../hooks/useMotionInteractions';
import styles from './TopNav.module.css';

interface TopNavProps {
  brandMark: string;
  navAnchors: NavAnchor[];
  mode: ViewMode;
  theme?: NavTheme;
  onModeChange: (mode: ViewMode) => void;
}

export function TopNav({
  brandMark,
  navAnchors,
  mode,
  theme = 'paper',
  onModeChange,
}: TopNavProps) {
  const compactBrand = brandMark.split('//')[0]?.trim() || brandMark.slice(0, 8);
  const isDarkroom = theme === 'darkroom';
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  useReadingProgress(progressBarRef);

  const handleRadioKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      onModeChange(mode === 'story' ? 'brief' : 'story');
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      onModeChange(mode === 'brief' ? 'story' : 'brief');
    }
  };

  return (
    <header
      className={`${styles.header} ${isDarkroom ? styles.headerDarkroom : styles.headerPaper}`}
      data-testid="top-nav"
      data-theme={theme}
    >
      <div className={styles.inner}>
        <a href="#top" className={styles.brand} aria-label={`${brandMark} 返回顶部`}>
          <span className={styles.brandDot} aria-hidden="true" />
          <span className={styles.brandFull}>{brandMark}</span>
          <span className={styles.brandCompact}>{compactBrand}</span>
        </a>

        <nav
          className={styles.navIsland}
          aria-label="主导航"
          data-testid="primary-nav"
        >
          {navAnchors.map((anchor) => (
            <a key={anchor.id} href={anchor.href} className={styles.navLink}>
              <span className={styles.navDesktopText}>
                <span>{anchor.labelZh}</span>
                <span className={styles.navEn}>{anchor.labelEn}</span>
              </span>
              <span className={styles.navMobileText}>{anchor.shortMobileLabel}</span>
            </a>
          ))}
        </nav>

        <div
          className={styles.modeSwitcher}
          role="radiogroup"
          aria-label="视图模式切换"
          data-testid="mode-switcher"
          data-mode={mode}
        >
          <span
            className={`${styles.modeThumb} ${mode === 'brief' ? styles.modeThumbBrief : ''}`}
            data-testid="mode-switcher-thumb"
            data-mode={mode}
            aria-hidden="true"
          />
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'story'}
            data-testid="mode-btn-story"
            className={`${styles.modeBtn} ${mode === 'story' ? styles.modeBtnActive : ''}`}
            onClick={() => onModeChange('story')}
            onKeyDown={handleRadioKeyDown}
          >
            <span className={styles.modeLabelDesktop}>故事态</span>
            <span className={styles.modeLabelMobile}>故事</span>
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={mode === 'brief'}
            data-testid="mode-btn-brief"
            className={`${styles.modeBtn} ${mode === 'brief' ? styles.modeBtnActive : ''}`}
            onClick={() => onModeChange('brief')}
            onKeyDown={handleRadioKeyDown}
          >
            <span className={styles.modeLabelDesktop}>极速态</span>
            <span className={styles.modeLabelMobile}>极速</span>
          </button>
        </div>
      </div>

      <div
        ref={progressBarRef}
        className={styles.readingProgressBar}
        data-testid="reading-progress-bar"
        data-theme={theme}
        aria-hidden="true"
      />
    </header>
  );
}
