import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Direction } from '../types/quiz';
import type { WordLevel } from '../types/word';
import type { Look } from '../lib/look';

/**
 * Thai letters used everywhere: looped (Sarabun, as in official papers), book (Taviraj, an old-style book serif, looped
 * too) or loopless (Kanit, modern). In the order the font button goes through them.
 */
export const THAI_FONT_STYLES = ['looped', 'book', 'loopless'] as const;
export type ThaiFontStyle = (typeof THAI_FONT_STYLES)[number];

export interface QuizSettings {
  audioEnabled: boolean;
  thaiFontStyle: ThaiFontStyle;
  /** Color each Thai syllable by its tone (mid, low, falling, high, rising). */
  toneColors: boolean;
  /** Put a space between the words of a Thai sentence, which is written without them. */
  wordSpaces: boolean;
  /** The learner's relaxed speaking pitch (Hz), from saying a mid-tone word; null until calibrated. */
  voiceBaselineHz: number | null;
  /** "Can't listen now" leaves listening questions out until this time (ms); 0 when it isn't in use. */
  listeningPausedUntil: number;
  /** The same for "Can't type now" and typed questions. */
  typingPausedUntil: number;
  /** In Speak, also check the word's sounds with the browser's speech recognition. */
  speakWordCheck: boolean;
  /** CU-TEP exam words become quizzable once every level 1–4 word is known; stays true after. */
  examWordsUnlocked: boolean;
  /** Which way multiple choice asks, in Continue and the Words quiz: Thai to English, English to Thai, or mixed. */
  quizDirection: Direction | 'both';
  /** Daily practice goal, in minutes. */
  dailyGoalMinutes: number;
  /** A level the learner chose to stay on; null follows their progress automatically. */
  pinnedLevel: WordLevel | null;
  /** Dark (Evening), light (Daylight), or matching the phone. */
  look: Look;
}

const DEFAULT_SETTINGS: QuizSettings = {
  audioEnabled: true,
  thaiFontStyle: 'looped',
  toneColors: true,
  wordSpaces: false,
  voiceBaselineHz: null,
  listeningPausedUntil: 0,
  typingPausedUntil: 0,
  speakWordCheck: true,
  examWordsUnlocked: false,
  quizDirection: 'both',
  dailyGoalMinutes: 30,
  pinnedLevel: null,
  look: 'dark',
};

export function singleThaiFontClass(style: ThaiFontStyle): string {
  return style === 'loopless' ? 'font-thai' : style === 'book' ? 'font-thai-book' : 'font-thai-looped';
}

interface SettingsStore {
  settings: QuizSettings;
  updateSettings: (partial: Partial<QuizSettings>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      settings: DEFAULT_SETTINGS,

      updateSettings: (partial) => set((state) => ({ settings: { ...DEFAULT_SETTINGS, ...state.settings, ...partial } })),

      resetSettings: () => set({ settings: DEFAULT_SETTINGS }),
    }),
    {
      name: 'thai-quiz-settings',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // Fill in settings added after the user's copy was saved (e.g. toneColors).
      merge: (persisted, current) => {
        const p = persisted as Partial<SettingsStore> | undefined;
        return { ...current, ...p, settings: { ...DEFAULT_SETTINGS, ...p?.settings } };
      },
      // v0 had a 'both' style that stacked looped above loopless; it's now looped-only.
      migrate: (persisted, version) => {
        const state = persisted as { settings: Omit<QuizSettings, 'thaiFontStyle'> & { thaiFontStyle: string } };
        if (version < 1 && state.settings.thaiFontStyle === 'both') state.settings.thaiFontStyle = 'looped';
        return state as unknown as SettingsStore;
      },
    }
  )
);
