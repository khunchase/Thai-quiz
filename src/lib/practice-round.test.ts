import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { STARTER_WORDS } from '../data/starter-words';
import { ORDER_SENTENCES } from '../data/word-order';
import { EVERYDAY_WORDS } from '../data/word-tiers';
import { isExamWord, levelOf } from './learner-level';
import { generateDailyQuiz } from './daily-quiz';
import { isCard } from './new-word-cards';
import { scoreId } from './grammar-points';
import { askedIds, baseId, buildRound as buildWithCards, practiceCounts, recentWordIds, skipType, type RoundOptions } from './practice-round';
import { sentenceKey } from './seen-sentences';
import { createInitialReviewState, scheduleNextReview } from './srs';
import { typeableIds } from './word-questions';

type States = Record<string, ReviewState>;

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const now = Date.now();

function state(wordId: string, intervalDays: number, dueAt: number): ReviewState {
  const lastReviewedAt = dueAt - intervalDays * DAY;
  return { wordId, easeFactor: 2.5, intervalDays, repetitions: 1, dueAt, lastReviewedAt, lapses: 0 };
}
const learning = (id: string) => state(id, 1, now + DAY / 2);
const due = (id: string) => state(id, 6, now - MINUTE);
const faded = (id: string) => state(id, 6, now - 60 * DAY);
/** Known and answered an hour ago, so another right answer today doesn't take it to 100%. */
const resting = (id: string) => state(id, 6, now + 6 * DAY - 60 * MINUTE);
const learned = (id: string) => state(id, 7, now + 3 * DAY);
const statesOf = (make: (id: string) => ReviewState, ids: string[]): States =>
  Object.fromEntries(ids.map((id) => [id, make(id)]));

const idsAt = (level: number) => STARTER_WORDS.filter((w) => w.level === level && !isExamWord(w)).map((w) => w.id);
/** Level-1 words without a sentence question, so the counts below are exact. */
const L1 = idsAt(1).filter((id) => !CONNECTOR_INFO[id] && !ORDER_SENTENCES[id]);
/** Level-1 words that can be typed; none of them has a sentence question. */
const TYPEABLE = L1.filter((id) => typeableIds(STARTER_WORDS.filter((w) => !isExamWord(w))).has(id));
const CONNECTORS = Object.keys(CONNECTOR_INFO);
/** All a level-1 round can ask: the same picks as the full deck, but faster over many rounds. */
const ASKABLE = STARTER_WORDS.filter((w) => L1.includes(w.id) || CONNECTOR_INFO[w.id] || ORDER_SENTENCES[w.id]);
const EXAM = STARTER_WORDS.filter(isExamWord).map((w) => w.id);

function options(reviewStates: States, over: Partial<RoundOptions> = {}): RoundOptions {
  return {
    words: STARTER_WORDS,
    reviewStates,
    level: 1,
    examUnlocked: false,
    direction: 'both',
    listening: false,
    typing: false,
    now,
    ...over,
  };
}
/** The round's questions; new-word-cards.test.ts is about the cards. */
const buildRound = (opts: RoundOptions) => buildWithCards(opts).filter((q) => !isCard(q));
/** Builds 30 rounds, since the picks are random, and checks each. */
function eachRound(opts: RoundOptions, check: (round: QuizQuestion[]) => void) {
  for (let i = 0; i < 30; i++) check(buildRound(opts));
}
const isSentence = (q: QuizQuestion) => q.type === 'connector' || q.type === 'order';
const ofType = (round: QuizQuestion[], type: QuizQuestion['type']) => round.filter((q) => q.type === type);
const choices = (round: QuizQuestion[]) => ofType(round, 'multiple-choice');
/** How many multiple-choice questions ask a word with one of these states (or none, for a new word). */
function mix(round: QuizQuestion[], states: States) {
  const count = (fits: (s: ReviewState | undefined) => boolean) =>
    choices(round).filter((q) => fits(states[q.word.id])).length;
  return {
    sentences: round.filter(isSentence).length,
    learning: count((s) => s?.intervalDays === 1),
    due: count((s) => s?.intervalDays === 6),
    fresh: count((s) => !s),
  };
}
function answerRight(states: States, round: QuizQuestion[], at: number): States {
  const next = { ...states };
  for (const id of round.map(scoreId)) {
    next[id] = scheduleNextReview(next[id] ?? createInitialReviewState(id, at), 4, at);
  }
  return next;
}

describe('buildRound', () => {
  it('first ever round: only 3 questions, a sentence and two level-1 words, as every word is new', () => {
    eachRound(options({}, { listening: true }), (round) => {
      expect(round).toHaveLength(3);
      expect(round.filter(isSentence)).toHaveLength(1);
      expect(choices(round).map((q) => levelOf(q.word))).toEqual([1, 1]);
    });
  });

  it('has a connector and an order sentence, in the middle and at the end', () => {
    const states = { ...statesOf(learning, [...L1.slice(0, 12), ...CONNECTORS]), ...statesOf(resting, Object.keys(ORDER_SENTENCES)) };
    eachRound(options(states), (round) => {
      expect(round).toHaveLength(10);
      expect(ofType(round, 'connector')).toHaveLength(1);
      expect(ofType(round, 'order')).toHaveLength(1);
      expect(round.map(isSentence).flatMap((s, i) => (s ? [i + 1] : []))).toEqual([5, 10]);
      expect(new Set(round.map((q) => q.id)).size).toBe(10);
    });
  });

  it('mixes learning, due and new within their caps', () => {
    const states = { ...statesOf(learning, L1.slice(0, 6)), ...statesOf(due, L1.slice(6, 12)) };
    eachRound(options(states), (round) => {
      expect(mix(round, states)).toEqual({ sentences: 1, learning: 4, due: 3, fresh: 2 });
    });
  });

  it('pauses new words at 15 being learned', () => {
    const withLearning = (n: number) => ({
      ...statesOf(learning, L1.slice(0, n)),
      ...statesOf(due, L1.slice(n, n + 6)),
    });
    const fourteen = withLearning(14);
    eachRound(options(fourteen), (round) => expect(mix(round, fourteen).fresh).toBe(2));
    const fifteen = withLearning(15);
    eachRound(options(fifteen), (round) => {
      expect(round).toHaveLength(10);
      expect(mix(round, fifteen).fresh).toBe(0);
    });
  });

  it('does not count connectors toward the 15', () => {
    const states = statesOf(learning, CONNECTORS.slice(0, 20));
    eachRound(options(states), (round) => expect(mix(round, states).fresh).toBe(3));
  });

  it('pauses new words while 30 are due', () => {
    const forty = statesOf(due, L1.slice(0, 40));
    eachRound(options(forty), (round) => {
      expect(round).toHaveLength(10);
      expect(mix(round, forty).fresh).toBe(0);
    });
    const twentyNine = statesOf(due, L1.slice(0, 29));
    eachRound(options(twentyNine), (round) => expect(mix(round, twentyNine).fresh).toBe(2));
  });

  it('still brings one new word a round while they are slowed down, from the next level once this one has none', () => {
    // Every connector was met, so none of them is the new one.
    const met = statesOf(resting, [...CONNECTORS, ...Object.keys(ORDER_SENTENCES)]);
    const backlog = { ...met, ...statesOf(due, L1.slice(0, 40)), ...statesOf(learning, L1.slice(40, 60)) };
    eachRound(options(backlog), (round) => {
      expect(round).toHaveLength(10);
      expect(mix(round, backlog).fresh).toBe(1);
    });
    const levelMet = { ...met, ...statesOf(due, idsAt(1)) };
    eachRound(options(levelMet), (round) => {
      const fresh = choices(round).filter((q) => !levelMet[q.word.id]);
      expect(fresh.map((q) => levelOf(q.word))).toEqual([2]);
    });
  });

  it('keeps a place for a word met in the last days while many are due', () => {
    const justMet = (id: string): ReviewState => ({ ...state(id, 1, now - 2 * 60 * MINUTE), repetitions: 1 });
    const met = statesOf(resting, [...CONNECTORS, ...Object.keys(ORDER_SENTENCES)]);
    const states = { ...met, ...statesOf(faded, L1.slice(0, 40)), ...statesOf(due, L1.slice(40, 80)), ...statesOf(justMet, L1.slice(80, 90)) };
    for (const typing of [true, false]) {
      eachRound(options(states, { typing, listening: true }), (round) => {
        expect(round.filter((q) => L1.slice(80, 90).includes(q.word.id) && (q.type === 'multiple-choice' || q.type === 'context'))).toHaveLength(1);
      });
    }
  });

  it('asks the weakest of all the words due while many are, also those faded below 50%', () => {
    const met = statesOf(resting, [...CONNECTORS, ...Object.keys(ORDER_SENTENCES)]);
    const states = { ...met, ...statesOf(due, L1.slice(0, 60)), ...statesOf(faded, L1.slice(60, 70)) };
    eachRound(options(states, { typing: true, listening: true }), (round) => {
      const onSight = round.filter((q) => (q.type === 'multiple-choice' || q.type === 'context') && states[q.word.id]);
      expect(onSight.length).toBeGreaterThan(0);
      for (const q of onSight) expect(L1.slice(60, 70)).toContain(q.word.id);
    });
  });

  it("never swaps the round's new word for a reply", () => {
    // No connector was met, so the one asked is the new word.
    const states = statesOf(due, L1.slice(0, 60));
    eachRound(options(states), (round) => {
      expect(round.filter((q) => !states[q.word.id] && q.type !== 'reply' && q.type !== 'order')).toHaveLength(1);
    });
  });

  it('asks the least learned of the words due first', () => {
    // Overdue for longer, so it has faded more, but still known.
    const weak = (id: string) => state(id, 6, now - 10 * DAY);
    const states = { ...statesOf(due, L1.slice(0, 60)), ...statesOf(weak, L1.slice(60, 63)) };
    eachRound(options(states), (round) => {
      expect(choices(round).map((q) => q.word.id)).toEqual(expect.arrayContaining(L1.slice(60, 63)));
    });
  });

  it("introduces the learner's own lower-level words first", () => {
    const mine: Word = {
      id: 'custom-1',
      thai: 'กขค',
      romanization: 'kor',
      english: 'my own word',
      categoryId: 'my-category',
      custom: true,
    };
    eachRound(options({}, { words: [...STARTER_WORDS, mine], level: 2 }), (round) => {
      expect(choices(round).map((q) => q.word.id)).toContain('custom-1');
    });
  });

  it('introduces everyday words before the rest of the level', () => {
    const firstNew = idsAt(3).filter((id) => EVERYDAY_WORDS.has(id));
    expect(firstNew.length).toBeGreaterThan(10);
    eachRound(options({}, { words: STARTER_WORDS, level: 3 }), (round) => {
      for (const q of choices(round)) expect(EVERYDAY_WORDS.has(q.word.id)).toBe(true);
    });
  });

  it('asks a due listening word that was never answered on sight', () => {
    const id = `listen:${idsAt(4)[0]}`;
    eachRound(options({ [id]: due(id) }, { listening: true }), (round) => {
      expect(ofType(round, 'listening').map((q) => q.word.id)).toEqual([id]);
    });
  });

  it('comes back from a long break with full rounds', () => {
    eachRound(options(statesOf(faded, L1.slice(0, 200))), (round) => {
      expect(round).toHaveLength(10);
      expect(round.filter(isSentence).length).toBeGreaterThan(0);
    });
  });

  it('never asks the same word twice in a round, by ear or by sight', () => {
    // Few enough words that every list offers the same ones.
    const ids = [...L1.slice(0, 5), ...CONNECTORS.slice(0, 5)];
    const words = STARTER_WORDS.filter((w) => ids.includes(w.id));
    const states = { ...statesOf(learning, ids), ...statesOf(due, ids.map((id) => `listen:${id}`)) };
    eachRound(options(states, { words, listening: true }), (round) => {
      expect(round).toHaveLength(10);
      expect(new Set(round.map((q) => baseId(q.word.id))).size).toBe(round.length);
      expect(new Set(round.map((q) => q.id)).size).toBe(round.length);
    });
  });

  it('keeps locked exam words out as answers to every question', () => {
    // One word per category, so wrong answers have to come from other categories, where exam words are.
    const oneEach = [...new Map(STARTER_WORDS.filter((w) => w.level === 1).map((w) => [w.categoryId, w])).values()];
    const exam = STARTER_WORDS.filter(isExamWord);
    const words = [...oneEach, ...exam, ...STARTER_WORDS.filter((w) => CONNECTOR_INFO[w.id])];
    // Still being learned: known words are hardly ever wrong answers, which would hide a leak.
    const states = statesOf(learning, [...oneEach.map((w) => w.id), ...EXAM, ...EXAM.map((id) => `listen:${id}`)]);
    const examWordsIn = (round: QuizQuestion[]) =>
      round.flatMap((q) => [q.word, ...(q.options ?? []).map((o) => o.word)]).filter(isExamWord);

    eachRound(options(states, { words, listening: true }), (round) => {
      expect(round.length).toBe(10);
      expect(examWordsIn(round)).toEqual([]);
    });
    eachRound(options(states, { words, listening: true, examUnlocked: true }), (round) => {
      expect(examWordsIn(round).length).toBeGreaterThan(0);
    });
  });

  it('uses at most 2 listening questions before backfill, all for words already seen', () => {
    const seen = { ...statesOf(learning, L1.slice(0, 6)), ...statesOf(due, L1.slice(6, 12)) };
    eachRound(options(seen, { listening: true }), (round) => {
      const heard = ofType(round, 'listening');
      expect(heard).toHaveLength(2);
      for (const q of heard) expect(seen[baseId(q.word.id)]).toBeDefined();
      // Not due by ear, so they take the place of two words being learned.
      expect(mix(round, seen)).toMatchObject({ learning: 2, due: 3 });
    });

    const dueByEar = { ...seen, ...statesOf(due, L1.slice(12, 16).map((id) => `listen:${id}`)) };
    eachRound(options(dueByEar, { listening: true }), (round) => {
      const heard = ofType(round, 'listening');
      expect(heard).toHaveLength(2);
      for (const q of heard) expect(dueByEar[q.word.id]).toBeDefined();
      // Due by ear, so they take the place of two reviews.
      expect(mix(round, dueByEar)).toMatchObject({ learning: 4, due: 1 });
    });
  });

  it("doesn't bring back words just asked by ear while others haven't been heard yet", () => {
    const heard = L1.slice(0, 2).map((id) => `listen:${id}`);
    const states = { ...statesOf(resting, L1.slice(0, 12)), ...statesOf(learning, heard) };
    eachRound(options(states, { listening: true, previousWordIds: heard }), (round) => {
      const ids = ofType(round, 'listening').map((q) => q.word.id);
      expect(ids).toHaveLength(2);
      expect(ids.filter((id) => heard.includes(id))).toEqual([]);
    });
  });

  it('asks no listening question when listening is off', () => {
    const ids = L1.slice(0, 12);
    const states = { ...statesOf(learning, ids), ...statesOf(due, ids.map((id) => `listen:${id}`)) };
    eachRound(options(states), (round) => {
      expect(round).toHaveLength(10);
      expect(ofType(round, 'listening')).toEqual([]);
    });
  });

  it('has 2 typed questions, for words known on sight, the ones due for typing first', () => {
    const [knownIds, learningIds, dueIds] = [TYPEABLE.slice(0, 6), TYPEABLE.slice(6, 12), TYPEABLE.slice(12, 18)];
    const states = { ...statesOf(resting, knownIds), ...statesOf(learning, learningIds), ...statesOf(due, dueIds) };
    const typedIds = (reviewStates: States) =>
      ofType(buildRound(options(reviewStates, { typing: true })), 'typed').map((q) => q.word.id);
    // Being learned by typing: a miss, so it comes before words never typed. Not known on sight: isn't typed at all.
    const missed = `type:${knownIds[0]}`;
    const [dueTyping, unknown] = [knownIds[1], learningIds[0]].map((id) => `type:${id}`);
    for (let i = 0; i < 30; i++) {
      const ids = typedIds(states);
      expect(ids).toHaveLength(2);
      expect(knownIds.map((id) => `type:${id}`)).toEqual(expect.arrayContaining(ids));
      const first = typedIds({ ...states, [missed]: learning(missed), ...statesOf(due, [dueTyping, unknown]) });
      expect(first.sort()).toEqual([missed, dueTyping].sort());
    }
    expect(ofType(buildRound(options(states)), 'typed')).toEqual([]);
  });

  it('keeps room for 2 new words and a review beside typed and listening questions, and for reviews when many are due', () => {
    const round = (dueCount: number) => {
      const states = {
        ...statesOf(learning, L1.slice(0, 14)),
        ...statesOf(due, L1.slice(14, 14 + dueCount)),
        ...statesOf(resting, TYPEABLE.filter((id) => !L1.slice(0, 14 + dueCount).includes(id)).slice(0, 20)),
      };
      const questions = buildRound(options(states, { listening: true, typing: true }));
      expect(questions).toHaveLength(10);
      expect(ofType(questions, 'typed')).toHaveLength(2);
      expect(ofType(questions, 'listening')).toHaveLength(2);
      const { fresh } = mix(questions, states);
      const onSight = questions.filter((q) => ['multiple-choice', 'context'].includes(q.type));
      return { fresh, due: onSight.filter((q) => states[q.word.id]?.dueAt < now).length };
    };
    for (let i = 0; i < 30; i++) {
      expect(round(10)).toEqual({ fresh: 2, due: 1 });
      expect(round(40)).toEqual({ fresh: 0, due: 5 });
    }
  });

  it('rotates connectors', () => {
    for (let run = 0; run < 30; run++) {
      // Enough sentence words met before that the round's one new one isn't all there is to ask.
      let states = statesOf(resting, [...CONNECTORS.slice(0, 8), ...Object.keys(ORDER_SENTENCES).slice(0, 120)]);
      let previousWordIds: string[] = [];
      const asked = new Set<string>();
      for (let i = 0; i < 12; i++) {
        const at = now + i * 5 * MINUTE;
        const round = buildRound(options(states, { words: ASKABLE, previousWordIds, now: at }));
        for (const { word } of round.filter(isSentence)) {
          expect(previousWordIds).not.toContain(word.id);
          if (CONNECTOR_INFO[word.id]) asked.add(word.id);
        }
        states = answerRight(states, round, at);
        previousWordIds = askedIds(round);
      }
      expect(asked.size).toBeGreaterThanOrEqual(5);
    }
  });

  it('spreads known connectors evenly', () => {
    for (let run = 0; run < 30; run++) {
      // Plenty of words being learned, so sentences don't have to fill the round.
      const met = { ...statesOf(learning, L1), ...statesOf(learned, CONNECTORS.slice(8)) };
      let states: States = { ...met, ...statesOf(resting, CONNECTORS.slice(0, 8)) };
      let previousWordIds: string[] = [];
      const asked: string[] = [];
      for (let i = 0; i < 4; i++) {
        const at = now + i * 5 * MINUTE;
        const round = buildRound(options(states, { words: ASKABLE, previousWordIds, now: at }));
        asked.push(...ofType(round, 'connector').map((q) => q.word.id));
        states = answerRight(states, round, at);
        previousWordIds = askedIds(round);
      }
      expect(asked).toHaveLength(4);
      expect(new Set(asked).size).toBe(4);
    }
  });

  it('does not open a round with the word that closed the last one', () => {
    // Only three words to ask, so without the rule it would open a third of the rounds.
    const [a, b, c] = L1;
    const words = STARTER_WORDS.filter((w) => [a, b, c].includes(w.id));
    for (const last of [a, `listen:${a}`]) {
      eachRound(options(statesOf(learning, [a, b, c]), { words, previousWordIds: [b, c, last] }), (round) => {
        expect(round).toHaveLength(3);
        expect(round[0].word.id).not.toBe(a);
      });
    }
  });

  it('when every word is a recent one, asks the ones answered longest ago', () => {
    const ids = L1.slice(0, 20);
    const words = STARTER_WORDS.filter((w) => ids.includes(w.id));
    eachRound(options(statesOf(learning, ids), { words, previousWordIds: ids }), (round) => {
      expect(new Set(round.map((q) => q.word.id))).toEqual(new Set(ids.slice(0, 10)));
    });
  });

  it('fills the round with sentences, half of each type, once every word is learned', () => {
    eachRound(options(statesOf(learned, STARTER_WORDS.map((w) => w.id))), (round) => {
      expect(round).toHaveLength(10);
      expect(ofType(round, 'connector')).toHaveLength(5);
      expect(ofType(round, 'order')).toHaveLength(5);
    });
  });

  it('asks fully learned sentence words last, the ones with a sentence not seen yet first', () => {
    const [allSeen, known] = CONNECTORS;
    const seenSentences = Object.fromEntries(CONNECTOR_INFO[allSeen].sentences.map((s) => [sentenceKey(s), 1]));
    const states = { ...statesOf(learned, CONNECTORS), [allSeen]: { ...learned(allSeen), seenSentences } };
    const words = STARTER_WORDS.filter((w) => CONNECTOR_INFO[w.id]);
    const connectors = (reviewStates: States) =>
      ofType(buildRound(options(reviewStates, { words })), 'connector').map((q) => q.word.id);
    for (let i = 0; i < 30; i++) {
      const asked = connectors(states);
      expect(asked.length).toBeGreaterThan(0);
      expect(asked).not.toContain(allSeen);
      expect(connectors({ ...states, [known]: resting(known) })).toContain(known);
    }
  });

  it('goes on with sentences when every word is fully learned, and returns [] when there are none', () => {
    const states = statesOf(learned, STARTER_WORDS.map((w) => w.id));
    eachRound(options(states, { level: 5 }), (round) => {
      const replies = ofType(round, 'reply').length;
      expect(replies).toBeLessThanOrEqual(1);
      expect(ofType(round, 'connector').length + ofType(round, 'order').length).toBe(10 - replies);
    });
    const words = STARTER_WORDS.filter((w) => L1.includes(w.id));
    eachRound(options(states, { words }), (round) => expect(round).toEqual([]));
    eachRound(options(states, { words, listening: true }), (round) => {
      expect(round.map((q) => q.type)).toEqual(['listening', 'listening']);
    });
  });
});

describe('skipType', () => {
  const queue = (types: string) =>
    [...types].map((t, i) => ({ id: `${t}${i}`, type: t === 'L' ? 'listening' : 'multiple-choice' }) as QuizQuestion);
  const skip = (types: string, index: number, total: number) => {
    const left = skipType('listening', queue(types), index, total);
    return { ids: left.questions.map((q) => q.id), total: left.total };
  };

  it('drops the listening questions ahead, retries too, and keeps count of the first tries', () => {
    // Five first tries, then a listening retry and a word retry.
    expect(skip('LwLwLLw', 2, 5)).toEqual({ ids: ['L0', 'w1', 'w3', 'w6'], total: 3 });
    // Pressed on a retry: every first try has been answered already.
    expect(skip('LwLLw', 3, 3)).toEqual({ ids: ['L0', 'w1', 'L2', 'w4'], total: 3 });
    expect(skip('wLL', 2, 2)).toEqual({ ids: ['w0', 'L1'], total: 2 });
  });
});

describe('practiceCounts', () => {
  it("counts the next round's questions and its new words", () => {
    expect(practiceCounts(options(statesOf(faded, L1.slice(0, 100))))).toEqual({ questions: 10, fresh: 1 });
    const mixed = { ...statesOf(learning, L1.slice(0, 6)), ...statesOf(due, L1.slice(6, 12)) };
    expect(practiceCounts(options(mixed))).toEqual({ questions: 10, fresh: 3 });
    expect(practiceCounts(options({}))).toEqual({ questions: 3, fresh: 3 });
    expect(practiceCounts(options({}, { words: [] }))).toEqual({ questions: 0, fresh: 0 });
  });
});

describe('recentWordIds', () => {
  const minutesAgo = (n: number) => now - n * MINUTE;
  const at = (id: string, lastReviewedAt: number | null) => ({ ...createInitialReviewState(id), lastReviewedAt });
  const wordsOf = (ids: string[]) => STARTER_WORDS.filter((w) => ids.includes(w.id));

  it('lists words and grammar points by when they were last answered, oldest first', () => {
    const [sight, ear, both, never, drilled, typed] = L1;
    const states: States = {
      [sight]: at(sight, minutesAgo(20)),
      [`listen:${ear}`]: at(`listen:${ear}`, minutesAgo(30)),
      [both]: at(both, minutesAgo(40)),
      [`listen:${both}`]: at(`listen:${both}`, minutesAgo(10)),
      [`type:${typed}`]: at(`type:${typed}`, minutesAgo(5)),
      [never]: at(never, null),
      // Continue doesn't ask tones, so a tone drill doesn't make a word recent.
      [`tone:${drilled}`]: at(`tone:${drilled}`, minutesAgo(1)),
      'grammar:hai': at('grammar:hai', minutesAgo(15)),
      deleted: at('deleted', minutesAgo(1)),
    };
    expect(recentWordIds(wordsOf([sight, ear, both, never, drilled, typed]), states)).toEqual([ear, sight, 'grammar:hai', both, typed]);
  });

  it("leaves out answers from more than 12 hours ago, so yesterday's words come up as usual", () => {
    const [earlier, yesterday] = L1;
    const states = { [earlier]: at(earlier, minutesAgo(11 * 60)), [yesterday]: at(yesterday, minutesAgo(13 * 60)) };
    expect(recentWordIds(wordsOf([earlier, yesterday]), states)).toEqual([earlier]);
  });

  it('stops at the 40 most recent, so a long day still puts only the latest words last', () => {
    const ids = L1.slice(0, 60);
    const states = Object.fromEntries(ids.map((id, i) => [id, at(id, minutesAgo(60 - i))]));
    expect(recentWordIds(wordsOf(ids), states)).toEqual(ids.slice(20));
  });

  it("keeps the first round after today's set off the set's words, match pairs and sentences included", () => {
    const level2 = idsAt(2);
    const states = {
      ...statesOf(resting, L1),
      ...statesOf(due, level2.slice(0, 25)),
      ...statesOf(learning, level2.slice(25, 50)),
      ...statesOf(learning, CONNECTORS),
      ...statesOf(learning, Object.keys(ORDER_SENTENCES)),
    };
    const before: States = Object.fromEntries(
      Object.entries(states).map(([id, s]) => [id, { ...s, lastReviewedAt: now - 2 * DAY }])
    );
    const open = STARTER_WORDS.filter((w) => !isExamWord(w));
    for (let i = 0; i < 10; i++) {
      const set = generateDailyQuiz(open, before, { now });
      expect(set.some((q) => q.pairs)).toBe(true);
      const asked = set.flatMap((q) => q.pairs?.map((w) => w.id) ?? [scoreId(q)]);
      const after = { ...before };
      // Every other answer is wrong, so the set leaves words that are still being learned.
      asked.forEach((id, n) => {
        after[id] = scheduleNextReview(after[id] ?? createInitialReviewState(id, now), n % 2 ? 1 : 4, now);
      });
      const previousWordIds = recentWordIds(STARTER_WORDS, after);
      const setIds = asked.map(baseId);
      expect(previousWordIds).toEqual(expect.arrayContaining(setIds));
      const round = buildRound(options(after, { level: 2, previousWordIds }));
      expect(round).toHaveLength(10);
      const notPoints = setIds.filter((id) => !id.startsWith('grammar:'));
      expect(round.filter((q) => notPoints.includes(baseId(q.word.id)))).toEqual([]);
      expect(askedIds(round)).not.toContain(previousWordIds.findLast((id) => id.startsWith('grammar:')));
    }
  });
});
