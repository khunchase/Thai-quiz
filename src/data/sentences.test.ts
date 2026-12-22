import { describe, expect, it } from 'vitest';
import { CONJUNCTION_WORDS, CONNECTOR_INFO, fillBlank } from './conjunctions';
import { examplesOf, withExampleSentence } from './example-sentences';
import { SECOND_EXAMPLES } from './second-examples';
import { STARTER_WORDS } from './starter-words';
import { BLOCK_GLOSSARY, ORDER_SENTENCES, acceptedOrders } from './word-order';

const spelled = new Set([...STARTER_WORDS.map((w) => w.thai.replace(/\s+/g, '')), ...Object.keys(BLOCK_GLOSSARY)]);
const bare = (thai: string) => thai.replace(/\s/g, '');

describe('second examples', () => {
  it('gives every built-in word one, with the word in it exactly once', () => {
    expect(Object.keys(SECOND_EXAMPLES).sort()).toEqual(STARTER_WORDS.map((w) => w.id).sort());
    const odd = STARTER_WORDS.filter((w) => SECOND_EXAMPLES[w.id][0].split(w.thai).length !== 2);
    expect(odd.map((w) => w.id)).toEqual([]);
  });

  it('never repeats a sentence among them, and shows two on every card', () => {
    const thai = Object.values(SECOND_EXAMPLES).map(([t]) => bare(t));
    expect(new Set(thai).size).toBe(thai.length);
    expect(STARTER_WORDS.filter((w) => examplesOf(withExampleSentence(w)).length !== 2).map((w) => w.id)).toEqual([]);
  });
});

describe('connector sentences', () => {
  it('has six different ones per connector, each with one blank and one bracketed answer', () => {
    expect(CONJUNCTION_WORDS).toHaveLength(37);
    const all = CONJUNCTION_WORDS.flatMap((w) => CONNECTOR_INFO[w.id].sentences.map((s) => bare(fillBlank(s, w))));
    expect(new Set(all).size).toBe(37 * 6);
    for (const { sentences } of Object.values(CONNECTOR_INFO)) {
      expect(sentences).toHaveLength(6);
      for (const s of sentences) {
        expect(s.thai.split('___')).toHaveLength(2);
        expect(s.english.match(/\[[^\]]+\]/g)).toHaveLength(1);
        for (const id of s.alsoOk ?? []) expect(CONNECTOR_INFO).toHaveProperty(id);
      }
    }
  });
});

describe('word-order sentences', () => {
  const all = Object.values(ORDER_SENTENCES).flat();

  it('has 174 different ones, each on a real word', () => {
    expect(new Set(all.map((s) => s.chunks.join(''))).size).toBe(174);
    const ids = new Set(STARTER_WORDS.map((w) => w.id));
    expect(Object.keys(ORDER_SENTENCES).filter((id) => !ids.has(id))).toEqual([]);
  });

  it('lists only orders of the same blocks, and can say what each block means', () => {
    for (const s of all) {
      const blocks = [...s.chunks].sort();
      for (const order of acceptedOrders(s)) expect([...order].sort()).toEqual(blocks);
    }
    const unknown = all.flatMap((s) => s.chunks).filter((c) => !spelled.has(c) && !spelled.has(c.replace(/ๆ$/, '')));
    expect(unknown).toEqual([]);
  });
});
