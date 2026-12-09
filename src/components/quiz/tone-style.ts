import type { Tone } from '../../lib/tone';

/** One color per tone, so a syllable's color tells you how it's said. */
export const TONE_STYLE: Record<Tone, { text: string; chip: string }> = {
  mid: { text: 'text-tone-mid', chip: 'bg-tone-mid/15 text-tone-mid' },
  low: { text: 'text-tone-low', chip: 'bg-tone-low/15 text-tone-low' },
  falling: { text: 'text-tone-falling', chip: 'bg-tone-falling/15 text-tone-falling' },
  high: { text: 'text-tone-high', chip: 'bg-tone-high/15 text-tone-high' },
  rising: { text: 'text-tone-rising', chip: 'bg-tone-rising/15 text-tone-rising' },
};

/** Pitch shapes on a 20×12 box, top = high. */
export const CONTOUR: Record<Tone, string> = {
  mid: 'M2 6 L18 6',
  low: 'M2 8 L18 10.5',
  falling: 'M2 4 Q7 1.5 10 4 T18 11',
  high: 'M2 4 Q12 4 18 1.5',
  rising: 'M2 8 Q8 11 12 8 T18 1.5',
};

/** The five tones in the usual teaching order: mid, low, falling, high, rising. */
export const TONE_ORDER: { tone: Tone; label: string }[] = [
  { tone: 'mid', label: 'Mid' },
  { tone: 'low', label: 'Low' },
  { tone: 'falling', label: 'Falling' },
  { tone: 'high', label: 'High' },
  { tone: 'rising', label: 'Rising' },
];

export const TONE_LABEL = Object.fromEntries(TONE_ORDER.map((t) => [t.tone, t.label])) as Record<Tone, string>;
