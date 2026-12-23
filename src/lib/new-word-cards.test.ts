import { beforeEach, describe, expect, it } from 'vitest';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { Word } from '../types/word';
import { STARTER_WORDS } from '../data/starter-words';
import { useDailyStore } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';
import { generateDailyQuiz } from './daily-quiz';
import { todayKey } from './date-utils';
import { isExamWord } from './learner-level';
import { addCards, isCard, passCards, replaceQuestion } from './new-word-cards';
import { baseId, buildRound, isNewWord, skipType, spareQuestion, type RoundOptions } from './practice-round';
import { createInitialReviewState } from './srs';
import { openDailySet } from './use-daily-set';

type States = Record<string, ReviewState>;
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const OPEN = STARTER_WORDS.filter((w) => !isExamWord(w));
const state = (id: string, intervalDays: number, dueAt: number): ReviewState => ({
  ...createInitialReviewState(id),
  intervalDays,
  dueAt,
  lastReviewedAt: dueAt - intervalDays * DAY,
});
/** Every third word learning, due and resting; the rest of the deck is new. */
const metStates = (count: number): States =>
  Object.fromEntries(
    OPEN.slice(0, count).map(({ id }, i) => [id, [state(id, 1, now + DAY / 2), state(id, 6, now - DAY), state(id, 6, now + DAY)][i % 3]])
  );
const options = (reviewStates: States, over: Partial<RoundOptions> = {}): RoundOptions => ({
  words: OPEN,
  reviewStates,
  level: 1,
  examUnlocked: false,
  direction: 'both',
  listening: true,
  typing: true,
  now,
  ...over,
});
const wordIds = (list: QuizQuestion[]) => list.flatMap((q) => q.pairs ?? [q.word]).map((w) => baseId(w.id));
const cardIds = (list: QuizQuestion[]) => list.filter(isCard).map((q) => q.word.id);
const asked = (list: QuizQuestion[]) => list.filter((q) => !isCard(q));

/** 'N' is a question about a new word and 'm' about one met before; a card shows as 'c', all with their number. */
const list = (kinds: string) =>
  [...kinds].map((kind, i) => ({ id: `${kind}${i}`, type: 'multiple-choice', word: { id: `${kind}${i}` } }) as QuizQuestion);
const isN = (w: Word) => w.id.startsWith('N');
const show = (questions: QuizQuestion[]) => questions.map((q) => (isCard(q) ? `c${q.word.id.slice(1)}` : q.id)).join(' ');

/** Each card is ahead of its word's question and not right before it; never three cards in a row. */
function expectSpread(questions: QuizQuestion[]) {
  questions.forEach((q, i) => {
    if (!isCard(q)) return;
    const at = questions.findIndex((other) => !isCard(other) && other.word.id === q.word.id);
    expect(at).toBeGreaterThan(i + 1);
    expect(questions.slice(i, i + 3).every(isCard)).toBe(false);
  });
}

describe('addCards', () => {
  it('puts a card three questions ahead of a new word, apart from other cards', () => {
    expect(show(addCards(list('mmmmmNm'), isN))).toBe('m0 m1 c5 m2 m3 m4 N5 m6');
    expect(show(addCards(list('NNmmmm'), isN))).toBe('c0 m2 c1 m3 m4 N0 N1 m5');
  });

  it('spreads them as well as it can in a short round', () => {
    expect(show(addCards(list('NNN'), isN))).toBe('c0 c1 N0 c2 N1 N2');
    expect(show(addCards(list('NmNN'), isN))).toBe('c0 m1 c2 N0 c3 N2 N3');
  });
});

describe('cards in a round and in the set', () => {
  it('introduce every new word once, up to 3 in a round and 4 in the set, never right before its question', () => {
    for (const met of [0, 2, 10, 60, 900]) {
      const states = metStates(met);
      for (let i = 0; i < 20; i++) {
        const round = buildRound(options(states));
        const set = generateDailyQuiz(OPEN, states, { now });
        for (const [questions, max] of [[round, 3], [set, 4]] as const) {
          const unmet = asked(questions).filter((q) => (q.pairs ?? [q.word]).some((w) => isNewWord(w, states)));
          expect(cardIds(questions).sort()).toEqual(unmet.map((q) => q.word.id).sort());
          expect(unmet.length).toBeLessThanOrEqual(max);
          expectSpread(questions);
        }
        if (met < 60) continue;
        expect(asked(round)).toHaveLength(10);
        expect(asked(set)).toHaveLength(20);
        expect(cardIds(set).length).toBeGreaterThanOrEqual(3);
      }
    }
  }, 30_000);

  it("introduce the learner's own words", () => {
    const mine = { id: 'custom-1', thai: 'กขค', romanization: 'kor', english: 'my own', categoryId: 'mine', custom: true } as Word;
    const words = [...OPEN, mine];
    // Few enough being learned that new words aren't held back.
    expect(cardIds(buildRound(options(metStates(20), { words })))).toContain('custom-1');
    expect(cardIds(generateDailyQuiz(words, metStates(60), { now }))).toContain('custom-1');
  });

  it("don't introduce a word met only by ear", () => {
    const words = OPEN.slice(0, 1);
    const id = `listen:${words[0].id}`;
    expect(buildRound(options({ [id]: state(id, 6, now - 1) }, { words })).map((q) => q.type)).toEqual(['listening']);
  });

  it("stay apart from their questions after Can't listen now and Can't type now", () => {
    for (const met of [6, 60, 900]) {
      const states = metStates(met);
      for (let i = 0; i < 40; i++) {
        let left = { questions: buildRound(options(states)), total: 0 };
        left.total = asked(left.questions).length;
        for (const type of ['listening', 'typed'] as const) {
          const at = left.questions.findIndex((q) => q.type === type);
          if (at < 0) continue;
          const before = left.questions.slice(0, at);
          left = skipType(type, left.questions, at, left.total);
          expect(left.questions.slice(0, at)).toEqual(before);
          expect(left.total).toBe(asked(left.questions).length);
          expectSpread(left.questions.slice(at));
        }
      }
    }
  }, 30_000);
});

describe('"I know this"', () => {
  it('swaps the question for one about another word met before', () => {
    const states = metStates(60);
    for (let i = 0; i < 20; i++) {
      const round = buildRound(options(states));
      const at = round.findIndex(isCard);
      const { id } = round[at].word;
      const known = { ...states, [id]: state(id, 2, now + 2 * DAY) };
      const spare = spareQuestion(options(known), round.map((q) => q.word.id))!;
      expect(isNewWord(spare.word, known)).toBe(false);
      expect(wordIds(round)).not.toContain(baseId(spare.word.id));
      const left = replaceQuestion(round, at + 1, 10, id, spare);
      expect(left.total).toBe(10);
      expect(asked(left.questions).map((q) => q.word.id)).not.toContain(id);
      expect(asked(left.questions)).toContain(spare);
      expect(left.questions.slice(0, at + 1)).toEqual(round.slice(0, at + 1));
    }
  });

  it('makes the round shorter when there is nothing else to ask, and leaves retries at the end', () => {
    expect(spareQuestion(options({}, { words: OPEN.slice(0, 5) }), [])).toBeUndefined();
    const round = [...addCards(list('mNNm'), isN), { ...list('m')[0], id: 'retry' }];
    expect(show(round)).toBe('c1 m0 c2 m3 N1 N2 retry');
    const left = replaceQuestion(round, 1, 4, 'N1');
    expect([show(left.questions), left.total]).toEqual(['c1 c2 m0 m3 N2 retry', 3]);
  });
});

it('passCards drops the cards of words met since, not their questions', () => {
  const round = addCards(list('mmmNN'), isN);
  expect(show(passCards(round, { N3: createInitialReviewState('N3') }))).toBe('m0 c4 m1 m2 N3 N4');
  expect(show(passCards(round, {}, 'N4'))).toBe('c3 m0 m1 m2 N3 N4');
});

describe("today's set with cards", () => {
  const session = () => useDailyStore.getState().session!;

  beforeEach(() => {
    useProgressStore.getState().resetProgress();
    useSettingsStore.getState().resetSettings();
    useDailyStore.getState().clear();
    useProgressStore.setState({ reviewStates: metStates(60) });
    openDailySet(OPEN, false);
  });
  /** Answers questions until a card is next. */
  const toCard = () => {
    while (!isCard(session().queue[0])) useDailyStore.getState().answer(true, []);
    return session().queue[0].word.id;
  };

  it("doesn't count them, and keeps the place when the set is left", async () => {
    expect(session().total).toBe(20);
    const id = toCard();
    const { answered } = session();
    const before = structuredClone(session());
    await useDailyStore.persist.rehydrate();
    openDailySet(OPEN, false);
    expect(session()).toEqual(before);
    useDailyStore.getState().passCards(id);
    expect(session()).toMatchObject({ total: 20, answered });
    expect(session().queue).toEqual(before.queue.slice(1));
    expect(useProgressStore.getState().reviewStates).not.toHaveProperty(id);

    while (session().queue.length) useDailyStore.getState().answer(true, []);
  });

  it('swaps or drops the question of a word marked known', () => {
    const id = toCard();
    const { answered, queue } = session();
    const spare = { ...queue[1], id: 'spare', word: OPEN[0] };
    useDailyStore.getState().replaceKnown(id, spare);
    expect(session()).toMatchObject({ total: 20, answered });
    expect(session().queue.filter((q) => q.word.id === id)).toEqual([]);
    expect(session().queue).toContainEqual(spare);

    useDailyStore.getState().replaceKnown(toCard());
    expect(session().total).toBe(19);
  });

  it("doesn't introduce a word that was met elsewhere while the set was left", () => {
    const id = toCard();
    useProgressStore.getState().recordAnswer(id, 4, true, { countActivity: false, markedKnown: true });
    openDailySet(OPEN, false);
    expect(cardIds(session().queue)).not.toContain(id);
    expect(session().queue.some((q) => q.word.id === id)).toBe(true);
  });

  it('is saved under the same date and version as before', () => {
    expect(JSON.parse(localStorage.getItem('thai-quiz-daily')!)).toMatchObject({ version: 1, state: { session: { date: todayKey() } } });
  });
});
