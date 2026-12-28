import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ReviewState, DailyLogEntry } from '../types/progress';
import type { Grade } from '../types/quiz';
import { createInitialReviewState, scheduleNextReview, type ScheduleOptions } from '../lib/srs';
import { markSolved } from '../lib/solved';
import { foldMergedWords } from '../lib/merged-words';
import { todayKey, daysBetweenKeys } from '../lib/date-utils';
import { keepLatestMistakes, logFirstTry, takeBackFirstTry, type FirstTry } from '../lib/mistakes';
import { clearWaitingTime, type SecondsByDay } from '../lib/waiting-time';

export interface RecordOptions extends ScheduleOptions {
  /**
   * When false, only the word's review schedule is updated — no XP, daily
   * review count or streak. Used for words marked in passing (e.g. swiping
   * a multiple-choice distractor) rather than answered as a question.
   */
  countActivity?: boolean;
  /** `sentenceKey` of the sentence the word was asked in, so the next question takes another. */
  sentence?: string;
  /** The question answered, if it was asked for the first time: left out for one asked again and for swipes. */
  firstTry?: FirstTry;
  /** What was saved for this same question before: it's taken back first, so the question counts once. */
  replaces?: SavedAnswer;
}

/** What one answer changed, so that it can be taken back. */
export interface SavedAnswer {
  wordId: string;
  /** The word's progress before the answer, if it had any. */
  before: ReviewState | undefined;
  grade: Grade;
  correct: boolean;
  day: string;
  at: number;
  firstTry?: FirstTry;
}

/** More than the hour daylight saving moves the clock. */
const TRAVEL_MINUTES = 90;
const TRAVEL_GRACE_MS = 36 * 60 * 60 * 1000;

type StreakState = Pick<ProgressStore, 'dailyLog' | 'currentStreak' | 'lastActiveDate'>;

/**
 * Whether the streak is still alive: the last active day was yesterday or today, or the calendar
 * jumped because the learner flew to another time zone and less than 36 hours really passed.
 */
function isStreakAlive({ dailyLog, lastActiveDate }: StreakState, now: Date): boolean {
  if (!lastActiveDate) return false;
  // Flying west can also put today a day before the last active one.
  if (Math.abs(daysBetweenKeys(lastActiveDate, todayKey(now))) <= 1) return true;
  // Not always the last active day's own: after flying west, answers go in the day before it.
  const last = Object.values(dailyLog).reduce<DailyLogEntry['lastAnswer']>(
    (latest, { lastAnswer }) => (lastAnswer && lastAnswer.at > (latest?.at ?? 0) ? lastAnswer : latest),
    undefined
  );
  if (!last) return false;
  const travelled = Math.abs(now.getTimezoneOffset() - last.offset) >= TRAVEL_MINUTES;
  return travelled && Math.abs(now.getTime() - last.at) < TRAVEL_GRACE_MS;
}

/** The streak as of today: 0 once it has lapsed. */
export function displayedStreak(state: StreakState, now = new Date()): number {
  return isStreakAlive(state, now) ? state.currentStreak : 0;
}

const XP_BY_GRADE: Record<Grade, number> = { 0: 0, 1: 2, 2: 4, 3: 6, 4: 10, 5: 12 };

interface ProgressStore {
  reviewStates: Record<string, ReviewState>;
  dailyLog: Record<string, DailyLogEntry>;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  recordAnswer: (wordId: string, grade: Grade, correct: boolean, options?: RecordOptions) => SavedAnswer;
  /** Saves a finished daily set's score in that day's log, which also syncs it. */
  recordDailyQuiz: (date: string, correct: number, total: number) => void;
  /**
   * Adds practice time to today's entry, and `waiting` time to its own days, without counting an answer or
   * touching the streak. Only call it along with an answer: any write saves and syncs the whole store.
   */
  addPracticeSeconds: (seconds: number, waiting?: SecondsByDay) => void;
  /** Keeps these (`solvedKeys`) away for a week, or lets them back in. No answer is counted. */
  setSolved: (keys: string[], solved: boolean) => void;
  resetProgress: () => void;
  hydrate: (data: {
    reviewStates: Record<string, ReviewState>;
    dailyLog: Record<string, DailyLogEntry>;
    xp: number;
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string | null;
  }) => void;
}

/** The store without this answer. The streak stays: the learner did practise that day. */
function takeBack<S extends Pick<ProgressStore, 'reviewStates' | 'dailyLog' | 'xp'>>(state: S, saved: SavedAnswer): S {
  const { wordId, before, grade, correct, day, at, firstTry } = saved;
  const { [wordId]: _, ...reviewStates } = state.reviewStates;
  if (before) reviewStates[wordId] = before;
  const entry = state.dailyLog[day];
  const undone = entry && {
    ...entry,
    reviewed: entry.reviewed - 1,
    correct: entry.correct - (correct ? 1 : 0),
    ...(firstTry && takeBackFirstTry(entry, wordId, correct, firstTry, at)),
  };
  return {
    ...state,
    reviewStates,
    dailyLog: undone ? { ...state.dailyLog, [day]: undone } : state.dailyLog,
    xp: state.xp - XP_BY_GRADE[grade],
  };
}

export const useProgressStore = create<ProgressStore>()(
  persist(
    (set, get) => ({
      reviewStates: {},
      dailyLog: {},
      xp: 0,
      currentStreak: 0,
      longestStreak: 0,
      lastActiveDate: null,

      recordAnswer: (wordId, grade, correct, options) => {
        const now = Date.now();
        const { replaces, firstTry } = options ?? {};
        const state = replaces ? takeBack(get(), replaces) : get();
        const before = state.reviewStates[wordId];
        const prevReview = before ?? createInitialReviewState(wordId, now);
        const nextReview = scheduleNextReview(prevReview, grade, now, options);
        if (options?.sentence) nextReview.seenSentences = { ...prevReview.seenSentences, [options.sentence]: now };

        const date = new Date(now);
        const today = todayKey(date);
        // A replaced mistake keeps its time, which is how syncing tells mistakes apart.
        const at = replaces?.at ?? now;
        const saved: SavedAnswer = { wordId, before, grade, correct, day: today, at, firstTry };
        if (options?.countActivity === false) {
          set({ reviewStates: { ...state.reviewStates, [wordId]: nextReview } });
          return saved;
        }

        const prevEntry = state.dailyLog[today] ?? { date: today, reviewed: 0, correct: 0 };
        const nextEntry: DailyLogEntry = {
          ...prevEntry,
          reviewed: prevEntry.reviewed + 1,
          correct: prevEntry.correct + (correct ? 1 : 0),
          ...(firstTry && logFirstTry(prevEntry, wordId, correct, firstTry, at)),
          lastAnswer: { at: now, offset: date.getTimezoneOffset() },
        };

        let { currentStreak, lastActiveDate } = state;
        // Date keys sort as text. A day that comes round again after flying west is already counted.
        const alive = isStreakAlive(state, date);
        if (!alive || today > lastActiveDate!) {
          currentStreak = alive ? currentStreak + 1 : 1;
          lastActiveDate = today;
        }

        set({
          reviewStates: { ...state.reviewStates, [wordId]: nextReview },
          dailyLog: keepLatestMistakes({ ...state.dailyLog, [today]: nextEntry }),
          xp: state.xp + XP_BY_GRADE[grade],
          currentStreak,
          longestStreak: Math.max(state.longestStreak, currentStreak),
          lastActiveDate,
        });
        return saved;
      },

      recordDailyQuiz: (date, correct, total) =>
        set((state) => ({
          dailyLog: {
            ...state.dailyLog,
            [date]: { ...(state.dailyLog[date] ?? { date, reviewed: 0, correct: 0 }), dailyQuiz: { correct, total } },
          },
        })),

      addPracticeSeconds: (seconds, waiting = {}) => {
        const today = todayKey();
        const added = { ...waiting, [today]: (waiting[today] ?? 0) + Math.max(0, seconds) };
        const days = Object.entries(added).filter(([, s]) => s > 0);
        if (!days.length) return;
        set((state) => {
          const dailyLog = { ...state.dailyLog };
          for (const [date, s] of days) {
            const prev = dailyLog[date] ?? { date, reviewed: 0, correct: 0 };
            dailyLog[date] = { ...prev, seconds: (prev.seconds ?? 0) + s };
          }
          return { dailyLog };
        });
      },

      setSolved: (keys, solved) => set((state) => ({ reviewStates: markSolved(state.reviewStates, keys, solved) })),

      resetProgress: () => {
        clearWaitingTime();
        set({ reviewStates: {}, dailyLog: {}, xp: 0, currentStreak: 0, longestStreak: 0, lastActiveDate: null });
      },

      hydrate: (data) => set({ ...data, reviewStates: foldMergedWords(data.reviewStates) }),
    }),
    {
      name: 'thai-quiz-progress',
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const saved = { ...current, ...(persisted as Partial<ProgressStore> | undefined) };
        return { ...saved, reviewStates: foldMergedWords(saved.reviewStates) };
      },
    }
  )
);
