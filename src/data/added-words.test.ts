import { describe, expect, it } from 'vitest';
import { partOfSpeech } from '../lib/part-of-speech';
import { ADDED_EVERYDAY_WORDS, ADDED_LESS_COMMON_WORDS, ADDED_WORD_CLASSIFIERS, OTHER_WORDS } from './added-word-facts';
import { ADDED_WORDS, ADDED_WORD_IDS } from './added-words';
import { CLASSIFIERS, CLASSIFIER_WORDS, classifierFor } from './classifiers';
import { EXTRA_BREAKDOWNS } from './extra-breakdowns';
import { STARTER_WORDS } from './starter-words';
import { BLOCK_GLOSSARY } from './word-order';

const bare = (thai: string) => thai.replace(/\s+/g, '').normalize('NFC');

describe('added words', () => {
  it('are 1,000 more, after every first word, with ids and spellings of their own', () => {
    expect(ADDED_WORD_IDS.size).toBe(1000);
    expect(STARTER_WORDS.slice(-1000)).toEqual(ADDED_WORDS);
    const first = STARTER_WORDS.slice(0, -1000);
    expect(first.filter((w) => ADDED_WORD_IDS.has(w.id))).toEqual([]);
    const spelled = new Set(first.map((w) => bare(w.thai)));
    expect(ADDED_WORDS.filter((w) => spelled.has(bare(w.thai))).map((w) => w.id)).toEqual([]);
    expect(new Set(ADDED_WORDS.map((w) => bare(w.thai))).size).toBe(1000);
  });

  it('have a level, a part of speech, and parts that spell them', () => {
    for (const w of ADDED_WORDS) {
      expect(w.level).toBeGreaterThan(0);
      expect([w.thai, partOfSpeech(w.thai, w.english)]).not.toContain(null);
      for (const p of w.breakdown ?? []) expect([p.thai, partOfSpeech(p.thai, p.english)]).not.toContain(null);
      if (w.breakdown) expect(bare(w.breakdown.map((p) => p.thai).join(''))).toBe(bare(w.thai));
    }
    expect(partOfSpeech('คืน', 'to give back / return')).toBe('v.');
    expect(partOfSpeech('คืน', 'night')).toBe('n.');
  });

  it('are the words the other lists name', () => {
    const counted = Object.values(ADDED_WORD_CLASSIFIERS).flat();
    expect([...ADDED_EVERYDAY_WORDS, ...ADDED_LESS_COMMON_WORDS, ...counted].filter((id) => !ADDED_WORD_IDS.has(id))).toEqual([]);
    expect(Object.keys(ADDED_WORD_CLASSIFIERS).filter((c) => !CLASSIFIERS[c])).toEqual([]);
    expect(classifierFor(ADDED_WORDS.find((w) => w.thai === 'หมูปิ้ง')!)?.thai).toBe('ไม้');
  });

  it('bring no classifier cards, which would need example sentences', () => {
    expect(CLASSIFIER_WORDS).toHaveLength(36);
  });

  it('leave parts and blocks that are another word to their own card', () => {
    const parts = STARTER_WORDS.flatMap((w) => w.breakdown ?? EXTRA_BREAKDOWNS[w.thai] ?? []);
    const senses = new Set([...parts, ...Object.entries(BLOCK_GLOSSARY).map(([thai, g]) => ({ thai, ...g }))].map((p) => `${p.thai}|${p.english}`));
    expect([...OTHER_WORDS].filter((sense) => !senses.has(sense))).toEqual([]);
  });
});
