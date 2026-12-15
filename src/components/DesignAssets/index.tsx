import type { CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, Check, Copy } from 'lucide-react';
import type {
  DesignAssetsTab,
  SanitizedDesignAssets,
  ViewMode,
} from '../../types/profile';
import { useCopyText } from '../../hooks/useCopyText';
import {
  useCardGlowHandlers,
  useMagneticHandlers,
  useScrollReveal,
} from '../../hooks/useMotionInteractions';
import styles from './DesignAssets.module.css';

interface DesignAssetsSectionProps {
  assets: SanitizedDesignAssets;
  sectionNumber: string;
  mode: ViewMode;
  reducedMotion?: boolean;
  onOpenModal: (tab: DesignAssetsTab, triggerEl: HTMLElement | null) => void;
  onPrefetchModal?: () => void;
}

export function DesignAssetsSection({
  assets,
  sectionNumber,
  mode,
  reducedMotion = false,
  onOpenModal,
  onPrefetchModal,
}: DesignAssetsSectionProps) {
  const skill = assets.skillArchive;
  const tools = assets.curatedTools;
  const bothSides = assets.hasSkillAsset && assets.hasToolsAsset;

  const {
    status: skillMdCopyStatus,
    copied: isSkillMdCopied,
    copy: copySkillMd,
  } = useCopyText(skill?.skillTemplate.markdownContent ?? '', 2000, '已复制 SKILL.md 规则模板');

  const cardGlow = useCardGlowHandlers(reducedMotion);
  const magneticSkill = useMagneticHandlers(reducedMotion, 3);
  const magneticTools = useMagneticHandlers(reducedMotion, 3);
  const { revealRef, isRevealed } = useScrollReveal(reducedMotion || mode === 'brief');

  const goodCasePreview = assets.goodCaseTools.slice(0, 5);
  const goodCaseRemaining = Math.max(0, assets.goodCaseTools.length - goodCasePreview.length);

  return (
    <section
      id="assets"
      className={styles.section}
      data-testid="section-design-assets"
    >
      <div className={styles.sectionHeader}>
        <div>
          <div className={styles.eyebrow} data-testid="assets-eyebrow">
            {sectionNumber} · DESIGN ASSETS
          </div>
          <h2 className={styles.heading}>{assets.sectionTitle}</h2>
        </div>
        <p className={styles.subcopy}>{assets.sectionSubcopy}</p>
      </div>

      {mode === 'brief' ? (
        <div className={bothSides ? styles.briefGrid : styles.singleGrid}>
          {skill ? (
            <article
              className={`${styles.briefCard} ${styles.skillAccentCard}`}
              data-testid="asset-card-skill"
            >
              <div className={styles.briefTopRow}>
                <div className={styles.cardEyebrow}>
                  <span className={styles.dotEmerald} aria-hidden="true" />
                  <span>{skill.eyebrow}</span>
                </div>
                <span className={styles.badgeEmerald}>{skill.badge}</span>
              </div>

              <div className={styles.briefMiddleRow}>
                <h3 className={styles.briefTitle}>{skill.title}</h3>
                <div className={styles.briefRepoRow}>
                  {skill.repositories.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.repoMiniLink}
                    >
                      <span>{repo.shortName}</span>
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </div>

              <div className={styles.briefActions}>
                <button
                  type="button"
                  className={styles.primaryBtnCompact}
                  data-testid="open-assets-skill"
                  onClick={(e) => onOpenModal('skill', e.currentTarget)}
                  onMouseEnter={onPrefetchModal}
                  onFocus={onPrefetchModal}
                >
                  <span>展开 Skill</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className={`${styles.secondaryBtnCompact} ${
                    isSkillMdCopied ? styles.copiedBtn : ''
                  }`}
                  data-testid="copy-skill-md-entry"
                  onClick={() => {
                    void copySkillMd();
                  }}
                >
                  {isSkillMdCopied ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>
                    {isSkillMdCopied
                      ? '已复制 SKILL.md'
                      : skillMdCopyStatus === 'fallback'
                        ? '打开手动复制'
                        : '复制 SKILL.md'}
                  </span>
                </button>
              </div>
            </article>
          ) : null}

          {tools ? (
            <article className={styles.briefCard} data-testid="asset-card-tools">
              <div className={styles.briefTopRow}>
                <div className={styles.cardEyebrow}>
                  <span className={styles.dotCobalt} aria-hidden="true" />
                  <span>{tools.eyebrow}</span>
                </div>
                <span className={styles.badgeCobalt}>{tools.badge}</span>
              </div>

              <div className={styles.briefMiddleRow}>
                <h3 className={styles.briefTitle}>{tools.title}</h3>
                <span className={styles.countMeta}>
                  {assets.vibeCodingTools.length} 神器 + {assets.goodCaseTools.length} 灵感
                </span>
              </div>

              <div className={styles.briefActions}>
                <button
                  type="button"
                  className={styles.primaryBtnCompact}
                  data-testid="open-assets-tools"
                  onClick={(e) => onOpenModal('tools', e.currentTarget)}
                  onMouseEnter={onPrefetchModal}
                  onFocus={onPrefetchModal}
                >
                  <span>浏览 {assets.totalToolsCount} 项工具</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </div>
            </article>
          ) : null}
        </div>
      ) : (
        <div ref={revealRef} className={bothSides ? styles.entryGrid : styles.singleGrid}>
          {skill ? (
            <article
              className={`${styles.entryCard} ${styles.skillAccentCard}`}
              data-testid="asset-card-skill"
              data-reveal="true"
              data-revealed={isRevealed ? 'true' : 'false'}
              style={{ '--reveal-delay': '0ms' } as CSSProperties}
              onPointerMove={cardGlow.onPointerMove}
              onPointerLeave={cardGlow.onPointerLeave}
            >
              <div className={styles.cardTopMeta}>
                <div className={styles.cardEyebrow}>
                  <span className={styles.dotEmerald} aria-hidden="true" />
                  <span>{skill.eyebrow}</span>
                </div>
                <span className={styles.badgeEmerald}>{skill.badge}</span>
              </div>

              <div className={styles.cardIntroBlock}>
                <h3 className={styles.cardTitle}>{skill.title}</h3>
                <p className={styles.cardSummary}>{skill.intro}</p>
              </div>

              {/* 3-Step Micro Pipeline Strip */}
              <div className={styles.linenStrip}>
                <div className={styles.pipelineRow}>
                  {skill.workflowSteps.map((step, idx) => (
                    <div key={step.step} className={styles.pipelineStep}>
                      <span className={styles.pipelineNum}>{step.step}</span>
                      <span className={styles.pipelineLabel}>{step.title}</span>
                      {idx < skill.workflowSteps.length - 1 ? (
                        <span className={styles.pipelineArrow} aria-hidden="true">
                          →
                        </span>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>

              {/* 2 MIT Open-Source Repo Direct Pills (ONLY <a> links inside Layer 1) */}
              <div className={styles.repoPillRow}>
                {skill.repositories.map((repo) => (
                  <a
                    key={repo.id}
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.repoPill}
                    data-testid={`entry-repo-link-${repo.id}`}
                  >
                    <span className={styles.repoPillName}>{repo.shortName}</span>
                    <span className={styles.repoPillBadge}>{repo.badge}</span>
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                ))}
              </div>

              <div className={styles.assetStatsLine}>
                <span>{skill.repositories.length} 支 MIT 仓库</span>
                <span aria-hidden="true">·</span>
                <span>{skill.checklist.length} 条验收</span>
                <span aria-hidden="true">·</span>
                <span>{skill.skillTemplate.rules.length} 条 SKILL.md 规则</span>
                <span aria-hidden="true">·</span>
                <span>{skill.prompts.length} 段 Prompt</span>
              </div>

              <div className={styles.cardFooter}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  data-testid="open-assets-skill"
                  onClick={(e) => onOpenModal('skill', e.currentTarget)}
                  onMouseEnter={onPrefetchModal}
                  onFocus={onPrefetchModal}
                  onPointerMove={magneticSkill.onPointerMove}
                  onPointerLeave={magneticSkill.onPointerLeave}
                >
                  <span>展开 Skill 规则与 Prompt</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className={`${styles.secondaryBtn} ${
                    isSkillMdCopied ? styles.copiedBtn : ''
                  }`}
                  data-testid="copy-skill-md-entry"
                  onClick={() => {
                    void copySkillMd();
                  }}
                >
                  {isSkillMdCopied ? (
                    <Check size={14} aria-hidden="true" />
                  ) : (
                    <Copy size={14} aria-hidden="true" />
                  )}
                  <span>
                    {isSkillMdCopied
                      ? '已复制 SKILL.md'
                      : skillMdCopyStatus === 'fallback'
                        ? '请展开手动复制'
                        : '复制 SKILL.md'}
                  </span>
                </button>
              </div>
            </article>
          ) : null}

          {tools ? (
            <article
              className={styles.entryCard}
              data-testid="asset-card-tools"
              data-reveal="true"
              data-revealed={isRevealed ? 'true' : 'false'}
              style={{ '--reveal-delay': '65ms' } as CSSProperties}
              onPointerMove={cardGlow.onPointerMove}
              onPointerLeave={cardGlow.onPointerLeave}
            >
              <div className={styles.cardTopMeta}>
                <div className={styles.cardEyebrow}>
                  <span className={styles.dotCobalt} aria-hidden="true" />
                  <span>{tools.eyebrow}</span>
                </div>
                <span className={styles.badgeCobalt}>{tools.badge}</span>
              </div>

              <div className={styles.cardIntroBlock}>
                <h3 className={styles.cardTitle}>{tools.title}</h3>
                <p className={styles.cardSummary}>{tools.intro}</p>
              </div>

              {/* 2 Layered Warm Linen Preview Strips (non-link pills to keep Layer 1 restrained) */}
              <div className={styles.toolsPreviewStack}>
                <div className={styles.linenStrip}>
                  <div className={styles.previewGroupLabel}>
                    VIBE CODING · {String(assets.vibeCodingTools.length).padStart(2, '0')}
                  </div>
                  <div className={styles.previewChipRow}>
                    {assets.vibeCodingTools.map((item) => (
                      <span key={item.id} className={styles.previewChip}>
                        {item.name}
                      </span>
                    ))}
                  </div>
                </div>

                <div className={styles.linenStrip}>
                  <div className={styles.previewGroupLabel}>
                    GOOD CASE · {String(assets.goodCaseTools.length).padStart(2, '0')}
                  </div>
                  <div className={styles.previewChipRow}>
                    {goodCasePreview.map((item) => (
                      <span key={item.id} className={styles.previewChip}>
                        {item.name}
                      </span>
                    ))}
                    {goodCaseRemaining > 0 ? (
                      <span className={styles.previewChipMore}>
                        +{goodCaseRemaining} 项
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className={styles.assetStatsLine}>
                <span>{assets.vibeCodingTools.length} 款 Vibe Coding 神器</span>
                <span aria-hidden="true">·</span>
                <span>{assets.goodCaseTools.length} 座 Good Case 灵感库</span>
                <span aria-hidden="true">·</span>
                <span>支持分类筛选与安全直达</span>
              </div>

              <div className={styles.cardFooter}>
                <button
                  type="button"
                  className={styles.primaryBtn}
                  data-testid="open-assets-tools"
                  onClick={(e) => onOpenModal('tools', e.currentTarget)}
                  onMouseEnter={onPrefetchModal}
                  onFocus={onPrefetchModal}
                  onPointerMove={magneticTools.onPointerMove}
                  onPointerLeave={magneticTools.onPointerLeave}
                >
                  <span>浏览全部 {assets.totalToolsCount} 项工具与灵感</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
                <span className={styles.countMeta}>
                  {assets.vibeCodingTools.length} 神器 + {assets.goodCaseTools.length} 灵感
                </span>
              </div>
            </article>
          ) : null}
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {isSkillMdCopied ? '已复制 taste-archive-guard SKILL.md 规则模板' : ''}
      </span>
    </section>
  );
}
