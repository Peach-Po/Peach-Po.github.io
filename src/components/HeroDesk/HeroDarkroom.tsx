import { Fragment, useEffect, useRef, useState } from 'react';
import { ArrowDown, Copy, Phone } from 'lucide-react';
import type { CSSProperties, RefObject } from 'react';
import type { SiteProfile, SiteVisibility } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import { formatNowSegments } from '../../data/selectors';
import styles from './HeroDesk.module.css';

interface HeroDarkroomProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  reducedMotion: boolean;
  darkroomRef: RefObject<HTMLDivElement>;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
}

export function HeroDarkroom({
  profile,
  visibility,
  reducedMotion,
  darkroomRef,
  copyStatus,
  phoneCopyStatus,
  onCopyEmail,
  onCopyPhone,
}: HeroDarkroomProps) {
  const { identity, now, contact, meta } = profile;
  const isEmailCopied = copyStatus === 'copied';
  const isPhoneCopied = phoneCopyStatus === 'copied';
  const nowSegments = formatNowSegments(now);
  const flagship = visibility.flagshipProject;

  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      setParallax({ x: 0, y: 0 });
      return undefined;
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const finePointer = window.matchMedia('(pointer: fine)');
    if (!finePointer.matches) return undefined;

    const el = darkroomRef.current;
    if (!el) return undefined;

    const handleMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (event.clientX - rect.left) / rect.width - 0.5;
      const ny = (event.clientY - rect.top) / rect.height - 0.5;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        // Strictly bounded <= 3px horizontal / 5px vertical so >= 24px sanctuary gap never shrinks
        setParallax({
          x: Math.round(nx * 6 * 10) / 10,
          y: Math.round(ny * 10 * 10) / 10,
        });
      });
    };

    const handleLeave = () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      setParallax({ x: 0, y: 0 });
    };

    el.addEventListener('pointermove', handleMove, { passive: true });
    el.addEventListener('pointerleave', handleLeave, { passive: true });

    return () => {
      el.removeEventListener('pointermove', handleMove);
      el.removeEventListener('pointerleave', handleLeave);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [darkroomRef, reducedMotion]);

  const scrollToTarget = (targetId: string, fallbackId?: string) => {
    const el =
      document.getElementById(targetId) ??
      (fallbackId ? document.getElementById(fallbackId) : null);
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  };

  const sliceOffsetStyle = (factorX: number, factorY: number): CSSProperties | undefined =>
    reducedMotion
      ? undefined
      : ({
          '--px': `${(parallax.x * factorX).toFixed(1)}px`,
          '--py': `${(parallax.y * factorY).toFixed(1)}px`,
        } as CSSProperties);

  return (
    <div ref={darkroomRef} className={styles.darkroomStage}>
      {/* Editorial Issue Eyebrow + Giant Bold Serif Masthead */}
      <div className={styles.mastheadWrap}>
        <div className={styles.eyebrowStrip} data-testid="hero-eyebrow-strip">
          <span className={styles.eyebrowLeft}>
            NO. 01<span className={styles.eyebrowEdition}> · DARKROOM FLASH EDITION</span>
          </span>
          <span className={styles.eyebrowDotMobile} aria-hidden="true">
            ·
          </span>
          <span className={styles.eyebrowCenter}>10Y DESIGN · AI ARCHIVE</span>
          <span className={styles.eyebrowDotMobile} aria-hidden="true">
            ·
          </span>
          <span className={styles.eyebrowRight}>
            <span className={styles.eyebrowCity}>BEIJING · </span>
            {meta.updatedAt}
          </span>
        </div>

        <div className={styles.masthead} data-testid="hero-masthead" aria-label="PORTFOLIO">
          PORTFOLIO
        </div>
      </div>

      {/* Strict 3-Track Non-Overlap Sanctuary Grid (>= 24px-36px clearance around portrait) */}
      <div className={styles.sanctuaryGrid}>
        {/* Left Track: ZAI Preview Slice + Identity + Declaration + Dual Copy CTA */}
        <div className={styles.leftCol} data-testid="hero-left-col">
          <button
            type="button"
            className={styles.sliceZaiBtn}
            data-testid="hero-slice-zai"
            style={sliceOffsetStyle(-0.8, -0.8)}
            onClick={() => scrollToTarget('project-medical-model-derivative', 'work')}
            aria-label="跳转至 01 医疗模型衍生品代表作"
          >
            <div className={styles.sliceZaiVisual}>
              <img
                src="/assets/flagship-xiaozai.png"
                alt="ZAI 3D 临床数字孪生界面切片"
                width={1920}
                height={1200}
                loading="eager"
                className={styles.sliceZaiImg}
              />
            </div>
            <div className={styles.sliceZaiMeta}>
              <span className={styles.sliceZaiTitle}>ZAI · 3D 临床数字孪生</span>
              <span className={styles.sliceZaiTag}>01 / 医疗 AI</span>
            </div>
          </button>

          <div className={styles.identityDeclaration}>
            <div className={styles.nowPill} data-testid="now-pill">
              <span className={styles.nowDot} aria-hidden="true" />
              <span>{nowSegments.join(' · ')}</span>
            </div>

            <div className={styles.identityLine}>
              <span className={styles.darkOwnerName}>{identity.name}</span>
              <span className={styles.darkOwnerTitle}>{identity.title}</span>
            </div>

            <h1 className={styles.darkHeadline} data-testid="hero-headline">
              {identity.headlineSegments.map((seg, idx) => (
                <Fragment key={idx}>
                  {seg.highlight ? (
                    <span className={styles.darkHeadlineHighlight}>{seg.text}</span>
                  ) : (
                    <span>{seg.text}</span>
                  )}
                </Fragment>
              ))}
            </h1>

            {visibility.validIndustryTags.length > 0 ? (
              <div className={styles.darkIndustryTags} data-testid="hero-industry-tags">
                {visibility.validIndustryTags.map((tag) => (
                  <span key={tag} className={styles.darkIndustryTag}>
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}

            <div className={styles.darkActionsRow}>
              {visibility.hasPhoneWechat && contact.phoneWechat ? (
                <button
                  type="button"
                  className={`${styles.phonePrimaryBtn} ${isPhoneCopied ? styles.btnCopiedDark : ''}`}
                  data-testid="copy-phone-hero"
                  onClick={onCopyPhone}
                >
                  {isPhoneCopied ? null : <Phone size={15} aria-hidden="true" />}
                  <span>
                    {isPhoneCopied
                      ? `✓ 已复制 ${contact.phoneWechat}`
                      : phoneCopyStatus === 'fallback'
                        ? contact.phoneWechat
                        : '复制电话 / 微信'}
                  </span>
                </button>
              ) : null}

              <button
                type="button"
                className={`${styles.emailSecondaryBtn} ${isEmailCopied ? styles.btnCopiedDark : ''}`}
                data-testid="copy-email-hero"
                onClick={onCopyEmail}
              >
                {isEmailCopied ? null : <Copy size={15} aria-hidden="true" />}
                <span>
                  {isEmailCopied
                    ? '✓ 已复制邮箱'
                    : copyStatus === 'fallback'
                      ? contact.email
                      : '复制邮箱'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Center Track: Pure Portrait Sanctuary (ZERO text or card overlays) */}
        <div className={styles.portraitFrame} data-testid="hero-portrait-frame">
          <img
            src="/assets/cookie-portrait-flash.png"
            alt="李乐璇 Cookie 黑白直闪人像"
            width={812}
            height={830}
            loading="eager"
            decoding="sync"
            data-testid="hero-portrait-img"
            className={styles.portraitImg}
          />
        </div>

        {/* Right Track: Taste Lock Slice + vibe_coding() Slice + 3D Page Peel */}
        <div className={styles.rightCol} data-testid="hero-right-col">
          <div className={styles.rightSlicesStack}>
            <button
              type="button"
              className={styles.sliceTasteBtn}
              data-testid="hero-slice-taste"
              style={sliceOffsetStyle(0.9, -0.7)}
              onClick={() => scrollToTarget('assets', 'work')}
              aria-label="跳转至 03 沉淀的设计资产"
            >
              <div className={styles.tasteSwatches} aria-hidden="true">
                <span className={styles.swatchPaper} />
                <span className={styles.swatchInk} />
                <span className={styles.swatchVermilion} />
              </div>
              <div className={styles.tasteTitle}>TASTE LOCK · #F8F6F1</div>
              <div className={styles.tasteSub}>审美护栏 · 反 AI 廉价感设计系统</div>
            </button>

            <button
              type="button"
              className={styles.sliceCodeBtn}
              data-testid="hero-slice-vibecoding"
              style={sliceOffsetStyle(0.6, 0.7)}
              onClick={() => scrollToTarget('story', 'work')}
              aria-label="跳转至 02 关键经历节点"
            >
              <div className={styles.codeHeader}>
                <span className={styles.codeTitle}>
                  <span className={styles.codeDot} aria-hidden="true" />
                  vibe_coding()
                </span>
                <span className={styles.codeTag}>AGENT FLOW</span>
              </div>
              <div className={styles.codeCmd}>
                &gt; compile(taste, decision)
                <span className={styles.codeCursor} aria-hidden="true" />
              </div>
              <div className={styles.codeStat}>
                ✓ {visibility.validProjects.length} shipped works · 91 components
              </div>
            </button>
          </div>

          <button
            type="button"
            className={styles.pagePeelBtn}
            data-testid="hero-page-peel"
            style={sliceOffsetStyle(0.45, 0.45)}
            onClick={() => scrollToTarget('work')}
            aria-label="翻开内页查看精选代表作"
          >
            <span className={styles.peelCorner} aria-hidden="true" />
            <div className={styles.peelEyebrow}>
              NEXT · 01 / {String(visibility.validProjects.length).padStart(2, '0')}
            </div>
            <div className={styles.peelTitle}>{flagship?.title ?? '精选代表作'}</div>
            <div className={styles.peelSub}>
              {flagship?.polaroidNote ?? '三维人体映射 · 十年健康推演'}
            </div>
            <div className={styles.peelFooter}>
              <span>翻开内页 · {visibility.validProjects.length} 项精选</span>
              <ArrowDown size={14} aria-hidden="true" />
            </div>
          </button>
        </div>
      </div>

      {/* Organic Torn Warm-Paper Transition Edge */}
      <div className={styles.tornEdgeWrap} data-testid="hero-torn-edge" aria-hidden="true">
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className={styles.tornEdgeSvg}
        >
          <path
            d="M0,48 L0,24 L38,14 L82,25 L126,12 L174,23 L218,16 L264,26 L312,11 L366,22 L414,15 L462,25 L516,13 L564,24 L618,14 L672,26 L724,13 L778,24 L832,15 L886,25 L940,12 L994,23 L1048,14 L1102,26 L1156,15 L1212,24 L1266,13 L1320,23 L1374,14 L1412,22 L1440,16 L1440,48 Z"
            fill="var(--bg-paper)"
          />
        </svg>
      </div>
    </div>
  );
}
