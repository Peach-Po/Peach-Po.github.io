import type { AccentToken, ProjectItem } from '../../types/profile';
import styles from './WorkShowcase.module.css';

interface Folder3DPreviewProps {
  project: ProjectItem;
  indexLabel: string;
}

function getFolderClasses(accent: AccentToken): {
  back: string;
  front: string;
  barColor: string;
} {
  switch (accent) {
    case 'emerald':
      return {
        back: styles.accentEmeraldBack ?? '',
        front: styles.accentEmeraldFront ?? '',
        barColor: '#168250',
      };
    case 'cobalt':
      return {
        back: styles.accentCobaltBack ?? '',
        front: styles.accentCobaltFront ?? '',
        barColor: '#2563EB',
      };
    case 'coral':
      return {
        back: styles.accentCoralBack ?? '',
        front: styles.accentCoralFront ?? '',
        barColor: '#EA580C',
      };
    case 'amber':
      return {
        back: styles.accentAmberBack ?? '',
        front: styles.accentAmberFront ?? '',
        barColor: '#D97706',
      };
  }
}

export function Folder3DPreview({ project, indexLabel }: Folder3DPreviewProps) {
  const theme = getFolderClasses(project.accent);
  const previewLines =
    project.folderPreviewLines && project.folderPreviewLines.length > 0
      ? project.folderPreviewLines
      : [project.title, project.impactMetric];
  const hasCover = Boolean(project.coverImage);

  return (
    <div
      className={styles.folderStage}
      data-testid={`project-preview-stage-${project.slug}`}
    >
      {/* Layer A (Default opacity: 1): 3-Layer Tactile 3D Folder */}
      <div
        className={`${styles.folderLayer} ${hasCover ? styles.folderLayerSwitchable : ''}`}
        data-testid={`folder-3d-${project.slug}`}
        data-preview-layer="folder"
        aria-hidden="true"
      >
        <div className={styles.folder3d}>
          {/* Layer 1: Backplate + top-left rounded folder tab */}
          <div
            className={`${styles.folderBack} ${theme.back}`}
            data-folder-layer="back"
          />

          {/* Layer 2: Peeking crisp white UI miniature paper sheet */}
          <div className={styles.folderSheet} data-folder-layer="sheet">
            <div className={styles.sheetTitle}>{previewLines[0]}</div>
            {previewLines[1] ? <div className={styles.sheetLine}>{previewLines[1]}</div> : null}
            <div className={styles.sheetBars}>
              <span
                className={styles.sheetBarPrimary}
                style={{ backgroundColor: theme.barColor }}
              />
              <span className={styles.sheetBarMuted} />
            </div>
          </div>

          {/* Layer 3: Translucent gradient glossy front folder cover */}
          <div
            className={`${styles.folderFront} ${theme.front}`}
            data-folder-layer="front"
          >
            <div className={styles.folderFrontTop}>
              <span>CASE {indexLabel}</span>
              <span>{project.year}</span>
            </div>
            <div className={styles.folderFrontFooter}>
              {previewLines[2] || project.tags.slice(0, 2).join(' · ')}
            </div>
          </div>
        </div>
      </div>

      {/* Layer B (Hover / Focus-Within opacity: 1): Real 1920x1200 Cover Screenshot */}
      {hasCover && project.coverImage ? (
        <div
          className={styles.coverLayer}
          data-testid={`project-hover-cover-${project.slug}`}
          data-preview-layer="cover"
        >
          <img
            src={project.coverImage}
            alt={`${project.title} 真实界面预览`}
            width={project.coverNaturalWidth ?? 1920}
            height={project.coverNaturalHeight ?? 1200}
            loading="eager"
            decoding="async"
            className={styles.coverHoverImg}
            style={
              project.coverObjectPosition
                ? { objectPosition: project.coverObjectPosition }
                : undefined
            }
          />
        </div>
      ) : null}
    </div>
  );
}
