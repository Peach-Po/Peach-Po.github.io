import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DeskItem } from '../types/profile';

const SESSION_KEY = 'living_desk_stamps_v1';

function readStoredStamps(validIds: Set<string>): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id)),
      ),
    );
  } catch {
    return [];
  }
}

export interface UseDeskStampsResult {
  collectedIds: string[];
  collectedCount: number;
  targetCount: number;
  activeItem: DeskItem | null;
  hasUnlockedEgg: boolean;
  isEggModalOpen: boolean;
  selectItem: (id: string) => void;
  closePopover: () => void;
  openEggModal: () => void;
  closeEggModal: () => void;
  isCollected: (id: string) => boolean;
}

export function useDeskStamps(
  items: DeskItem[],
  unlockTarget: number,
  hasEasterEgg: boolean,
): UseDeskStampsResult {
  const validIdSet = useMemo(() => new Set(items.map((item) => item.id)), [items]);

  const [collectedIds, setCollectedIds] = useState<string[]>(() => readStoredStamps(validIdSet));
  const [activeItemId, setActiveItemId] = useState<string | null>(null);
  const [isEggModalOpen, setIsEggModalOpen] = useState(false);

  const hasUnlockedEgg = unlockTarget > 0 && collectedIds.length >= unlockTarget;
  const prevUnlockedRef = useRef(hasUnlockedEgg);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(collectedIds));
    } catch {
      // ignore storage errors
    }
  }, [collectedIds]);

  // Auto-open egg modal once when user hits threshold for the first time
  useEffect(() => {
    if (!prevUnlockedRef.current && hasUnlockedEgg && hasEasterEgg) {
      setIsEggModalOpen(true);
    }
    prevUnlockedRef.current = hasUnlockedEgg;
  }, [hasUnlockedEgg, hasEasterEgg]);

  const selectItem = useCallback(
    (id: string) => {
      if (!validIdSet.has(id)) return;
      setActiveItemId(id);
      setCollectedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
    },
    [validIdSet],
  );

  const closePopover = useCallback(() => {
    setActiveItemId(null);
  }, []);

  const openEggModal = useCallback(() => {
    if (hasEasterEgg && hasUnlockedEgg) {
      setIsEggModalOpen(true);
    }
  }, [hasEasterEgg, hasUnlockedEgg]);

  const closeEggModal = useCallback(() => {
    setIsEggModalOpen(false);
  }, []);

  const isCollected = useCallback(
    (id: string) => collectedIds.includes(id),
    [collectedIds],
  );

  const activeItem = useMemo(
    () => items.find((item) => item.id === activeItemId) ?? null,
    [items, activeItemId],
  );

  return {
    collectedIds,
    collectedCount: collectedIds.length,
    targetCount: unlockTarget,
    activeItem,
    hasUnlockedEgg,
    isEggModalOpen,
    selectItem,
    closePopover,
    openEggModal,
    closeEggModal,
    isCollected,
  };
}
