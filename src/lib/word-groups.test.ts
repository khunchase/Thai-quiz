import { describe, expect, it } from 'vitest';
import type { Word } from '../types/word';
import { STARTER_WORDS } from '../data/starter-words';
import { groupWords, type WordGroup } from './word-groups';
import { buildWordBooks } from './word-books';

function fake(n: number, prefix: string): Word[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `${prefix}${i}`, thai: 'ก', romanization: 'k', english: 'x', categoryId: 'misc', level: 1 as const,
  }));
}

describe('groupWords', () => {
  it('puts every word in exactly one group', () => {
    const grouped = groupWords(STARTER_WORDS).flatMap((g) => g.words.map((w) => w.id));
    expect(grouped).toHaveLength(STARTER_WORDS.length);
    expect(new Set(grouped).size).toBe(STARTER_WORDS.length);
  });

  it('orders levels, then connectors, then exam words', () => {
    expect(groupWords(STARTER_WORDS).map((g) => g.id)).toEqual(
      ['level-1', 'level-2', 'level-3', 'level-4', 'level-5', 'connectors', 'cutep']);
  });

  it('puts exactly the built-in words with no level under Connecting words', () => {
    const custom: Word = { id: 'mine', thai: 'ก', romanization: 'k', english: 'x', categoryId: 'custom-cat', custom: true };
    const connectors = groupWords([...STARTER_WORDS, custom]).find((g) => g.id === 'connectors')!;
    const noLevel = STARTER_WORDS.filter((w) => w.level === undefined).map((w) => w.id);
    expect(noLevel).toHaveLength(37);
    expect(connectors.words.map((w) => w.id)).toEqual(noLevel);
  });

  it('files an unrated custom word under level 1', () => {
    const custom: Word = { id: 'mine', thai: 'ก', romanization: 'k', english: 'x', categoryId: 'custom-cat', custom: true };
    const groups = groupWords([...STARTER_WORDS, custom]);
    expect(groups.find((g) => g.id === 'level-1')!.words.map((w) => w.id)).toContain('mine');
  });
});

describe('buildWordBooks', () => {
  it('splits a big group into books of 50 and leaves a small one whole', () => {
    const groups: WordGroup[] = [
      { id: 'level-1', name: 'Level 1 · Beginner', icon: 'cards', level: 1, words: fake(120, 'a') },
      { id: 'connectors', name: 'Connecting words', icon: 'message', words: fake(37, 'c') },
    ];
    expect(buildWordBooks(groups).map((b) => [b.name, b.words.length])).toEqual([
      ['Level 1 · Beginner — Book 1', 50], ['Level 1 · Beginner — Book 2', 50],
      ['Level 1 · Beginner — Book 3', 20], ['Connecting words', 37]]);
  });
});
