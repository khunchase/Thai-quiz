import { beforeEach, describe, expect, it } from 'vitest';
import { useProgressStore } from './progress-store';
import { useSettingsStore } from './settings-store';
import { useDeckStore } from './deck-store';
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

describe('My words', () => {
  it('files a new word under My words, creating that category once', () => {
    const a = deck().addWord({ thai: 'ก', romanization: 'k', english: 'a', level: 1 });
    deck().addWord({ thai: 'ข', romanization: 'kh', english: 'b', level: 1 });
    expect(a.categoryId).toBe('my-words');
    expect(deck().customCategories.filter((c) => c.id === 'my-words')).toHaveLength(1);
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
    expect(settings()).toEqual({ ...saved, quizDirection: 'both', dailyGoalMinutes: 30, pinnedLevel: null, look: 'dark', listeningPausedUntil: 0 });
  });
});
