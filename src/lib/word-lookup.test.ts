import { describe, expect, it } from 'vitest';
import { SENTENCE_WORDS } from '../data/sentence-words';
import { STARTER_WORDS } from '../data/starter-words';
import { buildToneDictionary, sentencePieces } from './sentence-tones';
import { buildWordLookup, tappablePieces } from './word-lookup';

const dict = buildToneDictionary(STARTER_WORDS);
const lookup = buildWordLookup(STARTER_WORDS);
const breaker = new Intl.Segmenter('th', { granularity: 'word' });
const tap = (text: string) => tappablePieces(sentencePieces([...breaker.segment(text)].map((s) => s.segment), dict), lookup);

describe('tappablePieces', () => {
  it('opens the card of the deck word, or one with the meaning of a word outside the deck', () => {
    const [go, walk, together, q] = tap('ไปเดินกันไหม');
    expect([go, walk, together, q].map((p) => p.thai)).toEqual(['ไป', 'เดิน', 'กัน', 'ไหม']);
    expect(go.word).toBe(STARTER_WORDS.find((w) => w.thai === 'ไป'));
    expect(tap('เกิน')[0].word).toMatchObject({ id: 'block:เกิน', pronunciation: 'kəən', english: 'over, more than' });
  });

  it('opens the first of several cards with the same spelling', () => {
    expect(STARTER_WORDS.filter((w) => w.thai === 'ลูก').length).toBeGreaterThan(1);
    expect(tap('ลูก')[0].word).toBe(STARTER_WORDS.find((w) => w.thai === 'ลูก'));
  });

  it('takes ๆ as part of the word before it, unless the two have a card of their own', () => {
    expect(tap('เด็กๆ')).toMatchObject([{ thai: 'เด็ก', repeated: true, word: { thai: 'เด็ก' } }]);
    expect(tap('จริงๆ')).toMatchObject([{ thai: 'จริงๆ', word: { id: 'dir-really' } }]);
  });

  it('leaves spaces and words nobody knows plain', () => {
    const few = tappablePieces([{ thai: 'ตระหนก' }, { thai: ' ' }, { thai: 'ๆ' }], lookup);
    expect(few).toEqual([{ thai: 'ตระหนก' }, { thai: ' ' }, { thai: 'ๆ' }]);
  });

  it('has a meaning for every word whose tones it colors', () => {
    expect([...dict.keys()].filter((thai) => !lookup(thai).english)).toEqual([]);
    expect(SENTENCE_WORDS.filter(([, , english]) => !english.trim())).toEqual([]);
  });
});
