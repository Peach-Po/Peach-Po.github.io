import type { DeskItem, ProjectItem, SiteProfile, SiteVisibility, ViewMode } from '../../types/profile';
import type { CopyStatus } from '../../hooks/useCopyText';
import { BriefIdentityBar } from './BriefIdentityBar';
import { HeroBio } from './HeroBio';
import { LivingDeskWindow } from './LivingDeskWindow';
import styles from './HeroDesk.module.css';

interface HeroDeskProps {
  profile: SiteProfile;
  visibility: SiteVisibility;
  mode: ViewMode;
  clockText: string;
  copyStatus: CopyStatus;
  phoneCopyStatus: CopyStatus;
  activeDeskItem: DeskItem | null;
  collectedCount: number;
  targetCount: number;
  hasUnlockedEgg: boolean;
  isCollected: (id: string) => boolean;
  onCopyEmail: () => void;
  onCopyPhone: () => void;
  onSelectDeskItem: (id: string) => void;
  onClosePopover: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onStampBarClick: () => void;
}

export function HeroDesk({
  profile,
  visibility,
  mode,
  clockText,
  copyStatus,
  phoneCopyStatus,
  activeDeskItem,
  collectedCount,
  targetCount,
  hasUnlockedEgg,
  isCollected,
  onCopyEmail,
  onCopyPhone,
  onSelectDeskItem,
  onClosePopover,
  onOpenProject,
  onStampBarClick,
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
        <div className={styles.storyGrid}>
          <HeroBio
            profile={profile}
            visibility={visibility}
            copyStatus={copyStatus}
            phoneCopyStatus={phoneCopyStatus}
            onCopyEmail={onCopyEmail}
            onCopyPhone={onCopyPhone}
          />
          <LivingDeskWindow
            desk={profile.desk}
            deskItems={visibility.validDeskItems}
            flagshipProject={visibility.flagshipProject}
            clockText={clockText}
            activeItem={activeDeskItem}
            collectedCount={collectedCount}
            targetCount={targetCount}
            hasUnlockedEgg={hasUnlockedEgg}
            isCollected={isCollected}
            onSelectItem={onSelectDeskItem}
            onClosePopover={onClosePopover}
            onOpenProject={onOpenProject}
            onStampBarClick={onStampBarClick}
          />
        </div>
      )}
    </section>
  );
}
