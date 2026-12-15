import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { CuratedToolFilter, CuratedToolItem } from '../../types/profile';
import styles from './DesignAssets.module.css';

interface CuratedToolsTabProps {
  vibeCodingTools: CuratedToolItem[];
  goodCaseTools: CuratedToolItem[];
}

export function CuratedToolsTab({
  vibeCodingTools,
  goodCaseTools,
}: CuratedToolsTabProps) {
  const [filter, setFilter] = useState<CuratedToolFilter>('all');
  const totalCount = vibeCodingTools.length + goodCaseTools.length;

  const showVibe =
    (filter === 'all' || filter === 'vibe-coding') && vibeCodingTools.length > 0;
  const showGoodCase =
    (filter === 'all' || filter === 'good-case') && goodCaseTools.length > 0;

  return (
    <div className={styles.tabContent}>
      {/* Filter Pills Bar (role="group" + aria-pressed) */}
      <div className={styles.filterBar} role="group" aria-label="工具分类筛选">
        <button
          type="button"
          aria-pressed={filter === 'all'}
          data-testid="tools-filter-all"
          className={`${styles.filterPill} ${
            filter === 'all' ? styles.filterPillActive : ''
          }`}
          onClick={() => setFilter('all')}
        >
          全部 ({totalCount})
        </button>

        <button
          type="button"
          aria-pressed={filter === 'vibe-coding'}
          data-testid="tools-filter-vibe"
          className={`${styles.filterPill} ${
            filter === 'vibe-coding' ? styles.filterPillActive : ''
          }`}
          onClick={() => setFilter('vibe-coding')}
        >
          Vibe Coding 工具 ({vibeCodingTools.length})
        </button>

        <button
          type="button"
          aria-pressed={filter === 'good-case'}
          data-testid="tools-filter-goodcase"
          className={`${styles.filterPill} ${
            filter === 'good-case' ? styles.filterPillActive : ''
          }`}
          onClick={() => setFilter('good-case')}
        >
          Good Case 灵感 ({goodCaseTools.length})
        </button>
      </div>

      {/* Filtered Groups with 200ms fade-slide transition */}
      <div key={filter} className={styles.filterAnimated}>
      {/* Group 1: Vibe Coding Tools (5 Detailed Cards) */}
      {showVibe ? (
        <section className={styles.modalBlock}>
          <div className={styles.blockLabel}>
            VIBE CODING · 设计师效率工具合辑（{vibeCodingTools.length} 项）
          </div>
          <div className={styles.vibeGrid}>
            {vibeCodingTools.map((tool, idx) => {
              const isLastOdd =
                vibeCodingTools.length % 2 === 1 && idx === vibeCodingTools.length - 1;
              return (
                <a
                  key={tool.id}
                  href={tool.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-testid={`tool-link-${tool.id}`}
                  className={`${styles.vibeCard} ${isLastOdd ? styles.vibeCardSpanFull : ''}`}
                >
                  <div className={styles.vibeCardTop}>
                    <div className={styles.vibeNameRow}>
                      <span className={styles.vibeName}>{tool.name}</span>
                      {tool.tag ? (
                        <span className={styles.badgeEmerald}>{tool.tag}</span>
                      ) : null}
                    </div>
                    <ArrowUpRight
                      size={16}
                      className={styles.externalArrow}
                      aria-hidden="true"
                    />
                  </div>
                  <p className={styles.vibeDesc}>{tool.description}</p>
                </a>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Group 2: Good Case Inspiration Index (12 Compact Editorial Cards) */}
      {showGoodCase ? (
        <section className={styles.modalBlock}>
          <div className={styles.blockLabel}>
            GOOD CASE · 精选设计灵感与案例库（{goodCaseTools.length} 项）
          </div>
          <div className={styles.goodCaseGrid}>
            {goodCaseTools.map((item, idx) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                data-testid={`tool-link-${item.id}`}
                className={styles.goodCaseCard}
              >
                <div className={styles.goodCaseTop}>
                  <span className={styles.goodCaseIdx}>
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <ArrowUpRight
                    size={14}
                    className={styles.externalArrow}
                    aria-hidden="true"
                  />
                </div>
                <div className={styles.goodCaseName}>{item.name}</div>
                <div className={styles.goodCaseDesc}>{item.description}</div>
              </a>
            ))}
          </div>
        </section>
      ) : null}
      </div>
    </div>
  );
}
