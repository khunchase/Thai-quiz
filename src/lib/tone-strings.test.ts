import { expect, it } from 'vitest';
import type { Tone } from './tone';
import { TONE_RULES } from './tone-rules';
import { flat, stringPicture } from './tone-strings';

/** The tone a string looks like, from its height at the start, middle and end; y grows downwards. */
function looksLike([start, middle, end]: number[], half: boolean): Tone {
  if (half) return middle < start ? 'high' : 'low';
  if (start === middle && middle === end) return 'mid';
  if (middle > start) return end > middle ? 'low' : 'rising';
  return end < middle ? 'high' : 'falling';
}

it("bends every rule's string into the shape of its tone", () => {
  const drawn = TONE_RULES.flatMap((rule) => {
    const picture = stringPicture(rule);
    if (!picture) return [];
    const ys = [...picture.strings[rule.cls].matchAll(/(\d+) (\d+)/g)].map((m) => Number(m[2]));
    expect(ys).toHaveLength(7);
    expect([rule.id, looksLike([ys[0], ys[3], ys[6]], picture.half)]).toEqual([rule.id, rule.tone]);
    return rule.id;
  });
  expect(drawn).toHaveLength(13);
});

it('starts a string flat', () => {
  expect(flat('M0 28C60 30 80 56 120 56')).toBe('M0 28C60 28 80 28 120 28');
});
