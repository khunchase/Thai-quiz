import type { AnswerType, ReviewState } from '../types/progress';

// "Already solved" keeps one kind of question about one thing away for a week. It's saved among the scores, under an id
// of its own, so it syncs like them: `lastReviewedAt` is when the button was pressed and `dueAt` when it ends.

type States = Record<string, ReviewState>;

const SOLVED_ITEM_PREFIX = 'solved:';
export const SOLVED_DAYS = 7;
const SOLVED_MS = SOLVED_DAYS * 24 * 60 * 60 * 1000;

/** What's kept away: this kind of question about this word, sentence or noun. */
export const solvedKey = (type: AnswerType, id: string) => `${SOLVED_ITEM_PREFIX}${type}:${id}`;

/** When this was marked solved, while that still holds; 0 otherwise. */
export function solvedAt(type: AnswerType, id: string, states: States, now = Date.now()): number {
  const state = states[solvedKey(type, id)];
  return state && state.dueAt > now ? (state.lastReviewedAt ?? 0) : 0;
}

export function isSolved(type: AnswerType, id: string, states: States, now = Date.now()): boolean {
  return solvedAt(type, id, states, now) > 0;
}

/** The scores with these kept away for a week, or let back in. What ended by itself is dropped. */
export function markSolved(states: States, keys: string[], solved: boolean, now = Date.now()): States {
  const next = Object.fromEntries(
    Object.entries(states).filter(([id, s]) => !id.startsWith(SOLVED_ITEM_PREFIX) || (s.lastReviewedAt ?? 0) + SOLVED_MS > now)
  );
  for (const key of keys) {
    next[key] = {
      wordId: key,
      easeFactor: 0,
      intervalDays: 0,
      repetitions: 0,
      // Let back in, it stays as one that's over: without it, another device's copy would bring it back.
      dueAt: solved ? now + SOLVED_MS : 0,
      lastReviewedAt: Math.max(now, (states[key]?.lastReviewedAt ?? 0) + 1),
      lapses: 0,
    };
  }
  return next;
}
