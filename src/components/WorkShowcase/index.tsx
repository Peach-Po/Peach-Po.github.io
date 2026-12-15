import { useState } from 'react';
import type { GalleryModalPayload, ProjectItem, ViewMode } from '../../types/profile';
import { ProjectCard } from './ProjectCard';
import { YearRuler } from './YearRuler';
import styles from './WorkShowcase.module.css';

interface WorkShowcaseProps {
  projects: ProjectItem[];
  years: number[];
  mode: ViewMode;
  reducedMotion: boolean;
  onOpenProject: (project: ProjectItem, triggerEl: HTMLElement | null) => void;
  onOpenGallery: (payload: GalleryModalPayload, triggerEl: HTMLElement | null) => void;
}

export function WorkShowcase({
  projects,
  years,
  mode,
  reducedMotion,
  onOpenProject,
  onOpenGallery,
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
            ? '极速成果概览：前三项支持一键直达线上产品，第四项一键打开 39 页高清作品集预览。'
            : '1 项当前项目 + 3 项精选代表作。前三项点击直达线上产品，第四项点击直览 39 页完整作品集。'}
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
              highlighted={highlightedSlug === project.slug}
              onOpenProject={onOpenProject}
              onOpenGallery={onOpenGallery}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
