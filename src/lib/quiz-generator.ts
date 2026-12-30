import type { ClozeSentence, Word } from '../types/word';
import type { ReviewState } from '../types/progress';
import type { Direction, MultipleChoiceOption, QuestionType, QuizQuestion } from '../types/quiz';
import { isDue, isFullyLearned, isKnown, learnedPercent } from './srs';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { isCorrectOrder, type GrammarTag, type OrderSentence } from '../data/word-order';
import { orderPicker, type OrderPick } from './grammar-points';
import { SPEAK_ITEM_PREFIX, toneQuizSyllables } from './tone';
import { ruleQuizWords } from './tone-rules';
import { toneQuizSentences, toneSentenceOf } from './tone-sentences';
import { classQuizWords } from './letter-classes';
import { hasOpenSentence, nextConnectorSentence, rankKnownConnectors } from './seen-sentences';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { buildContextOptions, contextSentences, tooClose, typeableIds } from './word-questions';

/** Prefix for listening progress, so knowing a word by ear is scheduled apart from knowing it on sight. */
export const LISTEN_ITEM_PREFIX = 'listen:';

/** Prefix for typing progress, so a typed answer never changes how well the word is known on sight. */
export const TYPE_ITEM_PREFIX = 'type:';

/** Prefix for typed questions answered by speaking: saying a word doesn't prove the learner can spell it. */
export const SAY_ITEM_PREFIX = 'say:';

/** The id a typed question's answer is saved under when it was spoken. */
export function sayId(typedId: string): string {
  return SAY_ITEM_PREFIX + typedId.slice(TYPE_ITEM_PREFIX.length);
}

export interface GenerateQuizOptions {
  words: Word[];
  reviewStates: Record<string, ReviewState>;
  sessionLength: number;
  direction: Direction | 'both';
  /** Words to leave out, e.g. ones just asked so they don't come straight back. */
  excludeWordIds?: string[];
  /** Force every question to this type instead of the default multiple-choice. */
  forceType?: QuestionType;
  /** For an Order quiz: ask only this grammar point. */
  point?: GrammarTag;
  /** Where wrong answers come from, when that's more than the words being asked. */
  distractorWords?: Word[];
}

/** Share of a session that learned words due for review may take, so reviews never crowd out new words. */
const MAX_REVIEW_SHARE = 1 / 3;

/**
 * Splits words into the quiz's buckets. Words at 100% are left out entirely,
 * and so are known words that aren't due yet.
 */
export function classifyWords(words: Word[], reviewStates: Record<string, ReviewState>, now = Date.now()) {
  const reviews: Word[] = [];
  const unseen: Word[] = [];
  const learning: Word[] = [];
  for (const word of words) {
    const state = reviewStates[word.id];
    if (!state) unseen.push(word);
    else if (isFullyLearned(state, now)) continue;
    else if (!isKnown(state, now)) learning.push(word);
    else if (isDue(state, now)) reviews.push(word);
  }
  return { reviews, unseen, learning };
}

/** Words waiting for review first, the least learned of them leading, in random order where they're level. */
export function weakestFirst(words: Word[], reviewStates: Record<string, ReviewState>, now = Date.now()): Word[] {
  const rank = new Map(
    words.map((w) => {
      const state = reviewStates[w.id];
      return [w, (state && isDue(state, now) ? 0 : 1000) + learnedPercent(state, now)];
    })
  );
  return shuffle(words).sort((a, b) => rank.get(a)! - rank.get(b)!);
}

/**
 * Learned words due on their review date first (capped at a third of the
 * session), then never-seen words, then words still being learned. Typing
 * swaps those two, or a missed word would wait behind every word not typed
 * yet. Learned words that aren't due don't appear at all, except in connector,
 * tone, tone rule and letter quizzes, which go on with them so there's always another question.
 */
export function selectSessionWords(options: GenerateQuizOptions): Word[] {
  const { words, reviewStates, sessionLength, excludeWordIds = [], forceType } = options;
  const pool = words.filter((w) => !excludeWordIds.includes(w.id));
  const { reviews, unseen, learning } = classifyWords(pool, forceType === 'typed' ? typingStates(reviewStates) : reviewStates);

  const reviewSlots = Math.ceil(sessionLength * MAX_REVIEW_SHARE);
  const due = shuffle(reviews);
  const [next, last] = forceType === 'typed' ? [learning, unseen] : [unseen, learning];
  const ranked = [...due.slice(0, reviewSlots), ...shuffle(next), ...shuffle(last)];
  if (forceType === 'connector' || forceType === 'tone' || forceType === 'rule' || forceType === 'letter-class') {
    ranked.push(...due.slice(reviewSlots));
    const rest = pool.filter((w) => !ranked.includes(w));
    // The sentences, rules or letters answered longest ago first, so all of them come round before one does again.
    const answeredAt = (w: Word) => reviewStates[w.id]?.lastReviewedAt ?? 0;
    ranked.push(...(forceType === 'connector' ? rankKnownConnectors(rest, reviewStates) : rest.sort((a, b) => answeredAt(a) - answeredAt(b))));
  }
  return ranked.slice(0, Math.min(sessionLength, ranked.length));
}

function targetText(word: Word, direction: Direction): string {
  return direction === 'th-en' ? word.english : word.thai;
}

export function buildMultipleChoiceOptions(
  word: Word,
  direction: Direction,
  allWords: Word[],
  reviewStates: Record<string, ReviewState>
): MultipleChoiceOption[] {
  // Learned words aren't used as wrong options; they're only a last resort
  // when too few other words exist to fill four choices.
  const candidates = allWords.filter((w) => w.id !== word.id);
  const byPreference = (pool: Word[]) => [
    ...shuffle(pool.filter((w) => w.categoryId === word.categoryId)),
    ...shuffle(pool.filter((w) => w.categoryId !== word.categoryId)),
  ];
  const distractorPool = [
    ...byPreference(candidates.filter((w) => !isKnown(reviewStates[w.id]))),
    ...byPreference(candidates.filter((w) => isKnown(reviewStates[w.id]))),
  ];

  const options: MultipleChoiceOption[] = [{ text: targetText(word, direction), word }];
  for (const candidate of distractorPool) {
    if (options.length >= 4) break;
    if (options.some((o) => tooClose(o.word, candidate))) continue;
    options.push({ text: targetText(candidate, direction), word: candidate });
  }
  return shuffle(options);
}

/**
 * "He never closes unless there's a funeral" and "...even though there's a funeral" are both good sentences, and the
 * English that tells them apart is hidden at first. So neither is a wrong answer for the other.
 */
export function bothCanFit(a: string, b: string): boolean {
  const groups = [CONNECTOR_INFO[a]?.group, CONNECTOR_INFO[b]?.group];
  return groups.includes('unless') && groups.includes('although');
}

/**
 * Four connectors for a sentence's blank: the answer plus three that express
 * a different relationship, so only one can be right. Unlearned connectors are
 * preferred as wrong answers, like the regular multiple choice. A comparison
 * has only the connectors it compares.
 */
export function buildConnectorOptions(
  word: Word,
  sentence: ClozeSentence,
  allWords: Word[],
  reviewStates: Record<string, ReviewState>
): MultipleChoiceOption[] {
  const { against, form: answer = word.thai } = sentence;
  if (against) {
    const compared = allWords.filter((w) => w.id === word.id || against.includes(w.id));
    return shuffle(compared.map((w) => ({ text: w.id === word.id ? answer : w.thai, word: w })));
  }
  const group = CONNECTOR_INFO[word.id]?.group;
  const excluded = new Set(sentence.alsoOk ?? []);
  const candidates = allWords.filter(
    (w) => w.id !== word.id && CONNECTOR_INFO[w.id] && CONNECTOR_INFO[w.id].group !== group && !excluded.has(w.id) && !bothCanFit(word.id, w.id)
  );
  const distractorPool = [
    ...shuffle(candidates.filter((w) => !isKnown(reviewStates[w.id]))),
    ...shuffle(candidates.filter((w) => isKnown(reviewStates[w.id]))),
  ];
  const seenThai = new Set([word.thai]);
  const seenGroups = new Set([group]);
  const options: MultipleChoiceOption[] = [{ text: answer, word }];
  for (const candidate of distractorPool) {
    if (options.length >= 4) break;
    const candidateGroup = CONNECTOR_INFO[candidate.id].group;
    // One per relationship, so two wrong answers never mean the same thing.
    if (seenThai.has(candidate.thai) || seenGroups.has(candidateGroup)) continue;
    seenThai.add(candidate.thai);
    seenGroups.add(candidateGroup);
    options.push({ text: candidate.thai, word: candidate });
  }
  return shuffle(options);
}

export interface BuildQuestionsContext {
  /** Where wrong answers come from. */
  allWords: Word[];
  reviewStates: Record<string, ReviewState>;
  direction: Direction | 'both';
}

/** An Order question goes by a sentence, not a word: `orderPicker` picks it. */
export function buildOrderQuestion({ word, orderSentence }: OrderPick, id: string): QuizQuestion {
  return { id, word, type: 'order', direction: 'en-th', orderSentence, blockOrder: shuffleBlocks(orderSentence) };
}

/** One question of the given type per word. Types without their own case here are asked as multiple choice. */
export function buildQuestions(type: Exclude<QuestionType, 'order'>, sessionWords: Word[], ctx: BuildQuestionsContext): QuizQuestion[] {
  const { allWords, reviewStates, direction } = ctx;
  const questionId = (word: Word, index: number) => `${word.id}-${index}-${Date.now()}`;

  switch (type) {
    case 'connector':
      return sessionWords.map((word, index) => {
        const sentence = nextConnectorSentence(word, reviewStates);
        return {
          id: questionId(word, index),
          word,
          type,
          direction: 'en-th',
          sentence,
          options: buildConnectorOptions(word, sentence, allWords, reviewStates),
        };
      });

    case 'context':
      return sessionWords.map((word, index) => ({
        id: questionId(word, index),
        word,
        type,
        direction: 'en-th',
        sentence: shuffle(contextSentences(word))[0],
        options: buildContextOptions(word, allWords),
      }));

    case 'typed':
      return sessionWords.map((word, index) => ({ id: questionId(word, index), word, type, direction: 'en-th' }));

    case 'tone':
      return sessionWords.flatMap((word, index) => {
        const toneSentence = toneSentenceOf(word);
        return toneSentence ? { id: questionId(word, index), word, type, direction: 'th-en', toneSentence } : [];
      });

    case 'speak':
    case 'rule':
    case 'letter-class':
      return sessionWords.map((word, index) => ({ id: questionId(word, index), word, type, direction: 'th-en' }));

    // Hear a word, pick its meaning. Words that sound the same are never offered together.
    case 'listening': {
      const listeningWords = listeningQuizWords(allWords);
      return sessionWords.map((word, index) => ({
        id: questionId(word, index),
        word,
        type,
        direction: 'th-en',
        options: buildMultipleChoiceOptions(
          word,
          'th-en',
          listeningWords.filter((w) => w.id === word.id || !soundsSame(w, word)),
          reviewStates
        ),
      }));
    }

    // Every other question is multiple choice: recognizing the answer
    // among options is far more approachable than typing or recalling it
    // from memory, in either direction.
    default:
      return sessionWords.map((word, index) => {
        const qDirection: Direction = direction === 'both' ? (Math.random() < 0.5 ? 'th-en' : 'en-th') : direction;
        return {
          id: questionId(word, index),
          word,
          type: 'multiple-choice',
          direction: qDirection,
          options: buildMultipleChoiceOptions(word, qDirection, allWords, reviewStates),
        };
      });
  }
}

/** The words a quiz of this type can ask. */
function quizWords({ words, forceType, reviewStates, distractorWords = words }: GenerateQuizOptions): Word[] {
  switch (forceType) {
    // Fill-in questions blank a word out of one of its example sentences.
    case 'context':
      return words.filter((w) => !CONNECTOR_INFO[w.id] && contextSentences(w).length > 0);
    // Nobody can type a word they've never seen.
    case 'typed': {
      const typeable = typeableIds(distractorWords);
      return typingQuizWords(words.filter((w) => reviewStates[w.id] && typeable.has(w.id)));
    }
    // Connector questions only ask words that have fill-in-the-blank sentences.
    case 'connector':
      return words.filter((w) => CONNECTOR_INFO[w.id]);
    // Tone questions ask the hard syllables of a sentence. Each sentence is tracked under its own id.
    case 'tone':
      return toneQuizSentences(words);
    // Speaking questions: say a one-syllable word with the right tone.
    case 'speak':
      return speakQuizWords(words);
    case 'listening':
      return listeningQuizWords(words);
    // Rule and letter-class questions drill the tone rules themselves (one item per rule or per consonant).
    case 'rule':
      return ruleQuizWords();
    case 'letter-class':
      return classQuizWords();
    default:
      return words;
  }
}

export function generateQuiz(options: GenerateQuizOptions): QuizQuestion[] {
  const { words, reviewStates, direction, forceType = 'multiple-choice', distractorWords: allWords = words } = options;
  if (forceType === 'order') {
    const { sessionLength, excludeWordIds = [], point } = options;
    const asked = words.filter((w) => !excludeWordIds.includes(w.id));
    const next = orderPicker(asked, reviewStates, { previousIds: excludeWordIds, point });
    return Array.from({ length: sessionLength }, () => next()).flatMap((pick, i) =>
      pick ? [buildOrderQuestion(pick, `${pick.word.id}-${i}-${Date.now()}`)] : []
    );
  }
  const open = quizWords(options).filter((w) =>
    forceType === 'connector' ? hasOpenSentence(w, reviewStates) : !isSolved(forceType, w.id, reviewStates)
  );
  return buildQuestions(forceType, selectSessionWords({ ...options, words: open }), { allWords, reviewStates, direction });
}

/** Block indexes in a random order that isn't already a right answer, so there's always something to do. */
export function shuffleBlocks(sentence: OrderSentence): number[] {
  const indexes = sentence.chunks.map((_, i) => i);
  for (let attempt = 0; attempt < 20; attempt++) {
    const order = shuffle(indexes);
    if (!isCorrectOrder(sentence, order.map((i) => sentence.chunks[i]))) return order;
  }
  return indexes.reverse();
}

/** One-syllable words whose tone follows the rules, for speaking practice, re-keyed so their progress is separate. */
export function speakQuizWords(words: Word[]): Word[] {
  return words
    .filter((w) => toneQuizSyllables(w.thai, w.pronunciation)?.length === 1)
    .map((w) => ({ ...w, id: `${SPEAK_ITEM_PREFIX}${w.id}` }));
}

function soundsSame(a: Word, b: Word): boolean {
  const sound = (w: Word) => w.pronunciation?.normalize('NFC').toLowerCase().replace(/[\s-]/g, '');
  return a.thai === b.thai || (!!a.pronunciation && sound(a) === sound(b));
}

/** Every word, re-keyed so listening progress is separate from the word quiz. */
export function listeningQuizWords(words: Word[]): Word[] {
  return words.map((w) => ({ ...w, id: `${LISTEN_ITEM_PREFIX}${w.id}` }));
}

/** These words, re-keyed so typing progress is separate from the word quiz. */
export function typingQuizWords(words: Word[]): Word[] {
  return words.map((w) => ({ ...w, id: `${TYPE_ITEM_PREFIX}${w.id}` }));
}

/**
 * The scores typed questions are picked by: for each word the latest of typing and speaking, or a word that's always
 * spoken would come straight back. One learned by speaking alone counts as never typed, so it comes last, not never.
 */
export function typingStates(reviewStates: Record<string, ReviewState>, now = Date.now()): Record<string, ReviewState> {
  const states = { ...reviewStates };
  for (const [id, said] of Object.entries(reviewStates)) {
    if (!id.startsWith(SAY_ITEM_PREFIX)) continue;
    const typeId = TYPE_ITEM_PREFIX + id.slice(SAY_ITEM_PREFIX.length);
    const typed = reviewStates[typeId];
    if (isFullyLearned(typed, now) && isFullyLearned(said, now)) continue;
    if ((typed?.lastReviewedAt ?? 0) > (said.lastReviewedAt ?? 0)) continue;
    if (isFullyLearned(said, now)) delete states[typeId];
    else states[typeId] = said;
  }
  return states;
}

/**
 * The words to type outside the Typing quiz: only ones known on sight. Due for typing first, then still being
 * learned, then never typed. Words due for review on sight go last, so typing doesn't hold those reviews back.
 */
export function wordsToType(words: Word[], reviewStates: Record<string, ReviewState>, now = Date.now()): Word[] {
  const typeable = typeableIds(words);
  const known = words.filter(
    (w) => typeable.has(w.id) && isKnown(reviewStates[w.id], now) && !isSolved('typed', TYPE_ITEM_PREFIX + w.id, reviewStates, now)
  );
  const states = typingStates(reviewStates, now);
  const rank = (list: Word[]) => {
    const { reviews, learning, unseen } = classifyWords(typingQuizWords(list), states, now);
    return [...shuffle(reviews), ...shuffle(learning), ...shuffle(unseen)];
  };
  const dueOnSight = (w: Word) => isDue(reviewStates[w.id], now);
  return [...rank(known.filter((w) => !dueOnSight(w))), ...rank(known.filter(dueOnSight))];
}
