import type { RefObject } from 'react';
import type { SiteProfile, SiteVisibility, ViewMode } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import { BriefIdentityBar } from './BriefIdentityBar';
import { EditorialIntroBand } from './EditorialIntroBand';
import { HeroDarkroom } from './HeroDarkroom';
import styles from './HeroDesk.module.css';

interface HeroDeskProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  mode: ViewMode;
  reducedMotion: boolean;
  darkroomRef: RefObject<HTMLDivElement>;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
}

export function HeroDesk({
  profile,
  visibility,
  mode,
  reducedMotion,
  darkroomRef,
  copyStatus,
  phoneCopyStatus,
  onCopyEmail,
  onCopyPhone,
}: HeroDeskProps) {
  return (
    <section id="top" className={styles.section} data-testid="section-hero">
      {mode === 'brief' ? (
        <BriefIdentityBar
          profile={profile}
          visibility={visibility}
          copyStatus={copyStatus}
          phoneCopyStatus={phoneCopyStatus}
          onCopyEmail={onCopyEmail}
          onCopyPhone={onCopyPhone}
        />
      ) : (
        <>
          <HeroDarkroom
            profile={profile}
            visibility={visibility}
            reducedMotion={reducedMotion}
            darkroomRef={darkroomRef}
            copyStatus={copyStatus}
            phoneCopyStatus={phoneCopyStatus}
            onCopyEmail={onCopyEmail}
            onCopyPhone={onCopyPhone}
          />
          <EditorialIntroBand
            bioSegments={profile.identity.bioSegments}
            reducedMotion={reducedMotion}
          />
        </>
      )}
    </section>
  );
}
