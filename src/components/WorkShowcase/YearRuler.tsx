import type { AccentToken, ProjectItem } from '../../types/profile';
import styles from './WorkShowcase.module.css';

interface YearRulerProps {
  years: number[];
  projects: ProjectItem[];
  highlightedSlug: string | null;
  onSelectProject: (slug: string) => void;
}

function getAccentHex(accent: AccentToken): string {
  switch (accent) {
    case 'emerald':
      return '#10B981';
    case 'cobalt':
      return '#2D5BFF';
    case 'coral':
      return '#F25F5C';
    case 'amber':
      return '#F59E0B';
  }
}

export function YearRuler({
  years,
  projects,
  highlightedSlug,
  onSelectProject,
}: YearRulerProps) {
  const indexMap = new Map(projects.map((p, idx) => [p.slug, String(idx + 1).padStart(2, '0')]));

  return (
    <>
      {/* Desktop Precision Millimeter Year Ruler (104px) */}
      <aside className={styles.ruler} aria-label="作品年份刻度标尺" data-testid="year-ruler">
        <div className={styles.rulerTitle}>INDEX · YEAR</div>
        <div className={styles.rulerTrack}>
          {years.map((year, yearIdx) => {
            const yearProjects = projects.filter((p) => p.year === year);
            const isLast = yearIdx === years.length - 1;
            return (
              <div key={year} className={styles.yearGroup}>
                <div className={styles.yearHead}>
                  <span className={styles.majorTick} aria-hidden="true" />
                  <span className={styles.yearLabel}>{year}</span>
                </div>

                <div className={styles.ticksAndDots}>
                  <div className={styles.minorTickRow} aria-hidden="true">
                    <span className={styles.minorTick} />
                  </div>

                  {yearProjects.map((project) => {
                    const color = getAccentHex(project.accent);
                    const isActive = highlightedSlug === project.slug;
                    return (
                      <button
                        key={project.slug}
                        type="button"
                        data-testid={`year-ruler-dot-${project.slug}`}
                        className={`${styles.projectDotRow} ${isActive ? styles.projectDotRowActive : ''}`}
                        aria-label={`定位至 ${project.year} 年作品 ${project.title}`}
                        onClick={() => onSelectProject(project.slug)}
                      >
                        <span
                          className={styles.leaderLine}
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span
                          className={styles.projectDot}
                          style={{ backgroundColor: color }}
                          aria-hidden="true"
                        />
                        <span className={styles.projectDotIndex}>
                          {indexMap.get(project.slug)}
                        </span>
                      </button>
                    );
                  })}

                  <div className={styles.minorTickRow} aria-hidden="true">
                    <span className={styles.minorTickMid} />
                  </div>
                  <div className={styles.minorTickRow} aria-hidden="true">
                    <span className={styles.minorTick} />
                  </div>
                </div>

                {!isLast ? (
                  <div className={styles.rulerBridgeTicks} aria-hidden="true">
                    <span className={styles.minorTick} />
                    <span className={styles.minorTickMid} />
                    <span className={styles.minorTick} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Mobile Compact Horizontal Year Rail */}
      <div className={styles.rulerMobileRail} aria-label="移动端作品年份轨">
        <span className={styles.rulerTitle}>YEAR RAIL</span>
        {years.map((year) => {
          const yearProjects = projects.filter((p) => p.year === year);
          return (
            <span key={year} className={styles.mobileYearChip}>
              <span>{year}</span>
              {yearProjects.map((project) => (
                <span
                  key={project.slug}
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: '50%',
                    backgroundColor: getAccentHex(project.accent),
                    display: 'inline-block',
                  }}
                  aria-hidden="true"
                />
              ))}
            </span>
          );
        })}
      </div>
    </>
  );
}
