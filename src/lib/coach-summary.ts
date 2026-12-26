import { GRAMMAR_POINTS } from '../data/grammar-points';
import type { DailyLogEntry, ReviewState } from '../types/progress';
import type { Word } from '../types/word';
import { daysBetweenKeys, todayKey } from './date-utils';
import { weakestPoints } from './grammar-points';
import { knownCount } from './learner-level';
import { DRILLS } from './practice-modes';
import { baseId } from './practice-round';
import { groupWords } from './word-groups';
import { mixedUpPairs, quizScores, recentMistakes, wordsToWorkOn } from './work-on';

export interface CoachInput {
  words: Word[];
  reviewStates: Record<string, ReviewState>;
  dailyLog: Record<string, DailyLogEntry>;
  level: number;
  streak: number;
  goalMinutes: number;
}

const MAX_TYPED = 10;

/** A message to paste into Claude: what to do, then the learner's progress. Study data only, no name or email. */
export function coachSummary({ words, reviewStates, dailyLog, level, streak, goalMinutes }: CoachInput, now = Date.now()): string {
  const today = todayKey(new Date(now));
  const byId = new Map(words.map((w) => [w.id, w]));
  const name = (w: Word) => `${w.thai} (${w.english})`;
  const mistakes = recentMistakes(dailyLog, now);

  function week(label: string, from: number): string {
    const days = Object.values(dailyLog).filter(({ date }) => {
      const ago = daysBetweenKeys(date, today);
      return ago >= from && ago < from + 7;
    });
    const sum = (of: (d: DailyLogEntry) => number) => days.reduce((total, d) => total + of(d), 0);
    const [answers, correct] = [sum((d) => d.reviewed), sum((d) => d.correct)];
    if (!answers) return `${label}: no practice`;
    // Days saved before time was counted have none, which isn't the same as 0 minutes.
    const minutes = days.every((d) => d.seconds !== undefined) ? `, ${Math.round(sum((d) => d.seconds!) / 60)} min` : '';
    const practised = days.filter((d) => d.reviewed).length;
    return `${label}: ${practised} of 7 days${minutes}, ${answers} answers, ${Math.round((correct / answers) * 100)}% right`;
  }

  const missed = wordsToWorkOn(words, reviewStates, dailyLog, now).map((w) => {
    const times = mistakes.filter((m) => baseId(m.w) === w.id).length;
    return times ? `${name(w)}: missed ${times}x` : `${name(w)}: missed before that`;
  });
  const typed = mistakes
    .filter((m) => m.t === 'typed' && m.a && byId.has(baseId(m.w)))
    .sort((a, b) => b.at - a.at)
    .slice(0, MAX_TYPED)
    .map((m) => `${name(byId.get(baseId(m.w))!)}: I typed ${m.a}`);

  const section = (title: string, lines: string[]) => (lines.length ? [`${title}\n${lines.map((l) => `- ${l}`).join('\n')}`] : []);
  return [
    `You are my Thai coach. Below is my progress from my Thai practice app. Please:
1. Say briefly how I'm doing and what changed since last week.
2. Find the patterns behind my mistakes (tones, spelling, similar words, grammar) and explain each simply, with examples.
3. Give me a plan for the next 7 days that fits my daily goal, using the app's quizzes: ${DRILLS.map((d) => d.label).join(', ')}.
4. Ask me 5 short questions on my weak spots, one at a time.
Write Thai in Thai script. If there's too little data for something, say so instead of guessing.`,
    ...section('OVERVIEW', [`Level ${level} of 5`, `Day streak: ${streak}`, `Daily goal: ${goalMinutes} min`, week('Last 7 days', 0), week('The 7 days before', 7)]),
    ...section('WORDS KNOWN', groupWords(words).map((g) => `${g.name}: ${knownCount(g.words, reviewStates)} of ${g.words.length}`)),
    ...section('RIGHT ON THE FIRST TRY, LAST 30 DAYS', quizScores(dailyLog, now).map((q) => `${q.label}: ${q.right} of ${q.asked}`)),
    ...section('WORDS TO WORK ON (first-try misses, last 30 days)', missed),
    ...section('OFTEN MIXED UP', mixedUpPairs(words, dailyLog, now).map(([a, b]) => `${name(a)} and ${name(b)}`)),
    ...section('LATEST TYPING MISTAKES', typed),
    ...section('WEAKEST GRAMMAR', weakestPoints(reviewStates, now).map(({ point, percent }) => `${GRAMMAR_POINTS[point].name}: ${percent}% learned`)),
  ].join('\n\n');
}
