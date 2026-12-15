import { useEffect, useRef, useState } from 'react';
import type { AccentToken, BioSegment } from '../../types/profile';
import { useScrollReveal } from '../../hooks/useMotionInteractions';
import styles from './HeroDesk.module.css';

interface EditorialIntroBandProps {
  bioSegments: BioSegment[];
  reducedMotion?: boolean;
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

export function EditorialIntroBand({
  bioSegments,
  reducedMotion = false,
}: EditorialIntroBandProps) {
  const { revealRef, isRevealed } = useScrollReveal(reducedMotion);
  const [bouncedIdx, setBouncedIdx] = useState<number | null>(null);
  const bounceTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (bounceTimerRef.current !== null) {
        window.clearTimeout(bounceTimerRef.current);
      }
    };
  }, []);

  if (bioSegments.length === 0) return null;

  const handleBadgePop = (idx: number) => {
    if (reducedMotion) return;
    setBouncedIdx(idx);
    if (bounceTimerRef.current !== null) {
      window.clearTimeout(bounceTimerRef.current);
    }
    bounceTimerRef.current = window.setTimeout(() => {
      setBouncedIdx(null);
    }, 340);
  };

  return (
    <div
      ref={revealRef}
      className={styles.editorialWrap}
      data-testid="editorial-intro"
      data-reveal="true"
      data-revealed={isRevealed ? 'true' : 'false'}
    >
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
                  className={`${styles.inlineBadge} ${getBadgeAccentClass(segment.accent)} ${
                    bouncedIdx === index ? styles.inlineBadgePop : ''
                  }`}
                  onClick={() => handleBadgePop(index)}
                >
                  {segment.icon ? (
                    <span className={styles.inlineBadgeIcon} aria-hidden="true">
                      {segment.icon}
                    </span>
                  ) : null}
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
