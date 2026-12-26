import { useEffect, useState } from 'react';
import type { Word } from '../types/word';
import { useDailyStore, type DailySession } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';
import { generateDailyQuiz } from './daily-quiz';
import { todayKey } from './date-utils';
import { isExamWord } from './learner-level';
import { isPaused } from './question-pause';

/** Today's date key, refreshed when the app comes back to the front, since it can stay open overnight. */
export function useToday(): string {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const refresh = () => setToday(todayKey());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return today;
}

/** The log syncs between devices, so finishing the set on one marks the day done on the others. */
export function isSetFinished(): boolean {
  return !!useProgressStore.getState().dailyLog[todayKey()]?.dailyQuiz;
}

/** Carries on with today's set if it was left partway, or else starts a new one. */
export function openDailySet(words: Word[], examUnlocked: boolean): void {
  const today = todayKey();
  const { session, start, passCards } = useDailyStore.getState();
  if (session?.date === today && session.queue.length) {
    passCards();
    return;
  }
  const open = examUnlocked ? words : words.filter((w) => !isExamWord(w));
  const { quizDirection: direction, pinnedLevel, typingPausedUntil } = useSettingsStore.getState().settings;
  const typing = !isPaused(typingPausedUntil);
  const { reviewStates, dailyLog } = useProgressStore.getState();
  start(today, generateDailyQuiz(open, reviewStates, { direction, typing, pinnedLevel, dailyLog }));
}

/** How far today's set is: its score once finished, and this device's own copy if it has one. */
export function useDailySet(today: string): {
  result: { correct: number; total: number } | undefined;
  session: DailySession | null;
} {
  const saved = useDailyStore((s) => s.session);
  const result = useProgressStore((s) => s.dailyLog[today]?.dailyQuiz);
  return { result, session: saved?.date === today ? saved : null };
}
