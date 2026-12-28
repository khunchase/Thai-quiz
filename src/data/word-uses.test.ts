import { expect, it } from 'vitest';
import { SENTENCES_WITH_USES, misplacedNote, wordUseIn } from './word-uses';
import { ORDER_SENTENCES } from './word-order';

const mop = ORDER_SENTENCES['household-mop'].find((s) => s.chunks.includes('ร้องเพลง'))!;

it('explains a word only in Order sentences that have it', () => {
  const all = Object.values(ORDER_SENTENCES).flat();
  for (const thai of SENTENCES_WITH_USES) {
    const sentence = all.find((s) => s.chunks.join('') === thai);
    expect(sentence, thai).toBeDefined();
    const use = wordUseIn(sentence!.chunks)!;
    expect(sentence!.chunks).toContain(use.thai);
    expect(use.example.thai).toContain(use.thai);
  }
});

it('says so when ไป was put before the verb, and only then', () => {
  const use = wordUseIn(mop.chunks)!;
  expect(misplacedNote(use, 'แม่ ไป ถูพื้น ด้วย ไป ร้องเพลง ด้วย'.split(' '))).toContain('ไปถูพื้น');
  expect(misplacedNote(use, 'แม่ ถูพื้น ด้วย ไป ร้องเพลง ด้วย ไป'.split(' '))).toBeDefined();
  expect(misplacedNote(use, 'ถูพื้น แม่ ไป ด้วย ร้องเพลง ไป ด้วย'.split(' '))).toBeUndefined();
  expect(misplacedNote(use, [])).toBeUndefined();
});
