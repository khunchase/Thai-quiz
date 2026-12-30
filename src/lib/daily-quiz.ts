import type { Word, WordLevel } from '../types/word';
import type { DailyLogEntry, ReviewState } from '../types/progress';
import type { Direction, QuestionType, QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { orderPicker, weakestPoints } from './grammar-points';
import {
  buildConnectorOptions,
  buildMultipleChoiceOptions,
  buildOrderQuestion,
  classifyWords,
  shuffleBlocks,
  typingStates,
  weakestFirst,
  wordsToType,
} from './quiz-generator';
import { currentLevel, newWordRank, sentenceWords } from './learner-level';
import { addCards, metWordsFirst } from './new-word-cards';
import { baseId, isNewWord } from './practice-round';
import { hasOpenSentence, nextConnectorSentence } from './seen-sentences';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { isDue } from './srs';
import { buildContextOptions, contextSentences, tooClose } from './word-questions';
import { missedIds, quizScores } from './work-on';

export const DAILY_QUIZ_LENGTH = 20;

/** How many of each question type a full set has. No sound and no tone-rule drills. */
const DAILY_MIX: Partial<Record<QuestionType, number>> = {
  'multiple-choice': 5,
  context: 4,
  typed: 3,
  connector: 3,
  order: 3,
  match: 2,
};

/** Extra questions, in place of multiple choice, for the quiz in the set with the lowest score lately. */
const WEAKEST_EXTRA = 3;

/** A set introduces up to this many new words, each with a card before its question... */
const MAX_NEW = 4;
/** ...which leaves some for the types that choose their words later. Matching asks four words at once, so none are new. */
const MAX_NEW_SO_FAR: Partial<Record<QuestionType, number>> = { connector: 2, context: 3, match: 0 };

/** Word pairs in one 'match' question. */
const PAIRS_PER_MATCH = 4;

type Bucket = 'due' | 'learning' | 'new' | 'ahead';
/** Words are drawn in this repeating order, so reviews lead and about a fifth are new. */
const BUCKET_PATTERN: Bucket[] = ['due', 'learning', 'due', 'new', 'learning'];
/** Where to look when the wanted bucket is empty; "ahead" is known words not due yet. */
const BUCKET_FALLBACK: Bucket[] = ['due', 'learning', 'new', 'ahead'];

/** Spreads the types out so the same one doesn't come twice in a row unless nothing else is left. */
function interleave(questions: QuizQuestion[]): QuizQuestion[] {
  const byType = new Map<QuestionType, QuizQuestion[]>();
  for (const q of shuffle(questions)) byType.set(q.type, [...(byType.get(q.type) ?? []), q]);
  const out: QuizQuestion[] = [];
  while (out.length < questions.length) {
    const groups = shuffle([...byType.values()].filter((g) => g.length)).sort((a, b) => b.length - a.length);
    const next = groups.find((g) => g[0].type !== out.at(-1)?.type) ?? groups[0];
    out.push(next.pop()!);
  }
  return out;
}

/** How many of each type a set of this length has, the weakest quiz's extra ones included. A shorter one takes from the biggest first. */
function mixFor(length: number, weakest?: string): Partial<Record<QuestionType, number>> {
  const mix = { ...DAILY_MIX };
  const extraType = weakest as keyof typeof mix | undefined;
  if (extraType && extraType !== 'multiple-choice' && mix[extraType] !== undefined) {
    mix[extraType]! += WEAKEST_EXTRA;
    mix['multiple-choice']! -= WEAKEST_EXTRA;
  }
  const types = Object.keys(mix) as QuestionType[];
  for (let extra = DAILY_QUIZ_LENGTH - length; extra > 0; extra--) {
    mix[types.reduce((a, b) => (mix[b]! > mix[a]! ? b : a))]!--;
  }
  return mix;
}

/** Questions of the set that come before the first one from the Pop quiz, so its answer isn't still in mind. */
const BEFORE_AGAIN = 5;

/** Puts the questions asked again evenly over the list, after its first few. */
function spreadIn(list: QuizQuestion[], again: QuizQuestion[]): QuizQuestion[] {
  const start = Math.min(BEFORE_AGAIN, list.length);
  const gap = (list.length - start) / again.length;
  const out = [...list];
  // From the back, so the places still to fill don't move.
  shuffle(again)
    .map((question, i) => ({ question, place: Math.round(start + i * gap) }))
    .reverse()
    .forEach(({ question, place }) => out.splice(place, 0, question));
  return out;
}

let nextQuestionId = 0;
function questionId(word: Word): string {
  return `daily-${word.id}-${Date.now()}-${nextQuestionId++}`;
}

export interface DailyQuizOptions {
  now?: number;
  /** Which way multiple choice asks. The other types only work one way; Thai to English leaves out typing, which is in Thai. */
  direction?: Direction | 'both';
  /** False while typing is paused. */
  typing?: boolean;
  /** New words come from this level first; null or left out, the easiest come first. */
  pinnedLevel?: WordLevel | null;
  /** Missed in today's Pop quiz: they take places in the set, a little way in. */
  again?: QuizQuestion[];
  /** What was answered lately: the most missed words come first, and the weakest quiz gets more questions. */
  dailyLog?: Record<string, DailyLogEntry>;
}

/**
 * Today's mixed set, with a card ahead of each new word's question. `words`
 * should already leave out anything locked. Each word is asked once; a type
 * that runs out of words gives its place to multiple choice.
 */
export function generateDailyQuiz(
  words: Word[],
  reviewStates: Record<string, ReviewState>,
  { now = Date.now(), direction = 'both', typing = true, pinnedLevel = null, dailyLog = {}, again = [] }: DailyQuizOptions = {}
): QuizQuestion[] {
  const { reviews, learning, unseen } = classifyWords(words, reviewStates, now);
  const elsewhere = new Set([...reviews, ...learning, ...unseen].map((w) => w.id));
  // Only until it's right twice in a row, or the same few words would fill every set. Once isn't enough: a missed
  // question is asked again the same day until it's right.
  const latest = typingStates(reviewStates, now);
  const stillMissed = missedIds(dailyLog, now).filter((id) => (latest[id]?.repetitions ?? 2) < 2);
  const missed = new Map(stillMissed.map((id, i) => [id, i]));
  const missRank = (w: Word) => missed.get(w.id) ?? missed.size;
  const missedFirst = (list: Word[]) => list.sort((a, b) => missRank(a) - missRank(b));
  const newRank = (w: Word) => ((w.level ?? 1) === pinnedLevel ? 0 : (w.level ?? 1));
  const buckets: Record<Bucket, Word[]> = {
    due: missedFirst(weakestFirst(reviews, reviewStates, now)),
    learning: missedFirst(weakestFirst(learning, reviewStates, now)),
    // New words come from a pinned level first, then easiest first, the most useful of a level before the rest.
    // Your own unrated words count as easy.
    new: shuffle(unseen).sort((a, b) => newRank(a) - newRank(b) || newWordRank(a) - newWordRank(b)),
    ahead: words
      .filter((w) => !elsewhere.has(w.id))
      .sort((a, b) => (reviewStates[a.id]?.dueAt ?? 0) - (reviewStates[b.id]?.dueAt ?? 0)),
  };

  const usedIds = new Set(again.map((q) => baseId(q.word.id)));
  const usedThai = new Set(again.map((q) => q.word.thai));
  let turn = 0;
  let newCount = 0;
  // `words` leaves out locked exam words, so the ones left are open.
  const suitable = sentenceWords(words, reviewStates, pinnedLevel ?? currentLevel(words, reviewStates), true);
  const nextOrder = orderPicker(suitable, reviewStates, { now });
  // The first Order question is about the weakest grammar point.
  const nextWeakest = weakestPoints(reviewStates, now)
    .slice(0, 1)
    .map(({ point }) => orderPicker(suitable, reviewStates, { point, now }));

  function draw(type: QuestionType, fits: (w: Word) => boolean): Word | null {
    const wanted = BUCKET_PATTERN[turn % BUCKET_PATTERN.length];
    for (const bucket of [wanted, ...BUCKET_FALLBACK]) {
      if (bucket === 'new' && newCount >= (MAX_NEW_SO_FAR[type] ?? MAX_NEW)) continue;
      const word = buckets[bucket].find((w) => !usedIds.has(w.id) && !usedThai.has(w.thai) && fits(w));
      if (!word) continue;
      turn++;
      if (bucket === 'new') newCount++;
      usedIds.add(word.id);
      usedThai.add(word.thai);
      return word;
    }
    return null;
  }

  // Typing doesn't count as a review of the word itself, so words due for one are left to the other questions,
  // unless they were misspelled lately.
  const toType =
    typing && direction !== 'th-en'
      ? missedFirst(
          wordsToType(words, reviewStates, now).filter(
            (w) => !usedIds.has(baseId(w.id)) && !usedThai.has(w.thai) && (missed.has(w.id) || !isDue(reviewStates[baseId(w.id)], now))
          )
        )
      : [];
  const isConnector = (w: Word) => !!CONNECTOR_INFO[w.id];

  const isOpen = (type: QuestionType, w: Word) => !isSolved(type, w.id, reviewStates, now);

  function build(type: QuestionType): QuizQuestion | null {
    switch (type) {
      case 'connector': {
        const word = draw(type, (w) => isConnector(w) && hasOpenSentence(w, reviewStates, now));
        if (!word) return null;
        const sentence = nextConnectorSentence(word, reviewStates);
        const options = buildConnectorOptions(word, sentence, words, reviewStates);
        return { id: questionId(word), word, type, direction: 'en-th', sentence, options };
      }
      case 'order': {
        const skip = (w: Word) => usedIds.has(w.id) || usedThai.has(w.thai) || isNewWord(w, reviewStates);
        const pick = nextWeakest.shift()?.(skip) ?? nextOrder(skip);
        if (!pick) return null;
        usedIds.add(pick.word.id);
        usedThai.add(pick.word.thai);
        return buildOrderQuestion(pick, questionId(pick.word));
      }
      case 'typed': {
        // Typed questions are picked first and no two share their Thai, and `toType` leaves out the Pop quiz's, so none of
        // these is used yet.
        const word = toType.shift();
        if (!word) return null;
        usedIds.add(baseId(word.id));
        usedThai.add(word.thai);
        return { id: questionId(word), word, type, direction: 'en-th' };
      }
      case 'context': {
        const word = draw(type, (w) => !isConnector(w) && isOpen(type, w) && contextSentences(w).length > 0);
        if (!word) return null;
        const sentence = shuffle(contextSentences(word))[0];
        return { id: questionId(word), word, type, direction: 'en-th', sentence, options: buildContextOptions(word, words) };
      }
      case 'match': {
        const pairs: Word[] = [];
        while (pairs.length < PAIRS_PER_MATCH) {
          const word = draw(type, (w) => !isConnector(w) && isOpen(type, w) && w.english.length <= 30 && !pairs.some((p) => tooClose(p, w)));
          if (!word) break;
          pairs.push(word);
        }
        if (pairs.length < 2) return null;
        return { id: questionId(pairs[0]), word: pairs[0], type, direction: 'th-en', pairs };
      }
      default: {
        const word = draw(type, (w) => !isConnector(w) && isOpen('multiple-choice', w));
        if (!word) return null;
        const asks = direction !== 'both' ? direction : Math.random() < 0.5 ? 'th-en' : 'en-th';
        const options = buildMultipleChoiceOptions(word, asks, words, reviewStates);
        return { id: questionId(word), word, type: 'multiple-choice', direction: asks, options };
      }
    }
  }

  const scores = quizScores(dailyLog, now).filter(({ id }) => id in DAILY_MIX && (id !== 'typed' || toType.length));
  const weakest = scores.length > 1 ? scores[0].id : undefined;
  const length = Math.max(0, DAILY_QUIZ_LENGTH - again.length);
  const mix = mixFor(length, weakest);
  const questions: QuizQuestion[] = [];
  // The pickiest types choose their words first, and multiple choice fills whatever is left.
  for (const type of ['typed', 'connector', 'order', 'context', 'match'] as const) {
    for (let i = 0; i < (mix[type] ?? 0); i++) {
      const question = build(type);
      if (question) questions.push(question);
    }
  }
  while (questions.length < length) {
    const question = build('multiple-choice');
    if (!question) break;
    questions.push(question);
  }
  const isNew = (w: Word) => isNewWord(w, reviewStates);
  return spreadIn(addCards(metWordsFirst(interleave(questions), isNew), isNew), again);
}

/** The same question for another try, with its choices or blocks moved so the spot can't be remembered. */
export function retryQuestion(question: QuizQuestion): QuizQuestion {
  return {
    ...question,
    id: questionId(question.word),
    options: question.options && shuffle(question.options),
    spelling: question.spelling && { ...question.spelling, choices: shuffle(question.spelling.choices) },
    usage: question.usage && { ...question.usage, choices: shuffle(question.usage.choices) },
    blockOrder: question.orderSentence ? shuffleBlocks(question.orderSentence) : question.blockOrder,
  };
}
