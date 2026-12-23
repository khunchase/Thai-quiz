import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ReviewState, DailyLogEntry } from '../types/progress';
import type { Grade } from '../types/quiz';
import { createInitialReviewState, scheduleNextReview, type ScheduleOptions } from '../lib/srs';
import { todayKey, daysBetweenKeys } from '../lib/date-utils';
import { keepLatestMistakes, logFirstTry, type FirstTry } from '../lib/mistakes';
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
}

/** The streak as of today: a streak whose last active day is before yesterday has lapsed. */
export function displayedStreak(currentStreak: number, lastActiveDate: string | null, now = new Date()): number {
  if (!lastActiveDate) return 0;
  return daysBetweenKeys(lastActiveDate, todayKey(now)) <= 1 ? currentStreak : 0;
}

const XP_BY_GRADE: Record<Grade, number> = { 0: 0, 1: 2, 2: 4, 3: 6, 4: 10, 5: 12 };

interface ProgressStore {
  reviewStates: Record<string, ReviewState>;
  dailyLog: Record<string, DailyLogEntry>;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  recordAnswer: (wordId: string, grade: Grade, correct: boolean, options?: RecordOptions) => void;
  /** Saves a finished daily set's score in that day's log, which also syncs it. */
  recordDailyQuiz: (date: string, correct: number, total: number) => void;
  /**
   * Adds practice time to today's entry, and `waiting` time to its own days, without counting an answer or
   * touching the streak. Only call it along with an answer: any write saves and syncs the whole store.
   */
  addPracticeSeconds: (seconds: number, waiting?: SecondsByDay) => void;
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
        const state = get();
        const prevReview = state.reviewStates[wordId] ?? createInitialReviewState(wordId, now);
        const nextReview = scheduleNextReview(prevReview, grade, now, options);
        if (options?.sentence) nextReview.seenSentences = { ...prevReview.seenSentences, [options.sentence]: now };

        if (options?.countActivity === false) {
          set({ reviewStates: { ...state.reviewStates, [wordId]: nextReview } });
          return;
        }

        const today = todayKey(new Date(now));
        const prevEntry = state.dailyLog[today] ?? { date: today, reviewed: 0, correct: 0 };
        const nextEntry: DailyLogEntry = {
          ...prevEntry,
          reviewed: prevEntry.reviewed + 1,
          correct: prevEntry.correct + (correct ? 1 : 0),
          ...(options?.firstTry && logFirstTry(prevEntry, wordId, correct, options.firstTry, now)),
        };

        let currentStreak = state.currentStreak;
        let longestStreak = state.longestStreak;
        let lastActiveDate = state.lastActiveDate;
        if (lastActiveDate !== today) {
          const gap = lastActiveDate ? daysBetweenKeys(lastActiveDate, today) : null;
          currentStreak = gap === 1 ? currentStreak + 1 : 1;
          longestStreak = Math.max(longestStreak, currentStreak);
          lastActiveDate = today;
        }

        set({
          reviewStates: { ...state.reviewStates, [wordId]: nextReview },
          dailyLog: keepLatestMistakes({ ...state.dailyLog, [today]: nextEntry }),
          xp: state.xp + XP_BY_GRADE[grade],
          currentStreak,
          longestStreak,
          lastActiveDate,
        });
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

      resetProgress: () => {
        clearWaitingTime();
        set({ reviewStates: {}, dailyLog: {}, xp: 0, currentStreak: 0, longestStreak: 0, lastActiveDate: null });
      },

      hydrate: (data) => set(data),
    }),
    {
      name: 'thai-quiz-progress',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
