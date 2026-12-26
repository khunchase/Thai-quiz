import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { displayedStreak, useProgressStore } from './progress-store';
import { useSettingsStore } from './settings-store';
import { idToMark, useDeckStore } from './deck-store';
import { todayKey } from '../lib/date-utils';

const progress = () => useProgressStore.getState();
const settings = () => useSettingsStore.getState().settings;
const deck = () => useDeckStore.getState();
const today = () => progress().dailyLog[todayKey()];

beforeEach(() => {
  progress().resetProgress();
  useSettingsStore.getState().resetSettings();
  useDeckStore.setState({ customWords: [], customCategories: [] });
});

describe('practice time', () => {
  it('keeps practice time when another answer is recorded', () => {
    progress().addPracticeSeconds(120);
    progress().recordAnswer('w', 4, true);
    expect(today()).toMatchObject({ reviewed: 1, correct: 1, seconds: 120 });
  });

  it('adds time to a day that has no answers yet without touching the streak', () => {
    progress().addPracticeSeconds(30);
    progress().addPracticeSeconds(15);
    expect(today()).toMatchObject({ reviewed: 0, correct: 0, seconds: 45 });
    expect(progress().currentStreak).toBe(0);
  });

  it("keeps the score of today's set and the practice time side by side", () => {
    progress().addPracticeSeconds(60);
    progress().recordDailyQuiz(todayKey(), 18, 20);
    progress().addPracticeSeconds(5);
    progress().recordAnswer('w', 4, true);
    expect(today()).toMatchObject({ reviewed: 1, seconds: 65, dailyQuiz: { correct: 18, total: 20 } });
  });

  it('accepts an old entry with no seconds', () => {
    useProgressStore.setState({ dailyLog: { [todayKey()]: { date: todayKey(), reviewed: 3, correct: 2 } } });
    progress().addPracticeSeconds(10);
    expect(today()).toEqual({ date: todayKey(), reviewed: 3, correct: 2, seconds: 10 });
  });

  it('ignores zero and negative time', () => {
    progress().addPracticeSeconds(0);
    progress().addPracticeSeconds(-5);
    expect(today()).toBeUndefined();
  });
});

describe('first tries and mistakes', () => {
  it('counts first tries by type and saves the wrong ones, but not retries or swipes', () => {
    progress().recordAnswer('a', 4, true, { firstTry: { type: 'typed', answer: 'ก' } });
    progress().recordAnswer('b', 1, false, { firstTry: { type: 'typed', answer: 'ข' } });
    progress().recordAnswer('c', 0, false, { firstTry: { type: 'tone' } });
    progress().recordAnswer('b', 1, false);
    progress().recordAnswer('d', 0, false, { countActivity: false, markedKnown: false });
    expect(today()).toMatchObject({ reviewed: 4, correct: 1, firstTries: { typed: [2, 1], tone: [1, 0] } });
    expect(today().mistakes).toEqual([
      { w: 'b', t: 'typed', a: 'ข', at: expect.any(Number) },
      { w: 'c', t: 'tone', at: expect.any(Number) },
    ]);
  });

  it('keeps the latest 500 mistakes across days', () => {
    const old = { date: '2026-01-01', reviewed: 9, correct: 0 };
    const mistakes = (from: number, count: number) => Array.from({ length: count }, (_, i) => ({ w: 'w', t: 'typed' as const, at: from + i }));
    useProgressStore.setState({
      dailyLog: { '2026-01-01': { ...old, mistakes: mistakes(1, 1) }, '2026-01-02': { ...old, date: '2026-01-02', mistakes: mistakes(100, 499) } },
    });
    progress().recordAnswer('new', 1, false, { firstTry: { type: 'typed' } });
    expect(progress().dailyLog['2026-01-01']).toStrictEqual(old);
    expect(progress().dailyLog['2026-01-02'].mistakes).toHaveLength(499);
    expect(today().mistakes).toHaveLength(1);
  });
});

describe('streak', () => {
  const BANGKOK = 'Asia/Bangkok';
  const LONDON = 'Europe/London';
  const LA = 'America/Los_Angeles';

  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
  });

  /** Moves the phone to that zone and local time; returns the streak on screen there. */
  function at(zone: string, local: string): number {
    vi.stubEnv('TZ', zone);
    vi.setSystemTime(new Date(local));
    return displayedStreak(progress());
  }
  /** The streak on screen before and after an answer given there. */
  function practise(zone: string, local: string): [number, number] {
    const before = at(zone, local);
    progress().recordAnswer('w', 4, true);
    return [before, displayedStreak(progress())];
  }

  it('grows once a day at home and ends with a skipped day', () => {
    expect(practise(BANGKOK, '2026-12-01T23:50')).toEqual([0, 1]);
    expect(practise(BANGKOK, '2026-12-02T00:10')).toEqual([1, 2]);
    expect(practise(BANGKOK, '2026-12-02T20:00')).toEqual([2, 2]);
    expect(practise(BANGKOK, '2026-12-03T23:00')).toEqual([2, 3]);
    // Under 36 hours later, but nobody flew anywhere.
    expect(practise(BANGKOK, '2026-12-05T01:00')).toEqual([0, 1]);
    expect(progress().longestStreak).toBe(3);
  });

  it('goes on from Bangkok to London, on the same day and the next', () => {
    practise(BANGKOK, '2026-12-01T09:00');
    practise(BANGKOK, '2026-12-02T09:00');
    expect(practise(LONDON, '2026-12-02T20:00')).toEqual([2, 2]);
    expect(practise(LONDON, '2026-12-03T20:00')).toEqual([2, 3]);
  });

  it('goes on from Bangkok to London when the date goes back', () => {
    practise(BANGKOK, '2026-12-01T09:00');
    practise(BANGKOK, '2026-12-02T01:00');
    expect(practise(LONDON, '2026-12-01T21:00')).toEqual([2, 2]);
    expect(practise(LONDON, '2026-12-01T21:01')).toEqual([2, 2]);
    // This date was already counted in Bangkok.
    expect(practise(LONDON, '2026-12-02T20:00')).toEqual([2, 2]);
    expect(practise(LONDON, '2026-12-03T20:00')).toEqual([2, 3]);
  });

  it('goes on from London to Bangkok, though a date is missed in the air', () => {
    practise(LONDON, '2026-12-01T21:00');
    expect(practise(BANGKOK, '2026-12-03T08:00')).toEqual([1, 2]);
    expect(practise(BANGKOK, '2026-12-04T08:00')).toEqual([2, 3]);
  });

  it('goes on from LA to Bangkok, though a date is missed in the air', () => {
    practise(LA, '2026-12-01T20:00');
    expect(practise(BANGKOK, '2026-12-03T22:00')).toEqual([1, 2]);
  });

  it('ends from LA to Bangkok after 36 hours', () => {
    practise(LA, '2026-12-01T20:00');
    expect(at(BANGKOK, '2026-12-03T22:59')).toBe(1);
    expect(practise(BANGKOK, '2026-12-03T23:00')).toEqual([0, 1]);
  });

  it('goes on from Bangkok to LA, counting the repeated date once, and straight back', () => {
    practise(BANGKOK, '2026-12-01T10:00');
    practise(BANGKOK, '2026-12-02T10:00');
    expect(practise(LA, '2026-12-01T22:00')).toEqual([2, 2]);
    expect(practise(LA, '2026-12-01T22:01')).toEqual([2, 2]);
    expect(progress().lastActiveDate).toBe('2026-12-02');
    expect(practise(BANGKOK, '2026-12-04T00:30')).toEqual([2, 3]);
  });

  it('ends with a skipped day abroad', () => {
    practise(BANGKOK, '2026-12-01T10:00');
    practise(LA, '2026-12-01T23:00');
    practise(LA, '2026-12-02T23:00');
    expect(practise(LA, '2026-12-04T01:00')).toEqual([0, 1]);
  });

  it('does not take daylight saving for a flight', () => {
    // London's clocks go back on 25 October.
    practise(LONDON, '2026-10-24T23:00');
    expect(practise(LONDON, '2026-10-26T01:00')).toEqual([0, 1]);
  });

  it('goes by the calendar for data saved by the old version', () => {
    const old = { dailyLog: { '2026-12-01': { date: '2026-12-01', reviewed: 3, correct: 2 } }, currentStreak: 5, longestStreak: 7, lastActiveDate: '2026-12-01' };
    useProgressStore.setState(old);
    expect(practise(BANGKOK, '2026-12-02T10:00')).toEqual([5, 6]);
    useProgressStore.setState(old);
    expect(practise(LA, '2026-11-30T20:00')).toEqual([5, 5]);
    useProgressStore.setState(old);
    expect(practise(BANGKOK, '2026-12-03T10:00')).toEqual([0, 1]);
    expect(progress().longestStreak).toBe(7);
  });
});

describe('replacing an answer', () => {
  beforeEach(() => void vi.useFakeTimers({ now: new Date(2026, 11, 22, 12) }));
  afterEach(() => void vi.useRealTimers());

  const later = () => vi.advanceTimersByTime(5000);
  const saved = () => {
    const { reviewStates, dailyLog, xp, currentStreak, longestStreak, lastActiveDate } = progress();
    return structuredClone({ reviewStates, dailyLog, xp, currentStreak, longestStreak, lastActiveDate });
  };
  function history(reviewed: boolean) {
    vi.setSystemTime(new Date(2026, 11, 20, 12));
    progress().resetProgress();
    if (reviewed) progress().recordAnswer('w', 4, true, { sentence: 'old' });
    progress().recordAnswer('other', 1, false, { firstTry: { type: 'context', answer: 'w' } });
    vi.setSystemTime(new Date(2026, 11, 22, 12));
    progress().recordAnswer('other', 4, true, { firstTry: { type: 'context' } });
  }

  for (const reviewed of [true, false])
    for (const right of [true, false])
      for (const known of [true, false])
        it(`ends as if only the swipe was saved: ${reviewed ? 'known' : 'new'} word, ${right ? 'right' : 'wrong'}, to ${known ? 'known' : 'learn'}`, () => {
          const options = { sentence: 'asked', firstTry: { type: 'context' as const, answer: 'x' } };
          const swipe = { ...options, markedKnown: known };
          const inPassing = () => progress().recordAnswer('passed', 4, true, { countActivity: false, markedKnown: true });

          history(reviewed);
          later();
          inPassing();
          progress().addPracticeSeconds(30);
          later();
          progress().recordAnswer('w', known ? 4 : 0, right, swipe);
          const swipeOnly = saved();

          history(reviewed);
          const first = progress().recordAnswer('w', right ? 4 : 1, right, options);
          later();
          inPassing();
          progress().addPracticeSeconds(30);
          later();
          progress().recordAnswer('w', known ? 4 : 0, right, { ...swipe, replaces: first });
          const both = saved();

          // The mistake keeps the time of the answer, so a synced copy of it isn't taken for another one.
          const mistakes = both.dailyLog['2026-12-22'].mistakes;
          if (!right) expect(mistakes).toEqual([{ w: 'w', t: 'context', a: 'x', at: first.at }]);
          swipeOnly.dailyLog['2026-12-22'].mistakes = mistakes;
          expect(both).toEqual(swipeOnly);
        });

  it('counts several tries at one question once, with the last result', () => {
    // "Can't speak now" is no first try; then a wrong try, then a right one.
    let last = progress().recordAnswer('w', 0, false);
    last = progress().recordAnswer('w', 1, false, { firstTry: { type: 'speak', answer: 'low' }, replaces: last });
    expect(today()).toMatchObject({ reviewed: 1, correct: 0, firstTries: { speak: [1, 0] }, mistakes: [{ w: 'w', a: 'low' }] });
    progress().recordAnswer('w', 3, true, { firstTry: { type: 'speak', answer: 'low mid' }, replaces: last });
    expect(today()).toMatchObject({ reviewed: 1, correct: 1, firstTries: { speak: [1, 1] }, mistakes: [] });
    expect(progress()).toMatchObject({ xp: 6, reviewStates: { w: { repetitions: 1, lapses: 0, intervalDays: 1 } } });
  });
});

describe('My words', () => {
  it('files a new word under My words, creating that category once', () => {
    const a = deck().addWord({ thai: 'ก', romanization: 'k', english: 'a', level: 1 });
    deck().addWord({ thai: 'ข', romanization: 'kh', english: 'b', level: 1 });
    expect(a.categoryId).toBe('my-words');
    expect(deck().customCategories.filter((c) => c.id === 'my-words')).toHaveLength(1);
  });

  it("adds a glossary word once when it's marked, and leaves deck words alone", () => {
    const before = deck().customWords.length;
    const novel = { id: 'block:นิยาย', thai: 'นิยาย', romanization: 'ní yaai', pronunciation: 'ní yaai', english: 'novel', categoryId: '' };
    const id = idToMark(novel);
    expect(idToMark(novel)).toBe(id);
    expect(deck().customWords.slice(before)).toMatchObject([{ id, custom: true, romanization: 'ni yaai', pronunciation: 'ní yaai', english: 'novel' }]);
    expect(idToMark({ ...novel, id: 'some-deck-word' })).toBe('some-deck-word');
    deck().updateWord(id, { english: 'novel, story' });
    expect(deck().customWords.at(-1)?.pronunciation).toBe('ní yaai');
    deck().updateWord(id, { romanization: 'x' });
    expect(deck().customWords.at(-1)?.pronunciation).toBeUndefined();
  });

  it('still accepts an explicit category', () => {
    const w = deck().addWord({ thai: 'ก', romanization: 'k', english: 'a', categoryId: 'food' });
    expect(w.categoryId).toBe('food');
    expect(deck().customCategories).toHaveLength(0);
  });
});

describe('settings', () => {
  it('has the new setting defaults', () => {
    expect(settings()).toMatchObject({ quizDirection: 'both', dailyGoalMinutes: 30, pinnedLevel: null });
  });

  it('keeps saved settings from before the new ones existed, and fills those in', async () => {
    const saved = {
      // No longer a setting, but still in older copies.
      scriptPracticeMode: true,
      audioEnabled: false,
      thaiFontStyle: 'loopless',
      toneColors: false,
      voiceBaselineHz: 142,
      speakWordCheck: false,
      examWordsUnlocked: true,
    };
    localStorage.setItem('thai-quiz-settings', JSON.stringify({ state: { settings: saved }, version: 1 }));
    await useSettingsStore.persist.rehydrate();
    expect(settings()).toEqual({ ...saved, wordSpaces: false, quizDirection: 'both', dailyGoalMinutes: 30, pinnedLevel: null, choicesAt: 0, choicesBy: null, look: 'dark', listeningPausedUntil: 0, typingPausedUntil: 0 });
  });
});
