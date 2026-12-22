import { beforeEach, describe, expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { useDailyStore } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { todayKey } from './date-utils';
import { isSetFinished, openDailySet } from './use-daily-set';

const session = () => useDailyStore.getState().session!;

beforeEach(() => {
  useProgressStore.getState().resetProgress();
  useDailyStore.getState().clear();
});

describe('openDailySet', () => {
  it('starts a set of 20 for today, without locked exam words', () => {
    openDailySet(STARTER_WORDS, false);
    expect(session()).toMatchObject({ date: todayKey(), total: 20, answered: 0 });
    const asked = session().queue.flatMap((q) => q.pairs ?? [q.word]);
    expect(asked.filter((w) => w.categoryId === 'cutep')).toEqual([]);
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

describe('isSetFinished', () => {
  it("goes by today's log, so another device or day counts correctly", () => {
    expect(isSetFinished()).toBe(false);
    useProgressStore.getState().recordDailyQuiz('2020-01-01', 18, 20);
    expect(isSetFinished()).toBe(false);
    useProgressStore.getState().recordDailyQuiz(todayKey(), 18, 20);
    expect(isSetFinished()).toBe(true);
  });
});
