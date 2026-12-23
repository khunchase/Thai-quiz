import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { STARTER_WORDS } from '../data/starter-words';
import { ORDER_SENTENCES } from '../data/word-order';
import { useProgressStore } from '../stores/progress-store';
import { generateDailyQuiz } from './daily-quiz';
import { buildQuestions } from './quiz-generator';
import { askedSentenceKey, sentenceKey } from './seen-sentences';
import { createInitialReviewState } from './srs';

const progress = () => useProgressStore.getState();
const CONNECTOR = Object.fromEntries(Object.entries(CONNECTOR_INFO).map(([id, { sentences }]) => [id, sentences]));

beforeEach(() => progress().resetProgress());
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('gives every sentence of a word its own key', () => {
  for (const id of new Set([...Object.keys(CONNECTOR), ...Object.keys(ORDER_SENTENCES)])) {
    const all = [...(CONNECTOR[id] ?? []), ...(ORDER_SENTENCES[id] ?? [])];
    expect(new Set(all.map(sentenceKey)).size).toBe(all.length);
  }
});

it('asks every connector sentence once, then the one seen longest ago', () => {
  vi.useFakeTimers();
  // No comparisons, which have sentences of their own.
  vi.spyOn(Math, 'random').mockReturnValue(0.9);
  const [id, { length: count }] = Object.entries(CONNECTOR)[0];
  const words = STARTER_WORDS.filter((w) => w.id === id);
  const asked: string[] = [];
  for (let i = 0; i < count * 2; i++) {
    const { reviewStates } = progress();
    const [question] = buildQuestions('connector', words, { allWords: STARTER_WORDS, reviewStates, direction: 'both' });
    asked.push(askedSentenceKey(question)!);
    // Wrong answers and answers given elsewhere must not lose what was seen.
    progress().recordAnswer(id, i % 2 ? 4 : 1, i % 2 > 0, { sentence: asked[i] });
    progress().recordAnswer(id, 4, true);
    vi.advanceTimersByTime(1000);
  }
  expect(count).toBeGreaterThan(1);
  expect(new Set(asked).size).toBe(count);
  expect(asked.slice(count)).toEqual(asked.slice(0, count));
});

it("picks today's set's sentences the same way", () => {
  // Every sentence but the last one of each word has been seen.
  const seen = (sentences: Parameters<typeof sentenceKey>[0][] = []) => sentences.slice(0, -1).map((s) => [sentenceKey(s), 1]);
  const states = Object.fromEntries(
    [...new Set([...Object.keys(ORDER_SENTENCES), ...Object.keys(CONNECTOR)])].map((id) => [
      id,
      { ...createInitialReviewState(id), seenSentences: Object.fromEntries([...seen(ORDER_SENTENCES[id]), ...seen(CONNECTOR[id])]) },
    ])
  );
  const asked = generateDailyQuiz(STARTER_WORDS, states).filter((q) => q.type === 'connector' || q.type === 'order');
  expect(asked).toHaveLength(6);
  for (const { word, sentence, orderSentence } of asked) {
    expect(sentence ?? orderSentence).toBe((sentence ? CONNECTOR : ORDER_SENTENCES)[word.id].at(-1));
  }
});

it('adds nothing to a word answered without a sentence', () => {
  progress().recordAnswer('food-water', 4, true);
  expect(progress().reviewStates['food-water']).not.toHaveProperty('seenSentences');
});
