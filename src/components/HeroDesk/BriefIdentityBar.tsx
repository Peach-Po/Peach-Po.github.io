import { Fragment } from 'react';
import { ArrowUpRight, Copy, FileText, Phone, Zap } from 'lucide-react';
import type { SiteProfile, SiteVisibility } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import { formatNowSegments } from '../../data/selectors';
import styles from './HeroDesk.module.css';

interface BriefIdentityBarProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
}

export function BriefIdentityBar({
  profile,
  visibility,
  copyStatus,
  phoneCopyStatus,
  onCopyEmail,
  onCopyPhone,
}: BriefIdentityBarProps) {
  const { identity, now, contact } = profile;
  const isCopied = copyStatus === 'copied';
  const isPhoneCopied = phoneCopyStatus === 'copied';
  const nowLine = formatNowSegments(now).join(' · ');

  return (
    <div className={styles.briefOuter}>
      <div className={styles.briefCard} data-testid="brief-identity-bar">
        <div className={styles.briefTopBar}>
          <div className={styles.identityRow}>
            <div className={styles.briefPortraitThumb} data-testid="brief-portrait-thumb">
              <img
                src="/assets/cookie-portrait-flash.png"
                alt={`${identity.name} 黑白人像缩略图`}
                width={52}
                height={52}
                loading="eager"
                className={styles.briefPortraitImg}
              />
            </div>

            {identity.monogram ? (
              <div
                className={styles.monogram}
                data-testid="hero-monogram"
                aria-hidden="true"
              >
                {identity.monogram}
              </div>
            ) : null}

            <div className={styles.identityMeta}>
              <div className={styles.nameTitleLine}>
                <span className={styles.ownerName}>{identity.name}</span>
                <span className={styles.ownerTitle}>· {identity.title}</span>
              </div>
              <div className={styles.nowMeta}>{nowLine}</div>
            </div>
          </div>

          <span className={styles.briefBadge}>
            <Zap size={12} aria-hidden="true" />
            <span>BRIEF MODE · 30s 极速概览</span>
          </span>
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

        <h1 className={styles.headline} data-testid="hero-headline">
          {identity.headlineSegments.map((seg, idx) => (
            <Fragment key={idx}>
              {seg.highlight ? (
                <span className={styles.headlineHighlight}>{seg.text}</span>
              ) : (
                <span>{seg.text}</span>
              )}
            </Fragment>
          ))}
        </h1>

        <p className={styles.bio}>
          {identity.bioSegments.map((segment, index) => (
            <span key={index} className={segment.kind === 'strong' ? styles.bioStrong : undefined}>
              {segment.text}
            </span>
          ))}
        </p>

        <div className={styles.actionsRow}>
          {visibility.hasPhoneWechat && contact.phoneWechat ? (
            <button
              type="button"
              className={`${styles.briefPhonePrimary} ${isPhoneCopied ? styles.copyBtnCopied : ''}`}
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
                  : '复制邮箱'}
            </span>
          </button>

          {visibility.hasResume && contact.resumeUrl ? (
            <a
              href={contact.resumeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.copyBtn}
            >
              <FileText size={15} aria-hidden="true" />
              <span>简历 PDF</span>
            </a>
          ) : null}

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

        <div className={styles.briefStats}>
          <span>代表作：{visibility.validProjects.length} 项</span>
          <span>核心经历：{visibility.validExperiences.length} 段</span>
          {now.city ? <span>常驻：{now.city}</span> : null}
          <span>状态：{nowLine}</span>
        </div>
      </div>
    </div>
  );
}
