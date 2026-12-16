import { useState } from 'react';
import { ArrowUpRight, Check, ChevronDown, Copy } from 'lucide-react';
import type { SkillArchiveAsset } from '../../types/profile';
import { useCopyText } from '../../hooks/useCopyText';
import styles from './DesignAssets.module.css';

interface SkillArchiveTabProps {
  skill: SkillArchiveAsset;
}

export function SkillArchiveTab({ skill }: SkillArchiveTabProps) {
  const prompt1 = skill.prompts[0];
  const prompt2 = skill.prompts[1];

  const [manuscriptOpen, setManuscriptOpen] = useState(true);
  const [promptsOpen, setPromptsOpen] = useState(true);

  // Three strictly independent clipboard state hooks (W5-A05) + unified CopyToast
  const skillMdCopy = useCopyText(
    skill.skillTemplate.markdownContent,
    2000,
    '已复制 SKILL.md 规则模板',
  );
  const prompt1Copy = useCopyText(prompt1?.promptText ?? '', 2000, '已复制参考图建档 Prompt');
  const prompt2Copy = useCopyText(prompt2?.promptText ?? '', 2000, '已复制锁风格出稿 Prompt');

  return (
    <div className={styles.tabContent}>
      {/* Hero Summary Banner */}
      <div className={styles.tabHero}>
        <div className={styles.tabHeroEyebrow}>{skill.subtitle}</div>
        <h3 className={styles.tabHeroTitle}>{skill.title}</h3>
        <p className={styles.tabHeroIntro}>{skill.intro}</p>
      </div>

      {/* Block 01: 3-Step Workflow Loop */}
      <section className={styles.modalBlock}>
        <div className={styles.blockLabel}>01 · 三步闭环 / WORKFLOW LOOP</div>
        <div className={styles.workflowGrid}>
          {skill.workflowSteps.map((step) => (
            <div key={step.step} className={styles.workflowCard}>
              <div className={styles.workflowStepNum}>{step.step}</div>
              <div className={styles.workflowStepTitle}>{step.title}</div>
              <p className={styles.workflowStepDesc}>{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Block 02: MIT Open-Source Repositories + Where to Start */}
      <section className={styles.modalBlock}>
        <div className={styles.blockLabel}>
          02 · {skill.repositories.length} 支 MIT 开源仓库与起步建议
        </div>
        <div className={styles.repoCardsGrid}>
          {skill.repositories.map((repo) => (
            <a
              key={repo.id}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.repoCard}
              data-testid={`modal-repo-link-${repo.id}`}
            >
              <div className={styles.repoCardTop}>
                <span className={styles.repoCardName}>{repo.name}</span>
                <span className={styles.badgeEmerald}>{repo.badge}</span>
              </div>
              <p className={styles.repoCardSummary}>{repo.summary}</p>
              <div className={styles.repoCardFoot}>
                <span className={styles.repoCardBoundary}>边界：{repo.boundary}</span>
                <span className={styles.repoCardLinkHint}>
                  GitHub <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </div>
            </a>
          ))}
        </div>

        <div className={styles.whereToStartBox}>
          <div className={styles.whereToStartLabel}>WHERE TO START · 起步建议</div>
          <p className={styles.whereToStartText}>{skill.whereToStart}</p>
        </div>
      </section>

      {/* Block 03: 10-Point Archive Checklist + Anti-Pattern Warning */}
      <section className={styles.modalBlock}>
        <div className={styles.blockLabel}>
          03 · 10 条档案验收清单（可逐条核对）
        </div>
        <div className={styles.checklistGrid}>
          {skill.checklist.map((item) => (
            <div key={item.index} className={styles.checklistCard}>
              <div className={styles.checklistHead}>
                <span className={styles.checklistNum}>{item.index}</span>
                <span className={styles.checklistAnchor}>{item.anchor}</span>
              </div>
              <p className={styles.checklistDetail}>{item.detail}</p>
            </div>
          ))}
        </div>

        <div className={styles.antiPatternBox} role="note">
          <span className={styles.antiPatternTag}>⚠ 常见反例提醒</span>
          <span className={styles.antiPatternText}>{skill.antiPatternWarning}</span>
        </div>
      </section>

      {/* Block 04: taste-archive-guard SKILL.md Deep Ink Manuscript (Smooth Accordion) */}
      <section className={styles.modalBlock}>
        <div className={styles.blockLabelRow}>
          <div className={styles.blockLabel}>
            04 · SKILL.MD · {skill.skillTemplate.name}
          </div>
          <button
            type="button"
            className={styles.accordionToggleBtn}
            aria-expanded={manuscriptOpen}
            data-testid="toggle-skill-manuscript"
            onClick={() => setManuscriptOpen((prev) => !prev)}
          >
            <span>{manuscriptOpen ? '收起规则' : '展开规则'}</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`${styles.accordionChevron} ${
                manuscriptOpen ? styles.accordionChevronOpen : ''
              }`}
            />
          </button>
        </div>
        <div className={styles.manuscriptCard}>
          <div className={styles.manuscriptHeader}>
            <div>
              <div className={styles.manuscriptName}>{skill.skillTemplate.name}</div>
              <div className={styles.manuscriptDesc}>
                {skill.skillTemplate.description}
              </div>
            </div>

            <button
              type="button"
              className={`${styles.manuscriptCopyBtn} ${
                skillMdCopy.copied ? styles.manuscriptCopyBtnCopied : ''
              }`}
              data-testid="copy-skill-md-modal"
              onClick={() => {
                void skillMdCopy.copy();
              }}
            >
              {skillMdCopy.copied ? (
                <Check size={14} aria-hidden="true" />
              ) : (
                <Copy size={14} aria-hidden="true" />
              )}
              <span>
                {skillMdCopy.copied
                  ? '✓ 已复制 SKILL.md'
                  : skillMdCopy.status === 'fallback'
                    ? '请手动选中复制'
                    : '一键复制 SKILL.md'}
              </span>
            </button>
          </div>

          <div
            className={`${styles.accordionGrid} ${
              manuscriptOpen ? styles.accordionGridOpen : ''
            }`}
          >
            <div className={styles.accordionInner}>
              <ol className={styles.manuscriptRules}>
                {skill.skillTemplate.rules.map((rule, idx) => (
                  <li key={idx} className={styles.manuscriptRuleItem}>
                    <span className={styles.manuscriptRuleIdx}>
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className={styles.manuscriptRuleText}>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* Block 05: 2 Independent Actionable Prompts (Smooth Accordion) */}
      <section className={styles.modalBlock}>
        <div className={styles.blockLabelRow}>
          <div className={styles.blockLabel}>05 · 2 段实战 PROMPT（直接复制即用）</div>
          <button
            type="button"
            className={styles.accordionToggleBtn}
            aria-expanded={promptsOpen}
            data-testid="toggle-skill-prompts"
            onClick={() => setPromptsOpen((prev) => !prev)}
          >
            <span>{promptsOpen ? '收起 Prompt' : '展开 Prompt'}</span>
            <ChevronDown
              size={14}
              aria-hidden="true"
              className={`${styles.accordionChevron} ${
                promptsOpen ? styles.accordionChevronOpen : ''
              }`}
            />
          </button>
        </div>
        <div
          className={`${styles.accordionGrid} ${
            promptsOpen ? styles.accordionGridOpen : ''
          }`}
        >
          <div className={styles.accordionInner}>
            <div className={styles.promptsGrid}>
          {prompt1 ? (
            <div className={styles.promptCard}>
              <div className={styles.promptHeader}>
                <div>
                  <div className={styles.promptTitle}>{prompt1.title}</div>
                  <div className={styles.promptScenario}>{prompt1.scenario}</div>
                </div>
                <button
                  type="button"
                  className={`${styles.promptCopyBtn} ${
                    prompt1Copy.copied ? styles.copiedBtn : ''
                  }`}
                  data-testid="copy-prompt-1"
                  onClick={() => {
                    void prompt1Copy.copy();
                  }}
                >
                  {prompt1Copy.copied ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>
                    {prompt1Copy.copied
                      ? '✓ 已复制 Prompt'
                      : prompt1Copy.status === 'fallback'
                        ? '请手动选中复制'
                        : '复制 Prompt'}
                  </span>
                </button>
              </div>
              <p className={styles.promptText}>{prompt1.promptText}</p>
            </div>
          ) : null}

          {prompt2 ? (
            <div className={styles.promptCard}>
              <div className={styles.promptHeader}>
                <div>
                  <div className={styles.promptTitle}>{prompt2.title}</div>
                  <div className={styles.promptScenario}>{prompt2.scenario}</div>
                </div>
                <button
                  type="button"
                  className={`${styles.promptCopyBtn} ${
                    prompt2Copy.copied ? styles.copiedBtn : ''
                  }`}
                  data-testid="copy-prompt-2"
                  onClick={() => {
                    void prompt2Copy.copy();
                  }}
                >
                  {prompt2Copy.copied ? (
                    <Check size={13} aria-hidden="true" />
                  ) : (
                    <Copy size={13} aria-hidden="true" />
                  )}
                  <span>
                    {prompt2Copy.copied
                      ? '✓ 已复制 Prompt'
                      : prompt2Copy.status === 'fallback'
                        ? '请手动选中复制'
                        : '复制 Prompt'}
                  </span>
                </button>
              </div>
              <p className={styles.promptText}>{prompt2.promptText}</p>
            </div>
          ) : null}
            </div>
          </div>
        </div>
      </section>

      <span className="sr-only" aria-live="polite">
        {skillMdCopy.copied ? '已复制 SKILL.md 母版' : ''}
        {prompt1Copy.copied ? '已复制参考图建档 Prompt' : ''}
        {prompt2Copy.copied ? '已复制锁风格出稿 Prompt' : ''}
      </span>
    </div>
  );
}
