import type {
  CuratedToolItem,
  DesignAssetsConfig,
  GallerySheet,
  LightboxGalleryEntry,
  NavAnchor,
  NowStatus,
  ProjectItem,
  ResolvedProjectAction,
  SanitizedDesignAssets,
  SecondaryGalleryConfig,
  SiteProfile,
  SiteVisibility,
  ViewMode,
} from '../types/profile';
import {
  isNonEmptyString,
  isSafeExternalUrl,
  isSafeUrl,
  isValidGallerySheet,
  isValidObjectPosition,
} from './validators';

function sanitizeSheets(sheets: GallerySheet[] | undefined): GallerySheet[] {
  return (sheets ?? [])
    .filter(isValidGallerySheet)
    .map((sheet) => ({
      ...sheet,
      id: sheet.id.trim(),
      label: sheet.label.trim(),
      pageRange: sheet.pageRange.trim(),
      src: sheet.src.trim(),
      tiles: sheet.tiles
        ? sheet.tiles.map((tile) => ({
            src: tile.src.trim(),
            width: tile.width,
            height: tile.height,
          }))
        : undefined,
      caption: sheet.caption?.trim() || undefined,
    }));
}

/**
 * Returns only validated gallery sheets (safe URL + positive natural dimensions).
 */
export function getValidGallerySheets(project: ProjectItem): GallerySheet[] {
  return sanitizeSheets(project.gallerySheets);
}

/**
 * Returns validated secondary gallery config (e.g. brand guidelines attached to a direct project),
 * or null if absent/invalid.
 */
export function getValidSecondaryGallery(project: ProjectItem): SecondaryGalleryConfig | null {
  const sec = project.secondaryGallery;
  if (!sec || !isNonEmptyString(sec.ctaLabel) || !isNonEmptyString(sec.modalTitle)) {
    return null;
  }
  const sheets = sanitizeSheets(sec.sheets);
  if (sheets.length === 0) return null;
  return {
    ctaLabel: sec.ctaLabel.trim(),
    modalTitle: sec.modalTitle.trim(),
    modalSubtitle: sec.modalSubtitle?.trim() || undefined,
    repoUrl: isSafeExternalUrl(sec.repoUrl) ? sec.repoUrl.trim() : undefined,
    repoLabel: isNonEmptyString(sec.repoLabel) ? sec.repoLabel.trim() : undefined,
    sheets,
  };
}

/**
 * Deduplicates statusText, city, and availabilityText segments so repeated tokens
 * like "在职看机会 · 北京" never render as "在职看机会 · 北京 · 在职看机会 · 北京".
 */
export function formatNowSegments(now: NowStatus): string[] {
  const candidates = [now.statusText, now.city, now.availabilityText];
  const seen = new Set<string>();
  const result: string[] = [];

  for (const candidate of candidates) {
    if (!isNonEmptyString(candidate)) continue;
    const parts = candidate.split(/\s*[·•]\s*/);
    for (const part of parts) {
      const cleaned = part.trim();
      if (!cleaned || seen.has(cleaned)) continue;
      seen.add(cleaned);
      result.push(cleaned);
    }
  }

  return result;
}

/**
 * Single authoritative action router for project entries (M1 / M2 / Brief Mode).
 * Guarantees zero dead links (no href="#"), strict http/https allowlist,
 * gallery direct-open (0 CaseStudyDrawer), and zero-drawer direct jump.
 */
export function resolveProjectAction(project: ProjectItem): ResolvedProjectAction {
  const safeExternal = isSafeExternalUrl(project.externalUrl)
    ? project.externalUrl.trim()
    : null;
  const validSheets = getValidGallerySheets(project);

  // 1. Explicit gallery mode + valid sheets -> open PortfolioGalleryModal directly (never CaseStudyDrawer)
  if (project.interactionMode === 'gallery' && validSheets.length > 0) {
    return {
      kind: 'gallery',
      sheets: validSheets,
      ctaLabel: isNonEmptyString(project.galleryCtaLabel)
        ? project.galleryCtaLabel.trim()
        : '在线预览',
      ariaLabel: `打开 ${project.title} 高清作品集预览`,
    };
  }

  // 2. Explicit direct mode + safe http/https URL -> native <a> jump, bypasses drawer completely
  if (project.interactionMode === 'direct' && safeExternal) {
    return {
      kind: 'direct',
      href: safeExternal,
      ctaLabel: isNonEmptyString(project.directCtaLabel)
        ? project.directCtaLabel.trim()
        : '直接体验',
      ariaLabel: `在新标签页打开 ${project.title}`,
    };
  }

  // 3. Non-direct project, or safe fallback when direct URL is missing/unsafe -> CaseStudy drawer
  if (project.caseStudy) {
    return {
      kind: 'drawer',
      ctaLabel: '查看详情',
      ariaLabel: `查看 ${project.title} 详情`,
    };
  }

  // 4. Fallback valid gallery sheets -> gallery
  if (validSheets.length > 0) {
    return {
      kind: 'gallery',
      sheets: validSheets,
      ctaLabel: isNonEmptyString(project.galleryCtaLabel)
        ? project.galleryCtaLabel.trim()
        : '在线预览',
      ariaLabel: `打开 ${project.title} 高清作品集预览`,
    };
  }

  // 5. Fallback safe external URL -> direct link
  if (safeExternal) {
    return {
      kind: 'direct',
      href: safeExternal,
      ctaLabel: isNonEmptyString(project.directCtaLabel)
        ? project.directCtaLabel.trim()
        : '访问项目',
      ariaLabel: `在新标签页打开 ${project.title}`,
    };
  }

  // 6. Neither available -> static display (zero dead links or empty buttons)
  return { kind: 'static' };
}

/**
 * Orders projects by explicit displayOrder when provided, otherwise flagship first + descending by year.
 */
export function getOrderedProjects(projects: ProjectItem[]): ProjectItem[] {
  const valid = projects.filter(
    (p) => isNonEmptyString(p.slug) && isNonEmptyString(p.title) && isNonEmptyString(p.summary),
  );
  if (valid.length === 0) return [];

  const hasExplicitFlagship = valid.some((p) => p.isFlagship);
  const normalized = valid.map((p, index) => {
    const cleanedHighlights = p.entryHighlights?.filter(
      (hl) => isNonEmptyString(hl.label) && isNonEmptyString(hl.detail),
    );
    const cleanedSheets = getValidGallerySheets(p);
    const cleanedSecondaryGallery = getValidSecondaryGallery(p);
    return {
      ...p,
      isFlagship: hasExplicitFlagship ? Boolean(p.isFlagship) : index === 0,
      externalUrl: isSafeExternalUrl(p.externalUrl) ? p.externalUrl.trim() : undefined,
      repoUrl: isSafeExternalUrl(p.repoUrl) ? p.repoUrl.trim() : undefined,
      coverImage: isSafeUrl(p.coverImage) ? p.coverImage.trim() : undefined,
      coverObjectPosition: isValidObjectPosition(p.coverObjectPosition)
        ? p.coverObjectPosition.trim()
        : undefined,
      coverNaturalWidth:
        typeof p.coverNaturalWidth === 'number' &&
        Number.isFinite(p.coverNaturalWidth) &&
        p.coverNaturalWidth > 0
          ? p.coverNaturalWidth
          : undefined,
      coverNaturalHeight:
        typeof p.coverNaturalHeight === 'number' &&
        Number.isFinite(p.coverNaturalHeight) &&
        p.coverNaturalHeight > 0
          ? p.coverNaturalHeight
          : undefined,
      entryHighlights:
        cleanedHighlights && cleanedHighlights.length > 0 ? cleanedHighlights : undefined,
      gallerySheets: cleanedSheets.length > 0 ? cleanedSheets : undefined,
      secondaryGallery: cleanedSecondaryGallery ?? undefined,
    };
  });

  return [...normalized].sort((a, b) => {
    const aHasOrder = typeof a.displayOrder === 'number' && Number.isFinite(a.displayOrder);
    const bHasOrder = typeof b.displayOrder === 'number' && Number.isFinite(b.displayOrder);
    if (aHasOrder && bHasOrder) {
      return (a.displayOrder as number) - (b.displayOrder as number);
    }
    if (aHasOrder) return -1;
    if (bHasOrder) return 1;
    if (a.isFlagship && !b.isFlagship) return -1;
    if (!a.isFlagship && b.isFlagship) return 1;
    return b.year - a.year;
  });
}

/**
 * Builds the deterministic site-wide Behance Lightbox gallery registry
 * in 01 -> 04 project display order for circular < / > navigation (Arch v5).
 */
export function buildGalleryRegistry(orderedProjects: ProjectItem[]): LightboxGalleryEntry[] {
  const entries: LightboxGalleryEntry[] = [];

  for (const project of orderedProjects) {
    const safeExternal = isSafeExternalUrl(project.externalUrl)
      ? project.externalUrl.trim()
      : undefined;

    const secondary = getValidSecondaryGallery(project);
    if (secondary) {
      entries.push({
        id: `${project.slug}:secondary`,
        projectSlug: project.slug,
        title: secondary.modalTitle,
        subtitle: secondary.modalSubtitle,
        sheets: secondary.sheets,
        externalUrl: safeExternal,
        externalCtaLabel: '体验',
        repoUrl: secondary.repoUrl,
        repoLabel: secondary.repoLabel,
      });
    }

    const primarySheets = getValidGallerySheets(project);
    if (primarySheets.length > 0) {
      entries.push({
        id: `${project.slug}:primary`,
        projectSlug: project.slug,
        title: isNonEmptyString(project.galleryModalTitle)
          ? project.galleryModalTitle.trim()
          : project.title,
        subtitle: isNonEmptyString(project.galleryModalSubtitle)
          ? project.galleryModalSubtitle.trim()
          : undefined,
        sheets: primarySheets,
        externalUrl: safeExternal,
        externalCtaLabel: '体验',
        relatedGalleryId: isNonEmptyString(project.galleryRelatedGalleryId)
          ? project.galleryRelatedGalleryId.trim()
          : undefined,
        relatedGalleryLabel: isNonEmptyString(project.galleryRelatedGalleryLabel)
          ? project.galleryRelatedGalleryLabel.trim()
          : undefined,
      });
    }
  }

  const validIds = new Set(entries.map((entry) => entry.id));
  return entries.map((entry) =>
    entry.relatedGalleryId && !validIds.has(entry.relatedGalleryId)
      ? { ...entry, relatedGalleryId: undefined, relatedGalleryLabel: undefined }
      : entry,
  );
}

/**
 * Cleans and validates Wave 5 Design Assets (Skill + Curated Tools) with strict http/https allowlist
 * and zero-shell degradation when empty.
 */
export function sanitizeDesignAssets(
  config: DesignAssetsConfig | undefined,
): SanitizedDesignAssets | null {
  if (!config) return null;

  const rawSkill = config.skillArchive;
  const validRepos = (rawSkill?.repositories ?? [])
    .filter(
      (repo) =>
        isNonEmptyString(repo.id) &&
        isNonEmptyString(repo.name) &&
        isSafeExternalUrl(repo.url),
    )
    .map((repo) => ({
      ...repo,
      url: repo.url.trim(),
    }));
  const validChecklist = (rawSkill?.checklist ?? []).filter(
    (item) => isNonEmptyString(item.anchor) && isNonEmptyString(item.detail),
  );
  const validSteps = (rawSkill?.workflowSteps ?? []).filter(
    (step) => isNonEmptyString(step.title) && isNonEmptyString(step.description),
  );
  const validPrompts = (rawSkill?.prompts ?? []).filter(
    (p) =>
      isNonEmptyString(p.id) &&
      isNonEmptyString(p.title) &&
      isNonEmptyString(p.promptText),
  );
  const hasTemplate = Boolean(
    rawSkill?.skillTemplate && isNonEmptyString(rawSkill.skillTemplate.markdownContent),
  );
  const hasSkillAsset = Boolean(
    rawSkill && (validRepos.length > 0 || validChecklist.length > 0 || hasTemplate),
  );

  const sanitizedSkill =
    hasSkillAsset && rawSkill
      ? {
          ...rawSkill,
          workflowSteps: validSteps,
          repositories: validRepos,
          checklist: validChecklist,
          prompts: validPrompts,
        }
      : null;

  const rawTools = config.curatedTools;
  const validToolItems: CuratedToolItem[] = (rawTools?.items ?? [])
    .filter(
      (item) =>
        isNonEmptyString(item.id) &&
        isNonEmptyString(item.name) &&
        isNonEmptyString(item.description) &&
        isSafeExternalUrl(item.url),
    )
    .map((item) => ({
      ...item,
      id: item.id.trim(),
      name: item.name.trim(),
      description: item.description.trim(),
      tag: item.tag?.trim() || undefined,
      url: item.url.trim(),
    }));

  const vibeCodingTools = validToolItems.filter((item) => item.category === 'vibe-coding');
  const goodCaseTools = validToolItems.filter((item) => item.category === 'good-case');
  const hasToolsAsset = validToolItems.length > 0;

  const sanitizedTools =
    hasToolsAsset && rawTools
      ? {
          ...rawTools,
          items: validToolItems,
        }
      : null;

  if (!hasSkillAsset && !hasToolsAsset) {
    return null;
  }

  return {
    sectionTitle: isNonEmptyString(config.sectionTitle)
      ? config.sectionTitle.trim()
      : '沉淀的设计资产',
    sectionSubcopy: isNonEmptyString(config.sectionSubcopy)
      ? config.sectionSubcopy.trim()
      : '将 AI 时代的审美品味转化为可复用的规则文件与高信号工具栈。',
    skillArchive: sanitizedSkill,
    curatedTools: sanitizedTools,
    vibeCodingTools,
    goodCaseTools,
    hasSkillAsset,
    hasToolsAsset,
    totalToolsCount: validToolItems.length,
  };
}

/**
 * Single source of truth for zero-shell elastic visibility (PRD-05 / VHC-10 / Wave 4 / Wave 5).
 * Components MUST read visibility flags from this selector instead of scattering checks.
 */
export function deriveSiteVisibility(
  profile: SiteProfile,
  mode: ViewMode = 'story',
): SiteVisibility {
  const hasAvatar = isSafeUrl(profile.identity.avatarUrl);
  const hasResume = isSafeUrl(profile.contact.resumeUrl);
  const hasCalendar = isSafeUrl(profile.contact.calendarUrl);
  const hasPhoneWechat = isNonEmptyString(profile.contact.phoneWechat);
  const validIndustryTags = (profile.identity.industryTags ?? [])
    .map((tag) => tag.trim())
    .filter((tag) => tag.length > 0);

  const validProjects = getOrderedProjects(profile.projects);
  const galleryRegistry = buildGalleryRegistry(validProjects);
  const flagshipProject = validProjects.find((p) => p.isFlagship) ?? validProjects[0] ?? null;
  const projectYears = Array.from(new Set(validProjects.map((p) => p.year))).sort((a, b) => b - a);

  const validExperiences = profile.experiences
    .filter(
      (e) =>
        isNonEmptyString(e.id) &&
        isNonEmptyString(e.period) &&
        isNonEmptyString(e.organization) &&
        isNonEmptyString(e.role) &&
        isNonEmptyString(e.summary),
    )
    .map((e) => ({
      ...e,
      url: isSafeUrl(e.url) ? e.url : undefined,
    }));

  const validDeskItems = (profile.desk?.items ?? []).filter(
    (item) =>
      isNonEmptyString(item.id) &&
      isNonEmptyString(item.name) &&
      isNonEmptyString(item.note),
  );
  const hasDeskItems = validDeskItems.length > 0;
  const hasStickyNote = Boolean(
    profile.desk?.stickyNote && isNonEmptyString(profile.desk.stickyNote.body),
  );
  const hasDeskInteractivity = hasDeskItems || hasStickyNote;

  const rawThreshold = profile.desk?.easterEgg?.unlockThreshold;
  const stampUnlockTarget = hasDeskItems
    ? Math.max(
        1,
        Math.min(
          validDeskItems.length,
          typeof rawThreshold === 'number' && rawThreshold > 0 ? rawThreshold : 4,
        ),
      )
    : 0;

  const hasEasterEgg =
    hasDeskItems &&
    Boolean(
      profile.desk?.easterEgg &&
        isNonEmptyString(profile.desk.easterEgg.title) &&
        isNonEmptyString(profile.desk.easterEgg.message),
    );

  const validShelfItems = (profile.shelf ?? [])
    .filter((item) => isNonEmptyString(item.id) && isNonEmptyString(item.title))
    .map((item) => ({
      ...item,
      url: isSafeUrl(item.url) ? item.url : undefined,
    }));

  const validNotes = (profile.notes ?? [])
    .filter((item) => isNonEmptyString(item.id) && isNonEmptyString(item.title))
    .map((item) => ({
      ...item,
      url: isSafeUrl(item.url) ? item.url : undefined,
      imageUrl: isSafeUrl(item.imageUrl) ? item.imageUrl : undefined,
    }));

  const validEndorsements = (profile.endorsements ?? [])
    .filter((item) => isNonEmptyString(item.id) && isNonEmptyString(item.title))
    .map((item) => ({
      ...item,
      url: isSafeUrl(item.url) ? item.url : undefined,
    }));

  const validSocials = profile.contact.socials.filter(
    (s) => isNonEmptyString(s.label) && isSafeUrl(s.url),
  );

  const designAssets = sanitizeDesignAssets(profile.designAssets);
  const showM2Work = validProjects.length > 0;
  const showM3Story = validExperiences.length > 0;
  const showM4DeskShelf =
    hasDeskItems || validShelfItems.length > 0 || validNotes.length > 0;
  const showDesignAssets = Boolean(designAssets);
  const showStampPill = hasDeskItems && mode === 'story';

  const sectionsBeforeAssets =
    (showM2Work ? 1 : 0) + (showM3Story ? 1 : 0) + (showM4DeskShelf ? 1 : 0);
  const assetsSectionNumber = String(sectionsBeforeAssets + 1).padStart(2, '0');
  const connectSectionNumber = String(
    sectionsBeforeAssets + (showDesignAssets ? 1 : 0) + 1,
  ).padStart(2, '0');

  // Preserve #contact as permanent last anchor (max 4 anchors total; never truncate #contact)
  const middleAnchors: NavAnchor[] = [];
  if (showM2Work) {
    middleAnchors.push({
      id: 'work',
      labelZh: '作品',
      labelEn: 'Work',
      shortMobileLabel: '作品',
      href: '#work',
    });
  }
  if (showM3Story) {
    middleAnchors.push({
      id: 'story',
      labelZh: '经历',
      labelEn: 'Story',
      shortMobileLabel: '经历',
      href: '#story',
    });
  }
  if (showDesignAssets) {
    middleAnchors.push({
      id: 'assets',
      labelZh: '资产',
      labelEn: 'Assets',
      shortMobileLabel: '资产',
      href: '#assets',
    });
  }
  if (showM4DeskShelf) {
    middleAnchors.push({
      id: 'shelf',
      labelZh: '书桌',
      labelEn: 'Shelf',
      shortMobileLabel: '书桌',
      href: '#shelf',
    });
  }
  const contactAnchor: NavAnchor = {
    id: 'contact',
    labelZh: '联系',
    labelEn: 'Contact',
    shortMobileLabel: '联系',
    href: '#contact',
  };
  const navAnchors: NavAnchor[] = [...middleAnchors.slice(0, 3), contactAnchor];

  return {
    hasAvatar,
    hasResume,
    hasCalendar,
    hasPhoneWechat,
    validIndustryTags,
    validProjects,
    flagshipProject,
    projectYears,
    validExperiences,
    validDeskItems,
    hasDeskItems,
    hasDeskInteractivity,
    stampUnlockTarget,
    hasEasterEgg,
    validShelfItems,
    validNotes,
    validEndorsements,
    validSocials,
    designAssets,
    showM2Work,
    showM3Story,
    showM4DeskShelf,
    showDesignAssets,
    showStampPill,
    assetsSectionNumber,
    connectSectionNumber,
    navAnchors,
    galleryRegistry,
  };
}
