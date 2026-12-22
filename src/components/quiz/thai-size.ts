/** Marks that sit above or below a letter and take no width of their own. */
const STACKED = /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/g;
/** A generous letter width, in ems, for both Thai fonts at the weights used. */
const LETTER_WIDTH = 0.66;

/**
 * A font size that keeps Thai on one line: `largest` (any CSS length), or smaller when the text would be wider than
 * the nearest `@container`. Below `smallest` px it wraps instead.
 */
export function fitThai(text: string, largest: string, smallest = 28): string {
  const letters = Math.max(1, text.replace(STACKED, '').length);
  return `max(${smallest}px, min(${largest}, ${(100 / (letters * LETTER_WIDTH)).toFixed(2)}cqw))`;
}
