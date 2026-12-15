import { describe, expect, it } from 'vitest';
import indexHtmlText from '../../index.html?raw';
import { siteProfile } from '../data/profile';
import {
  collectTextStrings,
  isSafeExternalUrl,
  isSafeUrl,
  isValidGallerySheet,
  isValidObjectPosition,
  isValidPhoneWechat,
  scanForbiddenPlaceholders,
  validateProfile,
} from '../data/validators';

const WAVE4_DEMO_BLACKLIST = [
  '林屿',
  'Leo Lin',
  'LEO.LIN',
  '— Leo',
  'FlowNote',
  'PulseCanvas',
  'PulseDesign',
  'DeskBridge',
  'TypeCraft',
  'EchoNotes',
  '星屿工作室',
  '光年协作',
  '蓝鲸云效',
  '同济大学',
  '上海',
  '手冲咖啡',
  '冰美式',
  '龟背竹',
  '胶片机',
  'leo@livingdesk.studio',
  'hello@linyu',
  'living-desk.sh',
  'SEE Conf',
  '独立开发者电台',
  'avatar-editorial.jpg',
  'avatar-leo.svg',
  'Hi, welcome to my desk',
  '管网',
  '旗舰代表作',
  'Axion',
  '/Users/',
  'wave5-intake',
  'wave7-intake',
  '01-overview.png',
  '02-archive-import.png',
  '03-motion-design.png',
  '04-risk-and-cost.png',
  '写信' + '聊聊',
  'hero-' + 'desk.jpg',
  'wave8-hero-intake',
];

describe('validators: Wave 4 content integrity, blacklist & security allowlist', () => {
  it('validates the real Li Lexuan (Cookie) siteProfile with zero errors and zero demo blacklist hits', () => {
    const result = validateProfile(siteProfile);
    expect(result.errors).toEqual([]);
    expect(result.valid).toBe(true);
    expect(scanForbiddenPlaceholders(siteProfile)).toEqual([]);

    const allProfileText = collectTextStrings(siteProfile).join(' ');
    const combined = `${allProfileText}\n${indexHtmlText}`;

    const hits = WAVE4_DEMO_BLACKLIST.filter((term) => combined.includes(term));
    expect(hits).toEqual([]);
    // Wave 8 PM hard redline: zero case-insensitive forbidden acronym anywhere in siteProfile or index.html
    const forbiddenTermRe = new RegExp('b' + '2b', 'i');
    expect(forbiddenTermRe.test(combined)).toBe(false);
  });

  it('allows https, http, mailto, and local paths for isSafeUrl while blocking dangerous schemes', () => {
    expect(isSafeUrl('https://yi.baichuan-ai.com/')).toBe(true);
    expect(isSafeUrl('http://127.0.0.1:4178')).toBe(true);
    expect(isSafeUrl('mailto:lilexuan0809@gmail.com')).toBe(true);
    expect(isSafeUrl('/assets/portfolio/01-p01-p04.jpg')).toBe(true);

    expect(isSafeUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeUrl('JAVASCRIPT:void(0)')).toBe(false);
    expect(isSafeUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafeUrl('vbscript:msgbox(1)')).toBe(false);
    expect(isSafeUrl('//evil.example.com/payload.js')).toBe(false);
    expect(isSafeUrl('')).toBe(false);
  });

  it('enforces strict http/https allowlist for isSafeExternalUrl (TC-W4-EDGE-01)', () => {
    expect(
      isSafeExternalUrl('https://peach-po.github.io/xiaozai-clinical-digital-twin-demo/#import'),
    ).toBe(true);
    expect(
      isSafeExternalUrl('https://github.com/Peach-Po/xiaozai-clinical-digital-twin-demo'),
    ).toBe(true);
    expect(isSafeExternalUrl('https://yi.baichuan-ai.com/')).toBe(true);
    expect(isSafeExternalUrl('https://platform.baichuan-ai.com/homePage')).toBe(true);

    expect(isSafeExternalUrl('javascript:alert(1)')).toBe(false);
    expect(isSafeExternalUrl('data:text/html,<h1>x</h1>')).toBe(false);
    expect(isSafeExternalUrl('mailto:lilexuan0809@gmail.com')).toBe(false);
    expect(isSafeExternalUrl('/assets/flagship-xiaozai.png')).toBe(false);
    expect(isSafeExternalUrl('//evil.example.com')).toBe(false);
    expect(isSafeExternalUrl('')).toBe(false);
  });

  it('validates phoneWechat format and flags invalid values', () => {
    expect(isValidPhoneWechat('18631497373')).toBe(true);
    expect(isValidPhoneWechat('+86 186-3149-7373')).toBe(true);
    expect(isValidPhoneWechat('123')).toBe(false);
    expect(isValidPhoneWechat('javascript:alert(1)')).toBe(false);

    const broken = {
      ...siteProfile,
      contact: {
        ...siteProfile.contact,
        phoneWechat: 'not-a-phone!',
      },
    };
    const res = validateProfile(broken);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('contact.phoneWechat is invalid'))).toBe(true);
  });

  it('flags gallery-mode projects with empty or unsafe gallerySheets (TC-W4-EDGE-02)', () => {
    const galleryProj = siteProfile.projects[3]!;

    const emptyGallery = {
      ...siteProfile,
      projects: [
        ...siteProfile.projects.slice(0, 3),
        { ...galleryProj, gallerySheets: [] },
      ],
    };
    const emptyRes = validateProfile(emptyGallery);
    expect(emptyRes.valid).toBe(false);
    expect(
      emptyRes.errors.some((e) => e.includes('requires at least one valid gallerySheet')),
    ).toBe(true);

    const unsafeGallery = {
      ...siteProfile,
      projects: [
        ...siteProfile.projects.slice(0, 3),
        {
          ...galleryProj,
          gallerySheets: [
            {
              id: 'bad',
              label: 'Bad',
              pageRange: 'P01',
              src: 'javascript:alert(1)',
              width: 1920,
              height: 4320,
            },
          ],
        },
      ],
    };
    const unsafeRes = validateProfile(unsafeGallery);
    expect(unsafeRes.valid).toBe(false);
    expect(unsafeRes.errors.some((e) => e.includes('unsafe gallery sheet src'))).toBe(true);
  });

  it('flags secondaryGallery with empty sheets or unsafe URLs', () => {
    const p2 = siteProfile.projects[1]!;
    const badSec = {
      ...siteProfile,
      projects: [
        siteProfile.projects[0]!,
        {
          ...p2,
          secondaryGallery: {
            ctaLabel: '品牌设计',
            modalTitle: '百小应 · 品牌设计指南',
            sheets: [
              {
                id: 'bad-brand',
                label: 'Bad',
                pageRange: '01/01',
                src: 'javascript:alert(1)',
                width: 1920,
                height: 1080,
              },
            ],
          },
        },
        ...siteProfile.projects.slice(2),
      ],
    };
    const res = validateProfile(badSec);
    expect(res.valid).toBe(false);
    expect(
      res.errors.some((e) => e.includes('unsafe secondaryGallery sheet src')),
    ).toBe(true);
  });

  it('flags unsafe URLs or duplicate IDs in designAssets', () => {
    const baseAssets = siteProfile.designAssets!;
    const badAssets = {
      ...siteProfile,
      designAssets: {
        ...baseAssets,
        curatedTools: {
          ...baseAssets.curatedTools!,
          items: [
            ...baseAssets.curatedTools!.items,
            {
              id: '21st-dev',
              name: 'Evil Tool',
              category: 'vibe-coding' as const,
              description: 'bad',
              url: 'javascript:alert(1)',
            },
          ],
        },
      },
    };
    const res = validateProfile(badAssets);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('unsafe tool url'))).toBe(true);
    expect(res.errors.some((e) => e.includes('duplicate tool id'))).toBe(true);
  });

  it('flags direct-mode projects missing a valid http/https externalUrl', () => {
    const first = siteProfile.projects[0]!;
    const broken = {
      ...siteProfile,
      projects: [
        {
          ...first,
          interactionMode: 'direct' as const,
          externalUrl: 'javascript:alert(1)',
        },
        ...siteProfile.projects.slice(1),
      ],
    };
    const res = validateProfile(broken);
    expect(res.valid).toBe(false);
    expect(res.errors.some((e) => e.includes('requires a valid http/https externalUrl'))).toBe(
      true,
    );
  });

  it('catches forbidden placeholder strings when accidentally injected', () => {
    const dirty = {
      ...siteProfile,
      now: {
        ...siteProfile.now,
        statusText: '待回填项目状态 Lorem ipsum',
      },
    };
    const hits = scanForbiddenPlaceholders(dirty);
    expect(hits.length).toBeGreaterThanOrEqual(2);
    expect(validateProfile(dirty).valid).toBe(false);
  });

  it('validates coverObjectPosition allowlist, cover dimensions and duplicate sheet ids (SEC-W7-01)', () => {
    expect(isValidObjectPosition('top center')).toBe(true);
    expect(isValidObjectPosition('50% 0%')).toBe(true);
    expect(isValidObjectPosition('center')).toBe(true);
    expect(isValidObjectPosition('left bottom')).toBe(true);

    expect(isValidObjectPosition('')).toBe(false);
    expect(isValidObjectPosition('top; background: url(evil)')).toBe(false);
    expect(isValidObjectPosition('url(javascript:alert(1))')).toBe(false);
    expect(isValidObjectPosition('expression(alert(1))')).toBe(false);

    const p3 = siteProfile.projects[2]!;
    const badPos = {
      ...siteProfile,
      projects: [
        ...siteProfile.projects.slice(0, 2),
        {
          ...p3,
          coverObjectPosition: 'top; opacity: 0',
          coverNaturalWidth: -10,
        },
        siteProfile.projects[3]!,
      ],
    };
    const posRes = validateProfile(badPos);
    expect(posRes.valid).toBe(false);
    expect(posRes.errors.some((e) => e.includes('invalid coverObjectPosition'))).toBe(true);
    expect(posRes.errors.some((e) => e.includes('invalid coverNaturalWidth'))).toBe(true);

    const p1 = siteProfile.projects[0]!;
    const dupSheet = {
      ...siteProfile,
      projects: [
        {
          ...p1,
          secondaryGallery: {
            ...p1.secondaryGallery!,
            sheets: [p1.secondaryGallery!.sheets[0]!, p1.secondaryGallery!.sheets[0]!],
          },
        },
        ...siteProfile.projects.slice(1),
      ],
    };
    const dupRes = validateProfile(dupSheet);
    expect(dupRes.valid).toBe(false);
    expect(dupRes.errors.some((e) => e.includes('duplicate secondaryGallery sheet id'))).toBe(true);
  });

  it('enforces Wave 11 WebP-only asset hygiene, Retina bounds (<=1920x2400) and GallerySheet.tiles validation', () => {
    // 1. Zero legacy .png/.jpg references anywhere in siteProfile or index.html
    const allStrings = [...collectTextStrings(siteProfile), indexHtmlText];
    const legacyImageHits = allStrings.filter((s) => /\/assets\/[^\s"'`]+\.(png|jpe?g)\b/i.test(s));
    expect(legacyImageHits).toEqual([]);
    expect(allStrings.some((s) => /coatedepoch2/i.test(s))).toBe(false);
    expect(siteProfile.contact.wechatQrUrl).toBe('/assets/wechat-qr.webp');
    const badQrRes = validateProfile({
      ...siteProfile,
      contact: { ...siteProfile.contact, wechatQrUrl: 'javascript:alert(1)' },
    });
    expect(badQrRes.valid).toBe(false);
    expect(badQrRes.errors.some((e) => e.includes('contact.wechatQrUrl is unsafe'))).toBe(true);

    // 2. Every gallery sheet (and tile) strictly meets Retina bounds <= 1920w and <= 2400h per rendered image
    for (const project of siteProfile.projects) {
      if (project.coverImage) {
        expect(project.coverImage).toMatch(/\.webp$/);
      }
      if (project.coverNaturalWidth) {
        expect(project.coverNaturalWidth).toBeLessThanOrEqual(1920);
      }
      const allSheets = [
        ...(project.gallerySheets ?? []),
        ...(project.secondaryGallery?.sheets ?? []),
      ];
      for (const sheet of allSheets) {
        expect(sheet.src).toMatch(/\.webp$/);
        expect(sheet.width).toBeLessThanOrEqual(1920);
        if (sheet.tiles && sheet.tiles.length > 0) {
          let sumH = 0;
          for (const tile of sheet.tiles) {
            expect(tile.src).toMatch(/\.webp$/);
            expect(tile.width).toBeLessThanOrEqual(1920);
            expect(tile.height).toBeLessThanOrEqual(2400);
            sumH += tile.height;
          }
          expect(sumH).toBe(sheet.height);
        } else {
          expect(sheet.height).toBeLessThanOrEqual(2400);
        }
      }
    }

    // 3. Reject empty tiles, unsafe tile src, or non-positive tile dimensions
    expect(
      isValidGallerySheet({
        id: 't1',
        label: 'Tiled',
        pageRange: '01/01',
        src: '/assets/a-tile-01.webp',
        width: 1920,
        height: 4000,
        tiles: [
          { src: '/assets/a-tile-01.webp', width: 1920, height: 2000 },
          { src: '/assets/a-tile-02.webp', width: 1920, height: 2000 },
        ],
      }),
    ).toBe(true);

    expect(
      isValidGallerySheet({
        id: 't-empty',
        label: 'Empty',
        pageRange: '01/01',
        src: '/assets/a.webp',
        width: 1920,
        height: 2000,
        tiles: [],
      }),
    ).toBe(false);

    expect(
      isValidGallerySheet({
        id: 't-unsafe',
        label: 'Unsafe',
        pageRange: '01/01',
        src: '/assets/a.webp',
        width: 1920,
        height: 2000,
        tiles: [{ src: 'javascript:alert(1)', width: 1920, height: 2000 }],
      }),
    ).toBe(false);

    expect(
      isValidGallerySheet({
        id: 't-zero',
        label: 'Zero',
        pageRange: '01/01',
        src: '/assets/a.webp',
        width: 1920,
        height: 2000,
        tiles: [{ src: '/assets/a.webp', width: 1920, height: 0 }],
      }),
    ).toBe(false);
  });
});
