import { expect, it } from 'vitest';
import { buildToneDictionary, sentencePieces } from '../lib/sentence-tones';
import { parseFixes, placeFixes } from '../lib/word-by-word';
import { buildWordLookup, examplePieces, tappablePieces } from '../lib/word-lookup';
import { CONNECTOR_COMPARISONS } from './connector-usage';
import { CONNECTOR_INFO, fillBlank } from './conjunctions';
import { examplesOf, withExampleSentence } from './example-sentences';
import { POP_QUESTIONS } from './pop-questions';
import { REPLIES } from './replies';
import { SENTENCE_MEANINGS } from './sentence-meanings';
import { STARTER_WORDS } from './starter-words';
import { ORDER_SENTENCES } from './word-order';

it('gives meanings only for sentences the app has, and for words that stand in them', () => {
  const words = STARTER_WORDS.map(withExampleSentence);
  const dict = buildToneDictionary(words);
  const lookup = buildWordLookup(words);
  const breaker = new Intl.Segmenter('th', { granularity: 'word' });
  const split = (text: string) => sentencePieces([...breaker.segment(text.normalize('NFC'))].map((s) => s.segment), dict);

  const left = new Set(SENTENCE_MEANINGS.keys());
  const wrong: string[] = [];
  const check = (thai: string, pieces: () => ReturnType<typeof tappablePieces>) => {
    const key = thai.normalize('NFC');
    if (!left.delete(key)) return;
    const fixes = parseFixes(SENTENCE_MEANINGS.get(key)!.fixes);
    const placed = new Set(placeFixes(pieces(), fixes).values());
    wrong.push(...fixes.filter((f) => !placed.has(f)).map((f) => `${f.pieces.join('+')} in ${thai}`));
  };
  const plain = (thai: string, english: string) => check(thai, () => tappablePieces(split(thai), lookup, english));

  for (const word of words) for (const e of examplesOf(word)) check(e.thai, () => examplePieces(e, word, split, lookup));
  for (const word of words.filter((w) => CONNECTOR_INFO[w.id])) {
    for (const s of [...CONNECTOR_INFO[word.id].sentences, ...(CONNECTOR_COMPARISONS[word.id] ?? [])]) {
      const thai = fillBlank(s, word);
      check(thai, () => examplePieces({ thai, english: s.english }, word, split, lookup));
    }
  }
  for (const s of Object.values(ORDER_SENTENCES).flat()) plain(s.chunks.join(''), s.english);
  for (const { line, answer } of REPLIES) for (const s of [line, answer]) plain(s.thai, s.english);
  for (const { sentence, answer } of POP_QUESTIONS) plain(sentence.thai.replace('___', answer), sentence.english);

  expect(wrong).toEqual([]);
  expect([...left]).toEqual([]);
});
