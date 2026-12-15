import { Fragment } from 'react';
import { ArrowUpRight, Copy, FileText, Mail, Phone } from 'lucide-react';
import type { AccentToken, BioSegment, SiteProfile, SiteVisibility } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import { formatNowSegments } from '../../data/selectors';
import styles from './HeroDesk.module.css';

interface HeroBioProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
}

function getBadgeClass(accent: AccentToken): string {
  switch (accent) {
    case 'cobalt':
      return styles.badgeCobalt ?? '';
    case 'coral':
      return styles.badgeCoral ?? '';
    case 'emerald':
      return styles.badgeEmerald ?? '';
    case 'amber':
      return styles.badgeAmber ?? '';
  }
}

function renderBioSegment(segment: BioSegment, index: number) {
  if (segment.kind === 'strong') {
    return (
      <strong key={index} className={styles.bioStrong}>
        {segment.text}
      </strong>
    );
  }
  if (segment.kind === 'badge') {
    return (
      <span
        key={index}
        className={`${styles.bioBadge} ${getBadgeClass(segment.accent)}`}
      >
        {segment.icon ? <span aria-hidden="true">{segment.icon}</span> : null}
        <span>{segment.text}</span>
      </span>
    );
  }
  return <span key={index}>{segment.text}</span>;
}

export function HeroBio({
  profile,
  visibility,
  copyStatus,
  phoneCopyStatus,
  onCopyEmail,
  onCopyPhone,
}: HeroBioProps) {
  const { identity, now, contact } = profile;
  const isCopied = copyStatus === 'copied';
  const isPhoneCopied = phoneCopyStatus === 'copied';
  const nowSegments = formatNowSegments(now);
  const [primaryNow, ...secondaryNow] = nowSegments;

  return (
    <div className={styles.bioCol}>
      <div className={styles.nowPill} data-testid="now-pill">
        <span className={styles.pulseDotWrap} aria-hidden="true">
          {now.isAvailable ? <span className={styles.pulseRing} /> : null}
          <span className={styles.pulseDot} />
        </span>
        <span className={styles.nowText}>{primaryNow ?? now.statusText}</span>
        {secondaryNow.map((seg) => (
          <span key={seg} className={styles.nowMeta}>
            · {seg}
          </span>
        ))}
      </div>

      <div className={styles.identityBlock}>
        <div className={styles.identityRow}>
          {visibility.hasAvatar && identity.avatarUrl ? (
            <img
              src={identity.avatarUrl}
              alt={`${identity.name} 头像`}
              className={styles.avatar}
              width={48}
              height={48}
            />
          ) : identity.monogram ? (
            <div
              className={styles.monogram}
              data-testid="hero-monogram"
              aria-hidden="true"
            >
              {identity.monogram}
            </div>
          ) : null}
          <div className={styles.identityMeta}>
            {identity.greetingHandwriting ? (
              <span className={styles.greetingHandwriting}>{identity.greetingHandwriting}</span>
            ) : null}
            <div className={styles.nameTitleLine}>
              <span className={styles.ownerName}>{identity.name}</span>
              <span className={styles.ownerTitle}>{identity.title}</span>
            </div>
          </div>
        </div>

        {visibility.validIndustryTags.length > 0 ? (
          <div className={styles.industryTags} data-testid="hero-industry-tags">
            {visibility.validIndustryTags.map((tag) => (
              <span key={tag} className={styles.industryTag}>
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <h1 className={styles.headline} data-testid="hero-headline">
        {identity.headlineSegments.map((seg, idx) => (
          <Fragment key={idx}>
            {seg.highlight ? (
              <span className={styles.headlineHighlight}>{seg.text}</span>
            ) : (
              <span>{seg.text}</span>
            )}
            {seg.breakAfter ? <br /> : null}
          </Fragment>
        ))}
      </h1>

      <p className={styles.bio}>
        {identity.bioSegments.map((segment, index) => renderBioSegment(segment, index))}
      </p>

      <div className={styles.actionsRow}>
        <a
          href="#contact"
          className={styles.primaryCta}
          data-testid="hero-cta-primary"
        >
          <Mail size={16} aria-hidden="true" />
          <span>写信聊聊</span>
        </a>

        <button
          type="button"
          className={`${styles.copyBtn} ${isCopied ? styles.copyBtnCopied : ''}`}
          data-testid="copy-email-hero"
          onClick={onCopyEmail}
        >
          {isCopied ? null : <Copy size={15} aria-hidden="true" />}
          <span>
            {isCopied
              ? '✓ 已复制邮箱'
              : copyStatus === 'fallback'
                ? contact.email
                : '一键复制邮箱'}
          </span>
        </button>

        {visibility.hasPhoneWechat && contact.phoneWechat ? (
          <button
            type="button"
            className={`${styles.copyBtn} ${isPhoneCopied ? styles.copyBtnCopied : ''}`}
            data-testid="copy-phone-hero"
            onClick={onCopyPhone}
          >
            {isPhoneCopied ? null : <Phone size={15} aria-hidden="true" />}
            <span>
              {isPhoneCopied
                ? `✓ 已复制 ${contact.phoneWechat}`
                : phoneCopyStatus === 'fallback'
                  ? contact.phoneWechat
                  : '复制电话/微信'}
            </span>
          </button>
        ) : null}

        {visibility.hasResume && contact.resumeUrl ? (
          <a
            href={contact.resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.copyBtn}
            data-testid="hero-resume-link"
          >
            <FileText size={15} aria-hidden="true" />
            <span>简历 PDF</span>
          </a>
        ) : null}

        <span className="sr-only" aria-live="polite">
          {isCopied ? `已复制邮箱 ${contact.email}` : ''}
          {isPhoneCopied && contact.phoneWechat
            ? `已复制电话微信 ${contact.phoneWechat}`
            : ''}
        </span>
      </div>

      {visibility.validSocials.length > 0 ? (
        <div className={styles.socialsRow}>
          {visibility.validSocials.map((social) => (
            <a
              key={social.platform + social.url}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.socialLink}
            >
              <span>{social.label}</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
