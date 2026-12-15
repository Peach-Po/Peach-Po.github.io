import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { DeskItem, NoteItem, ShelfItem, ViewMode } from '../../types/profile';
import styles from './DeskShelf.module.css';

interface DeskShelfProps {
  shelfItems: ShelfItem[];
  notes: NoteItem[];
  deskItems: DeskItem[];
  mode: ViewMode;
  activeDeskItem: DeskItem | null;
  collectedCount: number;
  targetCount: number;
  isCollected: (id: string) => boolean;
  onSelectDeskItem: (id: string) => void;
}

const CATEGORY_LABELS: Record<ShelfItem['category'], string> = {
  book: '书单',
  podcast: '播客',
  film: '影像',
  tool: '工具栈',
};

interface EditorialEntry {
  id: string;
  date: string;
  title: string;
  note?: string;
  category: string;
  readTime?: string;
  url?: string;
  group: 'shelf' | 'notes';
}

export function DeskShelf({
  shelfItems,
  notes,
  deskItems,
  mode,
  activeDeskItem,
  collectedCount,
  targetCount,
  isCollected,
  onSelectDeskItem,
}: DeskShelfProps) {
  const [tab, setTab] = useState<'all' | 'shelf' | 'notes'>('all');

  const hasShelf = shelfItems.length > 0;
  const hasNotes = notes.length > 0;
  const hasDesk = deskItems.length > 0;

  if (!hasShelf && !hasNotes && !hasDesk) return null;

  const entries: EditorialEntry[] = [
    ...notes.map((n) => ({
      id: n.id,
      date: n.date,
      title: n.title,
      note: n.excerpt,
      category: n.category,
      readTime: n.readTime,
      url: n.url,
      group: 'notes' as const,
    })),
    ...shelfItems.map((s) => ({
      id: s.id,
      date: s.date || '常驻',
      title: s.title,
      note: s.note || s.creator,
      category: CATEGORY_LABELS[s.category],
      readTime: s.readTime,
      url: s.url,
      group: 'shelf' as const,
    })),
  ];

  const visibleEntries =
    tab === 'all' ? entries : entries.filter((entry) => entry.group === tab);

  return (
    <section id="shelf" className={styles.section} data-testid="section-shelf">
      <div className={styles.header}>
        <div>
          <div className={styles.eyebrow}>03 · DESK &amp; SHELF</div>
          <h2 className={styles.heading}>书桌品味角</h2>
        </div>

        {hasShelf && hasNotes ? (
          <div className={styles.tabs} role="tablist" aria-label="书桌内容筛选">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'all'}
              className={`${styles.tabBtn} ${tab === 'all' ? styles.tabBtnActive : ''}`}
              onClick={() => setTab('all')}
            >
              全部
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'notes'}
              className={`${styles.tabBtn} ${tab === 'notes' ? styles.tabBtnActive : ''}`}
              onClick={() => setTab('notes')}
            >
              随笔
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'shelf'}
              className={`${styles.tabBtn} ${tab === 'shelf' ? styles.tabBtnActive : ''}`}
              onClick={() => setTab('shelf')}
            >
              品味书架
            </button>
          </div>
        ) : null}
      </div>

      {visibleEntries.length > 0 ? (
        <div className={styles.shelfList} data-testid="shelf-list">
          {visibleEntries.map((entry) => (
            <div key={entry.id} className={styles.shelfRow}>
              <span className={styles.rowDate}>{entry.date}</span>
              <div className={styles.rowMain}>
                <div className={styles.rowTitle}>
                  {entry.url ? (
                    <a
                      href={entry.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {entry.title} <ArrowUpRight size={13} style={{ display: 'inline' }} aria-hidden="true" />
                    </a>
                  ) : (
                    entry.title
                  )}
                </div>
                {entry.note ? <p className={styles.rowNote}>{entry.note}</p> : null}
              </div>
              <div className={styles.rowRight}>
                <span className={styles.catChip}>{entry.category}</span>
                {entry.readTime ? <span className={styles.readTime}>{entry.readTime}</span> : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {hasDesk && mode === 'story' ? (
        <div className={styles.deskStripCard}>
          <div className={styles.deskStripHead}>
            <span className={styles.deskStripLabel}>ON MY DESK · 点按收集书桌印章</span>
            <span className={styles.deskStripHint} data-testid="desk-strip-progress">
              进度 {collectedCount}/{targetCount} · 与首屏书桌热区同步
            </span>
          </div>

          <div className={styles.deskStripGrid}>
            {deskItems.map((item) => {
              const collected = isCollected(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  data-testid={`desk-strip-item-${item.id}`}
                  aria-pressed={collected}
                  className={`${styles.deskStripBtn} ${
                    collected ? styles.deskStripBtnCollected : ''
                  }`}
                  onClick={() => onSelectDeskItem(item.id)}
                >
                  <span className={styles.deskStripEmoji} aria-hidden="true">
                    {item.emoji}
                  </span>
                  <span className={styles.deskStripName}>{item.name}</span>
                  <span className={styles.deskStripStatus}>
                    {collected ? '✓ 已发现' : '点按查看'}
                  </span>
                </button>
              );
            })}
          </div>

          {activeDeskItem ? (
            <div className={styles.deskStripNote} role="status">
              <strong>
                {activeDeskItem.emoji} {activeDeskItem.name}：
              </strong>
              {activeDeskItem.note}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

export default DeskShelf;
