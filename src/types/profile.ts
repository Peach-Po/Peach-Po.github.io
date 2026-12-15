export type AccentToken = 'cobalt' | 'coral' | 'emerald' | 'amber';
export type ViewMode = 'story' | 'brief';
export type SiteLocale = 'zh-CN' | 'en-US' | 'bilingual';
export type ProjectInteractionMode = 'drawer' | 'direct' | 'gallery';
export type DesignAssetsTab = 'skill' | 'tools';
export type CuratedToolCategory = 'vibe-coding' | 'good-case';
export type CuratedToolFilter = 'all' | CuratedToolCategory;

export interface ProjectHighlight {
  label: string;
  detail: string;
}

export interface GallerySheetTile {
  /** 无缝切片本地静态路径（WebP，单片 height <= 2400） */
  src: string;
  /** 单片原始像素宽（<= 1920） */
  width: number;
  /** 单片原始像素高（<= 2400） */
  height: number;
}

export interface GallerySheet {
  /** 唯一卷 ID（用于锚点跳转与 data-testid，如 "sheet-01"） */
  id: string;
  /** 顶部章节锚点名称（如 "P01–04 封面与目录"） */
  label: string;
  /** 页码区间（如 "P01–P04"） */
  pageRange: string;
  /** 本地静态图片路径（未切片时为整图；切片卷保留首片 src 向后兼容） */
  src: string;
  /** 整卷原始像素宽（Retina 宽限后 <= 1920） */
  width: number;
  /** 整卷原始像素总高（切片时等于所有 tiles.height 之和） */
  height: number;
  /** 超长图（height > 2400px）生成的无缝垂直瓦片数组，每片 height <= 2400 */
  tiles?: GallerySheetTile[];
  /** 可选内容摘要（供 img alt 增强无障碍描述） */
  caption?: string;
}

export interface SecondaryGalleryConfig {
  /** 次级画册入口按钮文案（如 "品牌设计"） */
  ctaLabel: string;
  /** 预览器标题（如 "百小应 · 品牌设计指南"） */
  modalTitle: string;
  /** 预览器副标题/徽标（如 "6 卷品牌规范"） */
  modalSubtitle?: string;
  /** 可选：关联开源仓库地址（如 GitHub URL，仅通过 isSafeExternalUrl 校验后展示） */
  repoUrl?: string;
  /** 可选：仓库入口短文案，默认 'GitHub' */
  repoLabel?: string;
  /** 品牌或附加画册高清长图清单 */
  sheets: GallerySheet[];
}

/** 单个可接入 Behance Lightbox 的画廊注册项（全站 5 展厅统一契约） */
export interface LightboxGalleryEntry {
  /** 稳定唯一键，格式：<projectSlug>:secondary 或 <projectSlug>:primary */
  id: string;
  projectSlug: string;
  /** 展厅主标题（如 "医疗模型衍生品 · AI 运用说明"） */
  title: string;
  /** 展厅副标题（可选，用于顶栏说明） */
  subtitle?: string;
  /** 校验通过的高清图卷集合（至少 1 张） */
  sheets: GallerySheet[];
  /** 经过 isSafeExternalUrl 清洗后的外部体验链接；无外链（如 #4）时必须为 undefined */
  externalUrl?: string;
  /** 右侧工具轨外链按钮短文案，默认 '体验' */
  externalCtaLabel?: string;
  /** 经过 isSafeExternalUrl 清洗后的开源仓库地址（仅配置了 repoUrl 的展厅展示） */
  repoUrl?: string;
  /** 仓库入口按钮文案，默认 'GitHub' */
  repoLabel?: string;
  /** 可选：关联展厅 ID（用于在 Lightbox 顶栏原地切换至同项目另一展厅） */
  relatedGalleryId?: string;
  /** 可选：关联展厅切换按钮文案（如 "预览设计语言"） */
  relatedGalleryLabel?: string;
}

export interface GalleryModalPayload {
  id?: string;
  title: string;
  subtitle?: string;
  sheets: GallerySheet[];
  externalUrl?: string;
  externalCtaLabel?: string;
}

export type ResolvedProjectAction =
  | { kind: 'direct'; href: string; ctaLabel: string; ariaLabel: string }
  | { kind: 'gallery'; sheets: GallerySheet[]; ctaLabel: string; ariaLabel: string }
  | { kind: 'drawer'; ctaLabel: string; ariaLabel: string }
  | { kind: 'static' };

export interface HeadlineSegment {
  text: string;
  highlight?: boolean;
  breakAfter?: boolean;
}

export type BioSegment =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'badge'; text: string; accent: AccentToken; icon?: string };

export interface IdentityProfile {
  name: string;
  brandMark: string;
  title: string;
  headlineSegments: HeadlineSegment[];
  bioSegments: BioSegment[];
  avatarUrl?: string;
  greetingHandwriting?: string;
  /** Wave 4：无头像时的高级 Monogram 印章字符（如 "CL"） */
  monogram?: string;
  /** Wave 4：行业经验标签（如 ["Agent 会话产品", "AI 陪伴类产品", "ToB 数字化平台"]） */
  industryTags?: string[];
}

export interface NowStatus {
  statusText: string;
  city?: string;
  timezone?: string;
  availabilityText: string;
  isAvailable: boolean;
}

export interface ProjectCaseStudy {
  problem: string;
  actions: string[];
  outcome: string;
  metrics?: string[];
  gallery?: Array<{ src: string; alt: string; caption?: string }>;
}

export interface ProjectItem {
  slug: string;
  title: string;
  year: number;
  role: string;
  summary: string;
  impactMetric: string;
  isFlagship?: boolean;
  accent: AccentToken;
  tags: string[];
  externalUrl?: string;
  repoUrl?: string;
  coverImage?: string;
  /** 封面图裁剪对齐点，如 'top center'（安全白名单校验，默认 'center top'） */
  coverObjectPosition?: string;
  /** 封面图原始宽度（默认 1920），防止 16:9 新图写死 1920x1200 固有属性 */
  coverNaturalWidth?: number;
  /** 封面图原始高度（默认 1200） */
  coverNaturalHeight?: number;
  folderPreviewLines?: string[];
  caseStudy?: ProjectCaseStudy;
  interactionMode?: ProjectInteractionMode;
  tagline?: string;
  polaroidNote?: string;
  previewWindowLabel?: string;
  previewBadgeText?: string;
  flowSummary?: string;
  entryHighlights?: ProjectHighlight[];
  directCtaLabel?: string;
  /** Wave 4：显式排序权重（1..N），优先于年份降序，锁死 01→04 展示顺序 */
  displayOrder?: number;
  /** Wave 4：卡片眉标展示周期（如 "2026.12" / "2023–2024" / "2023–2026"），缺省回退 String(year) */
  displayPeriod?: string;
  /** Wave 4.1：gallery 模式下高清卷轴长图清单（P01–P39 共 8 卷） */
  gallerySheets?: GallerySheet[];
  /** Wave 4：gallery 模式 CTA 文案（默认 "在线预览"） */
  galleryCtaLabel?: string;
  /** 可选：gallery 主画册弹窗标题（缺省回退 title） */
  galleryModalTitle?: string;
  /** 可选：gallery 主画册弹窗副标题 */
  galleryModalSubtitle?: string;
  /** 可选：gallery 主画册顶栏原地切换至关联展厅的 ID */
  galleryRelatedGalleryId?: string;
  /** 可选：gallery 主画册顶栏关联展厅切换按钮文案 */
  galleryRelatedGalleryLabel?: string;
  /** Wave 4.2：直达项目附带的次级高清画册入口（如百小医 PC 右下角「品牌设计」） */
  secondaryGallery?: SecondaryGalleryConfig;
}

export interface ExperienceItem {
  id: string;
  period: string;
  organization: string;
  role: string;
  summary: string;
  /** 可选结构化分行工作内容清单（存在时优先按序号分行展示） */
  highlights?: string[];
  url?: string;
  storyAside?: string;
  tapback?: {
    symbol: string;
    accent: AccentToken;
  };
}

export interface DeskItem {
  id: string;
  name: string;
  emoji: string;
  note: string;
  hotspot: { xPct: number; yPct: number };
  accent: AccentToken;
}

export interface DeskStickyNote {
  title: string;
  body: string;
  signature?: string;
}

export interface DeskEasterEgg {
  unlockThreshold?: number;
  title: string;
  message: string;
  secretKeyword?: string;
}

export interface DeskConfig {
  windowTitle?: string;
  deskImageUrl?: string;
  items?: DeskItem[];
  stickyNote?: DeskStickyNote;
  easterEgg?: DeskEasterEgg;
}

export interface ShelfItem {
  id: string;
  category: 'book' | 'podcast' | 'film' | 'tool';
  title: string;
  creator?: string;
  date?: string;
  readTime?: string;
  note?: string;
  url?: string;
}

export interface NoteItem {
  id: string;
  title: string;
  date: string;
  category: string;
  readTime?: string;
  excerpt?: string;
  url?: string;
  imageUrl?: string;
}

export interface EndorsementItem {
  id: string;
  kind: 'talk' | 'podcast' | 'award' | 'press';
  title: string;
  venue: string;
  year: string;
  url?: string;
}

export interface SocialLink {
  platform: 'github' | 'x' | 'linkedin' | 'jike' | 'xiaohongshu' | 'blog' | 'other';
  label: string;
  url: string;
}

export interface ContactProfile {
  email: string;
  inviteHeading: string;
  inviteSubcopy: string;
  socials: SocialLink[];
  resumeUrl?: string;
  calendarUrl?: string;
  wechatId?: string;
  wechatQrUrl?: string;
  /** Wave 4：电话与微信同号直连（如 "18631497373"） */
  phoneWechat?: string;
  /** Wave 4：电话/微信展示标签（默认 "电话 / 微信"） */
  phoneWechatLabel?: string;
  /** Wave 4：页脚版权文案（如 "© 2026 李乐璇 Cookie · 更新于 2026.12"） */
  copyrightText?: string;
}

export interface SiteMeta {
  locale: SiteLocale;
  toneNote: string;
  siteTitle: string;
  siteDescription: string;
  updatedAt: string;
  stylePreferenceNote?: string;
}

export interface SkillWorkflowStep {
  step: string;
  title: string;
  description: string;
}

export interface SkillRepositoryItem {
  id: string;
  name: string;
  shortName: string;
  url: string;
  badge: string;
  summary: string;
  boundary: string;
}

export interface SkillChecklistItem {
  index: string;
  anchor: string;
  detail: string;
}

export interface SkillRuleTemplate {
  name: string;
  description: string;
  rules: string[];
  markdownContent: string;
}

export interface SkillPromptItem {
  id: string;
  title: string;
  scenario: string;
  promptText: string;
}

export interface SkillArchiveAsset {
  eyebrow: string;
  badge: string;
  title: string;
  subtitle: string;
  intro: string;
  workflowSteps: SkillWorkflowStep[];
  repositories: SkillRepositoryItem[];
  whereToStart: string;
  checklist: SkillChecklistItem[];
  antiPatternWarning: string;
  skillTemplate: SkillRuleTemplate;
  prompts: SkillPromptItem[];
}

export interface CuratedToolItem {
  id: string;
  name: string;
  category: CuratedToolCategory;
  tag?: string;
  description: string;
  url: string;
}

export interface CuratedToolsAsset {
  eyebrow: string;
  badge: string;
  title: string;
  intro: string;
  items: CuratedToolItem[];
}

export interface DesignAssetsConfig {
  sectionTitle?: string;
  sectionSubcopy?: string;
  skillArchive?: SkillArchiveAsset;
  curatedTools?: CuratedToolsAsset;
}

export interface SanitizedDesignAssets {
  sectionTitle: string;
  sectionSubcopy: string;
  skillArchive: SkillArchiveAsset | null;
  curatedTools: CuratedToolsAsset | null;
  vibeCodingTools: CuratedToolItem[];
  goodCaseTools: CuratedToolItem[];
  hasSkillAsset: boolean;
  hasToolsAsset: boolean;
  totalToolsCount: number;
}

export interface SiteProfile {
  meta: SiteMeta;
  identity: IdentityProfile;
  now: NowStatus;
  projects: ProjectItem[];
  experiences: ExperienceItem[];
  desk?: DeskConfig;
  shelf?: ShelfItem[];
  notes?: NoteItem[];
  endorsements?: EndorsementItem[];
  designAssets?: DesignAssetsConfig;
  contact: ContactProfile;
}

export interface NavAnchor {
  id: 'work' | 'story' | 'assets' | 'shelf' | 'contact';
  labelZh: string;
  labelEn: string;
  shortMobileLabel: string;
  href: `#${'work' | 'story' | 'assets' | 'shelf' | 'contact'}`;
}

export interface SiteVisibility {
  hasAvatar: boolean;
  hasResume: boolean;
  hasCalendar: boolean;
  hasPhoneWechat: boolean;
  validIndustryTags: string[];
  validProjects: ProjectItem[];
  flagshipProject: ProjectItem | null;
  projectYears: number[];
  validExperiences: ExperienceItem[];
  validDeskItems: DeskItem[];
  hasDeskItems: boolean;
  hasDeskInteractivity: boolean;
  stampUnlockTarget: number;
  hasEasterEgg: boolean;
  validShelfItems: ShelfItem[];
  validNotes: NoteItem[];
  validEndorsements: EndorsementItem[];
  validSocials: SocialLink[];
  designAssets: SanitizedDesignAssets | null;
  showM2Work: boolean;
  showM3Story: boolean;
  showM4DeskShelf: boolean;
  showDesignAssets: boolean;
  showStampPill: boolean;
  assetsSectionNumber: string;
  connectSectionNumber: string;
  navAnchors: NavAnchor[];
  /** 按 01 -> 04 项目展示序生成的全站可预览画廊注册表，供 Lightbox 左右循环切展 */
  galleryRegistry: LightboxGalleryEntry[];
}
