import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import { STARTER_WORDS } from '../data/starter-words';
import { buildConnectorOptions, generateQuiz } from './quiz-generator';
import { CONNECTOR_INFO, fillBlank } from '../data/conjunctions';
import { classQuizWords } from './letter-classes';
import { ruleQuizWords } from './tone-rules';
import { sentenceKey } from './seen-sentences';
import { createInitialReviewState } from './srs';

const DAY = 24 * 60 * 60 * 1000;

const word = (id: string): Word => ({ id, thai: `ท${id}`, romanization: id, english: `meaning${id}`, categoryId: 'food', level: 1 });

describe('generateQuiz', () => {
  const asked = [word('1'), word('2')];
  const base = { words: asked, reviewStates: {}, sessionLength: 5, direction: 'th-en' as const };

  it('takes wrong answers from distractorWords but never asks them', () => {
    const everyWord = [...asked, word('3'), word('4'), word('5')];
    const questions = generateQuiz({ ...base, distractorWords: everyWord });
    expect(questions.map((q) => q.word.id).sort()).toEqual(['1', '2']);
    for (const q of questions) expect(q.options).toHaveLength(4);
  });

  it('takes them from words when distractorWords is left out', () => {
    for (const q of generateQuiz(base)) expect(q.options).toHaveLength(2);
  });

  it('compares a connector with the ones like it, but only once it is known', () => {
    const words = STARTER_WORDS.filter((w) => w.id === 'conj-thus');
    const ask = (intervalDays: number) => {
      const state = { ...createInitialReviewState('conj-thus'), intervalDays, lastReviewedAt: Date.now() - DAY, dueAt: Date.now() };
      const quiz = () => generateQuiz({ ...base, words, distractorWords: STARTER_WORDS, reviewStates: intervalDays ? { 'conj-thus': state } : {}, forceType: 'connector' })[0];
      return Array.from({ length: 60 }, quiz);
    };
    expect(ask(0).some((q) => q.sentence!.against)).toBe(false);
    const known = ask(20);
    const compared = known.filter((q) => q.sentence!.against);
    expect(compared.length).toBeGreaterThan(5);
    expect(compared.length).toBeLessThan(40);
    for (const q of compared) expect(q.options!.map((o) => o.word.id).sort()).toEqual(['conj-thus', ...q.sentence!.against!].sort());
  });

  it('gives a listening question from a tiny pool four choices', () => {
    const [only] = STARTER_WORDS;
    const [q] = generateQuiz({ ...base, words: [only], distractorWords: STARTER_WORDS, forceType: 'listening' });
    expect(q.word.id).toBe(`listen:${only.id}`);
    expect(q.options).toHaveLength(4);
  });

  it('never runs out of connector questions: due first, then unseen sentences, then the longest ago', () => {
    const words = STARTER_WORDS.filter((w) => CONNECTOR_INFO[w.id]).slice(0, 5);
    const [recent, unseen, older, due, overflow] = words.map((w) => w.id);
    const now = Date.now();
    const learned = (id: string, seenAt?: number) => ({
      ...createInitialReviewState(id),
      intervalDays: 10,
      dueAt: now + 5 * DAY,
      lastReviewedAt: now - 5 * DAY,
      ...(seenAt && { seenSentences: Object.fromEntries(CONNECTOR_INFO[id].sentences.map((s) => [sentenceKey(s), seenAt])) }),
    });
    const reviewStates = {
      [recent]: learned(recent, 20),
      [unseen]: learned(unseen),
      [older]: learned(older, 10),
      [due]: { ...learned(due), intervalDays: 6, dueAt: now - 1 },
      [overflow]: { ...learned(overflow), intervalDays: 6, dueAt: now - 1 },
    };
    const ask = (sessionLength: number) =>
      generateQuiz({ ...base, words, reviewStates, sessionLength, forceType: 'connector' }).map((q) => q.word.id);
    // Three slots leave room for one review; the second one still comes before words that aren't due.
    expect(ask(3).slice(0, 2).sort()).toEqual([due, overflow].sort());
    expect(ask(5).slice(2)).toEqual([unseen, older, recent]);
  });

  it.each([
    ['letter-class', classQuizWords()],
    ['rule', ruleQuizWords()],
  ] as const)('goes on with every %s once all are learned, each before any comes again', (forceType, letters) => {
    const now = Date.now();
    const reviewStates = Object.fromEntries(
      letters.map(({ id }) => [id, { ...createInitialReviewState(id), intervalDays: 30, dueAt: now + 25 * DAY, lastReviewedAt: now - 5 * DAY }])
    );
    const asked: string[] = [];
    while (asked.length < letters.length * 2) {
      const batch = generateQuiz({ ...base, reviewStates, forceType, excludeWordIds: asked.slice(-3) }).map((q) => q.word.id);
      expect(batch).toHaveLength(5);
      for (const id of batch) reviewStates[id] = { ...reviewStates[id], lastReviewedAt: now + asked.push(id) };
    }
    expect(new Set(asked.slice(0, letters.length)).size).toBe(letters.length);
  });
});

it("never offers 'even though' as a wrong answer for 'unless', or the other way round", () => {
  const connectors = STARTER_WORDS.filter((w) => CONNECTOR_INFO[w.id]);
  const groupsOffered = (id: string) => {
    const word = connectors.find((w) => w.id === id)!;
    const sentence = { thai: '___', english: '' };
    const rounds = Array.from({ length: 100 }, () => buildConnectorOptions(word, sentence, connectors, {}));
    return new Set(rounds.flat().map((o) => CONNECTOR_INFO[o.word.id].group));
  };
  expect(groupsOffered('conj-unless')).not.toContain('although');
  expect(groupsOffered('conj-even-though')).not.toContain('unless');
  expect(groupsOffered('conj-unless')).toContain('if');
});

it('shows the answer as people say it in that sentence, and saves it under the same Thai', () => {
  const unless = STARTER_WORDS.find((w) => w.id === 'conj-unless')!;
  const sentence = CONNECTOR_INFO[unless.id].sentences.find((s) => s.thai.startsWith('ลุงไม่เคยปิดร้าน'))!;
  const texts = buildConnectorOptions(unless, sentence, STARTER_WORDS, {}).map((o) => o.text);
  expect(texts).toHaveLength(4);
  expect(texts).toContain('เว้นแต่ว่า');
  expect(texts).not.toContain('เว้นแต่');
  expect(fillBlank(sentence, unless)).toBe('ลุงไม่เคยปิดร้านสักวัน เว้นแต่ว่ามีงานศพในหมู่บ้าน');
});
