import { expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { withExampleSentence } from '../data/example-sentences';
import { TONE_SENTENCES } from '../data/tone-sentences';
import { buildToneDictionary } from './sentence-tones';
import { toneQuizSentences, toneSentenceOf } from './tone-sentences';
import { generateQuiz } from './quiz-generator';

const words = STARTER_WORDS.map(withExampleSentence);

it('asks only hard spellings that follow the rules, said as the app says them', () => {
  const dict = buildToneDictionary(STARTER_WORDS);
  const items = toneQuizSentences(words);
  expect(items).toHaveLength(TONE_SENTENCES.length);
  expect(new Set(items.map((w) => w.id)).size).toBe(TONE_SENTENCES.length);
  for (const item of items) {
    const sentence = toneSentenceOf(item);
    if (!sentence) throw new Error(`Not an example of its word: ${item.id} ${item.thai}`);
    const { asked, pieces, example } = sentence;
    expect(asked.length, example.thai).toBeGreaterThanOrEqual(2);
    expect(asked.length, example.thai).toBeLessThanOrEqual(4);
    expect(asked.filter((s) => !s.regular || !(s.leader || s.ledBy || s.clusterWith || s.silentR)), example.thai).toEqual([]);
    for (const { thai, syllables } of pieces) {
      if (!syllables) continue;
      expect(syllables.map((s) => s.thai).join('')).toBe(thai);
      // มอ of เสมอ has its เ before the ส, so it can't be shown by itself.
      expect(syllables.filter((s, i) => s.asked !== undefined && asked[s.asked].ledBy && /^[เแโใไ]/.test(syllables[i - 1].thai))).toEqual([]);
    }
  }
  for (const piece of TONE_SENTENCES.flatMap(([, s]) => s.split('|')).filter((p) => p.includes(':'))) {
    const [thai, sound] = piece.split(':');
    expect([thai, sound.replaceAll('*', '')]).toEqual([thai, dict.get(thai)]);
  }
});

it('goes on once every sentence is learned', () => {
  const some = words.filter((w) => w.level === 1);
  const now = Date.now();
  const learned = { easeFactor: 2.5, intervalDays: 400, repetitions: 9, dueAt: now + 4e10, lastReviewedAt: now, lapses: 0 };
  const reviewStates = Object.fromEntries(toneQuizSentences(some).map((w) => [w.id, { wordId: w.id, ...learned }]));
  const quiz = generateQuiz({ words: some, reviewStates, sessionLength: 5, direction: 'both', forceType: 'tone' });
  expect(quiz.map((q) => q.toneSentence?.asked.length)).toHaveLength(5);
  expect(quiz.every((q) => q.toneSentence)).toBe(true);
});
