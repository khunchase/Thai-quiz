import { useEffect, useMemo, useState } from 'react';
import type { Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import { useAllWords } from '../stores/deck-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore, type QuizSettings } from '../stores/settings-store';
import { currentLevel, isExamUnlocked } from './learner-level';
import { practiceCounts, recentWordIds, type RoundOptions } from './practice-round';
import { isPaused } from './question-pause';
import { hasThaiVoice, isSpeechSupported } from './speech';

/** What Continue builds the first round of a session from. The Continue card counts with the same options. */
export function roundOptions(
  words: Word[],
  reviewStates: Record<string, ReviewState>,
  settings: QuizSettings,
  thaiVoice: boolean | null
): RoundOptions & { automaticLevel: WordLevel } {
  const automaticLevel = currentLevel(words, reviewStates);
  return {
    words,
    reviewStates,
    automaticLevel,
    level: settings.pinnedLevel ?? automaticLevel,
    examUnlocked: isExamUnlocked(words, reviewStates, settings.examWordsUnlocked),
    direction: settings.quizDirection,
    listening:
      settings.audioEnabled &&
      isSpeechSupported() &&
      thaiVoice === true &&
      !isPaused(settings.listeningPausedUntil),
    // Thai to English leaves out typing, which is in Thai.
    typing: settings.quizDirection !== 'th-en' && !isPaused(settings.typingPausedUntil),
    previousWordIds: recentWordIds(words, reviewStates),
  };
}

/** `hasThaiVoice`, updated when the browser finishes loading its voices. */
export function useThaiVoice(): boolean | null {
  const [voice, setVoice] = useState(hasThaiVoice);
  useEffect(() => {
    if (!isSpeechSupported()) return;
    const refresh = () => setVoice(hasThaiVoice());
    refresh();
    // Older Safari has speech but no events for it.
    window.speechSynthesis.addEventListener?.('voiceschanged', refresh);
    return () => window.speechSynthesis.removeEventListener?.('voiceschanged', refresh);
  }, []);
  return voice;
}

/** The learner's level, whether exam words are open, and the numbers on the Continue card. */
export function useLearner(): {
  level: WordLevel;
  automaticLevel: WordLevel;
  examUnlocked: boolean;
  due: number;
  fresh: number;
} {
  const words = useAllWords();
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const settings = useSettingsStore((s) => s.settings);
  const thaiVoice = useThaiVoice();

  // Counting shuffles the words, so it only runs again when something it depends on changes.
  return useMemo(() => {
    const options = roundOptions(words, reviewStates, settings, thaiVoice);
    const { level, automaticLevel, examUnlocked } = options;
    return { level, automaticLevel, examUnlocked, ...practiceCounts(options) };
  }, [words, reviewStates, settings, thaiVoice]);
}
