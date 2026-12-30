import { beforeEach, describe, expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { clearDay, useDailyStore, usePopStore } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';
import type { QuizQuestion } from '../types/quiz';
import { todayKey } from './date-utils';
import { pauseQuestions, resumeQuestions } from './question-pause';
import { createInitialReviewState } from './srs';
import { dayStep, goOnToSet, isSetFinished, openDailySet, openDay } from './use-daily-set';

/** Known, and not due yet. */
const known = (id: string) => ({ ...createInitialReviewState(id), intervalDays: 6, dueAt: Date.now() + 86_400_000 });
const knowAll = () =>
  useProgressStore.setState({ reviewStates: Object.fromEntries(STARTER_WORDS.map((w) => [w.id, known(w.id)])) });
const session = () => useDailyStore.getState().session!;

beforeEach(() => {
  useProgressStore.getState().resetProgress();
  clearDay();
  useSettingsStore.getState().resetSettings();
});

describe('openDailySet', () => {
  it('starts a set of 20 for today, without locked exam words', () => {
    knowAll();
    openDailySet(STARTER_WORDS, false);
    expect(session()).toMatchObject({ date: todayKey(), total: 20, answered: 0 });
    const asked = session().queue.flatMap((q) => q.pairs ?? [q.word]);
    expect(asked.filter((w) => w.categoryId === 'cutep')).toEqual([]);
  });

  it('follows the direction and pinned level in Settings', () => {
    useSettingsStore.getState().updateSettings({ quizDirection: 'th-en', pinnedLevel: 3 });
    openDailySet(STARTER_WORDS, false);
    const choices = session().queue.filter((q) => q.type === 'multiple-choice');
    expect(choices.length).toBeGreaterThan(0);
    for (const q of choices) expect([q.direction, q.word.level]).toEqual(['th-en', 3]);
  });

  it('keeps locked exam words out when their level is pinned', () => {
    useSettingsStore.getState().updateSettings({ pinnedLevel: 4 });
    openDailySet(STARTER_WORDS, false);
    const asked = session().queue.flatMap((q) => q.pairs ?? [q.word]);
    expect(asked.some((w) => w.level === 4)).toBe(true);
    expect(asked.filter((w) => w.categoryId === 'cutep')).toEqual([]);
  });

  it('keeps the questions of a set left partway when Settings change', () => {
    openDailySet(STARTER_WORDS, false);
    useDailyStore.getState().answer(true, []);
    const before = session();
    useSettingsStore.getState().updateSettings({ quizDirection: 'en-th', pinnedLevel: 4 });
    openDailySet(STARTER_WORDS, false);
    expect(session()).toEqual(before);
  });

  it("carries on with today's set at the same question", () => {
    openDailySet(STARTER_WORDS, false);
    useDailyStore.getState().answer(true, []);
    const next = session().queue[0].id;
    openDailySet(STARTER_WORDS, false);
    expect(session().answered).toBe(1);
    expect(session().queue[0].id).toBe(next);
  });

  it("replaces a set left over from another day", () => {
    openDailySet(STARTER_WORDS, false);
    useDailyStore.setState({ session: { ...session(), date: '2020-01-01', answered: 7 } });
    openDailySet(STARTER_WORDS, false);
    expect(session()).toMatchObject({ date: todayKey(), answered: 0 });
  });
});

describe('a set saved before typing had its own score', () => {
  it("carries on with its typed questions counting for typing, not the word's own score", async () => {
    const [a, b] = STARTER_WORDS;
    const queue = [{ id: '1', type: 'typed', word: a }, { id: '2', type: 'context', word: b }, { id: '3', type: 'typed', word: b }];
    const saved = { date: todayKey(), total: 3, queue, answered: 1, correct: 1, missedWordIds: [b.id] };
    localStorage.setItem('thai-quiz-daily', JSON.stringify({ state: { session: saved }, version: 0 }));
    await useDailyStore.persist.rehydrate();
    openDailySet(STARTER_WORDS, false);
    expect(session()).toMatchObject({ ...saved, queue: [{ id: '1' }, { id: '2' }, { id: '3' }] });
    expect(session().queue.map((q) => q.word.id)).toEqual([`type:${a.id}`, b.id, `type:${b.id}`]);

    await useDailyStore.persist.rehydrate();
    expect(session().queue[0].word.id).toBe(`type:${a.id}`);

    localStorage.setItem('thai-quiz-daily', JSON.stringify({ state: { session: null }, version: 0 }));
    await useDailyStore.persist.rehydrate();
    expect(session()).toBeNull();
  });
});

describe("Can't type now", () => {
  const typed = () => session().queue.filter((q) => q.type === 'typed');

  it('leaves typed questions out of a new set until the pause ends', () => {
    knowAll();
    pauseQuestions('typed');
    openDailySet(STARTER_WORDS, false);
    expect(session().total).toBe(20);
    expect(typed()).toEqual([]);
    useDailyStore.getState().clear();
    resumeQuestions('typed');
    openDailySet(STARTER_WORDS, false);
    expect(typed()).toHaveLength(3);
  });

  it('shortens the set by the typed questions not answered yet, and by no retries', () => {
    const queue = ['typed', 'context', 'typed', 'match', 'typed'].map((type, i) => ({ id: `${i}`, type }) as QuizQuestion);
    // Two first tries are left: one of them typed. Of the three retries behind them, two are.
    useDailyStore.setState({ session: { date: todayKey(), total: 9, queue, answered: 7, correct: 4, missedWordIds: ['a'] } });
    useDailyStore.getState().skip('typed');
    expect(session()).toMatchObject({ total: 8, answered: 7, correct: 4, missedWordIds: ['a'] });
    expect(session().queue.map((q) => q.id)).toEqual(['1', '3']);
  });
});

describe('the order of the day', () => {
  const pop = () => usePopStore.getState().session!;
  /** Eight words typed wrong yesterday. */
  function makeMistakes() {
    knowAll();
    const typed = STARTER_WORDS.filter((w) => w.breakdown && w.breakdown.length > 1).slice(0, 8);
    const mistakes = typed.map((w, i) => ({ w: `type:${w.id}`, t: 'typed' as const, a: w.thai.slice(1), at: Date.now() - 864e5 + i }));
    const date = todayKey(new Date(Date.now() - 864e5));
    useProgressStore.setState({ dailyLog: { [date]: { date, reviewed: 8, correct: 0, mistakes } } });
  }
  const answerPop = (correct: (i: number) => boolean) => {
    for (let i = 0; pop().queue.length; i++) usePopStore.getState().answer(correct(i), correct(i) ? [] : [pop().queue[0].word.id]);
  };

  it('is the Pop quiz, then the set with what it missed, then rounds', () => {
    makeMistakes();
    openDay(STARTER_WORDS, false);
    expect(dayStep()).toBe('pop');
    const { total } = pop();
    expect(total).toBeGreaterThanOrEqual(5);
    const missed = pop().queue.slice(0, 3).map((q) => q.word.id);
    answerPop((i) => i >= 3);
    // Asked once each.
    expect(pop()).toMatchObject({ answered: total, correct: total - 3 });

    openDay(STARTER_WORDS, false);
    expect(dayStep()).toBe('set');
    expect(session().total).toBe(20);
    expect(session().queue.filter((q) => q.again).map((q) => q.word.id).sort()).toEqual(missed.sort());

    useProgressStore.getState().recordDailyQuiz(todayKey(), 18, 20);
    openDay(STARTER_WORDS, false);
    expect(dayStep()).toBe('rounds');
  });

  it('carries on with a Pop quiz left partway', () => {
    makeMistakes();
    openDay(STARTER_WORDS, false);
    usePopStore.getState().answer(true, []);
    const before = pop();
    openDay(STARTER_WORDS, false);
    expect(pop()).toEqual(before);
    expect(dayStep()).toBe('pop');
  });

  it('starts with the set when there are too few mistakes, or the set was begun', () => {
    openDay(STARTER_WORDS, false);
    expect(dayStep()).toBe('set');
    expect(usePopStore.getState().session).toBeNull();
    makeMistakes();
    openDay(STARTER_WORDS, false);
    expect(dayStep()).toBe('set');
    expect(usePopStore.getState().session).toBeNull();
  });

  /** A Pop quiz of another day that missed a question nothing else would ask. */
  function missBefore() {
    const word = STARTER_WORDS.filter((w) => !w.breakdown).at(-1)!;
    const question = { id: 'old', word, type: 'spelling', direction: 'en-th', spelling: { answer: word.thai, choices: [word.thai, 'x', 'y'] } } as QuizQuestion;
    usePopStore.setState({ session: { date: '2020-01-01', total: 5, queue: [], answered: 5, correct: 4, missedWordIds: [word.id], missed: [question] } });
  }
  const isOld = (q: QuizQuestion) => !!q.spelling?.choices.includes('x');

  it("brings the last one's misses into the next Pop quiz", () => {
    makeMistakes();
    missBefore();
    openDay(STARTER_WORDS, false);
    expect(pop()).toMatchObject({ date: todayKey(), answered: 0 });
    expect(pop().missed).toBeUndefined();
    expect(pop().queue.filter(isOld)).toHaveLength(1);
    expect(pop().queue.every((q) => !q.again)).toBe(true);
  });

  it("leaves another day's misses out of the set, unless that Pop quiz was finished just now, after midnight", () => {
    knowAll();
    missBefore();
    openDailySet(STARTER_WORDS, false);
    expect(session().queue.filter(isOld)).toEqual([]);

    useDailyStore.getState().clear();
    goOnToSet(STARTER_WORDS, false);
    expect(session().queue.filter(isOld)).toMatchObject([{ again: true }]);
    expect(pop().date).toBe(todayKey());
  });
});

describe('isSetFinished', () => {
  it("goes by today's log, so another device or day counts correctly", () => {
    expect(isSetFinished()).toBe(false);
    useProgressStore.getState().recordDailyQuiz('2020-01-01', 18, 20);
    expect(isSetFinished()).toBe(false);
    useProgressStore.getState().recordDailyQuiz(todayKey(), 18, 20);
    expect(isSetFinished()).toBe(true);
  });
});
