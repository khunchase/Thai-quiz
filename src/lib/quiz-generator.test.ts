import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import { STARTER_WORDS } from '../data/starter-words';
import { generateQuiz } from './quiz-generator';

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
});
