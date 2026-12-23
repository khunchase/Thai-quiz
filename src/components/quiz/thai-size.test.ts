import { expect, test } from 'vitest';
import { fitThai } from './thai-size';

/** The size `fitThai` gives in a box this wide. */
const sizeIn = (box: number, css: string) => {
  const [, smallest, largest, cqw] = css.match(/^max\((.+)px, min\((.+)px, (.+)cqw\)\)$/)!.map(Number);
  return Math.max(smallest, Math.min(largest, (cqw * box) / 100));
};

test("a word in a card section's narrow Thai column fits with its wide looped letters", () => {
  // Marks above and below take no room, so these are 4, 5 and 6 letters.
  for (const [thai, letters] of [['หนอน', 4], ['อังกฤษ', 5], ['ประมาณ', 6]] as const)
    expect(sizeIn(80, fitThai(thai, '27px', 16, 0.75)) * letters * 0.75).toBeLessThanOrEqual(80.1);
  expect(sizeIn(80, fitThai('ขี้', '27px', 18, 0.75))).toBe(27);
});
