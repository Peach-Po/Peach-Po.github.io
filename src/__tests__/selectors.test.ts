import { describe, expect, it } from 'vitest';
import { siteProfile } from '../data/profile';
import {
  deriveSiteVisibility,
  formatNowSegments,
  getOrderedProjects,
  getValidSecondaryGallery,
  resolveProjectAction,
} from '../data/selectors';
import type { ProjectItem, SiteProfile } from '../types/profile';

const minimalPartAProfile: SiteProfile = {
  meta: {
    locale: 'zh-CN',
    toneNote: '专业克制',
    siteTitle: '最小测试站点',
    siteDescription: '最小 Part A 零空壳验证配置',
    updatedAt: '2026.12',
  },
  identity: {
    name: '陈默',
    brandMark: 'CHEN.MO',
    title: '全栈产品工程师',
    headlineSegments: [{ text: '专注构建稳定的开发者工具。' }],
    bioSegments: [{ kind: 'text', text: '六年全栈研发经验，关注性能与工程质量。' }],
  },
  now: {
    statusText: '正在开发内部 CLI 工具',
    availabilityText: '开放技术咨询',
    isAvailable: true,
  },
  projects: [
    {
      slug: 'alpha-cli',
      title: 'Alpha CLI',
      year: 2024,
      role: '作者',
      summary: '自动化发布工具链。',
      impactMetric: '周下载 5k+',
      accent: 'cobalt',
      tags: ['Node.js'],
    },
    {
      slug: 'beta-studio',
      title: 'Beta Studio',
      year: 2026,
      role: '负责人',
      summary: '本地可视化调试器。',
      impactMetric: '团队日活 800+',
      isFlagship: true,
      accent: 'emerald',
      tags: ['TypeScript'],
    },
  ],
  experiences: [
    {
      id: 'exp-1',
      period: '2023 – 至今',
      organization: '星河研发',
      role: '高级工程师',
      summary: '主导前后端核心架构演进与工程效率平台建设。',
    },
  ],
  contact: {
    email: 'chenmo@example.org',
    inviteHeading: '欢迎交流',
    inviteSubcopy: '随时通过邮件联系。',
    socials: [
      { platform: 'github', label: 'GitHub', url: 'https://github.com/chenmo' },
      { platform: 'other', label: 'BadLink', url: 'javascript:alert(1)' },
    ],
  },
};

describe('selectors: Wave 4 ordering, gallery routing, now deduplication & zero-shell', () => {
  it('locks 01->04 project order by displayOrder while preserving flagship/year fallback', () => {
    const wave4Ordered = getOrderedProjects(siteProfile.projects);
    expect(wave4Ordered.map((p) => p.slug)).toEqual([
      'medical-model-derivative',
      'baixiaoyi-pc',
      'baichuan-commercialization',
      'portfolio-archive',
    ]);

    const fallbackOrdered = getOrderedProjects(minimalPartAProfile.projects);
    expect(fallbackOrdered.map((p) => p.slug)).toEqual(['beta-studio', 'alpha-cli']);
    expect(fallbackOrdered[0]?.isFlagship).toBe(true);
  });

  it('deduplicates repeated now status segments cleanly (A-03)', () => {
    expect(formatNowSegments(siteProfile.now)).toEqual(['在职看机会', '北京']);
    expect(
      formatNowSegments({
        statusText: '正在开发内部 CLI 工具',
        city: '深圳',
        availabilityText: '开放技术咨询',
        isAvailable: true,
      }),
    ).toEqual(['正在开发内部 CLI 工具', '深圳', '开放技术咨询']);
  });

  it('resolves direct (#1-#3), gallery (#4), and unsafe fallbacks safely (TC-W4-EDGE-01/02)', () => {
    const [p1, p2, p3, p4] = siteProfile.projects;
    expect(resolveProjectAction(p1!).kind).toBe('direct');
    expect(resolveProjectAction(p2!).kind).toBe('direct');
    expect(resolveProjectAction(p3!).kind).toBe('direct');

    const p1Ai = getValidSecondaryGallery(p1!);
    expect(p1Ai).not.toBeNull();
    expect(p1Ai?.ctaLabel).toBe('AI运用说明');
    expect(p1Ai?.modalTitle).toBe('医疗模型衍生品 · AI 运用复盘');
    expect(p1Ai?.modalSubtitle).toBe('ZAI 小再 · 临床数字孪生 AI 辅助设计复盘（01/04 – 04/04）');
    expect(p1Ai?.sheets).toHaveLength(4);
    expect(p1Ai?.sheets.map((s) => s.id)).toEqual(['ai-01', 'ai-02', 'ai-03', 'ai-04']);
    expect(p1Ai?.sheets.every((s) => s.width === 2880 && s.height === 1620)).toBe(true);

    const p2Brand = getValidSecondaryGallery(p2!);
    expect(p2Brand).not.toBeNull();
    expect(p2Brand?.ctaLabel).toBe('品牌设计');
    expect(p2Brand?.modalTitle).toBe('百小应 · 品牌设计指南');
    expect(p2Brand?.sheets).toHaveLength(8);
    expect(getValidSecondaryGallery(p3!)).toBeNull();

    const galleryAction = resolveProjectAction(p4!);
    expect(galleryAction.kind).toBe('gallery');
    if (galleryAction.kind === 'gallery') {
      expect(galleryAction.sheets).toHaveLength(8);
      expect(galleryAction.ctaLabel).toBe('在线预览');
    }

    // Empty gallery sheets safely degrade to static (zero empty modal)
    const emptyGallery: ProjectItem = {
      ...p4!,
      gallerySheets: [],
      externalUrl: undefined,
      caseStudy: undefined,
    };
    expect(resolveProjectAction(emptyGallery)).toEqual({ kind: 'static' });

    // Direct mode with javascript: URL falls back to static when no caseStudy
    const unsafeDirect: ProjectItem = {
      ...p1!,
      interactionMode: 'direct',
      externalUrl: 'javascript:alert(1)',
      caseStudy: undefined,
    };
    expect(resolveProjectAction(unsafeDirect)).toEqual({ kind: 'static' });

    // Direct mode with unsafe URL falls back to drawer if caseStudy exists
    const unsafeWithDrawer: ProjectItem = {
      ...p1!,
      interactionMode: 'direct',
      externalUrl: 'data:text/html,<h1>x</h1>',
      caseStudy: {
        problem: 'p',
        actions: ['a'],
        outcome: 'o',
      },
    };
    expect(resolveProjectAction(unsafeWithDrawer).kind).toBe('drawer');
  });

  it('derives Wave 5 visibility on real siteProfile (4 nav anchors, assets 03, connect 04, 17 tools)', () => {
    const storyVis = deriveSiteVisibility(siteProfile, 'story');
    const briefVis = deriveSiteVisibility(siteProfile, 'brief');

    expect(storyVis.hasAvatar).toBe(false);
    expect(storyVis.hasPhoneWechat).toBe(true);
    expect(storyVis.validIndustryTags).toEqual([
      'Agent 会话产品',
      'AI 陪伴类产品',
      'ToB 数字化平台',
    ]);
    expect(storyVis.showM4DeskShelf).toBe(false);
    expect(storyVis.showDesignAssets).toBe(true);
    expect(storyVis.designAssets?.hasSkillAsset).toBe(true);
    expect(storyVis.designAssets?.hasToolsAsset).toBe(true);
    expect(storyVis.designAssets?.vibeCodingTools).toHaveLength(5);
    expect(storyVis.designAssets?.goodCaseTools).toHaveLength(12);
    expect(storyVis.designAssets?.totalToolsCount).toBe(17);
    expect(storyVis.hasDeskItems).toBe(false);
    expect(storyVis.hasDeskInteractivity).toBe(false);
    expect(storyVis.showStampPill).toBe(false);
    expect(briefVis.showStampPill).toBe(false);
    expect(storyVis.assetsSectionNumber).toBe('03');
    expect(storyVis.connectSectionNumber).toBe('04');
    expect(storyVis.validSocials).toHaveLength(0);
    expect(storyVis.navAnchors.map((a) => a.id)).toEqual([
      'work',
      'story',
      'assets',
      'contact',
    ]);
    expect(storyVis.projectYears).toEqual([2026, 2025, 2024, 2023]);
  });

  it('degrades zero-shell cleanly when designAssets is omitted or dirty, and never truncates #contact (W5-A01/A02)', () => {
    // 1. Omitted designAssets -> 3 anchors, connectSectionNumber falls back to 03
    const noAssetsVis = deriveSiteVisibility(
      { ...siteProfile, designAssets: undefined },
      'story',
    );
    expect(noAssetsVis.showDesignAssets).toBe(false);
    expect(noAssetsVis.connectSectionNumber).toBe('03');
    expect(noAssetsVis.navAnchors.map((a) => a.id)).toEqual(['work', 'story', 'contact']);

    // 2. All-dirty URLs in designAssets -> filtered to 0, auto-hidden
    const dirtyAssetsVis = deriveSiteVisibility(
      {
        ...siteProfile,
        designAssets: {
          curatedTools: {
            eyebrow: '02',
            badge: '0',
            title: 'Tools',
            intro: 'x',
            items: [
              {
                id: 'bad',
                name: 'Bad',
                category: 'vibe-coding',
                description: 'x',
                url: 'javascript:alert(1)',
              },
            ],
          },
        },
      },
      'story',
    );
    expect(dirtyAssetsVis.showDesignAssets).toBe(false);
    expect(dirtyAssetsVis.connectSectionNumber).toBe('03');

    // 3. Both M4 shelf AND designAssets active (5 sections) -> max 4 anchors AND last anchor MUST remain #contact
    const fiveSectionsVis = deriveSiteVisibility(
      {
        ...siteProfile,
        shelf: [{ id: 's1', category: 'book', title: '《设计心理学》' }],
      },
      'story',
    );
    expect(fiveSectionsVis.showM4DeskShelf).toBe(true);
    expect(fiveSectionsVis.showDesignAssets).toBe(true);
    expect(fiveSectionsVis.assetsSectionNumber).toBe('04');
    expect(fiveSectionsVis.connectSectionNumber).toBe('05');
    expect(fiveSectionsVis.navAnchors).toHaveLength(4);
    expect(fiveSectionsVis.navAnchors[fiveSectionsVis.navAnchors.length - 1]?.id).toBe(
      'contact',
    );
  });

  it('sets connectSectionNumber to 04 and shows M4 when shelf or desk items exist', () => {
    const shelfOnly: SiteProfile = {
      ...minimalPartAProfile,
      shelf: [{ id: 's1', category: 'book', title: '《代码整洁之道》' }],
    };
    const visShelfOnly = deriveSiteVisibility(shelfOnly, 'story');
    expect(visShelfOnly.showM4DeskShelf).toBe(true);
    expect(visShelfOnly.connectSectionNumber).toBe('04');
    expect(visShelfOnly.navAnchors.map((a) => a.id)).toEqual([
      'work',
      'story',
      'shelf',
      'contact',
    ]);

    const deskOnly: SiteProfile = {
      ...minimalPartAProfile,
      desk: {
        items: [
          {
            id: 'mug',
            name: '马克杯',
            emoji: '☕',
            note: '日常工作桌面伴侣。',
            hotspot: { xPct: 30, yPct: 50 },
            accent: 'amber',
          },
        ],
      },
    };
    const visDeskOnly = deriveSiteVisibility(deskOnly, 'story');
    expect(visDeskOnly.showM4DeskShelf).toBe(true);
    expect(visDeskOnly.hasDeskItems).toBe(true);
    expect(visDeskOnly.hasDeskInteractivity).toBe(true);
    expect(visDeskOnly.showStampPill).toBe(true);
    expect(visDeskOnly.connectSectionNumber).toBe('04');
  });
});
