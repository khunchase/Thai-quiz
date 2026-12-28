import {
  FIRST_CLASSIFIERS,
  LATER_CLASSIFIERS,
  MIXED_UP,
  alsoCounts,
  countsItself,
  isAsked,
  isCasual,
} from '../data/classifier-quiz';
import { KOREAN_NOUNS, KOREAN_TRAPS } from '../data/classifier-korean';
import { CLASSIFIERS, classifierFor } from '../data/classifiers';
import type { DailyLogEntry, ReviewState } from '../types/progress';
import type { MultipleChoiceOption, QuizQuestion } from '../types/quiz';
import type { Word, WordLevel } from '../types/word';
import { normalizeThai } from './answer';
import { orderPicker } from './grammar-points';
import { isExamWord, levelOf } from './learner-level';
import { buildOrderQuestion } from './quiz-generator';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { isDue, isKnown, learnedPercent } from './srs';

// The Classifiers quiz: which word counts this noun. The score is the classifier's, so its nouns take turns.

const CLASSIFIER_ITEM_PREFIX = 'classifier:';
const CHOICES = 4;
const NUMBERS = ['สอง', 'สาม', 'สี่', 'ห้า'];
/** Eyes, hands and feet come in twos. */
const PAIRED = 'ข้าง';
export const NUMBER_SOUNDS: Record<string, string> = { สอง: 'sɔ̌ɔŋ', สาม: 'sǎam', สี่: 'sìi', ห้า: 'hâa' };
/** How many of the last classifiers asked sit out the next batch. */
const RECENT_GAP = 3;
/** The later classifiers wait until this many of the everyday ones are known. */
const FIRST_KNOWN = 8;
/** New ones in a batch, and none while this many are still being learned. */
const MAX_NEW = 2;
const MAX_LEARNING = 6;
/** Once a classifier has been right before, how often it's typed instead of picked. */
const TYPED_SHARE = 1 / 2;
/** From this many known classifiers on, a batch ends with a whole phrase to put in order. */
const KNOWN_FOR_PHRASES = 4;

export const classifierId = (classifier: string) => CLASSIFIER_ITEM_PREFIX + classifier;

/** The classifier as a quiz item, its score apart from the word card's. */
export function itemFor(classifier: string): Word {
  const { thai, romanization, pronunciation, usedFor } = CLASSIFIERS[classifier];
  return { id: classifierId(classifier), thai, romanization, pronunciation, english: usedFor, categoryId: 'classifiers' };
}

/** The words this quiz can ask about, by classifier. */
export function nounsByClassifier(words: Word[]): Map<string, Word[]> {
  const nouns = new Map<string, Word[]>();
  for (const word of words) {
    const classifier = classifierFor(word)?.thai;
    if (classifier && isAsked(word) && !isExamWord(word)) nouns.set(classifier, [...(nouns.get(classifier) ?? []), word]);
  }
  return nouns;
}

/** The right one and three that a Thai speaker wouldn't use for this noun. */
export function buildClassifierOptions(noun: Word, classifier: string): MultipleChoiceOption[] {
  const fits = (c: string) =>
    c === classifier || alsoCounts(noun, classifier).includes(c) || countsItself(noun, classifier, c) || isCasual(noun, classifier, c);
  // Two that share the noun's Korean counter: 차 두 대 is คัน, but 대 is also เครื่อง and ลำ.
  const traps = shuffle(KOREAN_TRAPS[KOREAN_NOUNS[noun.id]?.counter] ?? []).filter((c) => !fits(c)).slice(0, 2);
  const wrong = [...new Set([...traps, ...MIXED_UP[classifier], ...shuffle(FIRST_CLASSIFIERS)])].filter((c) => !fits(c));
  // Mostly the likeliest mix-ups, but not always the same three.
  const picked = shuffle(wrong.slice(0, CHOICES)).slice(0, CHOICES - 1);
  return shuffle([classifier, ...picked].map((c) => ({ text: c, word: itemFor(c) })));
}

export type ClassifierVerdict = 'right' | 'also' | 'casual' | 'wrong';

/** How a typed classifier did: `also` is right too, and `casual` is heard but not the one to learn. A number before it is fine. */
export function checkClassifier(typed: string, noun: Word, classifier: string, number: string): ClassifierVerdict {
  const text = normalizeThai(typed);
  const answer = text.startsWith(number) ? text.slice(number.length) : text;
  if (answer === normalizeThai(classifier)) return 'right';
  if (alsoCounts(noun, classifier).includes(answer) || countsItself(noun, classifier, answer)) return 'also';
  return isCasual(noun, classifier, answer) ? 'casual' : 'wrong';
}

interface Options {
  words: Word[];
  reviewStates: Record<string, ReviewState>;
  dailyLog: Record<string, DailyLogEntry>;
  level: WordLevel;
  sessionLength: number;
  /** What was asked before, oldest first. */
  askedIds: string[];
  now?: number;
}

/** Due ones and those still being learned, a few new ones, then the rest, longest ago first: there's always another. */
function rankClassifiers(available: string[], { reviewStates, askedIds, sessionLength, now = Date.now() }: Options): string[] {
  const stateOf = (c: string) => reviewStates[classifierId(c)];
  const recent = askedIds.filter((id) => id.startsWith(CLASSIFIER_ITEM_PREFIX)).slice(-RECENT_GAP);
  const ready = FIRST_CLASSIFIERS.filter((c) => isKnown(stateOf(c), now)).length >= FIRST_KNOWN;
  const open = available.filter((c) => (ready || FIRST_CLASSIFIERS.includes(c) || stateOf(c)) && !recent.includes(classifierId(c)));

  const met = open.filter(stateOf);
  const comesBack = met.filter((c) => !isKnown(stateOf(c), now) || isDue(stateOf(c), now));
  const learning = met.filter((c) => !isKnown(stateOf(c), now)).length;
  const fresh = open.filter((c) => !stateOf(c));
  const rest = met
    .filter((c) => !comesBack.includes(c))
    .sort((a, b) => (stateOf(a).lastReviewedAt ?? 0) - (stateOf(b).lastReviewedAt ?? 0));
  const newOnes = learning >= MAX_LEARNING ? [] : fresh.slice(0, MAX_NEW);
  const ranked = [...shuffle(comesBack).slice(0, sessionLength - newOnes.length), ...newOnes, ...rest, ...fresh, ...comesBack];
  return [...new Set(ranked)];
}

/** The noun to ask: one missed the last time, then one not asked yet that the learner knows, then the one asked longest ago. */
function nextNoun(nouns: Word[], classifier: string, { reviewStates, dailyLog, level }: Options): Word {
  const seen = reviewStates[classifierId(classifier)]?.seenSentences ?? {};
  const missedAt = new Map<string, number>();
  for (const { mistakes = [] } of Object.values(dailyLog)) {
    for (const m of mistakes) {
      if (m.t === 'classifier' && m.o && m.w === classifierId(classifier)) missedAt.set(m.o, Math.max(missedAt.get(m.o) ?? 0, m.at));
    }
  }
  // Saved in the same moment as the mistake, or a little before it; answered again since, the noun was seen later.
  const missed = (w: Word) => missedAt.has(w.id) && (seen[w.id] ?? 0) <= missedAt.get(w.id)! + 1000;
  const rank = (w: Word) => {
    if (missed(w)) return 0;
    if (seen[w.id]) return 4;
    return reviewStates[w.id] ? 1 : (levelOf(w) ?? 1) <= level ? 2 : 3;
  };
  return shuffle(nouns).sort((a, b) => rank(a) - rank(b) || (seen[a.id] ?? 0) - (seen[b.id] ?? 0))[0];
}

/** Picked from four while a classifier is new. Once it has been right, it's typed about half the time. */
export function generateClassifierQuiz(options: Options): QuizQuestion[] {
  const { words, reviewStates, sessionLength, askedIds, now = Date.now() } = options;
  const nouns = nounsByClassifier(words.filter((w) => !isSolved('classifier', w.id, reviewStates, now)));
  const available = [...FIRST_CLASSIFIERS, ...LATER_CLASSIFIERS].filter((c) => nouns.has(c));
  const known = available.filter((c) => isKnown(reviewStates[classifierId(c)], now)).length;

  const nextPhrase = orderPicker(words.filter((w) => !isExamWord(w)), reviewStates, { point: 'classifier', previousIds: askedIds, now });
  const phrase = known >= KNOWN_FOR_PHRASES ? nextPhrase() : undefined;
  const questions = rankClassifiers(available, options)
    .slice(0, sessionLength - (phrase ? 1 : 0))
    .map((classifier, i): QuizQuestion => {
      const noun = nextNoun(nouns.get(classifier)!, classifier, options);
      const learned = learnedPercent(reviewStates[classifierId(classifier)], now) > 0;
      return {
        id: `${classifierId(classifier)}-${i}-${now}`,
        word: itemFor(classifier),
        type: 'classifier',
        direction: 'en-th',
        counted: { noun, number: classifier === PAIRED ? NUMBERS[0] : shuffle(NUMBERS)[0], typed: learned && Math.random() < TYPED_SHARE },
        options: buildClassifierOptions(noun, classifier),
      };
    });
  return phrase ? [...questions, buildOrderQuestion(phrase, `${phrase.word.id}-order-${now}`)] : questions;
}

/** Other nouns with this classifier, the easiest first, to show it's one idea. */
export function othersCounted(words: Word[], classifier: string, noun: Word, count = 4): Word[] {
  return (nounsByClassifier(words).get(classifier) ?? [])
    .filter((w) => w.thai !== noun.thai)
    .sort((a, b) => (levelOf(a) ?? 1) - (levelOf(b) ?? 1))
    .slice(0, count);
}
