import { useEffect, useRef } from 'react';
import { ArrowUpRight, Code2, X } from 'lucide-react';
import type { ProjectItem } from '../../types/profile';
import { resolveProjectAction } from '../../data/selectors';
import styles from './WorkShowcase.module.css';

interface CaseStudyDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function CaseStudyDrawer({ project, onClose }: CaseStudyDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const canRender = Boolean(
    project && resolveProjectAction(project).kind === 'drawer' && project.caseStudy,
  );

  useEffect(() => {
    if (!canRender) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canRender, onClose]);

  if (!canRender || !project || !project.caseStudy) return null;

  const { caseStudy } = project;

  return (
    <div
      className={styles.drawerBackdrop}
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="case-study-title"
        className={styles.drawerPanel}
        data-testid="case-study-drawer"
      >
        <div className={styles.drawerHeader}>
          <div>
            <div className={styles.drawerMeta}>
              {project.displayPeriod || project.year} · {project.role}
              {project.isFlagship ? ' · ★ 当前项目' : ''}
            </div>
            <h2 id="case-study-title" className={styles.drawerTitle}>
              {project.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className={styles.drawerClose}
            data-testid="case-study-close"
            aria-label="关闭项目详情"
            onClick={onClose}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        {caseStudy.metrics && caseStudy.metrics.length > 0 ? (
          <div className={styles.drawerMetrics}>
            {caseStudy.metrics.map((metric) => (
              <span key={metric} className={styles.drawerMetricChip}>
                {metric}
              </span>
            ))}
          </div>
        ) : null}

        <div className={styles.drawerBlock}>
          <div className={styles.drawerBlockLabel}>01 · 问题背景 / PROBLEM</div>
          <p className={styles.drawerText}>{caseStudy.problem}</p>
        </div>

        <div className={styles.drawerBlock}>
          <div className={styles.drawerBlockLabel}>02 · 关键行动 / ACTIONS</div>
          <div className={styles.drawerList}>
            {caseStudy.actions.map((action, idx) => (
              <div key={idx} className={styles.drawerListItem}>
                <span className={styles.drawerBullet} aria-hidden="true">
                  →
                </span>
                <span>{action}</span>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.drawerBlock}>
          <div className={styles.drawerBlockLabel}>03 · 量化成果 / OUTCOME</div>
          <p className={styles.drawerText}>{caseStudy.outcome}</p>
        </div>

        {project.externalUrl || project.repoUrl ? (
          <div className={styles.drawerLinks}>
            {project.externalUrl ? (
              <a
                href={project.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerLinkPrimary}
              >
                <span>访问线上主页</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </a>
            ) : null}
            {project.repoUrl && project.repoUrl !== project.externalUrl ? (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.drawerLinkSecondary}
              >
                <Code2 size={15} aria-hidden="true" />
                <span>查看源码仓库</span>
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default CaseStudyDrawer;
