import { describe, expect, it } from 'vitest';
import { JOINED_WORDS } from '../data/joined-words';
import { STARTER_WORDS } from '../data/starter-words';
import { buildToneDictionary, sentencePieces } from './sentence-tones';
import { wordRows } from './word-by-word';
import { buildWordLookup, tappablePieces } from './word-lookup';

const dict = buildToneDictionary(STARTER_WORDS);
const lookup = buildWordLookup(STARTER_WORDS);
const breaker = new Intl.Segmenter('th', { granularity: 'word' });
const pieces = (text: string) => tappablePieces(sentencePieces([...breaker.segment(text)].map((s) => s.segment), dict), lookup);
const rows = (text: string, fixes?: string) => wordRows(pieces(text), fixes).map((r) => `${r.thai}: ${r.english}`);

describe('wordRows', () => {
  it('puts words that mean something only together on one line, with their parts', () => {
    const [, record] = wordRows(pieces('มีการบันทึกไว้'));
    expect(record).toMatchObject({ thai: 'การบันทึก', english: 'recording, a record', pronunciation: 'kaan ban thɯ́k' });
    expect(record.parts?.map((w) => w.thai)).toEqual(['การ', 'บันทึก']);
    expect(record.word.breakdown?.map((p) => p.thai)).toEqual(['การ', 'บันทึก']);
    expect(rows('ไม่ต้องไป')).toEqual(["ไม่ต้อง: don't have to, no need to", 'ไป: go']);
  });

  it("doesn't join over a space", () => {
    expect(rows('ไม่ ต้องไป')).toHaveLength(3);
  });

  it('gives a word the meaning it has in the sentence, and keeps its card', () => {
    const [, , let_] = wordRows(pieces('แม่บอกให้ไป'), 'ให้=to (do)');
    expect(let_).toMatchObject({ thai: 'ให้', english: 'to (do)', word: { id: lookup('ให้').id, english: lookup('ให้').english, here: 'to (do)' } });
  });

  it('can mean one of several, neighbours together, or parts kept apart', () => {
    expect(rows('ไปไปไป', 'ไป#2=on')).toEqual(['ไป: go', 'ไป: on', 'ไป: go']);
    expect(rows('ไปก็ได้', "ก็+ได้=that's fine too")).toEqual(['ไป: go', "ก็ได้: that's fine too"]);
    expect(rows('ไม่ต้องไป', 'ต้อง=must')).toEqual(['ไม่: no', 'ต้อง: must', 'ไป: go']);
  });

  it('has a meaning and a sound for every part of the joined words', () => {
    for (const [thai, english] of Object.entries(JOINED_WORDS)) {
      const parts = thai.split('+');
      expect(parts.length, thai).toBeGreaterThan(1);
      expect(english.trim(), thai).toBeTruthy();
      expect(parts.filter((p) => !dict.has(p.normalize('NFC'))), thai).toEqual([]);
    }
  });
});
