/** Marks that sit above or below a letter and take no width of their own. */
const STACKED = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g;
/** A usual letter width, in ems, for the three Thai fonts at the weights used. */
const LETTER_WIDTH = 0.66;

/**
 * A font size that keeps Thai on one line: `largest` (any CSS length), or smaller when the text would be wider than
 * the nearest `@container`. Below `smallest` px it wraps instead. Pass a bigger `letterWidth` where wide letters have
 * no room to spare: looped ones average up to 0.75 in a word.
 */
export function fitThai(text: string, largest: string, smallest = 28, letterWidth = LETTER_WIDTH): string {
  const letters = Math.max(1, text.replace(STACKED, '').length);
  return `max(${smallest}px, min(${largest}, ${(100 / (letters * letterWidth)).toFixed(2)}cqw))`;
}
