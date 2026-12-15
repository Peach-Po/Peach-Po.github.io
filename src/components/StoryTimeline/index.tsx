import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { AccentToken, ExperienceItem, ViewMode } from '../../types/profile';
import { useCardGlowHandlers, useScrollReveal } from '../../hooks/useMotionInteractions';
import styles from './StoryTimeline.module.css';

interface StoryTimelineProps {
  experiences: ExperienceItem[];
  mode: ViewMode;
  isFullWidth?: boolean;
  reducedMotion?: boolean;
}

function getTapbackClass(accent: AccentToken): string {
  switch (accent) {
    case 'emerald':
      return styles.tapEmerald ?? '';
    case 'cobalt':
      return styles.tapCobalt ?? '';
    case 'coral':
      return styles.tapCoral ?? '';
    case 'amber':
      return styles.tapAmber ?? '';
  }
}

function renderExperienceBody(
  exp: ExperienceItem,
  variant: 'story' | 'brief' | 'bubble',
) {
  const validHighlights = (exp.highlights ?? []).filter((item) => item.trim().length > 0);
  if (validHighlights.length > 0) {
    const listClass =
      variant === 'brief'
        ? styles.briefHighlightList
        : variant === 'bubble'
          ? styles.bubbleHighlightList
          : styles.highlightList;
    return (
      <div
        role="list"
        className={listClass}
        data-testid={`story-highlights-${exp.id}`}
      >
        {validHighlights.map((item, idx) => (
          <div key={idx} role="listitem" className={styles.highlightRow}>
            <span className={styles.highlightNum} aria-hidden="true">
              {String(idx + 1).padStart(2, '0')}
            </span>
            <span
              className={
                variant === 'brief' ? styles.briefHighlightText : styles.highlightText
              }
            >
              {item}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'brief') {
    return <p className={styles.resumeSummary}>{exp.summary}</p>;
  }
  if (variant === 'bubble') {
    return <p className={styles.bubbleSub}>{exp.summary}</p>;
  }
  return <p className={styles.fullSummary}>{exp.summary}</p>;
}

export function StoryTimeline({
  experiences,
  mode,
  isFullWidth = false,
  reducedMotion = false,
}: StoryTimelineProps) {
  const cardGlow = useCardGlowHandlers(reducedMotion);
  const { revealRef, isRevealed } = useScrollReveal(reducedMotion);

  if (experiences.length === 0) return null;

  return (
    <section
      id="story"
      className={`${styles.section} ${isFullWidth ? styles.sectionFull : ''}`}
      data-testid="section-story"
    >
      <div className={styles.header}>
        <div>
          <div className={styles.eyebrow}>02 · STORYLINE</div>
          <h2 className={styles.heading}>
            {mode === 'brief'
              ? '核心履历简表'
              : isFullWidth
                ? '关键经历节点'
                : '人生动态流'}
          </h2>
        </div>
        <span className={styles.modePill}>
          {mode === 'brief' ? 'BRIEF RESUME' : 'EXPERIENCE'}
        </span>
      </div>

      {mode === 'brief' ? (
        <div
          className={styles.resumeTableWrap}
          role="table"
          aria-label="精简履历表"
          data-testid="brief-resume-table"
        >
          {experiences.map((exp) => (
            <div key={exp.id} className={styles.resumeRow} role="row">
              <div className={styles.resumePeriod} role="cell">
                {exp.period}
              </div>
              <div className={styles.resumeMain} role="cell">
                <div className={styles.resumeOrgRole}>
                  {exp.url ? (
                    <a
                      href={exp.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.orgLink}
                    >
                      <span>{exp.organization}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  ) : (
                    exp.organization
                  )}{' '}
                  <span className={styles.resumeRoleSub}>· {exp.role}</span>
                </div>
                {renderExperienceBody(exp, 'brief')}
              </div>
            </div>
          ))}
        </div>
      ) : isFullWidth ? (
        <div
          ref={revealRef}
          className={styles.fullWidthList}
          role="feed"
          aria-label="关键经历节点"
        >
          {experiences.map((exp, idx) => {
            const hasAside = Boolean(exp.storyAside && exp.storyAside.trim().length > 0);
            const delayMs = Math.min(idx * 55, 165);
            return (
              <article
                key={exp.id}
                className={styles.fullRowCard}
                data-testid={`story-bubble-${exp.id}`}
                data-reveal="true"
                data-revealed={isRevealed ? 'true' : 'false'}
                style={{ '--reveal-delay': `${delayMs}ms` } as CSSProperties}
                onPointerMove={cardGlow.onPointerMove}
                onPointerLeave={cardGlow.onPointerLeave}
              >
                <div className={styles.fullRowLeft}>
                  <span className={styles.fullPeriod}>{exp.period}</span>
                  <h3 className={styles.fullOrg}>
                    {exp.url ? (
                      <a
                        href={exp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.orgLink}
                      >
                        <span>{exp.organization}</span>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    ) : (
                      exp.organization
                    )}
                  </h3>
                  <div className={styles.fullRole}>{exp.role}</div>
                </div>

                <div className={styles.fullRowRight}>
                  {renderExperienceBody(exp, 'story')}
                  {hasAside ? (
                    <blockquote
                      className={styles.storyAsideBox}
                      data-testid={`story-aside-${exp.id}`}
                    >
                      “{exp.storyAside}”
                    </blockquote>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className={styles.feed} role="feed" aria-label="对话式经历时间线">
          {experiences.map((exp) => {
            const hasAside = Boolean(exp.storyAside && exp.storyAside.trim().length > 0);
            return (
              <article key={exp.id} className={styles.storyItem}>
                <div className={styles.timestampRow}>
                  <span className={styles.period}>{exp.period}</span>
                  <span className={styles.orgLine}>
                    {exp.url ? (
                      <a
                        href={exp.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={styles.orgLink}
                      >
                        <span>{exp.organization}</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    ) : (
                      exp.organization
                    )}
                  </span>
                  <span className={styles.roleText}>· {exp.role}</span>
                </div>

                <div className={styles.bubbleWrap}>
                  <div
                    className={styles.bubble}
                    data-testid={`story-bubble-${exp.id}`}
                  >
                    {hasAside ? (
                      <>
                        <p
                          className={styles.bubbleQuote}
                          data-testid={`story-aside-${exp.id}`}
                        >
                          “{exp.storyAside}”
                        </p>
                        {renderExperienceBody(exp, 'bubble')}
                      </>
                    ) : (
                      <p className={styles.bubbleQuote}>{exp.summary}</p>
                    )}

                    {exp.tapback ? (
                      <span
                        className={`${styles.tapback} ${getTapbackClass(exp.tapback.accent)}`}
                        data-testid={`story-tapback-${exp.id}`}
                        aria-hidden="true"
                      >
                        {exp.tapback.symbol}
                      </span>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
