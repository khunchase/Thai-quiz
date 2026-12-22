import type { ClozeSentence, Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import type { Direction, MultipleChoiceOption, QuestionType, QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { examplesOf } from '../data/example-sentences';
import { ORDER_SENTENCES } from '../data/word-order';
import { answerAlternatives, normalizeAnswer } from './answer';
import { partOfSpeech } from './part-of-speech';
import {
  buildConnectorOptions,
  buildMultipleChoiceOptions,
  classifyWords,
  shuffle,
  shuffleBlocks,
} from './quiz-generator';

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

/** Word pairs in one 'match' question. */
const PAIRS_PER_MATCH = 4;

type Bucket = 'due' | 'learning' | 'new' | 'ahead';
/** Words are drawn in this repeating order, so reviews lead and about a fifth are new. */
const BUCKET_PATTERN: Bucket[] = ['due', 'learning', 'due', 'new', 'learning'];
/** Where to look when the wanted bucket is empty; "ahead" is known words not due yet. */
const BUCKET_FALLBACK: Bucket[] = ['due', 'learning', 'new', 'ahead'];

/** Words whose first example has the word only as part of a longer one (ใจ in ใจดี), where blanking it makes no sense. */
const NO_CONTEXT_IDS = new Set([
  'body-chest',
  'fam-kid',
  'transport-to-ride',
  'maimuan-fai',
  'maimuan-jai',
  'maimuan-bai',
  'maimuan-yai-fiber',
  'maimuan-lai',
]);

const STOP_WORDS = new Set(
  'a an the to of in on at for be is it or and with by up out very some something someone one not formal polite informal'.split(' ')
);

/** The words of an English meaning that carry it, e.g. "to eat (formal)" → eat. */
function meaningTokens(english: string): string[] {
  const all = normalizeAnswer(english.replace(/[/(),-]/g, ' ')).split(' ').filter(Boolean);
  const content = all.filter((t) => !STOP_WORDS.has(t));
  return content.length ? content : all;
}

/** Whether two words could pass for each other, so they're never offered against each other. */
function tooClose(a: Word, b: Word): boolean {
  if (a.thai.includes(b.thai) || b.thai.includes(a.thai)) return true;
  const tokens = new Set(meaningTokens(a.english));
  return meaningTokens(b.english).some((t) => tokens.has(t));
}

/** The word's example sentences with the word blanked out, leaving out any it can't be cleanly cut from. */
function contextSentences(word: Word): ClozeSentence[] {
  return examplesOf(word).flatMap(({ thai, english }, i) => {
    if (thai === word.thai || (i === 0 && NO_CONTEXT_IDS.has(word.id))) return [];
    const pieces = thai.split(word.thai);
    return pieces.length === 2 ? [{ thai: pieces.join('___'), english }] : [];
  });
}

/** Four Thai choices for a context blank, the same part of speech as the answer where possible. */
function buildContextOptions(word: Word, words: Word[]): MultipleChoiceOption[] {
  const pos = partOfSpeech(word.thai, word.english);
  const samePos: Word[] = [];
  const others: Word[] = [];
  for (const w of shuffle(words)) {
    if (w.id === word.id || CONNECTOR_INFO[w.id]) continue;
    (pos && partOfSpeech(w.thai, w.english) === pos ? samePos : others).push(w);
  }
  const picked = [word];
  for (const w of [...samePos, ...others]) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => tooClose(p, w))) picked.push(w);
  }
  return shuffle(picked.map((w) => ({ text: w.thai, word: w })));
}

/** Ids of words that can be typed in Thai fairly: one Thai word, with a short meaning no other word in the deck shares. */
function typeableIds(words: Word[]): Set<string> {
  const meanings = (w: Word) => [...new Set(answerAlternatives(w.english).map((a) => normalizeAnswer(a).replace(/^to /, '')))];
  const meaningCount = new Map<string, number>();
  const thaiCount = new Map<string, number>();
  for (const w of words) {
    for (const m of meanings(w)) meaningCount.set(m, (meaningCount.get(m) ?? 0) + 1);
    thaiCount.set(w.thai, (thaiCount.get(w.thai) ?? 0) + 1);
  }
  return new Set(
    words
      .filter(
        (w) =>
          !CONNECTOR_INFO[w.id] &&
          /^[\u0E01-\u0E4E]+$/.test(w.thai) &&
          thaiCount.get(w.thai) === 1 &&
          meanings(w).every((m) => meaningCount.get(m) === 1) &&
          answerAlternatives(w.english).some((a) => normalizeAnswer(a).split(' ').length <= 2)
      )
      .map((w) => w.id)
  );
}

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

let nextQuestionId = 0;
function questionId(word: Word): string {
  return `daily-${word.id}-${Date.now()}-${nextQuestionId++}`;
}

export interface DailyQuizOptions {
  now?: number;
  /** Which way multiple choice asks. The other types only work one way; Thai to English leaves out typing, which is in Thai. */
  direction?: Direction | 'both';
  /** New words come from this level first; null or left out, the easiest come first. */
  pinnedLevel?: WordLevel | null;
}

/**
 * Today's mixed set. `words` should already leave out anything locked. Each
 * word is asked once; a type that runs out of words gives its place to
 * multiple choice.
 */
export function generateDailyQuiz(
  words: Word[],
  reviewStates: Record<string, ReviewState>,
  { now = Date.now(), direction = 'both', pinnedLevel = null }: DailyQuizOptions = {}
): QuizQuestion[] {
  const { reviews, learning, unseen } = classifyWords(words, reviewStates, now);
  const elsewhere = new Set([...reviews, ...learning, ...unseen].map((w) => w.id));
  const newRank = (w: Word) => ((w.level ?? 1) === pinnedLevel ? 0 : (w.level ?? 1));
  const buckets: Record<Bucket, Word[]> = {
    due: shuffle(reviews),
    learning: shuffle(learning),
    // New words come from a pinned level first, then easiest first; your own unrated words count as easy.
    new: shuffle(unseen).sort((a, b) => newRank(a) - newRank(b)),
    ahead: words
      .filter((w) => !elsewhere.has(w.id))
      .sort((a, b) => (reviewStates[a.id]?.dueAt ?? 0) - (reviewStates[b.id]?.dueAt ?? 0)),
  };

  const usedIds = new Set<string>();
  const usedThai = new Set<string>();
  let turn = 0;

  function draw(fits: (w: Word) => boolean, allowNew = true): Word | null {
    const wanted = BUCKET_PATTERN[turn % BUCKET_PATTERN.length];
    for (const bucket of [wanted, ...BUCKET_FALLBACK]) {
      if (bucket === 'new' && !allowNew) continue;
      const word = buckets[bucket].find((w) => !usedIds.has(w.id) && !usedThai.has(w.thai) && fits(w));
      if (!word) continue;
      turn++;
      usedIds.add(word.id);
      usedThai.add(word.thai);
      return word;
    }
    return null;
  }

  const typeable = typeableIds(words);
  const isConnector = (w: Word) => !!CONNECTOR_INFO[w.id];

  function build(type: QuestionType): QuizQuestion | null {
    switch (type) {
      case 'connector': {
        const word = draw(isConnector);
        if (!word) return null;
        const sentence = shuffle(CONNECTOR_INFO[word.id].sentences)[0];
        const options = buildConnectorOptions(word, sentence, words, reviewStates);
        return { id: questionId(word), word, type, direction: 'en-th', sentence, options };
      }
      case 'order': {
        const word = draw((w) => !!ORDER_SENTENCES[w.id]);
        if (!word) return null;
        const orderSentence = shuffle(ORDER_SENTENCES[word.id])[0];
        return { id: questionId(word), word, type, direction: 'en-th', orderSentence, blockOrder: shuffleBlocks(orderSentence) };
      }
      case 'typed': {
        if (direction === 'th-en') return null;
        // Nobody can type a word they've never seen.
        const word = draw((w) => typeable.has(w.id), false);
        return word && { id: questionId(word), word, type, direction: 'en-th' };
      }
      case 'context': {
        const word = draw((w) => !isConnector(w) && contextSentences(w).length > 0);
        if (!word) return null;
        const sentence = shuffle(contextSentences(word))[0];
        return { id: questionId(word), word, type, direction: 'en-th', sentence, options: buildContextOptions(word, words) };
      }
      case 'match': {
        const pairs: Word[] = [];
        while (pairs.length < PAIRS_PER_MATCH) {
          const word = draw((w) => !isConnector(w) && w.english.length <= 30 && !pairs.some((p) => tooClose(p, w)));
          if (!word) break;
          pairs.push(word);
        }
        if (pairs.length < 2) return null;
        return { id: questionId(pairs[0]), word: pairs[0], type, direction: 'th-en', pairs };
      }
      default: {
        const word = draw((w) => !isConnector(w));
        if (!word) return null;
        const asks = direction !== 'both' ? direction : Math.random() < 0.5 ? 'th-en' : 'en-th';
        const others = words.filter((w) => w.id === word.id || !tooClose(w, word));
        const options = buildMultipleChoiceOptions(word, asks, others, reviewStates);
        return { id: questionId(word), word, type: 'multiple-choice', direction: asks, options };
      }
    }
  }

  const questions: QuizQuestion[] = [];
  // The pickiest types choose their words first, and multiple choice fills whatever is left.
  for (const type of ['typed', 'connector', 'order', 'context', 'match'] as const) {
    for (let i = 0; i < (DAILY_MIX[type] ?? 0); i++) {
      const question = build(type);
      if (question) questions.push(question);
    }
  }
  while (questions.length < DAILY_QUIZ_LENGTH) {
    const question = build('multiple-choice');
    if (!question) break;
    questions.push(question);
  }
  return interleave(questions);
}

/** The same question for another try, with its choices or blocks moved so the spot can't be remembered. */
export function retryQuestion(question: QuizQuestion): QuizQuestion {
  return {
    ...question,
    id: questionId(question.word),
    options: question.options && shuffle(question.options),
    blockOrder: question.orderSentence ? shuffleBlocks(question.orderSentence) : question.blockOrder,
  };
}
