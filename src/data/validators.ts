import type { GallerySheet, GallerySheetTile, SiteProfile } from '../types/profile';

const FORBIDDEN_PATTERNS: RegExp[] = [
  /lorem\s+ipsum/i,
  /\bTODO\b/i,
  /\bTBD\b/i,
  /\bFIXME\b/i,
  /\bundefined\b/i,
  /\bNaN\b/,
  /待回填/,
  /示例项目\s*1/,
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_WECHAT_PATTERN = /^[\d+\-\s]{7,20}$/;
const OBJECT_POSITION_PATTERN =
  /^(top|bottom|left|right|center|\d{1,3}(?:\.\d+)?%)(?:\s+(top|bottom|left|right|center|\d{1,3}(?:\.\d+)?%))?$/i;

export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

/**
 * Security allowlist for CSS object-position values (SEC-W7-01).
 * Rejects semicolons, quotes, url(), expression(), or any injection payload.
 */
export function isValidObjectPosition(value: unknown): value is string {
  return isNonEmptyString(value) && OBJECT_POSITION_PATTERN.test(value.trim());
}

/**
 * Security allowlist for href / asset URLs (SEC-01).
 * Allows https:, http:, mailto:, and local root-relative paths (/assets/...).
 * Explicitly blocks javascript:, data:, vbscript:, and protocol-relative // URLs.
 */
export function isSafeUrl(url: unknown): url is string {
  if (!isNonEmptyString(url)) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) {
    return !trimmed.startsWith('//');
  }
  try {
    const parsed = new URL(trimmed);
    return (
      parsed.protocol === 'https:' ||
      parsed.protocol === 'http:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

/**
 * Strict external link allowlist for direct-open projects (Wave 3 SEC-W3-01 / Wave 4 SEC-W4-01).
 * Only permits http: and https: URLs — rejects javascript:, data:, vbscript:, mailto:, //, and relative paths.
 */
export function isSafeExternalUrl(url: unknown): url is string {
  if (!isNonEmptyString(url)) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/')) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidEmail(email: unknown): email is string {
  return isNonEmptyString(email) && EMAIL_PATTERN.test(email.trim());
}

export function isValidPhoneWechat(value: unknown): value is string {
  return isNonEmptyString(value) && PHONE_WECHAT_PATTERN.test(value.trim());
}

export function isValidGallerySheetTile(tile: GallerySheetTile): boolean {
  return (
    isSafeUrl(tile.src) &&
    Number.isFinite(tile.width) &&
    tile.width > 0 &&
    Number.isFinite(tile.height) &&
    tile.height > 0
  );
}

export function isValidGallerySheet(sheet: GallerySheet): boolean {
  const baseValid =
    isNonEmptyString(sheet.id) &&
    isNonEmptyString(sheet.label) &&
    isNonEmptyString(sheet.pageRange) &&
    isSafeUrl(sheet.src) &&
    Number.isFinite(sheet.width) &&
    sheet.width > 0 &&
    Number.isFinite(sheet.height) &&
    sheet.height > 0;
  if (!baseValid) return false;
  if (sheet.tiles !== undefined) {
    if (!Array.isArray(sheet.tiles) || sheet.tiles.length === 0) return false;
    return sheet.tiles.every(isValidGallerySheetTile);
  }
  return true;
}

export function collectTextStrings(input: unknown, acc: string[] = []): string[] {
  if (typeof input === 'string') {
    acc.push(input);
    return acc;
  }
  if (Array.isArray(input)) {
    for (const item of input) {
      collectTextStrings(item, acc);
    }
    return acc;
  }
  if (input !== null && typeof input === 'object') {
    for (const value of Object.values(input)) {
      collectTextStrings(value, acc);
    }
  }
  return acc;
}

export function scanForbiddenPlaceholders(profile: SiteProfile): string[] {
  const hits: string[] = [];
  const texts = collectTextStrings(profile);
  for (const text of texts) {
    for (const pattern of FORBIDDEN_PATTERNS) {
      const match = text.match(pattern);
      if (match) {
        hits.push(`${match[0]} in "${text.slice(0, 60)}"`);
      }
    }
  }
  return hits;
}

export interface ProfileValidationResult {
  valid: boolean;
  errors: string[];
}

export function validateProfile(profile: SiteProfile): ProfileValidationResult {
  const errors: string[] = [];

  if (!isNonEmptyString(profile.identity.name)) {
    errors.push('identity.name is required');
  }
  if (!isNonEmptyString(profile.identity.brandMark)) {
    errors.push('identity.brandMark is required');
  }
  if (!isNonEmptyString(profile.identity.title)) {
    errors.push('identity.title is required');
  }
  if (profile.identity.headlineSegments.length === 0) {
    errors.push('identity.headlineSegments must not be empty');
  }
  if (profile.identity.bioSegments.length === 0) {
    errors.push('identity.bioSegments must not be empty');
  }
  if (!isNonEmptyString(profile.now.statusText)) {
    errors.push('now.statusText is required');
  }
  if (!isValidEmail(profile.contact.email)) {
    errors.push('contact.email must be a valid email address');
  }
  if (
    profile.contact.phoneWechat !== undefined &&
    !isValidPhoneWechat(profile.contact.phoneWechat)
  ) {
    errors.push(`contact.phoneWechat is invalid: ${profile.contact.phoneWechat}`);
  }
  if (profile.contact.wechatQrUrl !== undefined && !isSafeUrl(profile.contact.wechatQrUrl)) {
    errors.push(`contact.wechatQrUrl is unsafe: ${profile.contact.wechatQrUrl}`);
  }
  if (profile.projects.length === 0) {
    errors.push('projects must contain at least one project');
  }
  if (profile.experiences.length === 0) {
    errors.push('experiences must contain at least one experience');
  }

  for (const project of profile.projects) {
    if (project.interactionMode === 'direct' && !isSafeExternalUrl(project.externalUrl)) {
      errors.push(`direct project "${project.slug}" requires a valid http/https externalUrl`);
    }
    if (project.interactionMode === 'gallery') {
      const sheets = project.gallerySheets ?? [];
      const validSheets = sheets.filter(isValidGallerySheet);
      if (validSheets.length === 0) {
        errors.push(`gallery project "${project.slug}" requires at least one valid gallerySheet`);
      }
    }
    if (project.gallerySheets) {
      const seenSheetIds = new Set<string>();
      for (const sheet of project.gallerySheets) {
        if (!isSafeUrl(sheet.src)) {
          errors.push(`project "${project.slug}" has unsafe gallery sheet src: ${sheet.src}`);
        }
        if (sheet.tiles) {
          for (const tile of sheet.tiles) {
            if (!isValidGallerySheetTile(tile)) {
              errors.push(
                `project "${project.slug}" has invalid gallery sheet tile: ${tile.src}`,
              );
            }
          }
        }
        if (seenSheetIds.has(sheet.id)) {
          errors.push(`project "${project.slug}" has duplicate gallery sheet id: ${sheet.id}`);
        }
        seenSheetIds.add(sheet.id);
      }
    }
    if (project.secondaryGallery) {
      if (
        !isNonEmptyString(project.secondaryGallery.ctaLabel) ||
        !isNonEmptyString(project.secondaryGallery.modalTitle)
      ) {
        errors.push(
          `project "${project.slug}" secondaryGallery requires non-empty ctaLabel and modalTitle`,
        );
      }
      if (
        project.secondaryGallery.repoUrl !== undefined &&
        !isSafeExternalUrl(project.secondaryGallery.repoUrl)
      ) {
        errors.push(
          `project "${project.slug}" has unsafe secondaryGallery repoUrl: ${project.secondaryGallery.repoUrl}`,
        );
      }
      const validSecSheets = project.secondaryGallery.sheets.filter(isValidGallerySheet);
      if (validSecSheets.length === 0) {
        errors.push(
          `project "${project.slug}" secondaryGallery requires at least one valid sheet`,
        );
      }
      const seenSecIds = new Set<string>();
      for (const sheet of project.secondaryGallery.sheets) {
        if (!isSafeUrl(sheet.src)) {
          errors.push(
            `project "${project.slug}" has unsafe secondaryGallery sheet src: ${sheet.src}`,
          );
        }
        if (sheet.tiles) {
          for (const tile of sheet.tiles) {
            if (!isValidGallerySheetTile(tile)) {
              errors.push(
                `project "${project.slug}" has invalid secondaryGallery sheet tile: ${tile.src}`,
              );
            }
          }
        }
        if (seenSecIds.has(sheet.id)) {
          errors.push(
            `project "${project.slug}" has duplicate secondaryGallery sheet id: ${sheet.id}`,
          );
        }
        seenSecIds.add(sheet.id);
      }
    }
    if (project.coverImage !== undefined && !isSafeUrl(project.coverImage)) {
      errors.push(`project "${project.slug}" has unsafe coverImage: ${project.coverImage}`);
    }
    if (
      project.coverObjectPosition !== undefined &&
      !isValidObjectPosition(project.coverObjectPosition)
    ) {
      errors.push(
        `project "${project.slug}" has invalid coverObjectPosition: ${project.coverObjectPosition}`,
      );
    }
    if (
      project.coverNaturalWidth !== undefined &&
      (!Number.isFinite(project.coverNaturalWidth) || project.coverNaturalWidth <= 0)
    ) {
      errors.push(
        `project "${project.slug}" has invalid coverNaturalWidth: ${project.coverNaturalWidth}`,
      );
    }
    if (
      project.coverNaturalHeight !== undefined &&
      (!Number.isFinite(project.coverNaturalHeight) || project.coverNaturalHeight <= 0)
    ) {
      errors.push(
        `project "${project.slug}" has invalid coverNaturalHeight: ${project.coverNaturalHeight}`,
      );
    }
    if (project.entryHighlights) {
      for (const hl of project.entryHighlights) {
        if (!isNonEmptyString(hl.label) || !isNonEmptyString(hl.detail)) {
          errors.push(`project "${project.slug}" has empty entryHighlight label or detail`);
        }
      }
    }
  }

  for (const social of profile.contact.socials) {
    if (!isSafeUrl(social.url)) {
      errors.push(`contact.socials unsafe url: ${social.url}`);
    }
  }

  if (profile.desk?.items) {
    for (const item of profile.desk.items) {
      if (
        item.hotspot.xPct < 12 ||
        item.hotspot.xPct > 88 ||
        item.hotspot.yPct < 12 ||
        item.hotspot.yPct > 88
      ) {
        errors.push(`desk item "${item.id}" hotspot out of safe range [12, 88]`);
      }
    }
  }

  if (profile.designAssets?.skillArchive) {
    for (const repo of profile.designAssets.skillArchive.repositories) {
      if (!isSafeExternalUrl(repo.url)) {
        errors.push(`designAssets.skillArchive unsafe repo url: ${repo.url}`);
      }
    }
  }

  if (profile.designAssets?.curatedTools) {
    const seenToolIds = new Set<string>();
    for (const tool of profile.designAssets.curatedTools.items) {
      if (!isSafeExternalUrl(tool.url)) {
        errors.push(`designAssets.curatedTools unsafe tool url: ${tool.url}`);
      }
      if (seenToolIds.has(tool.id)) {
        errors.push(`designAssets.curatedTools duplicate tool id: ${tool.id}`);
      }
      seenToolIds.add(tool.id);
    }
  }

  const forbiddenHits = scanForbiddenPlaceholders(profile);
  for (const hit of forbiddenHits) {
    errors.push(`forbidden placeholder detected: ${hit}`);
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
