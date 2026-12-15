import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { siteProfile as defaultProfile } from './data/profile';
import { deriveSiteVisibility, resolveProjectAction } from './data/selectors';
import { useCopyText } from './hooks/useCopyText';
import { useDeskStamps } from './hooks/useDeskStamps';
import { useHeroNavTheme } from './hooks/useHeroNavTheme';
import { useViewMode } from './hooks/useViewMode';
import type {
  DesignAssetsTab,
  ProjectItem,
  SiteProfile,
} from './types/profile';
import { TopNav } from './components/TopNav/TopNav';
import { HeroDesk } from './components/HeroDesk';
import { WorkShowcase } from './components/WorkShowcase';
import { StoryTimeline } from './components/StoryTimeline';
import { DesignAssetsSection } from './components/DesignAssets';
import { ConnectFooter } from './components/ConnectFooter';
import { CopyToast } from './components/CopyToast/CopyToast';
import styles from './App.module.css';

const loadCaseStudyDrawer = () => import('./components/WorkShowcase/CaseStudyDrawer');
const loadPortfolioGalleryModal = () => import('./components/WorkShowcase/PortfolioGalleryModal');
const loadDesignAssetsModal = () => import('./components/DesignAssets/DesignAssetsModal');
const loadDeskShelf = () => import('./components/DeskShelf');
const loadStampFloatingPill = () => import('./components/StampFloatingPill');

const CaseStudyDrawer = lazy(loadCaseStudyDrawer);
const PortfolioGalleryModal = lazy(loadPortfolioGalleryModal);
const DesignAssetsModal = lazy(loadDesignAssetsModal);
const DeskShelf = lazy(loadDeskShelf);
const StampFloatingPill = lazy(loadStampFloatingPill);

interface AppProps {
  profile?: SiteProfile;
}

export function App({ profile = defaultProfile }: AppProps) {
  const { mode, reducedMotion, setMode } = useViewMode();

  const visibility = useMemo(
    () => deriveSiteVisibility(profile, mode),
    [profile, mode],
  );

  const darkroomRef = useRef<HTMLDivElement | null>(null);
  const navTheme = useHeroNavTheme(darkroomRef, mode);

  const { status: copyStatus, copy: copyEmail } = useCopyText(
    profile.contact.email,
    2000,
    `已复制邮箱 ${profile.contact.email}`,
  );
  const { status: phoneCopyStatus, copy: copyPhone } = useCopyText(
    profile.contact.phoneWechat ?? '',
    2000,
    profile.contact.phoneWechat
      ? `已复制电话 / 微信 ${profile.contact.phoneWechat}`
      : '已复制电话 / 微信',
  );

  const deskStamps = useDeskStamps(
    visibility.validDeskItems,
    visibility.stampUnlockTarget,
    visibility.hasEasterEgg,
  );

  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeGalleryId, setActiveGalleryId] = useState<string | null>(null);
  const [activeAssetsTab, setActiveAssetsTab] = useState<DesignAssetsTab | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const lastGalleryTriggerRef = useRef<HTMLElement | null>(null);
  const lastAssetsTriggerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    document.title = profile.meta.siteTitle;
    document.documentElement.lang =
      profile.meta.locale === 'en-US' ? 'en' : 'zh-CN';
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) {
      metaDesc.content = profile.meta.siteDescription;
    }
  }, [profile.meta.locale, profile.meta.siteDescription, profile.meta.siteTitle]);

  const handleOpenProject = useCallback(
    (project: ProjectItem, triggerEl?: HTMLElement | null) => {
      if (resolveProjectAction(project).kind !== 'drawer') return;
      if (triggerEl) {
        lastTriggerRef.current = triggerEl;
      }
      setActiveGalleryId(null);
      setActiveAssetsTab(null);
      setActiveProject(project);
    },
    [],
  );

  const handleCloseProject = useCallback(() => {
    setActiveProject(null);
    const trigger = lastTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.setTimeout(() => trigger.focus(), 0);
    }
  }, []);

  const handleOpenGallery = useCallback(
    (galleryId: string, triggerEl?: HTMLElement | null) => {
      const exists = visibility.galleryRegistry.some((g) => g.id === galleryId);
      if (!exists) return;
      if (triggerEl) {
        lastGalleryTriggerRef.current = triggerEl;
      }
      setActiveProject(null);
      setActiveAssetsTab(null);
      setActiveGalleryId(galleryId);
    },
    [visibility.galleryRegistry],
  );

  const handleCloseGallery = useCallback(() => {
    setActiveGalleryId(null);
    const trigger = lastGalleryTriggerRef.current;
    if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
      trigger.focus();
    }
  }, []);

  const handleOpenAssetsModal = useCallback(
    (tab: DesignAssetsTab, triggerEl?: HTMLElement | null) => {
      if (!visibility.showDesignAssets) return;
      if (triggerEl) {
        lastAssetsTriggerRef.current = triggerEl;
      }
      setActiveProject(null);
      setActiveGalleryId(null);
      setActiveAssetsTab(tab);
    },
    [visibility.showDesignAssets],
  );

  const handleCloseAssetsModal = useCallback(() => {
    setActiveAssetsTab(null);
    const trigger = lastAssetsTriggerRef.current;
    if (trigger && typeof trigger.focus === 'function') {
      window.setTimeout(() => trigger.focus(), 0);
    }
  }, []);

  const handleStampPillClick = useCallback(() => {
    if (deskStamps.hasUnlockedEgg && visibility.hasEasterEgg) {
      deskStamps.openEggModal();
      return;
    }
    const target = document.getElementById('shelf') ?? document.getElementById('top');
    if (target && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }
  }, [deskStamps, reducedMotion, visibility.hasEasterEgg]);

  const handlePrefetchGallery = useCallback(() => {
    void loadPortfolioGalleryModal();
  }, []);

  const handlePrefetchAssetsModal = useCallback(() => {
    void loadDesignAssetsModal();
  }, []);

  return (
    <>
      <TopNav
        brandMark={profile.identity.brandMark}
        navAnchors={visibility.navAnchors}
        mode={mode}
        theme={navTheme}
        onModeChange={setMode}
      />

      <main className={styles.main} data-mode={mode}>
        <div key={mode} className={styles.modeStage}>
        <HeroDesk
          profile={profile}
          visibility={visibility}
          mode={mode}
          reducedMotion={reducedMotion}
          darkroomRef={darkroomRef}
          copyStatus={copyStatus}
          phoneCopyStatus={phoneCopyStatus}
          onCopyEmail={() => {
            void copyEmail();
          }}
          onCopyPhone={() => {
            void copyPhone();
          }}
        />

        {visibility.showM2Work ? (
          <WorkShowcase
            projects={visibility.validProjects}
            years={visibility.projectYears}
            mode={mode}
            reducedMotion={reducedMotion}
            onOpenProject={handleOpenProject}
            onOpenGallery={handleOpenGallery}
            onPrefetchGallery={handlePrefetchGallery}
          />
        ) : null}

        {visibility.showM3Story || visibility.showM4DeskShelf ? (
          <div className={styles.splitSection}>
            <div
              className={
                visibility.showM3Story && visibility.showM4DeskShelf
                  ? styles.splitGrid
                  : styles.singleCol
              }
            >
              {visibility.showM3Story ? (
                <StoryTimeline
                  experiences={visibility.validExperiences}
                  mode={mode}
                  isFullWidth={!visibility.showM4DeskShelf}
                  reducedMotion={reducedMotion}
                />
              ) : null}

              {visibility.showM4DeskShelf ? (
                <Suspense fallback={null}>
                  <DeskShelf
                    shelfItems={visibility.validShelfItems}
                    notes={visibility.validNotes}
                    deskItems={visibility.validDeskItems}
                    mode={mode}
                    activeDeskItem={deskStamps.activeItem}
                    collectedCount={deskStamps.collectedCount}
                    targetCount={deskStamps.targetCount}
                    isCollected={deskStamps.isCollected}
                    onSelectDeskItem={deskStamps.selectItem}
                  />
                </Suspense>
              ) : null}
            </div>
          </div>
        ) : null}

        {visibility.showDesignAssets && visibility.designAssets ? (
          <DesignAssetsSection
            assets={visibility.designAssets}
            sectionNumber={visibility.assetsSectionNumber}
            mode={mode}
            reducedMotion={reducedMotion}
            onOpenModal={handleOpenAssetsModal}
            onPrefetchModal={handlePrefetchAssetsModal}
          />
        ) : null}
        </div>
      </main>

      <ConnectFooter
        profile={profile}
        visibility={visibility}
        reducedMotion={reducedMotion}
        copyStatus={copyStatus}
        phoneCopyStatus={phoneCopyStatus}
        onCopyEmail={() => {
          void copyEmail();
        }}
        onCopyPhone={() => {
          void copyPhone();
        }}
      />

      {visibility.showStampPill ? (
        <Suspense fallback={null}>
          <StampFloatingPill
            visible={visibility.showStampPill}
            collectedCount={deskStamps.collectedCount}
            targetCount={deskStamps.targetCount}
            hasUnlockedEgg={deskStamps.hasUnlockedEgg}
            isEggModalOpen={deskStamps.isEggModalOpen}
            easterEgg={profile.desk?.easterEgg}
            onPillClick={handleStampPillClick}
            onCloseModal={deskStamps.closeEggModal}
          />
        </Suspense>
      ) : null}

      {activeProject !== null ? (
        <Suspense fallback={null}>
          <CaseStudyDrawer
            project={activeProject}
            onClose={handleCloseProject}
          />
        </Suspense>
      ) : null}

      {activeGalleryId !== null ? (
        <Suspense fallback={null}>
          <PortfolioGalleryModal
            galleries={visibility.galleryRegistry}
            activeGalleryId={activeGalleryId}
            brandMark={profile.identity.monogram || 'CL'}
            authorName={profile.identity.name}
            reducedMotion={reducedMotion}
            onSelectGallery={setActiveGalleryId}
            onClose={handleCloseGallery}
          />
        </Suspense>
      ) : null}

      {activeAssetsTab !== null ? (
        <Suspense fallback={null}>
          <DesignAssetsModal
            assets={visibility.designAssets}
            activeTab={activeAssetsTab}
            reducedMotion={reducedMotion}
            onTabChange={setActiveAssetsTab}
            onClose={handleCloseAssetsModal}
          />
        </Suspense>
      ) : null}

      <CopyToast reducedMotion={reducedMotion} />
    </>
  );
}

export default App;
