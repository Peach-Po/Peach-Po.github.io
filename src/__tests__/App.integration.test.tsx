import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { siteProfile } from '../data/profile';
import type { SiteProfile } from '../types/profile';

const EXPECTED_URLS = {
  medical: 'https://peach-po.github.io/xiaozai-clinical-digital-twin-demo/#import',
  medicalRepo: 'https://github.com/Peach-Po/xiaozai-clinical-digital-twin-demo',
  baixiaoyi: 'https://yi.baichuan-ai.com/',
  commercial: 'https://platform.baichuan-ai.com/homePage',
};

describe('App integration: Wave 4 real profile (Li Lexuan / Cookie), dual-layer hover covers, zero-shell & PortfolioGalleryModal', () => {
  it('renders Wave 8.2 Plan A Darkroom Cover (PORTFOLIO uppercase masthead, 10Y DESIGN · AI ARCHIVE eyebrow, 随着 headline, no CL monogram, adaptive TopNav & M5 darkroom back cover)', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(document.querySelectorAll('h1')).toHaveLength(1);
    expect(document.querySelectorAll('nav')).toHaveLength(1);

    // Adaptive TopNav starts in darkroom theme on Story mode, with reading progress bar & sliding mode thumb
    expect(screen.getByTestId('top-nav')).toHaveAttribute('data-theme', 'darkroom');
    expect(screen.getByTestId('reading-progress-bar')).toBeInTheDocument();
    expect(screen.getByTestId('mode-switcher-thumb')).toHaveAttribute('data-mode', 'story');
    expect(screen.getByTestId('hero-spotlight')).toBeInTheDocument();
    expect(screen.getByTestId('hero-optical-canvas')).toBeInTheDocument();
    expect(screen.queryByTestId('hero-cursor-core')).toBeNull();
    expect(screen.queryByTestId('hero-cursor-reticle')).toBeNull();
    expect(
      screen.getByTestId('hero-page-peel').querySelector('[class*="peelCorner"]'),
    ).not.toBeNull();
    expect(screen.getByTestId('footer-spotlight')).toBeInTheDocument();
    const footerQrImg = within(screen.getByTestId('wechat-qr-popover-footer')).getByRole('img', {
      hidden: true,
    });
    expect(footerQrImg).toHaveAttribute('src', '/assets/wechat-qr.webp');
    expect(footerQrImg).toHaveAttribute('width', '168');
    expect(footerQrImg).toHaveAttribute('height', '168');
    expect(screen.getByTestId('wechat-qr-popover-footer')).toHaveTextContent('微信扫码添加 · 李乐璇');
    expect(screen.getByTestId('wechat-qr-popover-hero')).toHaveTextContent('微信扫码添加 · 李乐璇');

    // Wave 10: English name removed from identity & footer updated
    const leftCol = screen.getByTestId('hero-left-col');
    expect(leftCol).toHaveTextContent('李乐璇');
    expect(leftCol.textContent ?? '').not.toContain('/ Cookie');
    expect(screen.getByTestId('section-connect')).toHaveTextContent(
      '深耕 AI产品、AI 陪伴与 ToB 数字化平台体验设计，欢迎随时通过邮件或微信直接联系。',
    );

    // 4 nav anchors (work, story, assets, contact — no shelf)
    const nav = screen.getByTestId('primary-nav');
    const navLinks = within(nav).getAllByRole('link');
    expect(navLinks.map((l) => l.getAttribute('href'))).toEqual([
      '#work',
      '#story',
      '#assets',
      '#contact',
    ]);

    // Wave 8.2/10.1 Masthead (uppercase PORTFOLIO), Short Eyebrow (NO. 01 · EDITORIAL EDITION) & Portrait
    expect(screen.getByTestId('hero-masthead')).toHaveTextContent('PORTFOLIO');
    const eyebrow = screen.getByTestId('hero-eyebrow-strip');
    expect(eyebrow).toHaveTextContent('NO. 01 · EDITORIAL EDITION');
    expect(eyebrow).toHaveTextContent('10Y DESIGN · AI ARCHIVE');
    expect(eyebrow.textContent ?? '').not.toContain('OF DESIGN EXPERIENCE');
    expect(eyebrow.textContent ?? '').not.toMatch(/darkroom/i);
    const portrait = screen.getByTestId('hero-portrait-img');
    expect(portrait).toHaveAttribute('src', '/assets/cookie-portrait-flash.webp?v=film3');
    expect(portrait).toHaveAttribute('width', '1024');
    expect(portrait).toHaveAttribute('height', '1024');
    expect(portrait.getAttribute('alt') ?? '').toContain('自然光感人像');
    expect(portrait.getAttribute('alt') ?? '').not.toContain('黑白');
    expect(portrait).toHaveAttribute('decoding', 'sync');

    // 3 slices + 3D page peel + torn edges + editorial intro note (Wave 8.3 AI体验设计 badge)
    expect(screen.getByTestId('hero-slice-zai')).toBeInTheDocument();
    expect(screen.getByTestId('hero-slice-taste')).toBeInTheDocument();
    expect(screen.getByTestId('hero-slice-vibecoding')).toBeInTheDocument();
    expect(screen.getByTestId('hero-page-peel')).toBeInTheDocument();
    expect(screen.getByTestId('hero-torn-edge')).toBeInTheDocument();
    const editorialIntro = screen.getByTestId('editorial-intro');
    expect(editorialIntro).toHaveTextContent('产品体验设计');
    expect(editorialIntro).toHaveTextContent('现在专注用 ⚡AI体验设计');
    expect(editorialIntro.textContent ?? '').not.toContain('Agent 工作流');
    expect(screen.getByTestId('footer-torn-edge')).toBeInTheDocument();

    // No [CL] monogram box in darkroom cover, 随着 H1 (regular weight, no highlight), zero fake avatar, zero removed CTA, zero mailto, zero forbidden acronym
    expect(screen.queryByTestId('hero-monogram')).not.toBeInTheDocument();
    expect(document.querySelectorAll('img[src*="avatar"]')).toHaveLength(0);
    const storyHeadline = screen.getByTestId('hero-headline');
    expect(storyHeadline).toHaveTextContent(
      '随着工具不断变化，模型越来越强，理解用户、审美、交互与综合决策，仍是设计师的核心专业优势。',
    );
    expect(storyHeadline.querySelector('[class*="Highlight"]')).toBeNull();
    expect(screen.getByTestId('project-flagship-badge')).toHaveTextContent('当前项目');
    const bodyText = document.body.textContent ?? '';
    expect(bodyText).not.toContain('旗舰代表作');
    expect(bodyText).not.toContain('写信' + '聊聊');
    expect(bodyText).not.toContain('暗房');
    expect(bodyText).not.toMatch(/darkroom/i);
    expect(new RegExp('b' + '2b', 'i').test(bodyText)).toBe(false);
    expect(screen.queryByTestId('hero-cta-' + 'primary')).not.toBeInTheDocument();
    expect(document.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);

    // M1 3 industry tags & deduplicated now-pill
    const tagsEl = screen.getByTestId('hero-industry-tags');
    expect(tagsEl.children).toHaveLength(3);
    expect(tagsEl).toHaveTextContent('Agent 会话产品');
    expect(tagsEl).toHaveTextContent('AI 陪伴类产品');
    expect(tagsEl).toHaveTextContent('ToB 数字化平台');
    expect(screen.getByTestId('now-pill')).toHaveTextContent('在职看机会 · 北京');

    // M4 hidden & 0 floating pill & 0 fake socials
    expect(screen.queryByTestId('section-shelf')).not.toBeInTheDocument();
    expect(screen.queryByTestId('stamp-floating-pill')).not.toBeInTheDocument();
    expect(document.querySelectorAll('[data-testid^="social-link-"]')).toHaveLength(0);

    // M3 4 real experiences: ALL 4 now render multi-item numbered highlights (0 <ul>), 36kr uses 官网 not 管网
    const storySection = screen.getByTestId('section-story');
    expect(storySection.querySelector('ul')).toBeNull();
    const baichuanItems = within(screen.getByTestId('story-highlights-exp-baichuan')).getAllByRole('listitem');
    expect(baichuanItems).toHaveLength(4);
    expect(baichuanItems[0]).toHaveTextContent(
      '根据「陪伴 AI（AI 家庭医生 / AI 随访医助 / AI 健管医生）」展开，负责从临床场景产品设计、医疗 Bot 搭建与调优、底层业务平台演进，到多渠道交付运营与质量保障的完整闭环。',
    );
    expect(baichuanItems[1]).toHaveTextContent(
      '负责百小医 PC 端 AI 家庭医生的体验设计，覆盖诊前咨询、就医准备、诊后解读、用药提醒和家庭健康档案管理。',
    );
    expect(baichuanItems[2]).toHaveTextContent(
      '负责大模型 ToB 商业化平台及内部效率产品设计，涵盖知识库、体验中心、Agent 平台和工具链平台。',
    );
    expect(baichuanItems[3]).toHaveTextContent('主导从 0 到 1 的交互架构与视觉体验落地。');
    expect(within(screen.getByTestId('story-highlights-exp-huatu')).getAllByRole('listitem')).toHaveLength(3);
    expect(within(screen.getByTestId('story-highlights-exp-36kr')).getAllByRole('listitem')).toHaveLength(3);
    expect(within(screen.getByTestId('story-highlights-exp-goldkeeper')).getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByTestId('story-aside-exp-baichuan')).toHaveTextContent('全栈设计师');
    expect(screen.queryByTestId('story-aside-exp-huatu')).not.toBeInTheDocument();
    expect(screen.queryByTestId('story-aside-exp-36kr')).not.toBeInTheDocument();
    expect(screen.queryByTestId('story-aside-exp-goldkeeper')).not.toBeInTheDocument();
    expect(storySection.textContent).toContain('36kr 官网升级改版');
    expect(storySection.textContent).not.toContain('管网');

    // Wave 5 Design Assets is 03; Wave 8/10.1 M5 Back Cover is 04 with 返回顶部
    expect(screen.getByTestId('assets-eyebrow')).toHaveTextContent('03 · DESIGN ASSETS');
    expect(screen.getByTestId('connect-eyebrow')).toHaveTextContent('04 · BACK COVER · CONNECT');
    const backToTop = screen.getByTestId('back-to-cover');
    expect(backToTop).toHaveAttribute('href', '#top');
    expect(backToTop).toHaveTextContent('返回顶部');
    expect(backToTop.textContent ?? '').not.toContain('暗房');

    // Wave 10.1 Card #1 summary highlights AI & Vibe Coding full-chain delivery
    expect(screen.getByTestId('project-card-medical-model-derivative')).toHaveTextContent(
      '借助 AI 与 Vibe Coding 从 0 到 1 主导设计并落地医疗模型演示产品，融合三维人体映射、交互动效与风险费用可视化，独立跑通从构想到可运行产品的全链路交付。',
    );

    // Switching to Brief mode immediately flips TopNav to paper theme, slides mode thumb & renders single real portrait (zero CL monogram)
    await user.click(screen.getByTestId('mode-btn-brief'));
    expect(screen.getByTestId('top-nav')).toHaveAttribute('data-theme', 'paper');
    expect(screen.getByTestId('mode-switcher-thumb')).toHaveAttribute('data-mode', 'brief');
    const briefBar = screen.getByTestId('brief-identity-bar');
    expect(briefBar).toBeInTheDocument();
    expect(briefBar.textContent ?? '').not.toContain('/ Cookie');
    expect(screen.getByTestId('brief-portrait-thumb')).toBeInTheDocument();
    expect(screen.queryByTestId('hero-monogram')).not.toBeInTheDocument();
    expect(document.body.textContent ?? '').not.toContain('暗房');
    expect(document.body.textContent ?? '').not.toMatch(/darkroom/i);
    expect(screen.getByTestId('hero-headline')).toHaveTextContent(
      '随着工具不断变化，模型越来越强，理解用户、审美、交互与综合决策，仍是设计师的核心专业优势。',
    );
    expect(screen.getByTestId('hero-headline').querySelector('[class*="Highlight"]')).toBeNull();
    expect(
      within(screen.getByTestId('story-highlights-exp-baichuan')).getAllByRole('listitem'),
    ).toHaveLength(4);
    expect(document.querySelectorAll('a[href^="mailto:"]')).toHaveLength(0);
  });

  it('renders all 4 M2 projects in 01->04 order with dual-layer 3D folder + hover cover and native direct links for #1-#3', async () => {
    const user = userEvent.setup();
    render(<App />);

    const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-testid^="project-card-"]'));
    expect(cards.map((c) => c.getAttribute('data-testid'))).toEqual([
      'project-card-medical-model-derivative',
      'project-card-baixiaoyi-pc',
      'project-card-baichuan-commercialization',
      'project-card-portfolio-archive',
    ]);

    const slugs = [
      'medical-model-derivative',
      'baixiaoyi-pc',
      'baichuan-commercialization',
      'portfolio-archive',
    ];
    for (const slug of slugs) {
      const folderLayer = screen.getByTestId(`folder-3d-${slug}`);
      expect(folderLayer.querySelector('[data-folder-layer="back"]')).toBeInTheDocument();
      expect(folderLayer.querySelector('[data-folder-layer="sheet"]')).toBeInTheDocument();
      expect(folderLayer.querySelector('[data-folder-layer="front"]')).toBeInTheDocument();

      const coverLayer = screen.getByTestId(`project-hover-cover-${slug}`);
      const img = coverLayer.querySelector('img');
      expect(img).toBeInTheDocument();
      expect(img?.getAttribute('src')).toMatch(/\.webp$/);
      expect(img).toHaveAttribute('loading', 'lazy');
      expect(img).toHaveAttribute('decoding', 'async');
      if (slug === 'baichuan-commercialization') {
        expect(img).toHaveAttribute('width', '1920');
        expect(img).toHaveAttribute('height', '1082');
        expect(img?.style.objectPosition).toBe('top center');
      } else {
        expect(img).toHaveAttribute('width', '1920');
        expect(img).toHaveAttribute('height', '1200');
      }
    }

    // Wave 5.2: every M2 card has exactly 2 non-overlapping tags
    const expectedTags: Record<string, string[]> = {
      'medical-model-derivative': ['医疗 AI', '动态可视化'],
      'baixiaoyi-pc': ['医疗产品', 'PC 应用'],
      'baichuan-commercialization': ['商业化', 'B 端体验'],
      'portfolio-archive': ['APP 改版', '设计规范'],
    };
    for (const slug of slugs) {
      const card = screen.getByTestId(`project-card-${slug}`);
      const tagsContainer = card.querySelector('[class*="tags"]');
      expect(tagsContainer).not.toBeNull();
      const renderedTags = Array.from(tagsContainer!.querySelectorAll('span')).map((s) =>
        s.textContent?.trim(),
      );
      expect(renderedTags).toEqual(expectedTags[slug]);
    }

    // #1-#2 direct CTAs are native safe <a> links and clicking opens 0 dialogs; #3 uses dual Lightbox CTAs (优化方案 + 设计语言)
    const cta1 = screen.getByTestId('project-direct-cta-medical-model-derivative');
    const cta2 = screen.getByTestId('project-direct-cta-baixiaoyi-pc');
    expect(cta1.tagName).toBe('A');
    expect(cta1).toHaveAttribute('href', EXPECTED_URLS.medical);
    expect(cta2.tagName).toBe('A');
    expect(cta2).toHaveAttribute('href', EXPECTED_URLS.baixiaoyi);
    expect(
      screen.queryByTestId('project-direct-cta-baichuan-commercialization'),
    ).not.toBeInTheDocument();

    const cta3Left = screen.getByTestId('project-gallery-cta-baichuan-commercialization');
    const cta3Right = screen.getByTestId('project-brand-cta-baichuan-commercialization');
    expect(cta3Left.tagName).toBe('BUTTON');
    expect(cta3Left).toHaveTextContent('优化方案');
    expect(cta3Right.tagName).toBe('BUTTON');
    expect(cta3Right).toHaveTextContent('设计语言');
    expect(cta3Left.compareDocumentPosition(cta3Right) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(cta1);
    await user.click(cta2);
    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(0);
  });

  it('opens Behance Lightbox from Project #4 in both Story and Brief modes (0 external link, 0 fake social) and closes via Esc/button/backdrop', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Story mode trigger (lazy-loaded PortfolioGalleryModal)
    const galleryCta = screen.getByTestId('project-gallery-cta-portfolio-archive');
    await user.click(galleryCta);

    const modal = await screen.findByTestId('portfolio-gallery-modal');
    expect(modal).toHaveAttribute('role', 'dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.queryByTestId('case-study-drawer')).not.toBeInTheDocument();
    expect(document.querySelectorAll('nav')).toHaveLength(1);

    // #4 has no externalUrl -> lightbox-external-link MUST be hidden
    expect(screen.queryByTestId('lightbox-external-link')).not.toBeInTheDocument();

    // 8 sheets (P01-P39) rendered via seamless WebP tiles (<= 2400px each) & 8 anchors in TOC popover
    expect(modal).toHaveTextContent('39 页 · 8 卷高清');
    for (let i = 1; i <= 8; i++) {
      const id = `sheet-0${i}`;
      const sheet = screen.getByTestId(`gallery-sheet-${id}`);
      const imgs = Array.from(sheet.querySelectorAll('img'));
      expect(imgs.length).toBeGreaterThanOrEqual(2);
      imgs.forEach((img, tileIdx) => {
        expect(img.getAttribute('src')).toMatch(/\.webp$/);
        expect(img).toHaveAttribute('width', '1920');
        expect(Number(img.getAttribute('height'))).toBeLessThanOrEqual(2400);
        expect(img).toHaveAttribute('loading', i === 1 && tileIdx === 0 ? 'eager' : 'lazy');
        expect(img).toHaveAttribute('decoding', 'async');
      });
    }

    // Open TOC popover -> 8 anchors, still single <nav>
    await user.click(screen.getByTestId('lightbox-toc-toggle'));
    expect(screen.getByTestId('lightbox-toc-panel')).toBeInTheDocument();
    expect(document.querySelectorAll('nav')).toHaveLength(1);
    for (let i = 1; i <= 8; i++) {
      expect(screen.getByTestId(`gallery-anchor-sheet-0${i}`)).toBeInTheDocument();
    }

    // Close via Escape transitions cleanly through closing state & fully unmounts lazy modal
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveAttribute('data-state', 'closing');
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(document.activeElement).toBe(galleryCta);

    // Re-open and close via close button
    await user.click(galleryCta);
    expect(await screen.findByTestId('portfolio-gallery-modal')).toBeInTheDocument();
    await user.click(screen.getByTestId('gallery-close'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });

    // Switch to Brief mode and verify Project #4 STILL opens Behance Lightbox directly
    await user.click(screen.getByTestId('mode-btn-brief'));
    expect(document.documentElement.getAttribute('data-mode')).toBe('brief');
    expect(screen.getByTestId('brief-resume-table')).toBeInTheDocument();
    expect(screen.queryByTestId('folder-3d-portfolio-archive')).not.toBeInTheDocument();

    const briefGalleryCta = screen.getByTestId('project-gallery-cta-portfolio-archive');
    await user.click(briefGalleryCta);
    expect(await screen.findByTestId('portfolio-gallery-modal')).toBeInTheDocument();
    expect(screen.queryByTestId('case-study-drawer')).not.toBeInTheDocument();

    // Close via backdrop click
    await user.click(screen.getByTestId('lightbox-backdrop'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
  });

  it('opens 8-sheet Baixiaoying Brand Guidelines Lightbox from 百小医 PC 「品牌设计」 with safe external link in both Story and Brief modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Story mode: 百小医 PC has both native direct link AND 「品牌设计」 highlighted button
    const directCta = screen.getByTestId('project-direct-cta-baixiaoyi-pc');
    expect(directCta.tagName).toBe('A');
    expect(directCta).toHaveAttribute('href', EXPECTED_URLS.baixiaoyi);

    const brandCta = screen.getByTestId('project-brand-cta-baixiaoyi-pc');
    expect(brandCta.tagName).toBe('BUTTON');
    expect(brandCta).toHaveTextContent('品牌设计');
    // Wave 5.2: direct link on the left, highlighted design CTA on the right
    expect(directCta.compareDocumentPosition(brandCta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(brandCta);
    const modal = await screen.findByTestId('portfolio-gallery-modal');
    expect(modal).toHaveTextContent('百小应 · 品牌设计指南');
    expect(modal).toHaveTextContent('8 卷品牌规范');

    const extLink = screen.getByTestId('lightbox-external-link');
    expect(extLink.tagName).toBe('A');
    expect(extLink).toHaveAttribute('href', EXPECTED_URLS.baixiaoyi);
    expect(extLink).toHaveAttribute('target', '_blank');
    expect(extLink.getAttribute('rel')).toContain('noopener');
    expect(extLink.getAttribute('rel')).toContain('noreferrer');

    await user.click(screen.getByTestId('lightbox-toc-toggle'));
    for (let i = 1; i <= 8; i++) {
      expect(screen.getByTestId(`gallery-anchor-brand-0${i}`)).toBeInTheDocument();
      const sheet = screen.getByTestId(`gallery-sheet-brand-0${i}`);
      expect(sheet.querySelector('img')).toHaveAttribute('width', '1920');
    }

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });

    // Brief mode: 「品牌设计」 button also opens the 8-sheet brand Lightbox cleanly
    await user.click(screen.getByTestId('mode-btn-brief'));
    const briefBrandCta = screen.getByTestId('project-brand-cta-baixiaoyi-pc');
    await user.click(briefBrandCta);
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百小应 · 品牌设计指南');
    await user.click(screen.getByTestId('gallery-close'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
  });

  it('opens 9-page ZAI AI Practice Behance Lightbox, supports TOC jump, circular </> & ArrowRight/ArrowLeft switching, 0 fake social & closed-state keyboard isolation', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Story mode: 医疗模型衍生品 has both native direct link AND 「AI运用说明」 highlighted button
    const directCta = screen.getByTestId('project-direct-cta-medical-model-derivative');
    expect(directCta.tagName).toBe('A');
    expect(directCta).toHaveAttribute('href', EXPECTED_URLS.medical);
    expect(directCta).toHaveAttribute('target', '_blank');
    expect(directCta.getAttribute('rel')).toContain('noopener');
    expect(directCta.getAttribute('rel')).toContain('noreferrer');

    const aiCta = screen.getByTestId('project-brand-cta-medical-model-derivative');
    expect(aiCta.tagName).toBe('BUTTON');
    expect(aiCta).toHaveTextContent('AI运用说明');
    // Wave 5.2: direct link on the left, highlighted AI运用说明 CTA on the right
    expect(directCta.compareDocumentPosition(aiCta) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(aiCta);
    const modal = await screen.findByTestId('portfolio-gallery-modal');
    expect(modal).toHaveAttribute('role', 'dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(screen.queryByTestId('case-study-drawer')).not.toBeInTheDocument();
    expect(document.querySelectorAll('nav')).toHaveLength(1);
    expect(modal).toHaveTextContent('医疗模型衍生品 · AI 运用说明');
    expect(modal).toHaveTextContent('小再 ZAI · 临床数字孪生 AI 辅助设计复盘（01/09 – 09/09）');
    expect(screen.getByTestId('lightbox-progress')).toHaveTextContent('01 / 09');

    // Safe external link + GitHub repo link on #1 AI运用说明
    const extLink = screen.getByTestId('lightbox-external-link');
    expect(extLink).toHaveAttribute('href', EXPECTED_URLS.medical);
    const repoLink = screen.getByTestId('lightbox-repo-link');
    expect(repoLink.tagName).toBe('A');
    expect(repoLink).toHaveAttribute('href', EXPECTED_URLS.medicalRepo);
    expect(repoLink).toHaveAttribute('target', '_blank');
    expect(repoLink.getAttribute('rel')).toContain('noopener');
    expect(repoLink.getAttribute('rel')).toContain('noreferrer');
    expect(repoLink).toHaveTextContent('GitHub');

    // Zero fake social keywords in text or aria-label
    const fakeSocialTerms = ['点赞', '欣赏', '关注', '收藏', '保存', '分享', '共享', 'Adobe', 'Appreciation', 'Follow'];
    const allLabels = Array.from(modal.querySelectorAll('[aria-label]'))
      .map((el) => el.getAttribute('aria-label') ?? '')
      .join(' ');
    const modalSurface = `${modal.textContent ?? ''} ${allLabels}`;
    for (const term of fakeSocialTerms) {
      expect(modalSurface).not.toContain(term);
    }

    // All 9 ZAI sheets (1920x1080 WebP)
    for (let i = 1; i <= 9; i++) {
      const id = `zai-0${i}`;
      const sheet = screen.getByTestId(`gallery-sheet-${id}`);
      const img = sheet.querySelector('img');
      expect(img).toHaveAttribute('src', `/assets/ai-practice-zai/0${i}-zai-portfolio.webp`);
      expect(img).toHaveAttribute('width', '1920');
      expect(img).toHaveAttribute('height', '1080');
      expect(img).toHaveAttribute('loading', i === 1 ? 'eager' : 'lazy');
    }

    // Open TOC, click 05 动效设计 -> progress updates to 05 / 09 and TOC auto-closes
    await user.click(screen.getByTestId('lightbox-toc-toggle'));
    const anchor5 = screen.getByTestId('gallery-anchor-zai-05');
    expect(anchor5).toHaveTextContent('05 动效设计');
    await user.click(anchor5);
    expect(screen.getByTestId('lightbox-progress')).toHaveTextContent('05 / 09');
    expect(screen.queryByTestId('lightbox-toc-panel')).not.toBeInTheDocument();

    // Back to top resets progress to 01 / 09
    await user.click(screen.getByTestId('lightbox-back-to-top'));
    expect(screen.getByTestId('lightbox-progress')).toHaveTextContent('01 / 09');

    // Circular cross-gallery switching across all 5 galleries: #1 -> #2 -> #3 设计语言 -> #3 优化方案 -> #4 -> #1
    await user.click(screen.getByTestId('lightbox-toc-toggle'));
    expect(screen.getByTestId('lightbox-toc-panel')).toBeInTheDocument();
    await user.click(screen.getByTestId('lightbox-next-gallery'));
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百小应 · 品牌设计指南');
    expect(screen.queryByTestId('lightbox-toc-panel')).not.toBeInTheDocument();
    expect(screen.getByTestId('lightbox-external-link')).toHaveAttribute('href', EXPECTED_URLS.baixiaoyi);
    expect(screen.queryByTestId('lightbox-repo-link')).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百川商业化 · 开放平台设计语言');
    expect(screen.queryByTestId('lightbox-external-link')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lightbox-repo-link')).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百川商业化 · 官网首页优化方案');
    expect(screen.queryByTestId('lightbox-external-link')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lightbox-repo-link')).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('其他作品展示');
    expect(screen.queryByTestId('lightbox-external-link')).not.toBeInTheDocument();
    expect(screen.queryByTestId('lightbox-repo-link')).not.toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('医疗模型衍生品 · AI 运用说明');
    expect(screen.getByTestId('lightbox-repo-link')).toHaveAttribute('href', EXPECTED_URLS.medicalRepo);

    await user.keyboard('{ArrowLeft}');
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('其他作品展示');

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).not.toBe('hidden');
    expect(document.activeElement).toBe(aiCta);

    // Closed-state keyboard isolation: ArrowRight does not open Lightbox
    await user.keyboard('{ArrowRight}');
    expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();

    // Brief mode: 「AI运用说明」 opens 9-page Lightbox cleanly
    await user.click(screen.getByTestId('mode-btn-brief'));
    const briefAiCta = screen.getByTestId('project-brand-cta-medical-model-derivative');
    await user.click(briefAiCta);
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent(
      '医疗模型衍生品 · AI 运用说明',
    );
    await user.click(screen.getByTestId('gallery-close'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
  });

  it('opens Card #3 Baichuan 14P Design Language (设计语言) and 1080x5277 Long Redesign (优化方案) Lightboxes in both Story and Brief modes', async () => {
    const user = userEvent.setup();
    render(<App />);

    // Story mode: right highlighted CTA 「设计语言」 -> 14P 3:2 Lightbox (1920x1280 WebP)
    const designLangBtn = screen.getByTestId('project-brand-cta-baichuan-commercialization');
    expect(designLangBtn).toHaveTextContent('设计语言');
    await user.click(designLangBtn);

    const modal = await screen.findByTestId('portfolio-gallery-modal');
    expect(modal).toHaveTextContent('百川商业化 · 开放平台设计语言');
    expect(screen.getByTestId('lightbox-progress')).toHaveTextContent('01 / 14');
    expect(screen.queryByTestId('lightbox-external-link')).not.toBeInTheDocument();

    for (let i = 1; i <= 14; i++) {
      const num = String(i).padStart(2, '0');
      const sheet = screen.getByTestId(`gallery-sheet-baichuan-dl-${num}`);
      const img = sheet.querySelector('img');
      expect(img).toHaveAttribute('src', `/assets/baichuan-design-language/design-lang-${num}.webp`);
      expect(img).toHaveAttribute('width', '1920');
      expect(img).toHaveAttribute('height', '1280');
    }

    await user.click(screen.getByTestId('lightbox-toc-toggle'));
    await user.click(screen.getByTestId('gallery-anchor-baichuan-dl-07'));
    expect(screen.getByTestId('lightbox-progress')).toHaveTextContent('07 / 14');

    await user.keyboard('{Escape}');
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(designLangBtn);

    // Story mode: left secondary CTA 「优化方案」 -> 1P seamless 4-tile long redesign Lightbox
    const redesignBtn = screen.getByTestId('project-gallery-cta-baichuan-commercialization');
    expect(redesignBtn).toHaveTextContent('优化方案');
    await user.click(redesignBtn);

    const longModal = await screen.findByTestId('portfolio-gallery-modal');
    expect(longModal).toHaveTextContent('百川商业化 · 官网首页优化方案');
    expect(longModal).toHaveTextContent('1P 完整长图');
    expect(screen.queryByTestId('lightbox-external-link')).not.toBeInTheDocument();
    const relatedBtn = screen.getByTestId('lightbox-related-gallery');
    expect(relatedBtn).toHaveTextContent('预览设计语言');
    const longImgs = Array.from(
      screen.getByTestId('gallery-sheet-baichuan-redesign-01').querySelectorAll('img'),
    );
    expect(longImgs).toHaveLength(4);
    expect(longImgs[0]).toHaveAttribute(
      'src',
      '/assets/baichuan-redesign/01-homepage-redesign-tile-01.webp',
    );
    expect(longImgs[0]).toHaveAttribute('loading', 'eager');
    expect(longImgs[1]).toHaveAttribute('loading', 'lazy');
    expect(longImgs.every((img) => img.getAttribute('width') === '1920')).toBe(true);
    expect(longImgs.reduce((sum, img) => sum + Number(img.getAttribute('height')), 0)).toBe(9381);

    // Clicking 「预览设计语言」 switches in-place to 14P Design Language without closing modal
    await user.click(relatedBtn);
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百川商业化 · 开放平台设计语言');
    expect(screen.getByTestId('lightbox-progress')).toHaveTextContent('01 / 14');
    expect(screen.queryByTestId('lightbox-related-gallery')).not.toBeInTheDocument();

    await user.click(screen.getByTestId('gallery-close'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });

    // Brief mode: both Card #3 Lightbox triggers remain accessible
    await user.click(screen.getByTestId('mode-btn-brief'));
    await user.click(screen.getByTestId('project-brand-cta-baichuan-commercialization'));
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百川商业化 · 开放平台设计语言');
    await user.click(screen.getByTestId('gallery-close'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });

    await user.click(screen.getByTestId('project-gallery-cta-baichuan-commercialization'));
    expect(screen.getByTestId('portfolio-gallery-modal')).toHaveTextContent('百川商业化 · 官网首页优化方案');
    await user.click(screen.getByTestId('gallery-close'));
    await waitFor(() => {
      expect(screen.queryByTestId('portfolio-gallery-modal')).not.toBeInTheDocument();
    });
  });

  it('renders Wave 5 Design Assets dual-entry, opens dual-tab modal (Skill 5 blocks + Tools 17/5/12 filter), supports 4 isolated copy controls & zero-shell fallback', async () => {
    const user = userEvent.setup();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });

    const { unmount } = render(<App />);

    // Layer 1 restraint: section-design-assets contains ONLY 3 MIT repo <a> links on homepage
    const assetsSection = screen.getByTestId('section-design-assets');
    expect(assetsSection.querySelectorAll('a')).toHaveLength(3);
    expect(screen.getByTestId('asset-card-skill')).toBeInTheDocument();
    expect(screen.getByTestId('asset-card-skill')).toHaveTextContent('3 支 MIT 仓库');
    expect(screen.getByTestId('entry-repo-link-emil-skills')).toHaveAttribute(
      'href',
      'https://github.com/emilkowalski/skills',
    );
    expect(screen.getByTestId('entry-repo-link-emil-skills')).toHaveTextContent('MIT · ★65.8k');
    expect(screen.getByTestId('asset-card-tools')).toBeInTheDocument();

    // Homepage SKILL.md copy works independently & shows CopyToast
    await user.click(screen.getByTestId('copy-skill-md-entry'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('name: taste-archive-guard'));
    expect(screen.getByTestId('copy-skill-md-entry')).toHaveTextContent('已复制 SKILL.md');
    expect(screen.getByTestId('copy-toast')).toHaveTextContent('已复制 SKILL.md');

    // Open Tab 1 (Skill) from left card (lazy-loaded DesignAssetsModal)
    await user.click(screen.getByTestId('open-assets-skill'));
    const modal = await screen.findByTestId('design-assets-modal');
    expect(modal).toHaveAttribute('role', 'dialog');
    expect(modal).toHaveAttribute('aria-modal', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(document.querySelectorAll('nav')).toHaveLength(1);
    expect(screen.getByTestId('assets-tab-skill')).toHaveAttribute('aria-selected', 'true');
    expect(modal).toHaveTextContent('参考图变审美品味库');
    expect(modal).toHaveTextContent('02 · 3 支 MIT 开源仓库与起步建议');
    expect(modal).toHaveTextContent('codeswithroh/tastemaker');
    expect(modal).toHaveTextContent('cth9191/taste-vault');
    expect(modal).toHaveTextContent('emilkowalski/skills');
    expect(screen.getByTestId('modal-repo-link-emil-skills')).toHaveAttribute(
      'href',
      'https://github.com/emilkowalski/skills',
    );
    expect(modal).toHaveTextContent('10 条档案验收清单');

    // 3 independent copy buttons in Modal Tab 1 do NOT cross-contaminate
    await user.click(screen.getByTestId('copy-prompt-1'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('按 taste-archive-guard 规范'));
    expect(screen.getByTestId('copy-prompt-1')).toHaveTextContent('✓ 已复制 Prompt');
    expect(screen.getByTestId('copy-prompt-2')).not.toHaveTextContent('已复制');

    await user.click(screen.getByTestId('copy-prompt-2'));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining('调用 tastemaker 工作流'));
    expect(screen.getByTestId('copy-prompt-2')).toHaveTextContent('✓ 已复制 Prompt');

    await user.click(screen.getByTestId('copy-skill-md-modal'));
    expect(screen.getByTestId('copy-skill-md-modal')).toHaveTextContent('✓ 已复制 SKILL.md');

    // Smooth accordion collapse/expand on SKILL.md rules (Tab 1)
    const toggleBtn = screen.getByTestId('toggle-skill-manuscript');
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');
    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggleBtn);
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true');

    // Switch to Tab 2 (Curated Tools) and verify 17 / 5 / 12 filtering + Axiom spelling
    await user.click(screen.getByTestId('assets-tab-tools'));
    expect(screen.getByTestId('assets-tab-tools')).toHaveAttribute('aria-selected', 'true');
    expect(modal.querySelectorAll('[data-testid^="tool-link-"]')).toHaveLength(17);
    expect(screen.getByTestId('tool-link-axiom')).toHaveTextContent('Axiom');
    expect(modal.textContent ?? '').not.toContain('Axion');

    await user.click(screen.getByTestId('tools-filter-vibe'));
    expect(screen.getByTestId('tools-filter-vibe')).toHaveAttribute('aria-pressed', 'true');
    expect(modal.querySelectorAll('[data-testid^="tool-link-"]')).toHaveLength(5);

    await user.click(screen.getByTestId('tools-filter-goodcase'));
    expect(screen.getByTestId('tools-filter-goodcase')).toHaveAttribute('aria-pressed', 'true');
    expect(modal.querySelectorAll('[data-testid^="tool-link-"]')).toHaveLength(12);

    await user.click(screen.getByTestId('tools-filter-all'));
    expect(modal.querySelectorAll('[data-testid^="tool-link-"]')).toHaveLength(17);

    // Close via Escape transitions cleanly through closing state & unlocks body scroll
    await user.keyboard('{Escape}');
    expect(screen.getByTestId('design-assets-modal')).toHaveAttribute('data-state', 'closing');
    await waitFor(() => {
      expect(screen.queryByTestId('design-assets-modal')).not.toBeInTheDocument();
    });
    expect(document.body.style.overflow).not.toBe('hidden');

    // Open Tab 2 directly from right card & close via backdrop
    await user.click(screen.getByTestId('open-assets-tools'));
    expect(screen.getByTestId('assets-tab-tools')).toHaveAttribute('aria-selected', 'true');
    await user.click(screen.getByTestId('design-assets-backdrop'));
    await waitFor(() => {
      expect(screen.queryByTestId('design-assets-modal')).not.toBeInTheDocument();
    });

    unmount();

    // Zero-shell fallback when designAssets is undefined -> 0 #assets, 3 nav anchors, connect 03
    render(<App profile={{ ...siteProfile, designAssets: undefined }} />);
    expect(screen.queryByTestId('section-design-assets')).not.toBeInTheDocument();
    expect(screen.getByTestId('connect-eyebrow')).toHaveTextContent('03 · BACK COVER · CONNECT');
    const fallbackNavLinks = within(screen.getByTestId('primary-nav')).getAllByRole('link');
    expect(fallbackNavLinks.map((l) => l.getAttribute('href'))).toEqual([
      '#work',
      '#story',
      '#contact',
    ]);
  });

  it('copies email and phone/wechat independently in M1 and M5 with clipboard fallback', async () => {
    const user = userEvent.setup();
    const writeText = vi
      .fn()
      .mockRejectedValueOnce(new Error('NotAllowedError'))
      .mockResolvedValueOnce(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const execSpy = vi.fn().mockReturnValue(true);
    document.execCommand = execSpy;

    render(<App />);

    const heroEmailBtn = screen.getByTestId('copy-email-hero');
    const heroPhoneBtn = screen.getByTestId('copy-phone-hero');
    const footerPhoneBtn = screen.getByTestId('copy-phone-footer');

    await user.click(heroEmailBtn);
    expect(writeText).toHaveBeenCalledWith('lilexuan0809@gmail.com');
    expect(execSpy).toHaveBeenCalledWith('copy');
    expect(heroEmailBtn).toHaveTextContent('✓ 已复制邮箱');
    expect(heroPhoneBtn).not.toHaveTextContent('已复制');

    await user.click(footerPhoneBtn);
    expect(writeText).toHaveBeenCalledWith('18631497373');
    expect(footerPhoneBtn).toHaveTextContent('✓ 已复制 18631497373');
    expect(heroPhoneBtn).toHaveTextContent('✓ 已复制 18631497373');
  });

  it('supports backward-compatible M4 shelf & CaseStudyDrawer when an extended profile provides them', async () => {
    const user = userEvent.setup();
    const extended: SiteProfile = {
      ...siteProfile,
      designAssets: undefined,
      projects: [
        {
          slug: 'sample-drawer',
          title: '抽屉测试项目',
          year: 2025,
          role: '设计负责人',
          summary: '用于验证 CaseStudyDrawer 向后兼容。',
          impactMetric: '转化率 +20%',
          accent: 'cobalt',
          tags: ['UX'],
          caseStudy: {
            problem: '测试背景',
            actions: ['关键动作'],
            outcome: '量化成果',
          },
        },
      ],
      shelf: [{ id: 'book-1', category: 'book', title: '《设计心理学》' }],
    };

    render(<App profile={extended} />);

    expect(await screen.findByTestId('section-shelf')).toBeInTheDocument();
    expect(screen.getByTestId('connect-eyebrow')).toHaveTextContent('04 · BACK COVER · CONNECT');

    await user.click(screen.getByTestId('project-drawer-cta-sample-drawer'));
    expect(await screen.findByTestId('case-study-drawer')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('case-study-drawer')).not.toBeInTheDocument();
  });
});
