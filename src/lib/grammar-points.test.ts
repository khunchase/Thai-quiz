import { beforeEach, describe, expect, it } from 'vitest';
import { GRAMMAR_POINTS } from '../data/grammar-points';
import { STARTER_WORDS } from '../data/starter-words';
import { ORDER_SENTENCES, type GrammarTag } from '../data/word-order';
import type { ReviewState } from '../types/progress';
import { useProgressStore } from '../stores/progress-store';
import { generateDailyQuiz } from './daily-quiz';
import { todayKey } from './date-utils';
import { firstTryOf, orderPicker, scoreId, weakestPoints, type OrderPick } from './grammar-points';
import { isExamWord, levelOf } from './learner-level';
import { buildRound, type RoundOptions } from './practice-round';
import { buildOrderQuestion, generateQuiz } from './quiz-generator';
import { askedSentenceKey, sentenceKey } from './seen-sentences';
import { createInitialReviewState } from './srs';
import { buildWorkOnRound } from './work-on';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const POINTS = Object.keys(GRAMMAR_POINTS) as GrammarTag[];
const SENTENCES = Object.values(ORDER_SENTENCES).flat();
const ofPoint = (point: GrammarTag) => SENTENCES.filter((s) => s.grammar!.tag === point);

const state = (id: string, over: Partial<ReviewState> = {}): ReviewState => ({
  ...createInitialReviewState(id, now),
  intervalDays: 6,
  dueAt: now + 3 * DAY,
  lastReviewedAt: now - 3 * DAY,
  ...over,
});
const statesOf = (...list: ReviewState[]) => Object.fromEntries(list.map((s) => [s.wordId, s]));
const known = (point: GrammarTag, over?: Partial<ReviewState>) => state(`grammar:${point}`, over);
const tagOf = (pick: OrderPick | undefined) => pick?.orderSentence.grammar?.tag;
const take = (next: ReturnType<typeof orderPicker>, count: number) => Array.from({ length: count }, () => next());

it('shows an example of each point that is one of its sentences', () => {
  for (const point of POINTS) {
    const { thai, english } = GRAMMAR_POINTS[point];
    expect(ofPoint(point).map((s) => [s.chunks.join(''), s.english])).toContainEqual([thai, english]);
  }
});

describe('an Order answer', () => {
  const progress = () => useProgressStore.getState();
  beforeEach(() => progress().resetProgress());

  it("moves the point's score, not the word's, and its mistake says which word, what was built and the point", () => {
    const [orderSentence] = ofPoint('hai');
    const word = STARTER_WORDS.find((w) => w.id === orderSentence.wordId)!;
    const question = buildOrderQuestion({ word, orderSentence }, 'q');
    const save = (correct: boolean, answer?: string, replaces?: ReturnType<ReturnType<typeof progress>['recordAnswer']>) =>
      progress().recordAnswer(scoreId(question), correct ? 4 : 1, correct, {
        sentence: askedSentenceKey(question),
        firstTry: firstTryOf(question, answer),
        replaces,
      });
    const saved = save(false, 'ข ก');
    expect(Object.keys(progress().reviewStates)).toEqual(['grammar:hai']);
    expect(progress().reviewStates['grammar:hai'].seenSentences).toHaveProperty(sentenceKey(orderSentence));
    const { mistakes, firstTries } = progress().dailyLog[todayKey()];
    expect(mistakes).toEqual([{ w: 'grammar:hai', t: 'order', o: word.id, a: 'ข ก', at: saved.at }]);
    expect(firstTries).toEqual({ order: [1, 0] });
    save(true, undefined, saved);
    expect(progress().dailyLog[todayKey()]).toMatchObject({ mistakes: [], firstTries: { order: [1, 1] } });
  });
});

describe('orderPicker', () => {
  it('brings weak and due points first, then ones not tried, then the longest ago', () => {
    const states = statesOf(
      known('hai', { lastReviewedAt: now - 1 }),
      known('modal', { lastReviewedAt: now - 2 }),
      known('tense', { intervalDays: 1 }),
      known('serial', { dueAt: now - 1 })
    );
    const tags = take(orderPicker(STARTER_WORDS, states, { now }), POINTS.length).map(tagOf);
    expect(new Set(tags.slice(0, 2))).toEqual(new Set(['tense', 'serial']));
    expect(tags.slice(-2)).toEqual(['modal', 'hai']);
    expect(new Set(tags).size).toBe(POINTS.length);
  });

  it('never asks a point twice in a row while there is another', () => {
    const weak = statesOf(known('tense', { intervalDays: 0, dueAt: now }));
    const next = orderPicker(STARTER_WORDS, weak, { previousIds: ['grammar:hai', 'x', 'grammar:tense', 'y'], now });
    const tags = take(next, 60).map(tagOf);
    expect(tags[0]).not.toBe('tense');
    expect(tags[1]).toBe('tense');
    tags.forEach((tag, i) => expect(tag).not.toBe(tags[i - 1]));
    // With only one to ask, it goes on with it until its sentences run out.
    const all = take(orderPicker(STARTER_WORDS, weak, { point: 'tense', previousIds: ['grammar:tense'] }), ofPoint('tense').length + 1);
    expect(all.map(tagOf)).toEqual([...ofPoint('tense').map(() => 'tense'), undefined]);
  });

  it('asks unseen sentences first, counting ones saved under their word, then the ones seen longest ago', () => {
    const [byPoint, byWord, unseen, ...others] = ofPoint('modal').map((s) => ({ ...s, key: sentenceKey(s) }));
    const seen = Object.fromEntries([[byPoint.key, 5], ...others.map((s) => [s.key, 100])]);
    const states = statesOf(known('modal', { seenSentences: seen }), state(byWord.wordId, { seenSentences: { [byWord.key]: 3 } }));
    const first = take(orderPicker(STARTER_WORDS, states, { point: 'modal' }), 3).map((p) => sentenceKey(p!.orderSentence));
    expect(first).toEqual([unseen.key, byWord.key, byPoint.key]);
  });
});

describe('where Order questions are asked', () => {
  const options: RoundOptions = { words: STARTER_WORDS, reviewStates: {}, level: 2, examUnlocked: false, direction: 'both', listening: false, typing: false, now };
  const orders = (questions: { type: string; orderSentence?: OrderPick['orderSentence']; word: OrderPick['word'] }[]) =>
    questions.filter((q) => q.type === 'order');

  it('Continue and the daily set keep to the level, and follow the points', () => {
    // Only words met before are asked in Order questions here.
    const met = STARTER_WORDS.filter((w) => ORDER_SENTENCES[w.id] && (levelOf(w) ?? 1) <= 2 && !isExamWord(w)).map((w) => state(w.id, { intervalDays: 1 }));
    const reviewStates = statesOf(...met, known('relative', { intervalDays: 1 }));
    for (let i = 0; i < 40; i++) {
      const round = buildRound({ ...options, reviewStates, previousWordIds: [] });
      // A reply sometimes takes the Order question's place.
      if (round.some((q) => q.type === 'reply')) continue;
      expect(orders(round).map((q) => q.orderSentence!.grammar!.tag)).toEqual(['relative']);
      const after = orders(buildRound({ ...options, reviewStates, previousWordIds: ['grammar:relative'] }));
      expect(after.map((q) => q.orderSentence!.grammar!.tag)).not.toContain('relative');
      const daily = orders(generateDailyQuiz(STARTER_WORDS.filter((w) => !isExamWord(w)), reviewStates, { pinnedLevel: 2 }));
      expect(daily).toHaveLength(3);
      expect(new Set(daily.map((q) => q.orderSentence!.grammar!.tag)).size).toBe(3);
      expect(daily.map((q) => q.orderSentence!.grammar!.tag)).toContain('relative');
      for (const { word } of [...orders(round), ...after, ...daily]) expect(levelOf(word) ?? 1).toBeLessThanOrEqual(2);
    }
    expect(orders(buildRound({ ...options, reviewStates: {} }))).toEqual([]);
  });

  it('the drill can ask one point only, for as long as wanted', () => {
    const quiz = generateQuiz({ words: STARTER_WORDS, reviewStates: {}, sessionLength: 5, direction: 'both', forceType: 'order', point: 'hai' });
    expect(quiz.map((q) => q.orderSentence!.grammar!.tag)).toEqual(Array(5).fill('hai'));
    expect(new Set(quiz.map((q) => q.id)).size).toBe(5);
  });

  it('"Practise these" adds one for each of the weakest points, in a round of 10 at most', () => {
    const answered = (n: number) => ({ seenSentences: Object.fromEntries(Array.from({ length: n }, (_, i) => [`s${i}`, 1])) });
    const missed = STARTER_WORDS.slice(0, 12).map((w) => state(w.id, { intervalDays: 1, lapses: 1 }));
    const reviewStates = statesOf(
      ...missed,
      known('basic', { ...answered(2), intervalDays: 0 }),
      known('hai', { ...answered(9), intervalDays: 7 }),
      known('modal', answered(3)),
      known('tense', { ...answered(3), intervalDays: 1 }),
      known('serial', { ...answered(3), intervalDays: 0 }),
      known('linking', { ...answered(3), intervalDays: 0, lapses: 4 })
    );
    const weakest: GrammarTag[] = ['linking', 'serial', 'tense'];
    expect(weakestPoints(reviewStates, now).map((p) => p.point)).toEqual(weakest);
    const round = buildWorkOnRound({ ...options, reviewStates }, {});
    expect(round).toHaveLength(10);
    expect(orders(round).map((q) => q.orderSentence!.grammar!.tag).sort()).toEqual([...weakest].sort());
  });
});
