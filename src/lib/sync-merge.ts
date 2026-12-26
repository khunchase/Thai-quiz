import type { DailyLogEntry, ReviewState } from '../types/progress';
import type { Category, Word } from '../types/word';
import { daysBetweenKeys, todayKey } from './date-utils';
import { joinFirstTries, joinMistakes, keepLatestMistakes } from './mistakes';

export interface ProgressData {
  reviewStates: Record<string, ReviewState>;
  dailyLog: Record<string, DailyLogEntry>;
  xp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string | null;
}

export interface DeckData {
  customWords: Word[];
  customCategories: Category[];
}

export const BLANK_PROGRESS: ProgressData = {
  reviewStates: {},
  dailyLog: {},
  xp: 0,
  currentStreak: 0,
  longestStreak: 0,
  lastActiveDate: null,
};
export const BLANK_DECK: DeckData = { customWords: [], customCategories: [] };

function mergeDay(row: DailyLogEntry, local: DailyLogEntry): DailyLogEntry {
  const localIsAhead = local.reviewed - row.reviewed || local.correct - row.correct;
  const [more, less] = localIsAhead >= 0 ? [local, row] : [row, local];
  const merged = { ...less, ...more };
  if (row.seconds !== undefined || local.seconds !== undefined) {
    merged.seconds = Math.max(row.seconds ?? 0, local.seconds ?? 0);
  }
  if (row.mistakes || local.mistakes) merged.mistakes = joinMistakes(row.mistakes, local.mistakes);
  if (row.firstTries || local.firstTries) merged.firstTries = joinFirstTries(row.firstTries, local.firstTries);
  if (less.lastAnswer && less.lastAnswer.at > (more.lastAnswer?.at ?? 0)) merged.lastAnswer = less.lastAnswer;
  return merged;
}

/**
 * The newer review, with the sentences seen on either side. When the two share no past, the better known one: a first
 * answer on a new device says nothing about months of practice on the other.
 */
function mergeReview(row: ReviewState, local: ReviewState, joining: boolean): ReviewState {
  const ahead = (joining && local.intervalDays - row.intervalDays) || (local.lastReviewedAt ?? 0) - (row.lastReviewedAt ?? 0);
  let kept = ahead >= 0 ? local : row;
  // Later merges go by date, so the side kept here has to be the newest from now on.
  const newest = Math.max(local.lastReviewedAt ?? 0, row.lastReviewedAt ?? 0);
  if (joining && (kept.lastReviewedAt ?? 0) < newest) kept = { ...kept, lastReviewedAt: newest + 1 };
  const seenSentences = { ...row.seenSentences };
  for (const [key, at] of Object.entries(local.seenSentences ?? {})) seenSentences[key] = Math.max(at, seenSentences[key] ?? 0);
  return Object.keys(seenSentences).length ? { ...kept, seenSentences } : kept;
}

/** What another device added to the row after this one was reset. XP has no dates, so none of it is kept. */
function sinceReset(row: ProgressData, resetAt: number): ProgressData {
  const resetDay = todayKey(new Date(resetAt));
  const { lastActiveDate } = row;
  const streak = lastActiveDate && lastActiveDate > resetDay ? Math.min(row.currentStreak, daysBetweenKeys(resetDay, lastActiveDate)) : 0;
  return {
    reviewStates: Object.fromEntries(Object.entries(row.reviewStates).filter(([, r]) => (r.lastReviewedAt ?? 0) > resetAt)),
    dailyLog: Object.fromEntries(Object.entries(row.dailyLog).filter(([day]) => day > resetDay)),
    xp: 0,
    currentStreak: streak,
    longestStreak: streak,
    lastActiveDate: streak ? lastActiveDate : null,
  };
}

/**
 * Joins the server's row with progress made here that it doesn't have yet. The two usually share a past, so counts
 * take the larger side: adding them would count that past twice. Merging the same data again changes nothing.
 */
export function mergeProgress(row: ProgressData, local: ProgressData, resetAt?: number, joining = false): ProgressData {
  if (resetAt !== undefined) row = sinceReset(row, resetAt);

  const reviewStates = { ...row.reviewStates };
  for (const [id, mine] of Object.entries(local.reviewStates)) {
    reviewStates[id] = reviewStates[id] ? mergeReview(reviewStates[id], mine, joining) : mine;
  }

  const dailyLog = { ...row.dailyLog };
  for (const [day, mine] of Object.entries(local.dailyLog)) {
    dailyLog[day] = dailyLog[day] ? mergeDay(dailyLog[day], mine) : mine;
  }

  // Date keys sort as text. The streak only means something with the day it ended on.
  const [rowDay, localDay] = [row.lastActiveDate ?? '', local.lastActiveDate ?? ''];
  const localIsLater = localDay === rowDay ? local.currentStreak >= row.currentStreak : localDay > rowDay;
  const [later, earlier] = localIsLater ? [local, row] : [row, local];
  const { lastActiveDate } = later;
  let { currentStreak } = later;
  if (lastActiveDate && earlier.lastActiveDate) {
    // One day's practice on a new device carries on the streak kept on the other.
    const gap = daysBetweenKeys(earlier.lastActiveDate, lastActiveDate);
    if (gap <= currentStreak) currentStreak = Math.max(currentStreak, gap + earlier.currentStreak);
  }

  return {
    reviewStates,
    dailyLog: keepLatestMistakes(dailyLog),
    xp: Math.max(row.xp, local.xp),
    currentStreak,
    longestStreak: Math.max(row.longestStreak, local.longestStreak, currentStreak),
    lastActiveDate,
  };
}

function mergeById<T extends { id: string }>(row: T[], local: T[], deletedIds: string[]): T[] {
  const mine = new Map(local.map((item) => [item.id, item]));
  const inRow = new Set(row.map((item) => item.id));
  return [
    ...row.filter((item) => mine.has(item.id) || !deletedIds.includes(item.id)).map((item) => mine.get(item.id) ?? item),
    ...local.filter((item) => !inRow.has(item.id)),
  ];
}

/** Joins the server's own words with this device's, leaving out what was deleted here since the last push. */
export function mergeDeck(row: DeckData, local: DeckData, deletedIds: string[] = []): DeckData {
  return {
    customWords: mergeById(row.customWords, local.customWords, deletedIds),
    customCategories: mergeById(row.customCategories, local.customCategories, deletedIds),
  };
}
