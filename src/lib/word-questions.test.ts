import { describe, expect, it } from 'vitest';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { withExampleSentence } from '../data/example-sentences';
import { STARTER_WORDS } from '../data/starter-words';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import { isExamWord } from './learner-level';
import { isCard } from './new-word-cards';
import { baseId, buildRound } from './practice-round';
import { buildMultipleChoiceOptions, generateQuiz } from './quiz-generator';
import { createInitialReviewState, scheduleNextReview } from './srs';
import { tooClose } from './word-questions';

/** The deck as the app has it, example sentences included. */
const DECK = STARTER_WORDS.map(withExampleSentence);
const OPEN = DECK.filter((w) => !isExamWord(w));
const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const learning = (id: string): ReviewState => ({
  ...createInitialReviewState(id),
  intervalDays: 1,
  repetitions: 1,
  dueAt: now + DAY / 2,
  lastReviewedAt: now - DAY / 2,
});
const seen = (ids: string[]) => Object.fromEntries(ids.map((id) => [id, learning(id)]));
const levelOne = OPEN.filter((w) => w.level === 1).map((w) => w.id);
const round = (states: Record<string, ReviewState>) =>
  buildRound({ words: DECK, reviewStates: states, level: 1, examUnlocked: false, direction: 'both', listening: false, typing: false, now }).filter((q) => !isCard(q));
const quiz = (type: QuizQuestion['type'], states: Record<string, ReviewState>) =>
  generateQuiz({ words: OPEN, reviewStates: states, sessionLength: 20, direction: 'both', forceType: type });

function expectFair(q: QuizQuestion) {
  expect(q.sentence!.thai.split('___')).toHaveLength(2);
  expect(q.sentence!.thai).not.toContain(q.word.thai);
  expect(q.options).toHaveLength(4);
  expect(new Set(q.options!.map((o) => o.text)).size).toBe(4);
  expect(q.options!.filter((o) => o.word.id === q.word.id)).toHaveLength(1);
}

describe('fill-in questions', () => {
  it('are two of the words in a Continue round, never new ones', () => {
    const states = seen(levelOne.slice(0, 12));
    for (let i = 0; i < 30; i++) {
      const questions = round(states);
      const fillIns = questions.filter((q) => q.type === 'context');
      expect(questions).toHaveLength(10);
      expect(fillIns).toHaveLength(2);
      for (const q of fillIns) {
        expect(states).toHaveProperty(q.word.id);
        expectFair(q);
      }
    }
    expect(round({}).filter((q) => q.type === 'context')).toEqual([]);
  });

  it('have a quiz of their own, which leaves connectors to theirs', () => {
    const questions = quiz('context', {});
    expect(questions).toHaveLength(20);
    for (const q of questions) {
      expect(q.type).toBe('context');
      expect(CONNECTOR_INFO).not.toHaveProperty(q.word.id);
      expectFair(q);
    }
  });
});

describe('the typing quiz', () => {
  it('asks only words met before, each under its own typing score', () => {
    expect(quiz('typed', {})).toEqual([]);
    const states = seen(levelOne);
    const questions = quiz('typed', states);
    expect(questions.length).toBeGreaterThan(10);
    for (const q of questions) {
      expect(q).toMatchObject({ type: 'typed', direction: 'en-th' });
      expect(q.word.id).toBe(`type:${baseId(q.word.id)}`);
      expect(states).toHaveProperty(baseId(q.word.id));
    }
  });

  it('brings a missed word back before the ones not typed yet', () => {
    const missed = quiz('typed', seen(levelOne))[0].word.id;
    const states = { ...seen(levelOne), [missed]: scheduleNextReview(createInitialReviewState(missed), 0) };
    expect(quiz('typed', states)[0].word.id).toBe(missed);
  });
});

describe('multiple choice', () => {
  const byThai = (thai: string) => DECK.find((w) => w.thai === thai)!;

  it('never offers two words that mean the same', () => {
    const same = [
      ['ฤดูร้อน', 'หน้าร้อน'], ['ฤดูหนาว', 'หน้าหนาว'], ['หมา', 'สุนัข'], ['โทรศัพท์', 'มือถือ'], ['ห้องน้ำ', 'สุขา'],
      ['เสมอ', 'ตลอดเวลา'], ['ถอนเงิน', 'กดเงิน'], ['เจ็บ', 'ปวด'], ['ยาก', 'ลำบาก'], ['แล้วแต่', 'ขึ้นอยู่กับ'],
      ['สบายดีไหม', 'เป็นไงบ้าง'], ['ไม่เป็นไร', 'ไม่มีปัญหา'], ['ขนม', 'ของหวาน'], ['กังวล', 'เป็นห่วง'],
    ];
    for (const [a, b] of same) {
      expect([a, b, tooClose(byThai(a), byThai(b))]).toEqual([a, b, true]);
      // With nearly nothing else to offer, it's left out rather than used.
      const words = [a, b, 'ข้าว', 'แมว', 'ภูเขา', 'เร็ว'].map(byThai);
      for (const direction of ['th-en', 'en-th'] as const) {
        const options = buildMultipleChoiceOptions(byThai(a), direction, words, {});
        expect(options).toHaveLength(4);
        expect(options.map((o) => o.word.thai)).not.toContain(b);
      }
    }
  });

  it('still finds four choices for every word', () => {
    for (const w of DECK) expect([w.id, buildMultipleChoiceOptions(w, 'th-en', DECK, {}).length]).toEqual([w.id, 4]);
  }, 30_000);
});
