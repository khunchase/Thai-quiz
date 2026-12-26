import { describe, expect, it } from 'vitest';
import { RELATED_WORDS, type RelatedWord } from '../data/related-words';
import { STARTER_WORDS } from '../data/starter-words';
import type { Word } from '../types/word';
import { relatedCard } from './related-words';

describe('similar words and opposites', () => {
  const byId = new Map(STARTER_WORDS.map((w) => [w.id, w]));
  const entries = Object.entries(RELATED_WORDS).map(([id, r]) => [id, [...(r.similar ?? []), ...(r.opposite ?? [])]] as const);

  it('belong to real words, and never list a word twice or under itself', () => {
    expect(entries.filter(([id]) => !byId.has(id)).map(([id]) => id)).toEqual([]);
    const repeated = entries.filter(([id, rows]) => new Set([byId.get(id)?.thai, ...rows.map(([thai]) => thai)]).size !== rows.length + 1);
    expect(repeated.map(([id]) => id)).toEqual([]);
  });

  it('are complete, and every similar word says how it differs', () => {
    expect(entries.filter(([, rows]) => !rows.length || rows.some((row) => row.some((text) => !text)))).toEqual([]);
    expect(Object.values(RELATED_WORDS).flatMap((r) => r.similar ?? []).filter((row) => !row[3])).toEqual([]);
  });

  it('open the word with the same Thai and meaning, or a stand-in', () => {
    const cool: RelatedWord = ['เย็น', 'yen', 'cool / cold (to the touch)'];
    expect(relatedCard(['เย็น', 'yen', 'evening'], STARTER_WORDS).id).toBe('time-evening');
    expect(relatedCard(cool, STARTER_WORDS)).toMatchObject({ id: 'block:เย็น', pronunciation: 'yen', english: cool[2] });
    expect(relatedCard(['ศีรษะ', 'sǐi sà', 'head'], STARTER_WORDS).id).toBe('sign-head-formal');
    const own: Word = { id: 'word-1', custom: true, thai: 'เย็น', romanization: 'yen', english: 'Cool / cold (to the touch) ', categoryId: 'my-words' };
    expect(relatedCard(cool, [...STARTER_WORDS, own])).toBe(own);
  });
});
