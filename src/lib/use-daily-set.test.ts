import { beforeEach, describe, expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { useDailyStore } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';
import type { QuizQuestion } from '../types/quiz';
import { todayKey } from './date-utils';
import { pauseQuestions, resumeQuestions } from './question-pause';
import { createInitialReviewState } from './srs';
import { isSetFinished, openDailySet } from './use-daily-set';

const session = () => useDailyStore.getState().session!;

beforeEach(() => {
  useProgressStore.getState().resetProgress();
  useDailyStore.getState().clear();
  useSettingsStore.getState().resetSettings();
});

describe('openDailySet', () => {
  it('starts a set of 20 for today, without locked exam words', () => {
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

describe("Can't type now", () => {
  const known = (id: string) => ({ ...createInitialReviewState(id), intervalDays: 6, dueAt: Date.now() + 86_400_000 });
  const typed = () => session().queue.filter((q) => q.type === 'typed');

  it('leaves typed questions out of a new set until the pause ends', () => {
    useProgressStore.setState({ reviewStates: Object.fromEntries(STARTER_WORDS.map((w) => [w.id, known(w.id)])) });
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

describe('isSetFinished', () => {
  it("goes by today's log, so another device or day counts correctly", () => {
    expect(isSetFinished()).toBe(false);
    useProgressStore.getState().recordDailyQuiz('2020-01-01', 18, 20);
    expect(isSetFinished()).toBe(false);
    useProgressStore.getState().recordDailyQuiz(todayKey(), 18, 20);
    expect(isSetFinished()).toBe(true);
  });
});
