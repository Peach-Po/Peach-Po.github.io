import { useRef } from 'react';
import { ArrowUp, ArrowUpRight, Calendar, Copy, FileText, Phone } from 'lucide-react';
import type { SiteProfile, SiteVisibility } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import { formatNowSegments } from '../../data/selectors';
import {
  useMagneticHandlers,
  useScrollReveal,
  useSpotlightVars,
} from '../../hooks/useMotionInteractions';
import { isSafeUrl } from '../../data/validators';
import styles from './ConnectFooter.module.css';

interface ConnectFooterProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  reducedMotion?: boolean;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
}

export function ConnectFooter({
  profile,
  visibility,
  reducedMotion = false,
  copyStatus,
  phoneCopyStatus,
  onCopyEmail,
  onCopyPhone,
}: ConnectFooterProps) {
  const { contact, identity, meta, now } = profile;
  const isCopied = copyStatus === 'copied';
  const isPhoneCopied = phoneCopyStatus === 'copied';
  const hasPhone = visibility.hasPhoneWechat && Boolean(contact.phoneWechat);
  const safeWechatQrUrl = isSafeUrl(contact.wechatQrUrl) ? contact.wechatQrUrl.trim() : undefined;
  const nowLine = formatNowSegments(now).join(' · ');

  const footerRef = useRef<HTMLElement | null>(null);
  useSpotlightVars(footerRef, reducedMotion);
  const magneticPhone = useMagneticHandlers(reducedMotion, 3);
  const { revealRef, isRevealed } = useScrollReveal(reducedMotion);

  const handleBackToCover = (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (typeof window.scrollTo === 'function') {
      window.scrollTo({
        top: 0,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <footer ref={footerRef} id="contact" className={styles.footer} data-testid="section-connect">
      <div
        className={styles.spotlightLayer}
        data-testid="footer-spotlight"
        aria-hidden="true"
      />
      {/* Reverse Organic Torn Paper Edge: Warm Paper (#F8F6F1) -> Darkroom Back Cover (#08080A) */}
      <div className={styles.tornEdgeTop} data-testid="footer-torn-edge" aria-hidden="true">
        <svg
          viewBox="0 0 1440 48"
          preserveAspectRatio="none"
          className={styles.tornEdgeSvg}
        >
          <path
            d="M0,0 L1440,0 L1440,22 L1392,34 L1344,18 L1292,33 L1238,20 L1182,35 L1128,19 L1074,34 L1020,21 L966,35 L912,18 L858,33 L804,20 L748,36 L694,19 L640,34 L584,21 L528,35 L472,18 L418,33 L364,20 L308,35 L254,19 L198,34 L144,20 L88,35 L38,22 L0,30 Z"
            fill="var(--bg-paper)"
          />
        </svg>
      </div>

      <div
        ref={revealRef}
        className={styles.backCoverInner}
        data-reveal="true"
        data-revealed={isRevealed ? 'true' : 'false'}
      >
        <div className={styles.backCoverGrid}>
          {/* Left Column: Back Cover Editorial Callout */}
          <div className={styles.leftColumn}>
            <div className={styles.eyebrowRow} data-testid="connect-eyebrow">
              <span className={styles.eyebrowDot} aria-hidden="true" />
              <span>
                {visibility.connectSectionNumber} · BACK COVER · CONNECT
                {nowLine ? ` · ${nowLine}` : ''}
              </span>
            </div>

            <h2 className={styles.heading}>{contact.inviteHeading}</h2>
            <p className={styles.subcopy}>{contact.inviteSubcopy}</p>
          </div>

          {/* Right Column: Prominent Solid Ivory Phone/WeChat Primary CTA (+ Hover/Focus WeChat QR) + Outlined Email Secondary CTA */}
          <div className={styles.rightColumn}>
            {hasPhone && contact.phoneWechat ? (
              <div className={styles.phoneHoverWrap}>
                {safeWechatQrUrl ? (
                  <div
                    className={styles.wechatQrPopover}
                    data-testid="wechat-qr-popover-footer"
                    role="tooltip"
                  >
                    <div className={styles.wechatQrFrame}>
                      <img
                        src={safeWechatQrUrl}
                        alt={`${identity.name} 微信二维码`}
                        width={168}
                        height={168}
                        loading="lazy"
                        decoding="async"
                        className={styles.wechatQrImg}
                      />
                    </div>
                    <div className={styles.wechatQrCaption}>
                      微信扫码添加 · {identity.name}
                    </div>
                  </div>
                ) : null}

                <button
                  type="button"
                  className={`${styles.phonePrimaryBtn} ${isPhoneCopied ? styles.btnCopied : ''}`}
                  data-testid="copy-phone-footer"
                  onClick={onCopyPhone}
                  onPointerMove={magneticPhone.onPointerMove}
                  onPointerLeave={magneticPhone.onPointerLeave}
                >
                  {isPhoneCopied ? null : <Phone size={16} aria-hidden="true" />}
                  <span>
                    {isPhoneCopied
                      ? `✓ 已复制 ${contact.phoneWechat}`
                      : phoneCopyStatus === 'fallback'
                        ? `请手动复制：${contact.phoneWechat}`
                        : `一键复制电话 / 微信 · ${contact.phoneWechat}`}
                  </span>
                </button>
              </div>
            ) : null}

            <button
              type="button"
              className={`${styles.emailSecondaryBtn} ${isCopied ? styles.btnCopied : ''}`}
              data-testid="copy-email-footer"
              onClick={onCopyEmail}
            >
              {isCopied ? null : <Copy size={15} aria-hidden="true" />}
              <span>
                {isCopied
                  ? '✓ 已复制邮箱'
                  : copyStatus === 'fallback'
                    ? `请手动复制：${contact.email}`
                    : `复制邮箱 · ${contact.email}`}
              </span>
            </button>
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {isCopied ? `已复制邮箱 ${contact.email}` : ''}
          {isPhoneCopied && contact.phoneWechat
            ? `已复制电话微信 ${contact.phoneWechat}`
            : ''}
        </span>

        {visibility.hasResume || visibility.hasCalendar ? (
          <div className={styles.extraActions}>
            {visibility.hasResume && contact.resumeUrl ? (
              <a
                href={contact.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.extraBtn}
              >
                <FileText size={15} aria-hidden="true" />
                <span>下载简历 PDF</span>
              </a>
            ) : null}

            {visibility.hasCalendar && contact.calendarUrl ? (
              <a
                href={contact.calendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.extraBtn}
              >
                <Calendar size={15} aria-hidden="true" />
                <span>预约 20 分钟交流</span>
              </a>
            ) : null}
          </div>
        ) : null}

        {visibility.validSocials.length > 0 ? (
          <div className={styles.socialsMatrix}>
            {visibility.validSocials.map((social) => (
              <a
                key={social.platform + social.url}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.socialPill}
                data-testid={`social-link-${social.platform}`}
              >
                <span>{social.label}</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            ))}
          </div>
        ) : null}

        {visibility.validEndorsements.length > 0 ? (
          <div className={styles.endorsements}>
            <div className={styles.endorseTitle}>TALKS &amp; MENTIONS · 公开分享与背书</div>
            {visibility.validEndorsements.map((item) => (
              <div key={item.id} className={styles.endorseRow}>
                {item.url ? (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.endorseLink}
                  >
                    {item.title}{' '}
                    <ArrowUpRight size={12} style={{ display: 'inline' }} aria-hidden="true" />
                  </a>
                ) : (
                  <span className={styles.endorseLink}>{item.title}</span>
                )}
                <span className={styles.endorseVenue}>
                  {item.venue} · {item.year}
                </span>
              </div>
            ))}
          </div>
        ) : null}

        <div className={styles.colophon}>
          <span>
            {identity.brandMark} · ISSUE {meta.updatedAt} · © {identity.name}
          </span>
          <a
            href="#top"
            className={styles.backToCover}
            data-testid="back-to-cover"
            onClick={handleBackToCover}
          >
            <ArrowUp size={13} aria-hidden="true" />
            <span>返回顶部</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
