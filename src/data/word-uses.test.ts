import { expect, it } from 'vitest';
import { SENTENCES_WITH_USES, joinIdiom, mistakeNote, wordUseIn } from './word-uses';
import { ORDER_SENTENCES } from './word-order';

const mop = ORDER_SENTENCES['household-mop'].find((s) => s.chunks.includes('ร้องเพลง'))!;

it('explains a word only in Order sentences that have it', () => {
  const all = Object.values(ORDER_SENTENCES).flat();
  for (const thai of SENTENCES_WITH_USES) {
    const sentence = all.find((s) => s.chunks.join('') === thai);
    expect(sentence, thai).toBeDefined();
    const use = wordUseIn(sentence!.chunks)!;
    expect(joinIdiom(sentence!.chunks, use).map((b) => b.join(''))).toContain(use.thai);
    for (const example of use.examples) expect(example.thai).toContain(use.thai);
  }
});

it('says so when ไป was put before the verb, and only then', () => {
  expect(mistakeNote(mop.chunks, 'แม่ ไป ถูพื้น ด้วย ไป ร้องเพลง ด้วย'.split(' '))).toContain('ไปถูพื้น');
  expect(mistakeNote(mop.chunks, 'แม่ ถูพื้น ด้วย ไป ร้องเพลง ด้วย ไป'.split(' '))).toBeDefined();
  expect(mistakeNote(mop.chunks, 'ถูพื้น แม่ ไป ด้วย ร้องเพลง ไป ด้วย'.split(' '))).toBeUndefined();
  expect(mistakeNote(mop.chunks, [])).toBeUndefined();
});

it('says so when ก็ was not right before ได้', () => {
  const sit = 'คุณ จะ นั่ง ตรง ไหน ก็ ได้ ครับ'.split(' ');
  expect(mistakeNote(sit, 'คุณ ก็ จะ นั่ง ตรง ไหน ได้ ครับ'.split(' '))).toContain('คุณก็จะนั่ง');
  expect(mistakeNote(sit, 'จะ คุณ นั่ง ตรง ไหน ก็ ได้ ครับ'.split(' '))).toBeUndefined();
});

it('puts the blocks of an idiom together, and leaves other sentences as they are', () => {
  const sit = 'คุณ จะ นั่ง ตรง ไหน ก็ ได้ ครับ'.split(' ');
  expect(joinIdiom(sit, wordUseIn(sit)).slice(-2)).toEqual([['ก็', 'ได้'], ['ครับ']]);
  expect(joinIdiom(mop.chunks, wordUseIn(mop.chunks))).toEqual(mop.chunks.map((c) => [c]));
});
