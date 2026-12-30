import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { QuizQuestion } from '../types/quiz';
import { retryQuestion } from '../lib/daily-quiz';
import { isCard, passCards, replaceQuestion } from '../lib/new-word-cards';
import { skipSolved, skipType } from '../lib/practice-round';
import type { PausableType } from '../lib/question-pause';
import { typingQuizWords } from '../lib/quiz-generator';
import { useProgressStore } from './progress-store';

/** One day's Pop quiz or set ("Today's set"), kept on this device so it can be left and picked up again. */
export interface DailySession {
  date: string;
  /** First tries in the set; cards don't count. */
  total: number;
  /** Questions still to answer: first tries, with the cards of new words among them, then the retries queued behind them. */
  queue: QuizQuestion[];
  /** First tries answered so far; past `total`, everything in the queue is a retry. */
  answered: number;
  /** First tries that were right: the day's score. */
  correct: number;
  /** Words missed at least once, for the summary. */
  missedWordIds: string[];
  /** The Pop quiz's missed questions, for today's set and the next Pop quiz: it doesn't ask them again itself. */
  missed?: QuizQuestion[];
}

interface DailyStore {
  session: DailySession | null;
  start: (date: string, questions: QuizQuestion[]) => void;
  /** Moves past the question at the front of the queue; a miss goes to the back to be asked again, or in the Pop quiz to `missed`. */
  answer: (correct: boolean, missedWordIds: string[]) => void;
  /** Drops the questions of this type still to answer; the set gets shorter by the first tries among them. */
  skip: (type: PausableType) => void;
  /** Moves past this word's card, and drops the cards of words that aren't new any more. */
  passCards: (wordId?: string) => void;
  /** "I know this" on a card: `spare` takes the place of the word's question, or without one the set gets shorter. */
  replaceKnown: (wordId: string, spare?: QuizQuestion) => void;
  /** "Skip" on the question at the front: `spare` takes its place, or without one the set gets shorter. */
  dropSolved: (spare?: QuizQuestion) => void;
  /** Puts the set back as it was. */
  restore: (session: DailySession) => void;
  clear: () => void;
}

const createSessionStore = (name: string, { asksAgain }: { asksAgain: boolean }) => create<DailyStore>()(
  persist(
    (set) => ({
      session: null,

      start: (date, questions) =>
        set({
          session: { date, total: questions.filter((q) => !isCard(q)).length, queue: questions, answered: 0, correct: 0, missedWordIds: [] },
        }),

      answer: (correct, missedWordIds) =>
        set(({ session }) => {
          if (!session || !session.queue.length) return {};
          const [current, ...rest] = session.queue;
          const firstTry = session.answered < session.total;
          return {
            session: {
              ...session,
              queue: correct || !asksAgain ? rest : [...rest, retryQuestion(current)],
              ...(!correct && !asksAgain && { missed: [...(session.missed ?? []), current] }),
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

      passCards: (wordId) =>
        set(({ session }) => {
          if (!session) return {};
          return { session: { ...session, queue: passCards(session.queue, useProgressStore.getState().reviewStates, wordId) } };
        }),

      replaceKnown: (wordId, spare) =>
        set(({ session }) => {
          if (!session) return {};
          const { answered, total } = session;
          const queue = passCards(session.queue, {}, wordId);
          const left = replaceQuestion(queue, 0, total - answered, wordId, spare);
          return { session: { ...session, queue: left.questions, total: answered + left.total } };
        }),

      dropSolved: (spare) =>
        set(({ session }) => {
          if (!session?.queue.length) return {};
          const { queue, answered, total } = session;
          const left = skipSolved(queue, 0, Math.max(0, total - answered), spare);
          return { session: { ...session, queue: left.questions, total: answered + left.total } };
        }),

      restore: (session) => set({ session }),

      clear: () => set({ session: null }),
    }),
    {
      name,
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

export const useDailyStore = createSessionStore('thai-quiz-daily', { asksAgain: true });
/** The Pop quiz that opens the day. Its store keeps the last one, whose misses come back in the next. */
export const usePopStore = createSessionStore('thai-quiz-pop', { asksAgain: false });

/** For a reset or another user: nothing of either quiz stays. */
export function clearDay(): void {
  useDailyStore.getState().clear();
  usePopStore.getState().clear();
}
