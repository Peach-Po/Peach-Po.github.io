import { ArrowUpRight, Calendar, Copy, FileText, Mail, Phone } from 'lucide-react';
import type { SiteProfile, SiteVisibility } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import styles from './ConnectFooter.module.css';

interface ConnectFooterProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
}

export function ConnectFooter({
  profile,
  visibility,
  copyStatus,
  phoneCopyStatus,
  onCopyEmail,
  onCopyPhone,
}: ConnectFooterProps) {
  const { contact, identity, meta } = profile;
  const isCopied = copyStatus === 'copied';
  const isPhoneCopied = phoneCopyStatus === 'copied';
  const hasPhone = visibility.hasPhoneWechat && Boolean(contact.phoneWechat);
  const telHref = contact.phoneWechat
    ? `tel:${contact.phoneWechat.replace(/\s+/g, '')}`
    : '';

  return (
    <footer id="contact" className={styles.footer} data-testid="section-connect">
      <div className={styles.connectCard}>
        <div className={styles.eyebrow} data-testid="connect-eyebrow">
          {visibility.connectSectionNumber} · CONNECT WITHOUT FRICTION
        </div>
        <h2 className={styles.heading}>{contact.inviteHeading}</h2>
        <p className={styles.subcopy}>{contact.inviteSubcopy}</p>

        <div
          className={hasPhone ? styles.channelsGrid : styles.channelsSingle}
        >
          {/* Left Card: Primary Email */}
          <div className={styles.channelCard}>
            <div className={styles.channelLabel}>EMAIL · 主邮箱</div>
            <div className={styles.channelValue}>{contact.email}</div>
            <div className={styles.channelActions}>
              <button
                type="button"
                className={`${styles.copyBtn} ${isCopied ? styles.copyBtnCopied : ''}`}
                data-testid="copy-email-footer"
                onClick={onCopyEmail}
              >
                {isCopied ? null : <Copy size={15} aria-hidden="true" />}
                <span>
                  {isCopied
                    ? '✓ 已复制邮箱'
                    : copyStatus === 'fallback'
                      ? `请手动复制：${contact.email}`
                      : '复制邮箱'}
                </span>
              </button>

              <a
                href={`mailto:${contact.email}`}
                className={styles.mailtoBtn}
                data-testid="mailto-link"
              >
                <Mail size={14} aria-hidden="true" />
                <span>发邮件</span>
                <ArrowUpRight size={13} aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Card: Phone / WeChat (only when provided) */}
          {hasPhone && contact.phoneWechat ? (
            <div className={styles.channelCard}>
              <div className={styles.channelLabel}>
                PHONE / WECHAT · 电话与微信同号
              </div>
              <div className={styles.channelValue}>{contact.phoneWechat}</div>
              <div className={styles.channelActions}>
                <button
                  type="button"
                  className={`${styles.copyBtn} ${isPhoneCopied ? styles.copyBtnCopied : ''}`}
                  data-testid="copy-phone-footer"
                  onClick={onCopyPhone}
                >
                  {isPhoneCopied ? null : <Copy size={15} aria-hidden="true" />}
                  <span>
                    {isPhoneCopied
                      ? `✓ 已复制 ${contact.phoneWechat}`
                      : phoneCopyStatus === 'fallback'
                        ? `请手动复制：${contact.phoneWechat}`
                        : '复制电话/微信'}
                  </span>
                </button>

                <a
                  href={telHref}
                  className={styles.mailtoBtn}
                  data-testid="phone-tel-link"
                >
                  <Phone size={14} aria-hidden="true" />
                  <span>直接拨号</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
              </div>
            </div>
          ) : null}
        </div>

        <span className="sr-only" aria-live="polite">
          {isCopied ? `已复制邮箱 ${contact.email}` : ''}
          {isPhoneCopied && contact.phoneWechat
            ? `已复制电话微信 ${contact.phoneWechat}`
            : ''}
        </span>

        {visibility.hasResume || visibility.hasCalendar ? (
          <div className={styles.actions}>
            {visibility.hasResume && contact.resumeUrl ? (
              <a
                href={contact.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.mailtoBtn}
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
                className={styles.mailtoBtn}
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
      </div>

      <div className={styles.colophon}>
        <span>{contact.copyrightText || `© ${identity.name}`}</span>
        <span>UPDATED {meta.updatedAt}</span>
      </div>
    </footer>
  );
}
