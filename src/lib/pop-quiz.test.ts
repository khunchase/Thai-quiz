import { describe, expect, it } from 'vitest';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { GRAMMAR_POINTS } from '../data/grammar-points';
import { POP_QUESTIONS } from '../data/pop-questions';
import { withExampleSentence } from '../data/example-sentences';
import { ORDER_SENTENCES, acceptedOrders } from '../data/word-order';
import { STARTER_WORDS } from '../data/starter-words';
import type { DailyLogEntry, Mistake, ReviewState } from '../types/progress';
import { todayKey } from './date-utils';
import { scoreId } from './grammar-points';
import { retryQuestion } from './daily-quiz';
import { isCard } from './new-word-cards';
import { buildContinueRound, buildPopQuiz, nearMisses, spellingOf } from './pop-quiz';
import { mixedUpPart, orderMistakeQuestions } from './order-mistakes';
import { baseId } from './practice-round';
import { rawData } from './raw-data';
import { sentenceKey, solvedKeys } from './seen-sentences';
import { markSolved } from './solved';
import { compareSpelling } from './spelling';

const now = Date.now();
const wordOf = (thai: string) => STARTER_WORDS.find((w) => w.thai === thai)!;
const state = (wordId: string, more: Partial<ReviewState> = {}): ReviewState => ({
  wordId, easeFactor: 2.5, intervalDays: 1, repetitions: 1, dueAt: now + 1e8, lastReviewedAt: now - 1e6, lapses: 1, ...more,
});
const statesOf = (...list: ReviewState[]) => Object.fromEntries(list.map((s) => [s.wordId, s]));
const logOf = (mistakes: Omit<Mistake, 'at'>[]): Record<string, DailyLogEntry> => {
  const date = todayKey(new Date(now));
  return { [date]: { date, reviewed: 9, correct: 5, seconds: 120, firstTries: { typed: [9, 5] }, mistakes: mistakes.map((m, i) => ({ ...m, at: now - i })) } };
};
const typo = (thai: string, a: string): Omit<Mistake, 'at'> => ({ w: `type:${wordOf(thai).id}`, t: 'typed', a });
const base = { words: STARTER_WORDS.map(withExampleSentence), level: 2, examUnlocked: false, direction: 'both', listening: true, typing: true, now } as const;
const hai = state('grammar:hai', { seenSentences: { a: 1, b: 1, c: 1 } });

describe('spelling questions', () => {
  it('offer what was typed as a wrong choice', () => {
    for (const [thai, typed] of [['เสื้อกันหนาว', 'เสือกับหนาว'], ['คำถาม', 'คำตาม'], ['วันศุกร์', 'วันสุกร์'], ['ชั่วโมง', 'ชัวโมง']]) {
      const q = spellingOf(wordOf(thai), [typed], STARTER_WORDS)!;
      expect(q.answer).toBe(thai);
      expect(q.choices).toContain(typed);
      expect(q.choices).toContain(thai);
      expect(new Set(q.choices).size).toBe(q.choices.length);
      expect(q.choices.length).toBeGreaterThanOrEqual(3);
    }
  });

  it('ask for the end of a word when a part was left out', () => {
    const q = spellingOf(wordOf('ค่าใช้จ่าย'), ['คาใช้'], STARTER_WORDS)!;
    expect(q.start! + q.answer).toBe('ค่าใช้จ่าย');
    expect(q.choices).toContain(q.answer);
    expect(q.choices.length).toBeGreaterThanOrEqual(3);
  });

  it('never offer the right spelling twice, or another word that means the same', () => {
    for (const w of STARTER_WORDS) {
      const wrong = nearMisses(w.thai);
      expect(wrong).not.toContain(w.thai);
      const q = spellingOf(w, [], STARTER_WORDS);
      if (!q) continue;
      expect(q.choices.filter((c) => c === q.answer)).toHaveLength(1);
      for (const c of q.choices) if (c !== q.answer) expect(compareSpelling(c, w)).not.toBeNull();
    }
  });
});

describe('sentences written for the Pop quiz', () => {
  it('have one blank, one answer, a reason, and a real word and point', () => {
    const ids = new Set(STARTER_WORDS.map((w) => w.id));
    expect(new Set(POP_QUESTIONS.map((q) => sentenceKey(q.sentence))).size).toBe(POP_QUESTIONS.length);
    for (const { point, wordId, sentence, answer, wrong } of POP_QUESTIONS) {
      expect(GRAMMAR_POINTS).toHaveProperty(point);
      expect(ids.has(wordId) || wordId in CONNECTOR_INFO).toBe(true);
      expect(sentence.thai.split('___')).toHaveLength(2);
      expect(sentence.why).toContain(answer);
      expect(new Set([answer, ...wrong]).size).toBe(3);
    }
  });
});

describe('sentences put in the wrong order', () => {
  const [wordId, sentence] = Object.entries(ORDER_SENTENCES).flatMap(([id, list]) => list.map((s) => [id, s] as const)).find(([, s]) => s.chunks.join('') === 'แก้วสองใบนี้ยังไม่ได้ล้างนะ')!;
  const wrong = 'ใบ สอง แก้ว นี้ ยัง ไม่ ได้ ล้าง นะ';
  const log = logOf([{ w: 'grammar:classifier', t: 'order', o: wordId, a: wrong }]);

  it('ask only the part that was mixed up, with what was built as a choice', () => {
    const [q] = orderMistakeQuestions({ ...base, reviewStates: {} }, log);
    expect(q.sentence!.thai).toBe('___นี้ยังไม่ได้ล้างนะ');
    expect(q.usage).toMatchObject({ point: 'classifier', answer: 'แก้วสองใบ' });
    expect(q.usage!.choices).toHaveLength(3);
    expect(q.usage!.choices).toContain('ใบสองแก้ว');
    expect(buildPopQuiz({ ...base, reviewStates: {} }, log).map((p) => p.sentence?.thai)).toContain(q.sentence!.thai);
  });

  it('rest once answered or skipped, and never come from a right order', () => {
    const [q] = orderMistakeQuestions({ ...base, reviewStates: {} }, log);
    const answered = (at: number) => statesOf(state('grammar:classifier', { seenSentences: { [sentenceKey(q.sentence!)]: at } }));
    expect(orderMistakeQuestions({ ...base, reviewStates: answered(now - 1000) }, log)).toEqual([]);
    expect(orderMistakeQuestions({ ...base, reviewStates: answered(now - 4 * 864e5) }, log)).toHaveLength(1);
    expect(orderMistakeQuestions({ ...base, reviewStates: markSolved({}, solvedKeys(q), true, now) }, log)).toEqual([]);
    expect(mixedUpPart(sentence, sentence.chunks)).toBeUndefined();
  });

  it('never offer a choice that is also right, for any two neighbours swapped', () => {
    for (const s of Object.values(ORDER_SENTENCES).flat()) {
      s.chunks.slice(1).forEach((_, i) => {
        const built = [...s.chunks];
        [built[i], built[i + 1]] = [built[i + 1], built[i]];
        const part = mixedUpPart(s, built);
        if (!part) return;
        const right = acceptedOrders(s).map((o) => o.join(''));
        expect(right).toContain(part.thai.replace('___', part.answer));
        for (const w of part.wrong) expect(right).not.toContain(part.thai.replace('___', w));
        expect(new Set([part.answer, ...part.wrong]).size).toBe(part.wrong.length + 1);
      });
    }
  });
});

describe('buildPopQuiz', () => {
  const [hate, worried] = [wordOf('เกลียด'), wordOf('กังวล')];
  const log = logOf([
    typo('คำถาม', 'คำตาม'), typo('ชั่วโมง', 'ชัวโมง'), typo('วันศุกร์', 'วันสุกร์'), typo('ค่าใช้จ่าย', 'คาใช้'), typo('เสื้อกันหนาว', 'เสือกับหนาว'),
    { w: hate.id, t: 'multiple-choice', a: worried.id }, { w: worried.id, t: 'multiple-choice', a: hate.id },
    { w: 'conj-as-much-as', t: 'connector', a: 'conj-instead' }, { w: 'conj-as-much-as', t: 'connector', a: 'conj-instead' },
  ]);
  const reviewStates = statesOf(hai, state(hate.id), state(worried.id));

  it('makes ten from every kind of mistake, no word twice', () => {
    for (let i = 0; i < 30; i++) {
      const round = buildPopQuiz({ ...base, reviewStates }, log);
      const count = (type: string) => round.filter((q) => q.type === type).length;
      expect(round.length).toBeLessThanOrEqual(10);
      expect(round.length).toBeGreaterThanOrEqual(8);
      expect(count('spelling')).toBe(3);
      expect(count('usage')).toBe(3);
      expect(new Set(round.map((q) => q.id)).size).toBe(round.length);
      const pair = round.find((q) => [hate.id, worried.id].includes(q.word.id) && q.type === 'context')!;
      expect(pair.options!.map((o) => o.word.id)).toEqual(expect.arrayContaining([hate.id, worried.id]));
      expect(round.some((q) => q.type === 'connector' && q.options!.length === 2)).toBe(true);
      const usage = round.filter((q) => q.type === 'usage');
      // A point each, the ones never answered included.
      expect(new Set(usage.map(scoreId)).size).toBe(3);
      for (const q of usage) {
        expect([...retryQuestion(q).usage!.choices].sort()).toEqual([...q.usage!.choices].sort());
      }
    }
  });

  it('is empty without mistakes, and leaves out what was skipped', () => {
    expect(buildPopQuiz({ ...base, reviewStates: {} }, {})).toEqual([]);
    const only = logOf([typo('คำถาม', 'คำตาม')]);
    const [asked] = buildPopQuiz({ ...base, reviewStates: {} }, only).filter((q) => q.type === 'spelling');
    const skipped = markSolved({}, solvedKeys(asked), true, now);
    expect(buildPopQuiz({ ...base, reviewStates: skipped }, only).some((q) => q.type === 'spelling')).toBe(false);
  });
});

describe('questions missed in the last Pop quiz', () => {
  const words = ['คำถาม', 'ชั่วโมง', 'วันศุกร์', 'เกลียด', 'กังวล', 'สูง'].map(wordOf);
  const missed = words.map((word, i) => ({
    id: `old-${i}`, word, type: 'spelling' as const, direction: 'en-th' as const, spelling: { answer: word.thai, choices: [word.thai, 'x', 'y'] },
  }));
  const log = logOf([typo('คำถาม', 'คำตาม'), typo('ชั่วโมง', 'ชัวโมง'), typo('วันศุกร์', 'วันสุกร์'), typo('ค่าใช้จ่าย', 'คาใช้')]);
  const from = (round: ReturnType<typeof buildPopQuiz>) => round.filter((q) => q.spelling?.choices.includes('x'));

  it('come back, four at most, and never beside another question about the word', () => {
    for (let i = 0; i < 20; i++) {
      const round = buildPopQuiz({ ...base, reviewStates: statesOf(hai) }, log, missed);
      expect(round.length).toBeLessThanOrEqual(10);
      expect(from(round)).toHaveLength(4);
      for (const q of from(round)) {
        expect(q.id).not.toMatch(/^old/);
        // A sentence is listed under a word but doesn't ask it.
        expect(round.filter((other) => other.word.id === q.word.id && other.type !== 'usage' && other.type !== 'order')).toHaveLength(1);
      }
    }
  });

  it("don't ask a whole sentence and a part of it", () => {
    const [wordId, list] = Object.entries(ORDER_SENTENCES).find(([, l]) => l.some((s) => s.chunks.join('') === 'แก้วสองใบนี้ยังไม่ได้ล้างนะ'))!;
    const orderSentence = list.find((s) => s.chunks.join('') === 'แก้วสองใบนี้ยังไม่ได้ล้างนะ')!;
    const whole = { id: 'whole', word: base.words.find((w) => w.id === wordId)!, type: 'order' as const, direction: 'en-th' as const, orderSentence, blockOrder: orderSentence.chunks.map((_, i) => i) };
    const wrong = logOf([{ w: 'grammar:classifier', t: 'order', o: wordId, a: 'ใบ สอง แก้ว นี้ ยัง ไม่ ได้ ล้าง นะ' }]);
    const round = buildPopQuiz({ ...base, reviewStates: {} }, wrong, [whole]);
    expect(round.filter((q) => q.word.id === wordId).map((q) => q.type)).toEqual(['order']);
  });

  it('stay away once skipped, paused, or when their word is gone', () => {
    const skipped = markSolved({}, solvedKeys(missed[0]), true, now);
    expect(from(buildPopQuiz({ ...base, reviewStates: skipped }, {}, [missed[0]]))).toEqual([]);
    expect(from(buildPopQuiz({ ...base, words: base.words.filter((w) => w.id !== words[0].id), reviewStates: {} }, {}, [missed[0]]))).toEqual([]);
    const typed = { ...missed[0], type: 'typed' as const };
    expect(from(buildPopQuiz({ ...base, typing: false, reviewStates: {} }, {}, [typed]))).toEqual([]);
    expect(from(buildPopQuiz({ ...base, reviewStates: {} }, {}, [typed]))).toHaveLength(1);
  });
});

describe("Continue's rounds", () => {
  const log = logOf([typo('คำถาม', 'คำตาม'), typo('ชั่วโมง', 'ชัวโมง'), typo('วันศุกร์', 'วันสุกร์'), typo('ค่าใช้จ่าย', 'คาใช้')]);
  const long = now - 3 * 864e5;
  const met = statesOf(...STARTER_WORDS.slice(0, 900).map((w) => state(w.id, { lastReviewedAt: long, dueAt: now - 1e6 })));
  const made = (round: ReturnType<typeof buildPopQuiz>) => round.filter((q) => q.type === 'spelling' || q.type === 'usage');

  it('have ten questions, two of them made from mistakes, no word twice', () => {
    const rested = statesOf(...Object.values(met).map((s) => ({ ...s, intervalDays: 6, dueAt: now + 864e5 })));
    for (const reviewStates of [met, rested]) {
      for (const [typing, listening] of [[true, true], [true, false], [false, true], [false, false]]) {
        for (let i = 0; i < 6; i++) {
          const round = buildContinueRound({ ...base, typing, listening, reviewStates }, log).filter((q) => !isCard(q));
          expect(round).toHaveLength(10);
          expect(made(round)).toHaveLength(2);
          expect(new Set(round.map((q) => baseId(q.word.id))).size).toBe(10);
        }
      }
    }
  });

  it("don't ask about a mistake again within hours", () => {
    const justNow = statesOf(...Object.values(met).map((s) => ({ ...s, lastReviewedAt: now - 1000 })), ...['คำถาม', 'ชั่วโมง', 'วันศุกร์', 'ค่าใช้จ่าย'].map((t) => state(`type:${wordOf(t).id}`, { lastReviewedAt: now - 1000 })));
    const round = buildContinueRound({ ...base, reviewStates: justNow }, log).filter((q) => !isCard(q));
    expect(made(round)).toEqual([]);
    expect(round).toHaveLength(10);
  });

  it("don't ask about a sentence put in the wrong order until the next day", () => {
    const [wordId] = Object.entries(ORDER_SENTENCES).find(([, list]) => list.some((s) => s.chunks.join('') === 'แก้วสองใบนี้ยังไม่ได้ล้างนะ'))!;
    const wrong = { w: 'grammar:classifier', t: 'order' as const, o: wordId, a: 'ใบ สอง แก้ว นี้ ยัง ไม่ ได้ ล้าง นะ' };
    const from = (age: number) => {
      const [[date, day]] = Object.entries(logOf([wrong]));
      return buildContinueRound({ ...base, reviewStates: { ...met, ...statesOf(state(wordId, { intervalDays: 7, dueAt: now + 864e5, lastReviewedAt: long })) } }, { [date]: { ...day, mistakes: [{ ...wrong, at: now - age }] } });
    };
    const asked = (age: number) => from(age).some((q) => q.sentence?.thai === '___นี้ยังไม่ได้ล้างนะ');
    expect(asked(5 * 60_000)).toBe(false);
    expect(asked(20 * 60 * 60_000)).toBe(true);
  });

  it('are as usual without mistakes', () => {
    expect(made(buildContinueRound({ ...base, reviewStates: met }, {}))).toEqual([]);
  });
});

it('raw data has the mistakes, weeks and scores, but nothing skipped', () => {
  const text = rawData(
    { words: STARTER_WORDS, reviewStates: { ...statesOf(hai, state('type:x'), state('a')), ...markSolved({}, ['solved:typed:q'], true, now) }, dailyLog: logOf([typo('คำถาม', 'คำตาม')]), level: 2, goalMinutes: 30 },
    now
  );
  const data = JSON.parse(text.slice(text.indexOf('{')));
  expect(Object.values(data.mistakes)).toEqual([[['typed', `type:${wordOf('คำถาม').id}`, 'คำตาม']]]);
  expect(data.weeks).toEqual([{ minutes: 2, answers: 9, right: 5, first: { typed: [9, 5] } }]);
  expect(Object.keys(data.learned).sort()).toEqual(['grammar', 'type', 'word']);
  expect(text).not.toContain('solved');
});
