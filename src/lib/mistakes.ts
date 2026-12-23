import type { DailyLogEntry, FirstTryCounts, Mistake } from '../types/progress';
import type { QuestionType } from '../types/quiz';

/** The whole log is sent on every sync, so the list can't grow for ever. */
const MAX_MISTAKES = 500;

/** A question answered for the first time, as opposed to a missed one asked again. */
export interface FirstTry {
  type: QuestionType;
  /** See `Mistake.a`. */
  answer?: string;
  /** See `Mistake.o`. */
  orderWord?: string;
}

/** The day's fields that change with a first try: its counts, and its mistakes if the answer was wrong. */
export function logFirstTry(
  { firstTries, mistakes = [] }: DailyLogEntry,
  wordId: string,
  correct: boolean,
  { type, answer, orderWord }: FirstTry,
  now: number
): Pick<DailyLogEntry, 'firstTries' | 'mistakes'> {
  const [asked, right] = firstTries?.[type] ?? [0, 0];
  const counts = { firstTries: { ...firstTries, [type]: [asked + 1, right + (correct ? 1 : 0)] } };
  if (correct) return counts;
  return { ...counts, mistakes: [...mistakes, { w: wordId, t: type, ...(orderWord && { o: orderWord }), ...(answer && { a: answer }), at: now }] };
}

/** The day's fields as they were before `logFirstTry` added this answer. */
export function takeBackFirstTry(
  { firstTries, mistakes = [] }: DailyLogEntry,
  wordId: string,
  correct: boolean,
  { type }: FirstTry,
  at: number
): Pick<DailyLogEntry, 'firstTries' | 'mistakes'> {
  const [asked, right] = firstTries?.[type] ?? [1, correct ? 1 : 0];
  const counts = { firstTries: { ...firstTries, [type]: [asked - 1, right - (correct ? 1 : 0)] } };
  if (correct) return counts;
  return { ...counts, mistakes: mistakes.filter((m) => m.at !== at || m.w !== wordId) };
}

/** Both lists' mistakes, each once, oldest first. */
export function joinMistakes(a: Mistake[] = [], b: Mistake[] = []): Mistake[] {
  return [...new Map([...a, ...b].map((m) => [`${m.at} ${m.w}`, m])).values()].sort((x, y) => x.at - y.at);
}

/** For each question type, the side that asked more. Never a sum: both sides may hold the same answers. */
export function joinFirstTries(a: FirstTryCounts = {}, b: FirstTryCounts = {}): FirstTryCounts {
  const joined = { ...a };
  for (const [type, theirs] of Object.entries(b) as [QuestionType, [number, number]][]) {
    const mine = joined[type];
    if (!mine || (theirs[0] - mine[0] || theirs[1] - mine[1]) > 0) joined[type] = theirs;
  }
  return joined;
}

/** Drops the oldest mistakes over the limit, whichever days they're on. */
export function keepLatestMistakes(dailyLog: Record<string, DailyLogEntry>): Record<string, DailyLogEntry> {
  const all = Object.values(dailyLog).flatMap((day) => day.mistakes ?? []);
  if (all.length <= MAX_MISTAKES) return dailyLog;
  // Pairs of one matching question share a time; the word decides between them, so every device drops the same ones.
  const oldestFirst = all.sort((a, b) => a.at - b.at || (a.w < b.w ? -1 : 1));
  const dropped = new Set(oldestFirst.slice(0, -MAX_MISTAKES));
  return Object.fromEntries(
    Object.entries(dailyLog).map(([date, { mistakes, ...day }]) => {
      const kept = mistakes?.filter((m) => !dropped.has(m));
      return [date, kept?.length ? { ...day, mistakes: kept } : day];
    })
  );
}
