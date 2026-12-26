import { useEffect } from 'react';
import { create } from 'zustand';

export type Tab = 'practice' | 'stories' | 'words' | 'progress' | 'settings';

interface NavigationStore {
  currentTab: Tab;
  setTab: (tab: Tab) => void;
  /** Hides the bottom tab bar while a quiz session is in progress. */
  isQuizActive: boolean;
  setQuizActive: (active: boolean) => void;
  /** Hides the bottom tab bar while a flashcard deck session is in progress. */
  isFlashcardActive: boolean;
  setFlashcardActive: (active: boolean) => void;
  /** Hides the bottom tab bar while reading a story. */
  isStoryActive: boolean;
  setStoryActive: (active: boolean) => void;
  /** Something is open that loading a new version would lose: a session or its results, a word card, a half-typed word. */
  isBusy: boolean;
  setBusy: (busy: boolean) => void;
}

export const useNavigationStore = create<NavigationStore>((set) => ({
  currentTab: 'practice',
  setTab: (tab) => set({ currentTab: tab }),
  isQuizActive: false,
  setQuizActive: (active) => set({ isQuizActive: active }),
  isFlashcardActive: false,
  setFlashcardActive: (active) => set({ isFlashcardActive: active }),
  isStoryActive: false,
  setStoryActive: (active) => set({ isStoryActive: active }),
  isBusy: false,
  setBusy: (busy) => set({ isBusy: busy }),
}));

/** Marks a quiz session as in progress while a question is `showing`. */
export function useQuizActive(showing: boolean): void {
  const setQuizActive = useNavigationStore((s) => s.setQuizActive);
  useEffect(() => {
    if (!showing) return;
    setQuizActive(true);
    return () => setQuizActive(false);
  }, [showing, setQuizActive]);
}
