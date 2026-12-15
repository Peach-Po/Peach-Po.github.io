import type { AccentToken, BioSegment } from '../../types/profile';
import styles from './HeroDesk.module.css';

interface EditorialIntroBandProps {
  bioSegments: BioSegment[];
}

function getBadgeAccentClass(accent: AccentToken): string {
  switch (accent) {
    case 'cobalt':
      return styles.badgeCobalt ?? '';
    case 'coral':
      return styles.badgeCoral ?? '';
    case 'emerald':
      return styles.badgeEmerald ?? '';
    case 'amber':
      return styles.badgeAmber ?? '';
  }
}

export function EditorialIntroBand({ bioSegments }: EditorialIntroBandProps) {
  if (bioSegments.length === 0) return null;

  return (
    <div className={styles.editorialWrap} data-testid="editorial-intro">
      <div className={styles.editorialCard}>
        <div className={styles.editorialLeft}>
          <span className={styles.editorialEyebrow}>00 · EDITORIAL NOTE</span>
          <span className={styles.editorialHeading}>关于李乐璇</span>
        </div>

        <p className={styles.editorialBio}>
          {bioSegments.map((segment, index) => {
            if (segment.kind === 'badge') {
              return (
                <span
                  key={index}
                  className={`${styles.inlineBadge} ${getBadgeAccentClass(segment.accent)}`}
                >
                  {segment.icon ? <span aria-hidden="true">{segment.icon}</span> : null}
                  <span>{segment.text}</span>
                </span>
              );
            }
            if (segment.kind === 'strong') {
              return (
                <strong key={index} className={styles.bioStrong}>
                  {segment.text}
                </strong>
              );
            }
            return <span key={index}>{segment.text}</span>;
          })}
        </p>
      </div>
    </div>
  );
}
