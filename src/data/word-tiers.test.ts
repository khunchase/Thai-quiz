import { expect, it } from 'vitest';
import { STARTER_WORDS } from './starter-words';
import { EVERYDAY_WORDS, LESS_COMMON_WORDS } from './word-tiers';

it('ranks only real words, each once', () => {
  const ids = new Set(STARTER_WORDS.map((w) => w.id));
  const ranked = [...EVERYDAY_WORDS, ...LESS_COMMON_WORDS];
  expect(ranked.filter((id) => !ids.has(id))).toEqual([]);
  expect(new Set(ranked).size).toBe(ranked.length);
});
