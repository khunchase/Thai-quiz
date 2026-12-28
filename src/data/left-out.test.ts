import { describe, expect, it } from 'vitest';
import { examplesOf, withExampleSentence } from './example-sentences';
import { LEFT_OUT, LEFT_OUT_MEANINGS } from './left-out';
import { REPLIES } from './replies';
import { STARTER_WORDS } from './starter-words';

describe('LEFT_OUT', () => {
  it('is only about sentences the app has, word for word', () => {
    const examples = STARTER_WORDS.map(withExampleSentence).flatMap(examplesOf);
    const said = REPLIES.flatMap((r) => [r.line, r.answer]);
    const shown = new Set([...examples, ...said].map((s) => s.thai.normalize('NFC')));
    expect([...LEFT_OUT.keys()].filter((thai) => !shown.has(thai))).toEqual([]);
  });

  it('says what each word put back means', () => {
    const words = [...LEFT_OUT.values()].flatMap((pieces) => pieces.filter((_, i) => i % 2));
    expect(words.length).toBeGreaterThan(0);
    expect(words.filter((thai) => !LEFT_OUT_MEANINGS[thai])).toEqual([]);
  });
});
