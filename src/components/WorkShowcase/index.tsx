import { useState } from 'react';
import type { ProjectItem, ViewMode } from '../../types/profile';
import { ProjectCard } from './ProjectCard';
import { YearRuler } from './YearRuler';
import styles from './WorkShowcase.module.css';

interface WorkShowcaseProps {
  projects: ProjectItem[];
  years: number[];
  mode: ViewMode;
  reducedMotion: boolean;
  onOpenProject: (project: ProjectItem, triggerEl: HTMLElement | null) => void;
  onOpenGallery: (galleryId: string, triggerEl: HTMLElement | null) => void;
  onPrefetchGallery?: () => void;
}

export function WorkShowcase({
  projects,
  years,
  mode,
  reducedMotion,
  onOpenProject,
  onOpenGallery,
  onPrefetchGallery,
}: WorkShowcaseProps) {
  const [highlightedSlug, setHighlightedSlug] = useState<string | null>(null);

  if (projects.length === 0) return null;

  const handleRulerSelect = (slug: string) => {
    setHighlightedSlug(slug);
    const el = document.getElementById(`project-${slug}`);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center' });
    }
  };

  return (
    <section id="work" className={styles.section} data-testid="section-work">
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow}>01 · SELECTED WORK</div>
          <h2 className={styles.heading}>精选代表作展柜</h2>
        </div>
        <p className={styles.subcopy}>
          {mode === 'brief'
            ? '极速成果概览：支持线上产品直达与设计语言、优化方案及 39 页高清作品集一键预览。'
            : '1 项当前项目 + 3 项精选代表作。支持线上产品直达与高清设计语言、优化方案及 39 页作品集沉浸预览。'}
        </p>
      </div>

      <div className={styles.workLayout}>
        <YearRuler
          years={years}
          projects={projects}
          highlightedSlug={highlightedSlug}
          onSelectProject={handleRulerSelect}
        />

        <div className={styles.grid}>
          {projects.map((project, index) => (
            <ProjectCard
              key={project.slug}
              project={project}
              index={index}
              mode={mode}
              reducedMotion={reducedMotion}
              highlighted={highlightedSlug === project.slug}
              onOpenProject={onOpenProject}
              onOpenGallery={onOpenGallery}
              onPrefetchGallery={onPrefetchGallery}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
