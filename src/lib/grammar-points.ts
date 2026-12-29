import { ORDER_SENTENCES, type GrammarTag, type OrderSentence } from '../data/word-order';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { Word } from '../types/word';
import type { FirstTry } from './mistakes';
import { seenAt, sentenceKey } from './seen-sentences';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { isDue, isFullyLearned, isKnown, learnedPercent } from './srs';

// Order and usage questions practise a grammar point, not the word their sentence is listed under, so each point has a score.

type States = Record<string, ReviewState>;

/** Prefix for a grammar point's progress. */
const GRAMMAR_ITEM_PREFIX = 'grammar:';

const pointId = (point: GrammarTag) => GRAMMAR_ITEM_PREFIX + point;

/** The id a question's answer is saved under. */
export function scoreId({ word, orderSentence, usage }: QuizQuestion): string {
  const point = usage?.point ?? orderSentence?.grammar?.tag;
  return point ? pointId(point) : word.id;
}

/** What to log for a question's first answer; an Order question's says which word the sentence is for, a classifier's which noun. */
export function firstTryOf(question: QuizQuestion, answer?: string, spoken = false): FirstTry {
  const { type, word, counted } = question;
  const orderWord = counted ? counted.noun.id : scoreId(question) !== word.id ? word.id : undefined;
  return { type: spoken ? 'said' : type, answer, ...(orderWord && { orderWord }) };
}

/** The grammar points among these ids of progress. */
export function pointIds(reviewStates: States): string[] {
  return Object.keys(reviewStates).filter((id) => id.startsWith(GRAMMAR_ITEM_PREFIX));
}

export interface OrderPick {
  word: Word;
  orderSentence: OrderSentence;
}

interface PickerOptions {
  /** What was asked before, oldest first: score ids and word ids. */
  previousIds?: string[];
  /** Ask only this point. */
  point?: GrammarTag;
  now?: number;
}

/** Weak and due points first, then the ones not tried yet, then the rest, longest ago first. */
function rankPoints(points: GrammarTag[], reviewStates: States, now: number): GrammarTag[] {
  const stateOf = (p: GrammarTag) => reviewStates[pointId(p)];
  const tried = points.filter(stateOf);
  const comesBack = (p: GrammarTag) => !isKnown(stateOf(p), now) || isDue(stateOf(p), now);
  const practised = (p: GrammarTag) => stateOf(p).lastReviewedAt ?? 0;
  return [
    ...shuffle(tried.filter(comesBack)),
    ...shuffle(points.filter((p) => !stateOf(p))),
    ...tried.filter((p) => !comesBack(p)).sort((a, b) => practised(a) - practised(b)),
  ];
}

/**
 * Picks Order questions from the sentences of these words, one per call, until there are none left. Every point has
 * its turn before one comes again, and never twice in a row while there's another. Within a point, sentences not
 * seen yet come first, then the ones seen longest ago.
 */
export function orderPicker(words: Word[], reviewStates: States, { previousIds = [], point, now = Date.now() }: PickerOptions = {}) {
  const left = new Map<GrammarTag, OrderPick[]>();
  for (const word of shuffle(words)) {
    for (const orderSentence of ORDER_SENTENCES[word.id] ?? []) {
      const tag = orderSentence.grammar?.tag;
      if (!tag || (point && tag !== point)) continue;
      if (isSolved('order', sentenceKey(orderSentence), reviewStates, now)) continue;
      left.set(tag, [...(left.get(tag) ?? []), { word, orderSentence }]);
    }
  }
  for (const [tag, picks] of left) {
    // Before points had scores, a sentence was saved as seen under its word.
    const seen = new Map(picks.map((p) => [p, seenAt(p.orderSentence, reviewStates[pointId(tag)], reviewStates[p.word.id])]));
    const askedAt = (p: OrderPick) => previousIds.lastIndexOf(p.word.id);
    picks.sort((a, b) => seen.get(a)! - seen.get(b)! || askedAt(a) - askedAt(b));
  }

  const ranked = rankPoints([...left.keys()], reviewStates, now);
  const timesAsked = new Map<GrammarTag, number>();
  const times = (p: GrammarTag) => timesAsked.get(p) ?? 0;
  let last = previousIds.findLast((id) => id.startsWith(GRAMMAR_ITEM_PREFIX));

  return (skip: (word: Word) => boolean = () => false): OrderPick | undefined => {
    const open = ranked.filter((p) => left.get(p)!.some(({ word }) => !skip(word)));
    const next = open.filter((p) => pointId(p) !== last).sort((a, b) => times(a) - times(b))[0] ?? open[0];
    if (!next) return undefined;
    const picks = left.get(next)!;
    const [pick] = picks.splice(picks.findIndex(({ word }) => !skip(word)), 1);
    timesAsked.set(next, times(next) + 1);
    last = pointId(next);
    return pick;
  };
}

const MAX_WEAK_POINTS = 3;
/** Fewer sentences answered than this say little about a point. */
const MIN_SENTENCES = 3;

/** Up to three points to work on, the weakest first. Ones at 100% are left out. */
export function weakestPoints(reviewStates: States, now = Date.now()): { point: GrammarTag; percent: number }[] {
  return pointIds(reviewStates)
    .map((id) => reviewStates[id])
    .filter((s) => Object.keys(s.seenSentences ?? {}).length >= MIN_SENTENCES && !isFullyLearned(s, now))
    .map((s) => ({ point: s.wordId.slice(GRAMMAR_ITEM_PREFIX.length) as GrammarTag, percent: learnedPercent(s, now), lapses: s.lapses }))
    .sort((a, b) => a.percent - b.percent || b.lapses - a.lapses)
    .slice(0, MAX_WEAK_POINTS)
    .map(({ point, percent }) => ({ point, percent }));
}
