import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import { STARTER_WORDS } from '../data/starter-words';
import { generateQuiz } from './quiz-generator';
import { sentenceKey, sentencesOf } from './seen-sentences';
import { createInitialReviewState } from './srs';

const DAY = 24 * 60 * 60 * 1000;

const word = (id: string): Word => ({ id, thai: `ท${id}`, romanization: id, english: `meaning ${id}`, categoryId: 'food', level: 1 });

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

  it('gives a listening question from a tiny pool four choices', () => {
    const [only] = STARTER_WORDS;
    const [q] = generateQuiz({ ...base, words: [only], distractorWords: STARTER_WORDS, forceType: 'listening' });
    expect(q.word.id).toBe(`listen:${only.id}`);
    expect(q.options).toHaveLength(4);
  });

  it.each(['connector', 'order'] as const)('never runs out of %s questions: due first, then unseen sentences, then the longest ago', (type) => {
    const words = STARTER_WORDS.filter((w) => sentencesOf(type, w.id)).slice(0, 5);
    const [recent, unseen, older, due, overflow] = words.map((w) => w.id);
    const now = Date.now();
    const learned = (id: string, seenAt?: number) => ({
      ...createInitialReviewState(id),
      intervalDays: 10,
      dueAt: now + 5 * DAY,
      lastReviewedAt: now - 5 * DAY,
      ...(seenAt && { seenSentences: Object.fromEntries(sentencesOf(type, id)!.map((s) => [sentenceKey(s), seenAt])) }),
    });
    const reviewStates = {
      [recent]: learned(recent, 20),
      [unseen]: learned(unseen),
      [older]: learned(older, 10),
      [due]: { ...learned(due), intervalDays: 6, dueAt: now - 1 },
      [overflow]: { ...learned(overflow), intervalDays: 6, dueAt: now - 1 },
    };
    const ask = (sessionLength: number) =>
      generateQuiz({ ...base, words, reviewStates, sessionLength, forceType: type }).map((q) => q.word.id);
    // Three slots leave room for one review; the second one still comes before words that aren't due.
    expect(ask(3).slice(0, 2).sort()).toEqual([due, overflow].sort());
    expect(ask(5).slice(2)).toEqual([unseen, older, recent]);
  });
});
