import { describe, expect, it } from 'vitest';
import { FIRST_CLASSIFIERS, LATER_CLASSIFIERS, MIXED_UP, NOUN_IDS, alsoCounts, isCasual } from '../data/classifier-quiz';
import { KOREAN_IDS, KOREAN_NOTES, KOREAN_NOUNS, KOREAN_TRAPS, koreanPhrase } from '../data/classifier-korean';
import { CLASSIFIERS, classifierFor } from '../data/classifiers';
import { STARTER_WORDS } from '../data/starter-words';
import type { DailyLogEntry, ReviewState } from '../types/progress';
import { buildClassifierOptions, checkClassifier, classifierId, generateClassifierQuiz, nounsByClassifier } from './classifier-quiz';
import { createInitialReviewState } from './srs';

const NOW = Date.UTC(2026, 11, 28);
const DAY = 86_400_000;
const all = [...FIRST_CLASSIFIERS, ...LATER_CLASSIFIERS];
const word = (id: string) => STARTER_WORDS.find((w) => w.id === id)!;

const state = (classifier: string, change: Partial<ReviewState> = {}): [string, ReviewState] => {
  const id = classifierId(classifier);
  return [id, { ...createInitialReviewState(id, NOW), intervalDays: 6, dueAt: NOW + 5 * DAY, lastReviewedAt: NOW - DAY, ...change }];
};
const quiz = (reviewStates: Record<string, ReviewState> = {}, extra: { dailyLog?: Record<string, DailyLogEntry>; askedIds?: string[] } = {}) =>
  generateClassifierQuiz({ words: STARTER_WORDS, reviewStates, dailyLog: {}, level: 2, sessionLength: 5, askedIds: [], now: NOW, ...extra });

describe('the data', () => {
  it('names only classifiers and words there are, each with something to count', () => {
    const nouns = nounsByClassifier(STARTER_WORDS);
    expect(new Set(all).size).toBe(all.length);
    expect(all.filter((c) => !CLASSIFIERS[c] || !nouns.get(c)?.length)).toEqual([]);
    expect(Object.keys(MIXED_UP).sort()).toEqual([...all].sort());
    expect(Object.values(MIXED_UP).flat().filter((c) => !CLASSIFIERS[c])).toEqual([]);
    expect(NOUN_IDS.filter((id) => !word(id) || !classifierFor(word(id)))).toEqual([]);
  });

  it('gives every noun four choices, only one of which counts it', () => {
    for (const [classifier, nouns] of nounsByClassifier(STARTER_WORDS)) {
      if (!all.includes(classifier)) continue;
      for (const noun of nouns) {
        const options = buildClassifierOptions(noun, classifier).map((o) => o.text);
        expect(new Set(options).size, noun.thai).toBe(4);
        expect(options).toContain(classifier);
        const wrong = options.filter((o) => o !== classifier);
        expect(wrong.filter((o) => alsoCounts(noun, classifier).includes(o) || isCasual(noun, classifier, o)), noun.thai).toEqual([]);
      }
    }
  });
});

describe('Korean', () => {
  it('has every noun once, and a note for every classifier', () => {
    const asked = [...nounsByClassifier(STARTER_WORDS)].filter(([c]) => all.includes(c)).flatMap(([, nouns]) => nouns.map((w) => w.id));
    expect([...KOREAN_IDS].sort()).toEqual([...asked].sort());
    expect(Object.values(KOREAN_NOUNS).filter((k) => !k.noun)).toEqual([]);
    expect(Object.keys(KOREAN_NOTES).sort()).toEqual([...all].sort());
    expect(Object.values(KOREAN_TRAPS).flat().filter((c) => !all.includes(c))).toEqual([]);
    expect(koreanPhrase('clothing-shirt', 'ห้า')).toBe('셔츠 다섯 벌');
  });

  it("offers one that shares the noun's Korean counter", () => {
    for (let i = 0; i < 30; i++) {
      const options = buildClassifierOptions(word('transport-car'), 'คัน').map((o) => o.text);
      expect(options.some((o) => ['เครื่อง', 'ลำ', 'ขบวน'].includes(o))).toBe(true);
    }
  });
});

describe('checkClassifier', () => {
  const check = (typed: string, id: string) => checkClassifier(typed, word(id), classifierFor(word(id))!.thai, 'สอง');

  it('takes the usual one, with or without the number, and others people say', () => {
    expect(check('คัน', 'clothing-umbrella')).toBe('right');
    expect(check('สอง คัน ', 'clothing-umbrella')).toBe('right');
    expect(check('ใบ', 'food-egg')).toBe('also');
    // Listed on two lines, for ใบ and for ตู้.
    expect(check('ใบ', 'household-cabinet')).toBe('also');
    expect(check('ตู้', 'household-cabinet')).toBe('also');
    // The question doesn't say which container.
    expect(check('ขวด', 'food-water')).toBe('also');
    expect(check('จาน', 'food-water')).toBe('wrong');
    // ผล counts fruit, not everything ลูก does.
    expect(check('ผล', 'food-mango')).toBe('also');
    expect(check('ผล', 'weather-wave')).toBe('wrong');
    expect(check('ร้าน', 'place-restaurant')).toBe('also');
  });

  it('gives อัน another try for small things, but not for animals', () => {
    expect(check('อัน', 'clothing-umbrella')).toBe('casual');
    expect(check('อัน', 'animal-dog')).toBe('wrong');
    expect(check('ใบ', 'clothing-umbrella')).toBe('wrong');
  });
});

describe('generateClassifierQuiz', () => {
  it('starts with the everyday ones, picked from four', () => {
    const questions = quiz();
    expect(questions).toHaveLength(5);
    expect(new Set(questions.map((q) => q.word.id)).size).toBe(5);
    expect(questions.every((q) => FIRST_CLASSIFIERS.includes(q.word.thai) && !q.counted!.typed)).toBe(true);
  });

  it('types only the ones that have been right before', () => {
    const typed = new Set<string>();
    for (let i = 0; i < 60; i++) {
      for (const q of quiz(Object.fromEntries([state('ตัว', { intervalDays: 1, dueAt: NOW }), state('คน', { intervalDays: 0, dueAt: NOW })]))) {
        if (q.counted?.typed) typed.add(q.word.thai);
      }
    }
    expect([...typed]).toEqual(['ตัว']);
  });

  it('opens the rest once eight everyday ones are known, and adds a phrase to order', () => {
    const known = (n: number) => Object.fromEntries(FIRST_CLASSIFIERS.slice(0, n).map((c) => state(c)));
    const later = (n: number) => quiz(known(n)).some((q) => LATER_CLASSIFIERS.includes(q.word.thai) && q.type === 'classifier');
    expect(later(7)).toBe(false);
    expect(later(12)).toBe(true);
    expect(quiz(known(3)).some((q) => q.type === 'order')).toBe(false);
    expect(quiz(known(4)).at(-1)!.orderSentence?.grammar?.tag).toBe('classifier');
  });

  it('asks a missed noun first the next time, until it has been answered again', () => {
    const umbrella = 'clothing-umbrella';
    const nounOf = (seen: number) => {
      const states = Object.fromEntries([state('คัน', { intervalDays: 1, dueAt: NOW, seenSentences: { [umbrella]: seen } })]);
      const mistakes = [{ w: classifierId('คัน'), t: 'classifier' as const, o: umbrella, a: 'ใบ', at: NOW - DAY }];
      return quiz(states, { dailyLog: { d: { date: 'd', reviewed: 1, correct: 0, mistakes } } }).find((q) => q.word.thai === 'คัน')!.counted!.noun.id;
    };
    expect(nounOf(NOW - DAY)).toBe(umbrella);
    expect(nounOf(NOW - DAY / 2)).not.toBe(umbrella);
  });

  it('never runs out, and leaves out the last three asked', () => {
    const states = Object.fromEntries(all.map((c) => state(c, { intervalDays: 30, dueAt: NOW + 20 * DAY })));
    const askedIds = ['ตัว', 'คน', 'ใบ'].map(classifierId);
    const questions = quiz(states, { askedIds });
    expect(questions).toHaveLength(5);
    expect(questions.some((q) => askedIds.includes(q.word.id))).toBe(false);
  });
});
