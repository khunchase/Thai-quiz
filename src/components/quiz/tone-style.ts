import type { Tone } from '../../lib/tone';

/** One color per tone, so a syllable's color tells you how it's said. */
export const TONE_STYLE: Record<Tone, { text: string; chip: string }> = {
  mid: { text: 'text-tone-mid', chip: 'bg-tone-mid/15 text-tone-mid' },
  low: { text: 'text-tone-low', chip: 'bg-tone-low/15 text-tone-low' },
  falling: { text: 'text-tone-falling', chip: 'bg-tone-falling/15 text-tone-falling' },
  high: { text: 'text-tone-high', chip: 'bg-tone-high/15 text-tone-high' },
  rising: { text: 'text-tone-rising', chip: 'bg-tone-rising/15 text-tone-rising' },
};

/**
 * Pitch shapes on a 20×12 box, top = high, drawn like the classic Thai tone
 * chart. The five pitch levels sit at y = 1, 3.5, 6, 8.5, 11.
 */
export const CONTOUR: Record<Tone, string> = {
  mid: 'M2 6 C8 6 13 6.2 18 6.8',
  low: 'M2 7.5 C7 8.5 12 10 18 11',
  falling: 'M2 3.5 C5 1.5 8 1 11 3 C14 5.5 16 9 18 11',
  high: 'M2 4 C6 4.6 10 4.4 13 3 C15 2 17 1.2 18 1',
  rising: 'M2 8 Q8 11 12 8 T18 1.5',
};

/** The five pitch levels of the tone chart, for drawing its staff. */
export const PITCH_LEVELS = [1, 3.5, 6, 8.5, 11];

/** The five tones in the usual teaching order: mid, low, falling, high, rising. */
export const TONE_ORDER: { tone: Tone; label: string }[] = [
  { tone: 'mid', label: 'Mid' },
  { tone: 'low', label: 'Low' },
  { tone: 'falling', label: 'Falling' },
  { tone: 'high', label: 'High' },
  { tone: 'rising', label: 'Rising' },
];

export const TONE_LABEL = Object.fromEntries(TONE_ORDER.map((t) => [t.tone, t.label])) as Record<Tone, string>;
