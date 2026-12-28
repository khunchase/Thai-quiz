import type { Word } from '../types/word';
import type { AnswerType, DailyLogEntry, ReviewState } from '../types/progress';
import type { QuestionType, QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { daysBetweenKeys, todayKey } from './date-utils';
import { orderPicker, weakestPoints } from './grammar-points';
import { isExamWord, sentenceWords } from './learner-level';
import { DRILLS, type PracticeMode } from './practice-modes';
import { ROUND_SIZE, baseId, openWithAnother, type RoundOptions } from './practice-round';
import { LISTEN_ITEM_PREFIX, buildOrderQuestion, buildQuestions, listeningQuizWords, typingQuizWords, wordsToType } from './quiz-generator';
import { shuffle } from './shuffle';
import { hasOpenSentence } from './seen-sentences';
import { isSolved } from './solved';
import { isFullyLearned } from './srs';
import { contextSentences } from './word-questions';

// The "Work on these" part of Progress: what was missed lately, and a round that asks it.

type DailyLog = Record<string, DailyLogEntry>;

const RECENT_DAYS = 30;
const MAX_PAIRS = 3;
const MIN_MIX_UPS = 2;
/** Fewer answers than this say little about a question type. */
const MIN_ANSWERS = 20;

export function recentDays(dailyLog: DailyLog, now: number): DailyLogEntry[] {
  const today = todayKey(new Date(now));
  return Object.values(dailyLog).filter((day) => daysBetweenKeys(day.date, today) < RECENT_DAYS);
}

export function recentMistakes(dailyLog: DailyLog, now: number) {
  return recentDays(dailyLog, now).flatMap((day) => day.mistakes ?? []);
}

/** Each key with how many times it's there, the most frequent first, then the latest. */
function countKeys(entries: { key: string; at: number }[]): { key: string; count: number }[] {
  const byKey = new Map<string, { key: string; count: number; at: number }>();
  for (const { key, at } of entries) {
    const seen = byKey.get(key);
    byKey.set(key, { key, count: (seen?.count ?? 0) + 1, at: Math.max(seen?.at ?? 0, at) });
  }
  return [...byKey.values()].sort((a, b) => b.count - a.count || b.at - a.at);
}

/**
 * Up to a round of words, worst first: the ones missed most lately, on sight, by ear or typed, then the ones with the
 * most lapses. Words now at 100% are left out. Tone, speaking and Order mistakes don't count: the word itself may be known.
 */
export function wordsToWorkOn(
  words: Word[],
  reviewStates: Record<string, ReviewState>,
  dailyLog: DailyLog,
  now = Date.now()
): Word[] {
  const byId = new Map(words.filter((w) => !isFullyLearned(reviewStates[w.id], now)).map((w) => [w.id, w]));
  const missed = countKeys(recentMistakes(dailyLog, now).map((m) => ({ key: baseId(m.w), at: m.at }))).flatMap(
    ({ key }) => byId.get(key) ?? []
  );
  const lapses = (w: Word) => reviewStates[w.id]?.lapses ?? 0;
  const lapsed = [...byId.values()].filter(lapses).sort((a, b) => lapses(b) - lapses(a));
  return [...new Set([...missed, ...lapsed])].slice(0, ROUND_SIZE);
}

/** Pairs of words taken for each other at least twice lately, whichever of the two was asked. */
export function mixedUpPairs(words: Word[], dailyLog: DailyLog, now = Date.now()): [Word, Word][] {
  const byId = new Map(words.map((w) => [w.id, w]));
  const mixUps = recentMistakes(dailyLog, now).flatMap(({ w, a, at }) => {
    const pair = [baseId(w), baseId(a ?? '')];
    // An answer that isn't a word's id is something typed, a tone or a letter class.
    return pair.every((id) => byId.has(id)) ? [{ key: pair.sort().join(' '), at }] : [];
  });
  return countKeys(mixUps)
    .filter(({ count }) => count >= MIN_MIX_UPS)
    .slice(0, MAX_PAIRS)
    .map(({ key }) => key.split(' ').map((id) => byId.get(id)!) as [Word, Word]);
}

/** The ids missed lately, as their progress is saved, so typing a word has its own. The most missed first. */
export function missedIds(dailyLog: DailyLog, now = Date.now()): string[] {
  return countKeys(recentMistakes(dailyLog, now).map((m) => ({ key: m.w, at: m.at }))).map(({ key }) => key);
}

interface QuizScore {
  id: PracticeMode;
  label: string;
  right: number;
  asked: number;
}

/** Right first tries lately in each of the Practice menu's quizzes with enough answers, the lowest share first. */
export function quizScores(dailyLog: DailyLog, now = Date.now()): QuizScore[] {
  const days = recentDays(dailyLog, now);
  const sum = (type: AnswerType, i: 0 | 1) =>
    days.reduce((total, day) => total + (day.firstTries?.[type]?.[i] ?? 0), 0);
  // Connecting words and replies are asked in the Fill in quiz.
  const count = (type: AnswerType, i: 0 | 1) => sum(type, i) + (type === 'context' ? sum('connector', i) + sum('reply', i) : 0);
  return DRILLS.map(({ id, label }) => ({ id, label, asked: count(id, 0), right: count(id, 1) }))
    .filter((s) => s.asked >= MIN_ANSWERS)
    .sort((a, b) => a.right / a.asked - b.right / b.asked);
}

/** The quiz with the lowest score; null until there are two to compare. */
export function weakestQuiz(dailyLog: DailyLog, now = Date.now()): QuizScore | null {
  const scores = quizScores(dailyLog, now);
  return scores.length >= 2 ? scores[0] : null;
}

/**
 * An Order question for each of the weakest grammar points, then one question for each word to work on, spread over
 * the question types that can ask it.
 */
export function buildWorkOnRound(options: RoundOptions, dailyLog: DailyLog): QuizQuestion[] {
  const { words, reviewStates, level, examUnlocked, direction, listening, typing, previousWordIds = [], now } = options;
  const allWords = examUnlocked ? words : words.filter((w) => !isExamWord(w));
  const typeable = new Set(typing ? wordsToType(allWords, reviewStates, now).map((w) => baseId(w.id)) : []);

  const toWorkOn = wordsToWorkOn(words, reviewStates, dailyLog, now);
  const suitable = sentenceWords(words, reviewStates, level, examUnlocked);
  const orders = weakestPoints(reviewStates, now).flatMap(({ point }) => {
    const pick = orderPicker(suitable, reviewStates, { point, previousIds: previousWordIds, now })((w) => toWorkOn.includes(w));
    return pick ? buildOrderQuestion(pick, `${pick.word.id}-order-${Date.now()}`) : [];
  });

  type WordType = Exclude<QuestionType, 'order'>;
  function typesFor(word: Word): WordType[] {
    if (CONNECTOR_INFO[word.id]) return hasOpenSentence(word, reviewStates, now) ? ['connector'] : [];
    const open = (type: WordType, prefix = '') => !isSolved(type, prefix + word.id, reviewStates, now);
    const types: WordType[] = open('multiple-choice') ? ['multiple-choice'] : [];
    if (contextSentences(word).length && open('context')) types.push('context');
    if (typeable.has(word.id)) types.push('typed');
    if (listening && open('listening', LISTEN_ITEM_PREFIX)) types.push('listening');
    return types;
  }

  const timesUsed = new Map<WordType, number>();
  const used = (type: WordType) => timesUsed.get(type) ?? 0;
  const asked = shuffle(toWorkOn.slice(0, ROUND_SIZE - orders.length)).flatMap((word) => {
    const type = shuffle(typesFor(word)).sort((a, b) => used(a) - used(b))[0];
    if (!type) return [];
    timesUsed.set(type, used(type) + 1);
    const keyed = type === 'typed' ? typingQuizWords([word]) : type === 'listening' ? listeningQuizWords([word]) : [word];
    return buildQuestions(type, keyed, { allWords, reviewStates, direction });
  });
  return openWithAnother(shuffle([...asked, ...orders]), previousWordIds);
}
