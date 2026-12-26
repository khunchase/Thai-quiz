import type { ConsonantClass } from './tone';
import type { ToneRule } from './tone-rules';

/*
 * A picture to remember the tone rules by: one string per consonant class, bent by what the syllable has. The bent
 * string looks like the tone's accent (falling â goes up and down). It isn't the voice's pitch.
 */

/** Where the piece that bends the strings is: a live syllable's hangs from the top, ้ is a big one, the rest are below. */
export type Shape = 'live' | 'bottom' | 'top';

/** On a 240×150 box, each with a point at x = 120. */
export const STRINGS: Record<Shape, Record<ConsonantClass, string>> = {
  live: {
    high: 'M0 28C60 30 80 56 120 56C160 56 200 40 240 22',
    mid: 'M0 78C60 78 80 78 120 78C160 78 200 78 240 78',
    low: 'M0 122C60 122 80 122 120 122C160 122 200 122 240 122',
  },
  bottom: {
    high: 'M0 28C40 36 80 48 120 64C160 82 200 104 240 124',
    mid: 'M0 72C40 74 80 78 120 86C160 95 200 112 240 129',
    low: 'M0 124C50 122 80 96 120 96C160 96 200 116 240 135',
  },
  top: {
    high: 'M0 34C50 28 80 15 120 15C160 15 200 34 240 54',
    mid: 'M0 78C45 66 72 24 120 24C162 24 205 46 240 63',
    low: 'M0 128C40 119 80 110 120 101C160 92 200 83 240 74',
  },
};

const MOVES: Record<Shape, Record<ConsonantClass, string>> = {
  live: { high: 'is pushed down and springs back up', mid: 'stays flat', low: 'stays flat' },
  bottom: { high: 'slides down', mid: 'slides down', low: 'is pushed up, then comes down' },
  top: { high: 'goes over the top, then down', mid: 'goes over the top, then down', low: 'climbs' },
};

/** The rule's picture, or undefined for ๊ and ๋: they're only written on mid class, so there's nothing to compare. */
export function stringPicture(rule: ToneRule) {
  if (rule.mark === '๊' || rule.mark === '๋') return undefined;
  const shape: Shape = rule.mark === '้' ? 'top' : rule.mark || !rule.live ? 'bottom' : 'live';
  // A short vowel is over before the string comes down, so only half the box is seen.
  const half = rule.longVowel === false;
  const move = half ? 'is only seen going up, as the vowel is short' : MOVES[shape][rule.cls];
  return { shape, half, move, strings: STRINGS[shape] };
}

/** Where a string starts. */
export const startY = (string: string) => Number(string.match(/^M0 (\d+)/)![1]);

/** The string before it's bent, with the same points, so that one can turn into the other. */
export const flat = (string: string) => string.replace(/(\d+) \d+/g, `$1 ${startY(string)}`);
