import type { AnswerType, DailyLogEntry, FirstTryCounts, ReviewState } from '../types/progress';
import type { Word } from '../types/word';
import { daysBetweenKeys, todayKey } from './date-utils';
import { baseId } from './practice-round';
import { learnedPercent } from './srs';
import { recentDays } from './work-on';

export interface RawDataInput {
  words: Word[];
  reviewStates: Record<string, ReviewState>;
  dailyLog: Record<string, DailyLogEntry>;
  level: number;
  goalMinutes: number;
}

/** What a score is about when it isn't a word on sight; the rest of its id follows the colon. */
const kindOf = (id: string) => (id.includes(':') ? id.slice(0, id.indexOf(':')) : 'word');

/**
 * Everything needed to write new questions, small enough to paste: study data only, no name or email.
 * - `weeks`: per question type [asked, right] on the first try, this week first.
 * - `mistakes`: by day, [type, id, answer, the noun or the Order sentence's word], the last two if there are any.
 * - `learned`: by kind of score, then percent: the ids at it.
 * - `own`: the learner's own words among those, as their ids say nothing.
 */
export function rawData({ words, reviewStates, dailyLog, level, goalMinutes }: RawDataInput, now = Date.now()): string {
  const today = todayKey(new Date(now));

  const weeks: { minutes: number; answers: number; right: number; first: FirstTryCounts }[] = [];
  const mistakes: Record<string, string[][]> = {};
  for (const day of recentDays(dailyLog, now)) {
    const i = Math.max(0, Math.floor(daysBetweenKeys(day.date, today) / 7));
    while (weeks.length <= i) weeks.push({ minutes: 0, answers: 0, right: 0, first: {} });
    const week = weeks[i];
    week.minutes += Math.round((day.seconds ?? 0) / 60);
    week.answers += day.reviewed;
    week.right += day.correct;
    for (const [type, [asked, right]] of Object.entries(day.firstTries ?? {}) as [AnswerType, [number, number]][]) {
      const [a, r] = week.first[type] ?? [0, 0];
      week.first[type] = [a + asked, r + right];
    }
    if (day.mistakes?.length) mistakes[day.date] = day.mistakes.map(({ t, w, a, o }) => (o ? [t, w, a ?? '', o] : a ? [t, w, a] : [t, w]));
  }

  const learned: Record<string, Record<string, string[]>> = {};
  for (const [id, state] of Object.entries(reviewStates)) {
    const kind = kindOf(id);
    if (kind === 'solved') continue;
    const percent = learnedPercent(state, now);
    ((learned[kind] ??= {})[percent] ??= []).push(kind === 'word' ? id : id.slice(kind.length + 1));
  }

  const named = new Set([...Object.keys(reviewStates), ...Object.values(mistakes).flat().flatMap(([, ...ids]) => ids)].map(baseId));
  const own = Object.fromEntries(words.filter((w) => w.custom && named.has(w.id)).map((w) => [w.id, [w.thai, w.english]]));

  return [
    'This is raw data from my Thai quiz app (format: src/lib/raw-data.ts). Find my weak spots, then suggest new Pop quiz questions and other changes to the app. Wait for my OK before you build them.',
    JSON.stringify({ v: 1, date: today, level, goalMinutes, weeks, mistakes, learned, own }),
  ].join('\n\n');
}
