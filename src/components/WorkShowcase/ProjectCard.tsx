import { useRef } from 'react';
import type { CSSProperties } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ProjectItem, ViewMode } from '../../types/profile';
import { getValidSecondaryGallery, resolveProjectAction } from '../../data/selectors';
import { useCardGlowHandlers, useScrollReveal } from '../../hooks/useMotionInteractions';
import { Folder3DPreview } from './Folder3DPreview';
import styles from './WorkShowcase.module.css';

interface ProjectCardProps {
  project: ProjectItem;
  index: number;
  mode: ViewMode;
  reducedMotion?: boolean;
  highlighted: boolean;
  onOpenProject: (project: ProjectItem, triggerEl: HTMLElement | null) => void;
  onOpenGallery: (galleryId: string, triggerEl: HTMLElement | null) => void;
  onPrefetchGallery?: () => void;
}

export function ProjectCard({
  project,
  index,
  mode,
  reducedMotion = false,
  highlighted,
  onOpenProject,
  onOpenGallery,
  onPrefetchGallery,
}: ProjectCardProps) {
  const indexLabel = String(index + 1).padStart(2, '0');
  const periodLabel = project.displayPeriod || String(project.year);
  const action = resolveProjectAction(project);
  const secondaryGallery = getValidSecondaryGallery(project);
  const galleryCtaRef = useRef<HTMLButtonElement | null>(null);
  const cardGlow = useCardGlowHandlers(reducedMotion);
  const { revealRef, isRevealed } = useScrollReveal(reducedMotion || mode === 'brief');
  const revealDelay = `${Math.min(index * 55, 165)}ms`;

  const handleDrawerOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (action.kind === 'drawer') {
      onOpenProject(project, event.currentTarget);
    }
  };

  const handleGalleryOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (action.kind === 'gallery') {
      onOpenGallery(
        `${project.slug}:primary`,
        galleryCtaRef.current ?? event.currentTarget,
      );
    }
  };

  const handleSecondaryGalleryOpen = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!secondaryGallery) return;
    onOpenGallery(`${project.slug}:secondary`, event.currentTarget);
  };

  return (
    <article
      ref={revealRef}
      id={`project-${project.slug}`}
      data-testid={`project-card-${project.slug}`}
      data-project-action={action.kind}
      data-flagship={project.isFlagship ? 'true' : undefined}
      data-reveal={mode === 'story' ? 'true' : undefined}
      data-revealed={mode === 'story' ? (isRevealed ? 'true' : 'false') : undefined}
      style={mode === 'story' ? ({ '--reveal-delay': revealDelay } as CSSProperties) : undefined}
      onPointerMove={cardGlow.onPointerMove}
      onPointerLeave={cardGlow.onPointerLeave}
      className={`${styles.card} ${project.isFlagship ? styles.cardFlagship : ''} ${
        highlighted ? styles.cardHighlighted : ''
      }`}
    >
      <div className={styles.cardTopMeta}>
        <span className={styles.cardIndexYear}>
          {indexLabel} / {periodLabel}
        </span>

        {project.isFlagship ? (
          <span className={styles.flagshipBadge} data-testid="project-flagship-badge">
            <span className={styles.flagshipStar} aria-hidden="true">
              ★
            </span>
            <span>当前项目</span>
          </span>
        ) : (
          <span className={styles.roleBadge}>{project.role}</span>
        )}
      </div>

      {mode === 'story' ? (
        action.kind === 'direct' ? (
          <a
            href={action.href}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={-1}
            aria-hidden="true"
            className={styles.previewDirectLink}
            data-testid={`project-preview-link-${project.slug}`}
          >
            <Folder3DPreview project={project} indexLabel={indexLabel} />
          </a>
        ) : action.kind === 'gallery' ? (
          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className={styles.previewGalleryBtn}
            data-testid={`project-preview-gallery-${project.slug}`}
            onClick={handleGalleryOpen}
          >
            <Folder3DPreview project={project} indexLabel={indexLabel} />
          </button>
        ) : (
          <Folder3DPreview project={project} indexLabel={indexLabel} />
        )
      ) : null}

      <div className={styles.cardBody}>
        <h3 className={styles.cardTitle}>{project.title}</h3>
        <p className={styles.cardSummary}>{project.summary}</p>
        <div className={styles.metricPill}>{project.impactMetric}</div>
      </div>

      <div className={styles.cardFooter}>
        <div className={styles.tags}>
          {project.tags.slice(0, 2).map((tag) => (
            <span key={tag} className={styles.tag}>
              {tag}
            </span>
          ))}
        </div>

        <div className={styles.ctaGroup}>
          {action.kind === 'direct' ? (
            <a
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={action.ariaLabel}
              className={styles.directCta}
              data-testid={`project-direct-cta-${project.slug}`}
            >
              <span>{action.ctaLabel}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ) : action.kind === 'gallery' ? (
            <button
              ref={galleryCtaRef}
              type="button"
              className={secondaryGallery ? styles.directCta : styles.openCta}
              onClick={handleGalleryOpen}
              onMouseEnter={onPrefetchGallery}
              onFocus={onPrefetchGallery}
              aria-label={action.ariaLabel}
              data-testid={`project-gallery-cta-${project.slug}`}
            >
              <span>{action.ctaLabel}</span>
              <ArrowUpRight size={secondaryGallery ? 14 : 15} aria-hidden="true" />
            </button>
          ) : action.kind === 'drawer' ? (
            <button
              type="button"
              className={styles.openCta}
              onClick={handleDrawerOpen}
              aria-label={action.ariaLabel}
              data-testid={`project-drawer-cta-${project.slug}`}
            >
              <span>{action.ctaLabel}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ) : null}

          {secondaryGallery ? (
            <>
              {action.kind !== 'static' ? (
                <span className={styles.ctaDivider} aria-hidden="true" />
              ) : null}
              <button
                type="button"
                className={styles.openCta}
                data-testid={`project-brand-cta-${project.slug}`}
                aria-label={`打开 ${project.title} ${secondaryGallery.ctaLabel} 预览`}
                onClick={handleSecondaryGalleryOpen}
                onMouseEnter={onPrefetchGallery}
                onFocus={onPrefetchGallery}
              >
                <span>{secondaryGallery.ctaLabel}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}
