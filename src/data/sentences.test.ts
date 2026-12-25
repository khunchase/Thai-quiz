import { describe, expect, it } from 'vitest';
import { ADDED_EXAMPLES } from './added-examples';
import { ADDED_WORD_IDS } from './added-words';
import { CONJUNCTION_WORDS, CONNECTOR_INFO, fillBlank } from './conjunctions';
import { CONNECTOR_COMPARISONS, CONNECTOR_NOTES } from './connector-usage';
import { examplesOf, withExampleSentence } from './example-sentences';
import { MORE_EXAMPLES } from './more-examples';
import { SECOND_EXAMPLES } from './second-examples';
import { STARTER_WORDS } from './starter-words';
import { BLOCK_GLOSSARY, ORDER_SENTENCES, acceptedOrders } from './word-order';

const spelled = new Set([...STARTER_WORDS.map((w) => w.thai.replace(/\s+/g, '')), ...Object.keys(BLOCK_GLOSSARY)]);
const bare = (thai: string) => thai.replace(/\s/g, '');

describe('added examples', () => {
  const [later, first] = [true, false].map((isLater) => STARTER_WORDS.filter((w) => ADDED_WORD_IDS.has(w.id) === isLater));
  /** Every sentence added to a first word's own one, and all of a later word's: [word, thai]. */
  const added = [
    ...first.flatMap((w) => [SECOND_EXAMPLES[w.id], ...MORE_EXAMPLES[w.id]].map(([thai]) => [w, thai] as const)),
    ...later.flatMap((w) => ADDED_EXAMPLES[w.id].map(([thai]) => [w, thai] as const)),
  ];

  it('are three for every first word and four for every later one, with the word in each exactly once', () => {
    const ids = first.map((w) => w.id).sort();
    expect(Object.keys(SECOND_EXAMPLES).sort()).toEqual(ids);
    expect(Object.keys(MORE_EXAMPLES).sort()).toEqual(ids);
    expect(Object.keys(ADDED_EXAMPLES).sort()).toEqual(later.map((w) => w.id).sort());
    expect(added).toHaveLength(first.length * 3 + later.length * 4);
    expect(added.filter(([w, thai]) => thai.split(w.thai).length !== 2).map(([w, thai]) => `${w.id} ${thai}`)).toEqual([]);
  });

  it('never repeat, and make four with the first one on every card', () => {
    expect(new Set(added.map(([, thai]) => bare(thai))).size).toBe(added.length);
    const cards = STARTER_WORDS.map((w) => examplesOf(withExampleSentence(w)));
    expect(cards.filter((list) => new Set(list.map((e) => bare(e.thai))).size !== 4)).toEqual([]);
  });
});

describe('connector sentences', () => {
  it('has twenty-four different ones per connector, each with one blank and one bracketed answer', () => {
    expect(CONJUNCTION_WORDS).toHaveLength(37);
    const all = CONJUNCTION_WORDS.flatMap((w) => CONNECTOR_INFO[w.id].sentences.map((s) => bare(fillBlank(s, w))));
    expect(new Set(all).size).toBe(37 * 24);
    for (const { sentences } of Object.values(CONNECTOR_INFO)) {
      expect(sentences).toHaveLength(24);
      for (const s of sentences) {
        expect(s.thai.split('___')).toHaveLength(2);
        expect(s.english.match(/\[[^\]]+\]/g)).toHaveLength(1);
        for (const id of s.alsoOk ?? []) expect(CONNECTOR_INFO).toHaveProperty(id);
      }
    }
  });
});

describe('connector notes and comparisons', () => {
  it('cover every connector, with real ones to choose from and sentences of their own', () => {
    const ids = CONJUNCTION_WORDS.map((w) => w.id).sort();
    expect(Object.keys(CONNECTOR_NOTES).sort()).toEqual(ids);
    expect(Object.keys(CONNECTOR_COMPARISONS).sort()).toEqual(ids);
    const plain = new Set(ids.flatMap((id) => CONNECTOR_INFO[id].sentences.map((s) => s.thai)));
    const all = Object.entries(CONNECTOR_COMPARISONS).flatMap(([id, list]) => list.map((s) => ({ id, ...s })));
    expect(new Set(all.map((s) => s.id + s.thai)).size).toBe(348);
    for (const { id, thai, against, why } of all) {
      expect(thai.split('___'), thai).toHaveLength(2);
      expect(plain.has(thai), thai).toBe(false);
      expect(why).toBeTruthy();
      expect(against!.length).toBeGreaterThan(0);
      expect(against).not.toContain(id);
      expect(against!.filter((other) => !ids.includes(other))).toEqual([]);
    }
  });
});

describe('word-order sentences', () => {
  const all = Object.values(ORDER_SENTENCES).flat();

  it('has 759 different ones, each on a real word', () => {
    expect(new Set(all.map((s) => s.chunks.join(''))).size).toBe(759);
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
