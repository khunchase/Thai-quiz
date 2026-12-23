import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { QuizQuestion } from '../types/quiz';
import { retryQuestion } from '../lib/daily-quiz';
import { skipType } from '../lib/practice-round';
import type { PausableType } from '../lib/question-pause';
import { typingQuizWords } from '../lib/quiz-generator';

/** One day's set ("Today's set"), kept on this device so it can be left and picked up again. */
export interface DailySession {
  date: string;
  total: number;
  /** Questions still to answer: first tries, then the retries queued behind them. */
  queue: QuizQuestion[];
  /** First tries answered so far; past `total`, everything in the queue is a retry. */
  answered: number;
  /** First tries that were right: the day's score. */
  correct: number;
  /** Words missed at least once, for the summary. */
  missedWordIds: string[];
}

interface DailyStore {
  session: DailySession | null;
  start: (date: string, questions: QuizQuestion[]) => void;
  /** Moves past the question at the front of the queue; a miss goes to the back to be asked again. */
  answer: (correct: boolean, missedWordIds: string[]) => void;
  /** Drops the questions of this type still to answer; the set gets shorter by the first tries among them. */
  skip: (type: PausableType) => void;
  clear: () => void;
}

export const useDailyStore = create<DailyStore>()(
  persist(
    (set) => ({
      session: null,

      start: (date, questions) =>
        set({
          session: { date, total: questions.length, queue: questions, answered: 0, correct: 0, missedWordIds: [] },
        }),

      answer: (correct, missedWordIds) =>
        set(({ session }) => {
          if (!session || !session.queue.length) return {};
          const [current, ...rest] = session.queue;
          const firstTry = session.answered < session.total;
          return {
            session: {
              ...session,
              queue: correct ? rest : [...rest, retryQuestion(current)],
              answered: session.answered + (firstTry ? 1 : 0),
              correct: session.correct + (firstTry && correct ? 1 : 0),
              missedWordIds: [...new Set([...session.missedWordIds, ...missedWordIds])],
            },
          };
        }),

      skip: (type) =>
        set(({ session }) => {
          if (!session) return {};
          const { queue, answered, total } = session;
          const left = skipType(type, queue, 0, total - answered);
          return { session: { ...session, queue: left.questions, total: answered + left.total } };
        }),

      clear: () => set({ session: null }),
    }),
    {
      name: 'thai-quiz-daily',
      storage: createJSONStorage(() => localStorage),
      version: 1,
      // Sets saved as v0 asked typed questions under the word's own id, from before typing had its own score.
      migrate: (persisted) => {
        const { session } = persisted as Pick<DailyStore, 'session'>;
        const queue = session?.queue.map((q) => (q.type === 'typed' ? { ...q, word: typingQuizWords([q.word])[0] } : q));
        return { session: session && { ...session, queue } } as DailyStore;
      },
    }
  )
);
