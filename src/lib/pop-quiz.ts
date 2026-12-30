import { CONNECTOR_INFO } from '../data/conjunctions';
import { CONNECTOR_COMPARISONS } from '../data/connector-usage';
import { POP_QUESTIONS, type PopQuestion } from '../data/pop-questions';
import type { DailyLogEntry } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { Word } from '../types/word';
import { normalizeThai } from './answer';
import { pointIds } from './grammar-points';
import { isExamWord } from './learner-level';
import { orderMistakeQuestions } from './order-mistakes';
import { ROUND_SIZE, baseId, openWithAnother, type RoundOptions } from './practice-round';
import { TYPE_ITEM_PREFIX, bothCanFit, buildConnectorOptions } from './quiz-generator';
import { nextSentence, seenAt, sentenceKey } from './seen-sentences';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { compareSpelling } from './spelling';
import { isFullyLearned, learnedPercent } from './srs';
import { buildContextOptions, contextSentences, tooClose } from './word-questions';
import { buildWorkOnRound, mixedUpPairs, recentMistakes } from './work-on';

// The Pop quiz: ten questions made from the learner's own mistakes, with what they answered as the wrong choices.

type DailyLog = Record<string, DailyLogEntry>;

const SPELLING_SLOTS = 3;
const PAIR_SLOTS = 2;
const ORDER_SLOTS = 3;
const USAGE_SLOTS = 3;
/** For the two above together. */
const SENTENCE_SLOTS = 5;
const MAX_CHOICES = 4;
/** Fewer than this isn't a question. */
const MIN_CHOICES = 3;
/** Typed this much shorter than the word, a part of it was left out rather than misspelled. */
const LEFT_OUT_LETTERS = 3;

const SAME_SOUND = ['ศษส', 'ถทธ', 'คข', 'พผภ', 'ฟฝ', 'นณ', 'ใไ'];
/** Short and long of the same vowel. */
const VOWEL_LENGTHS = ['ิี', 'ึื', 'ุู'];

/**
 * Wrong spellings one letter away from the right one. A tone mark is changed or dropped but never added: loanwords are
 * often written both ways.
 */
export function nearMisses(thai: string): string[] {
  const letters = [...thai];
  return letters.flatMap((letter, i) => {
    const others = /[่-๋]/.test(letter)
      ? ['', letter === '่' ? '้' : '่']
      : [...SAME_SOUND, ...VOWEL_LENGTHS].filter((set) => set.includes(letter)).flatMap((set) => [...set].filter((l) => l !== letter));
    return others.map((other) => [...letters.slice(0, i), other, ...letters.slice(i + 1)].join(''));
  });
}

/** The word's start with its last part to choose, for a word with parts. */
function endingQuestion(word: Word, words: Word[]): QuizQuestion['spelling'] {
  const parts = word.breakdown ?? [];
  const ending = parts.at(-1);
  if (parts.length < 2 || !ending || parts.map((p) => p.thai).join('') !== word.thai) return undefined;
  const start = word.thai.slice(0, -ending.thai.length);
  const spelled = new Set(words.map((w) => w.thai));
  const wrong = new Set<string>();
  const alike = (w: Word) => Number(w.categoryId === word.categoryId);
  for (const { breakdown } of shuffle(words).sort((a, b) => alike(b) - alike(a))) {
    if (wrong.size >= MAX_CHOICES - 1) break;
    const other = breakdown?.at(-1);
    if (!other || other.thai.includes(ending.thai) || ending.thai.includes(other.thai) || start.includes(other.thai)) continue;
    // Another real word made with it could mean the same.
    if (other.english !== ending.english && !spelled.has(start + other.thai)) wrong.add(other.thai);
  }
  return wrong.size >= MIN_CHOICES - 1 ? { start, answer: ending.thai, choices: shuffle([ending.thai, ...wrong]) } : undefined;
}

/** The word's spelling against the ones typed for it, filled up with others that look alike. */
function wholeQuestion(word: Word, typed: string[], words: Word[]): QuizQuestion['spelling'] {
  const byThai = new Map(words.map((w) => [w.thai, w]));
  const own = typed.filter((t) => {
    const real = byThai.get(t);
    return compareSpelling(t, word) && !(real && tooClose(real, word));
  });
  const madeUp = shuffle(nearMisses(word.thai).filter((t) => !byThai.has(t)));
  const wrong = [...new Set([...own, ...madeUp])].filter((t) => t !== normalizeThai(word.thai)).slice(0, MAX_CHOICES - 1);
  return wrong.length >= MIN_CHOICES - 1 ? { answer: word.thai, choices: shuffle([word.thai, ...wrong]) } : undefined;
}

/** A question on a misspelled word: to finish it if part of it was left out, or else to find its right spelling. */
export function spellingOf(word: Word, typed: string[], words: Word[]): QuizQuestion['spelling'] {
  const answers = typed.map(normalizeThai).filter(Boolean);
  const leftOut = !!answers[0] && word.thai.length - answers[0].length >= LEFT_OUT_LETTERS;
  return (leftOut && endingQuestion(word, words)) || wholeQuestion(word, answers, words);
}

/** A sentence for one of two words that get mixed up, with the other among the choices. */
function pairQuestion(pair: [Word, Word], options: RoundOptions, allWords: Word[]): QuizQuestion | undefined {
  const { reviewStates, now } = options;
  if (tooClose(...pair)) return undefined;
  for (const [word, other] of shuffle([pair, [pair[1], pair[0]] as [Word, Word]])) {
    const id = `${word.id}-pair-${Date.now()}`;
    const [connector, otherConnector] = [CONNECTOR_INFO[word.id], CONNECTOR_INFO[other.id]];
    if (!connector !== !otherConnector) continue;
    if (connector) {
      const open = (list: typeof connector.sentences) => list.filter((s) => !isSolved('connector', sentenceKey(s), reviewStates, now));
      const compared = open(CONNECTOR_COMPARISONS[word.id] ?? []).filter((s) => s.against?.includes(other.id));
      const plain = open(bothCanFit(word.id, other.id) ? [] : connector.sentences)
        .filter((s) => !s.alsoOk?.includes(other.id))
        .map((s) => ({ ...s, against: [other.id] }));
      const sentences = compared.length ? compared : plain;
      if (!sentences.length) continue;
      const sentence = nextSentence(sentences, reviewStates[word.id]);
      return { id, word, type: 'connector', direction: 'en-th', sentence, options: buildConnectorOptions(word, sentence, allWords, reviewStates) };
    }
    const sentence = shuffle(contextSentences(word))[0];
    if (!sentence || isSolved('context', word.id, reviewStates, now)) continue;
    const others = buildContextOptions(word, allWords).filter((o) => o.word.id !== word.id && o.word.id !== other.id && !tooClose(o.word, other));
    const choices = [word, other, ...others.slice(0, MAX_CHOICES - 2).map((o) => o.word)];
    return { id, word, type: 'context', direction: 'en-th', sentence, options: shuffle(choices.map((w) => ({ text: w.thai, word: w }))) };
  }
  return undefined;
}

/**
 * Sentences written for the grammar points: the ones not seen yet first, then the ones seen longest ago, weak points
 * before strong ones, and a point twice only when no other is left.
 */
function usageQuestions({ words, reviewStates, now = Date.now() }: RoundOptions, slots: number): QuizQuestion[] {
  if (!pointIds(reviewStates).length) return [];
  const byId = new Map(words.map((w) => [w.id, w]));
  const stateOf = (q: PopQuestion) => reviewStates[`grammar:${q.point}`];
  const open = shuffle(POP_QUESTIONS)
    .filter((q) => byId.has(q.wordId) && !isFullyLearned(stateOf(q), now) && !isSolved('usage', sentenceKey(q.sentence), reviewStates, now))
    .map((q) => ({ q, seen: seenAt(q.sentence, stateOf(q)), percent: stateOf(q) ? learnedPercent(stateOf(q), now) : 0 }))
    .sort((a, b) => a.seen - b.seen || a.percent - b.percent)
    .map(({ q }) => q);
  const firstOfPoint = open.filter((q, i) => open.findIndex((o) => o.point === q.point) === i);
  const picked = [...new Set([...firstOfPoint, ...open])].slice(0, slots);
  return picked.map(({ point, wordId, sentence, answer, wrong }, i) => ({
    id: `${wordId}-usage-${i}-${Date.now()}`,
    word: byId.get(wordId)!,
    type: 'usage',
    direction: 'en-th',
    sentence,
    usage: { point, answer, choices: shuffle([answer, ...wrong]) },
  }));
}

/** Up to ten questions from the learner's mistakes; none when there's nothing to go by. */
export function buildPopQuiz(options: RoundOptions, dailyLog: DailyLog): QuizQuestion[] {
  const { words, reviewStates, examUnlocked, previousWordIds = [], now = Date.now() } = options;
  const allWords = examUnlocked ? words : words.filter((w) => !isExamWord(w));
  const byId = new Map(words.map((w) => [w.id, w]));
  const lastRound = new Set(previousWordIds.map(baseId));
  const used = new Set<string>();

  const typed = new Map<string, string[]>();
  for (const { w, t, a } of recentMistakes(dailyLog, now).sort((x, y) => y.at - x.at)) {
    if ((t === 'typed' || t === 'spelling') && a) typed.set(baseId(w), [...(typed.get(baseId(w)) ?? []), a]);
  }
  const misspelled = shuffle([...typed.keys()])
    .filter((id) => byId.has(id) && !isFullyLearned(reviewStates[TYPE_ITEM_PREFIX + id], now) && !isSolved('spelling', id, reviewStates, now))
    .sort((a, b) => Number(lastRound.has(a)) - Number(lastRound.has(b)));
  const spelling: QuizQuestion[] = [];
  for (const id of misspelled) {
    if (spelling.length >= SPELLING_SLOTS) break;
    const word = byId.get(id)!;
    const question = spellingOf(word, typed.get(id)!, words);
    if (!question) continue;
    used.add(id);
    spelling.push({ id: `${id}-spelling-${Date.now()}`, word, type: 'spelling', direction: 'en-th', spelling: question });
  }

  const pairs: QuizQuestion[] = [];
  for (const pair of mixedUpPairs(words, dailyLog, now)) {
    if (pairs.length >= PAIR_SLOTS) break;
    if (pair.some((w) => used.has(w.id))) continue;
    const question = pairQuestion(pair, options, allWords);
    if (!question) continue;
    pair.forEach((w) => used.add(w.id));
    pairs.push(question);
  }

  const orders = orderMistakeQuestions(options, dailyLog).slice(0, ORDER_SLOTS);
  const usage = usageQuestions(options, Math.min(USAGE_SLOTS, SENTENCE_SLOTS - orders.length));
  const made = [...spelling, ...pairs, ...orders, ...usage];
  // The words missed most and sentences of the weakest points, asked as usual, fill the rest.
  const rest = buildWorkOnRound(options, dailyLog).filter((q) => !used.has(baseId(q.word.id)));
  return openWithAnother(shuffle([...made, ...rest.slice(0, ROUND_SIZE - made.length)]), previousWordIds);
}
