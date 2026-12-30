import { useEffect, useState } from 'react';
import type { QuizQuestion } from '../types/quiz';
import type { Word } from '../types/word';
import { useDailyStore, usePopStore, type DailySession } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';
import { generateDailyQuiz, retryQuestion } from './daily-quiz';
import { todayKey } from './date-utils';
import { isExamWord } from './learner-level';
import { buildPopQuiz, canAskAgain } from './pop-quiz';
import { isPaused } from './question-pause';
import { hasThaiVoice } from './speech';
import { roundOptions } from './use-learner';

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

/** With fewer mistakes than this to ask about, the day opens with the set. */
const MIN_POP_QUIZ = 5;

const currentOptions = (words: Word[]) =>
  roundOptions(words, useProgressStore.getState().reviewStates, useSettingsStore.getState().settings, hasThaiVoice());

/** A Pop quiz for today, or nothing when there are too few mistakes to make one. */
export function newPopQuiz(words: Word[]): QuizQuestion[] {
  const { session } = usePopStore.getState();
  const questions = buildPopQuiz(currentOptions(words), useProgressStore.getState().dailyLog, session?.missed);
  return questions.length >= MIN_POP_QUIZ ? questions : [];
}

/** What Continue plays: the Pop quiz, then today's set, then rounds. A set already begun or done isn't held up by a Pop quiz. */
export type DayStep = 'pop' | 'set' | 'rounds';

/** Where the day is, once `openDay` has opened it. */
export function dayStep(): DayStep {
  if (isSetFinished()) return 'rounds';
  const today = todayKey();
  const pop = usePopStore.getState().session;
  return pop?.date === today && pop.queue.length && useDailyStore.getState().session?.date !== today ? 'pop' : 'set';
}

/** Gets the day's next quiz ready: the one left partway, or else a new one. */
export function openDay(words: Word[], examUnlocked: boolean): void {
  if (isSetFinished()) return;
  const today = todayKey();
  const pop = usePopStore.getState();
  if (useDailyStore.getState().session?.date !== today && pop.session?.date !== today) {
    const questions = newPopQuiz(words);
    if (questions.length) pop.start(today, questions);
  }
  if (dayStep() === 'set') openDailySet(words, examUnlocked);
}

/** From the Pop quiz just finished to today's set. */
export function goOnToSet(words: Word[], examUnlocked: boolean): void {
  const today = todayKey();
  const { session, restore } = usePopStore.getState();
  // Finished after midnight, it's today's: its misses go into this set, and there isn't another one today.
  if (session && session.date !== today) restore({ ...session, date: today });
  openDailySet(words, examUnlocked);
}

/** Carries on with today's set if it was left partway, or else starts a new one, with what today's Pop quiz missed. */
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
  const pop = usePopStore.getState().session;
  const options = currentOptions(words);
  const again = (pop?.date === today ? (pop.missed ?? []) : [])
    .filter((q) => canAskAgain(q, options))
    .map((q) => ({ ...retryQuestion(q), again: true }));
  start(today, generateDailyQuiz(open, reviewStates, { direction, typing, pinnedLevel, dailyLog, again }));
}

/** How far the day is: the set's score once finished, and this device's own copies of the set and the Pop quiz. */
export function useDailySet(today: string): {
  result: { correct: number; total: number } | undefined;
  session: DailySession | null;
  pop: DailySession | null;
} {
  const saved = useDailyStore((s) => s.session);
  const result = useProgressStore((s) => s.dailyLog[today]?.dailyQuiz);
  const pop = usePopStore((s) => s.session);
  return { result, session: saved?.date === today ? saved : null, pop: pop?.date === today ? pop : null };
}
