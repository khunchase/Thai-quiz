import { expect, it } from 'vitest';
import { READINGS } from '../data/readings';
import { STARTER_WORDS } from '../data/starter-words';
import { nextReading, readingScore, readingScoreId } from './readings';
import { buildToneDictionary, sentencePieces } from './sentence-tones';
import { createInitialReviewState, scheduleNextReview } from './srs';
import { buildWordLookup, tappablePieces } from './word-lookup';

const linesOf = (r: (typeof READINGS)[number]) => [r.title, ...r.paragraphs.flat(), ...r.questions.flatMap((q) => [q, q.answer, ...q.wrong])];

it('has twenty-three stories, each with 3 to 5 questions and four different choices', () => {
  expect(new Set(READINGS.map((r) => r.id)).size).toBe(23);
  for (const r of READINGS) {
    expect(r.questions.length, r.id).toBeGreaterThanOrEqual(3);
    expect(r.questions.length, r.id).toBeLessThanOrEqual(5);
    for (const q of r.questions) {
      expect(new Set([q.answer, ...q.wrong].map((c) => c.thai)).size, q.thai).toBe(4);
      expect(q.why).toBeTruthy();
    }
  }
});

it('has a card for every word', () => {
  const dict = buildToneDictionary(STARTER_WORDS);
  const lookup = buildWordLookup(STARTER_WORDS);
  const segmenter = new Intl.Segmenter('th', { granularity: 'word' });
  const split = (thai: string) => sentencePieces([...segmenter.segment(thai.normalize('NFC'))].map((s) => s.segment), dict);
  const unknown = READINGS.flatMap(linesOf).flatMap(({ thai, english }) =>
    tappablePieces(split(thai), lookup, english).filter((p) => /[ก-๙]/.test(p.thai) && !p.word).map((p) => `${p.thai} in ${thai}`)
  );
  expect(unknown).toEqual([]);
});

it('offers the first story not finished, then the one read longest ago', () => {
  const [a, b, c] = READINGS;
  const read = (r: typeof a, at: number, count = r.questions.length) =>
    Object.fromEntries(r.questions.slice(0, count).map((_, i) => [readingScoreId(r, i), { ...createInitialReviewState(''), lastReviewedAt: at + i }]));
  expect(nextReading([a, b, c], {})).toBe(a);
  expect(nextReading([a, b, c], { ...read(a, 50), ...read(b, 60, 1) })).toBe(b);
  expect(nextReading([a, b, c], { ...read(a, 50), ...read(b, 20), ...read(c, 90) })).toBe(b);
});

it('says what a word means in the story, on the deck word\'s own card if it is that word', () => {
  const lookup = buildWordLookup(STARTER_WORDS);
  const inDeck = (thai: string) => STARTER_WORDS.find((w) => w.thai === thai)!;
  expect(lookup('ลา', 'A merchant had a donkey.')).toMatchObject({ id: 'block:ลา', english: 'donkey' });
  expect(lookup('ลา').english).not.toBe('donkey');
  const uncle = lookup('ลุง', 'Uncle Somchai has a small coffee shop near the market.');
  expect(uncle.id).toBe(inDeck('ลุง').id);
  expect(uncle.english).toMatch(/polite/);
});

it('scores a story by its last answers, once all its questions are answered', () => {
  const [a] = READINGS;
  const answer = (i: number, right: boolean) => ({ [readingScoreId(a, i)]: scheduleNextReview(createInitialReviewState(''), right ? 4 : 0) });
  const allRight = Object.assign({}, ...a.questions.map((_, i) => answer(i, true)));
  expect(readingScore(a, answer(0, true))).toBeNull();
  expect(readingScore(a, allRight)).toBe(a.questions.length);
  expect(readingScore(a, { ...allRight, ...answer(1, false) })).toBe(a.questions.length - 1);
});
