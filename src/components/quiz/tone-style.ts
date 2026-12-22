import type { Tone } from '../../lib/tone';

/** One color per tone, so a syllable's color tells you how it's said. Chips sit on the ground color, where every tone reads. */
export const TONE_STYLE: Record<Tone, { text: string; chip: string }> = {
  mid: { text: 'text-tone-mid', chip: 'bg-app-bg text-tone-mid' },
  low: { text: 'text-tone-low', chip: 'bg-app-bg text-tone-low' },
  falling: { text: 'text-tone-falling', chip: 'bg-app-bg text-tone-falling' },
  high: { text: 'text-tone-high', chip: 'bg-app-bg text-tone-high' },
  rising: { text: 'text-tone-rising', chip: 'bg-app-bg text-tone-rising' },
};

/** Pitch shapes on a 48×20 box, top = high, after the classic Thai tone chart. */
export const CONTOUR: Record<Tone, string> = {
  mid: 'M3 10H45',
  low: 'M3 13C16 14 30 16 45 17',
  falling: 'M3 4C16 2 28 7 45 17',
  high: 'M3 8C18 8 32 6 45 2',
  rising: 'M3 13C16 19 28 17 45 3',
};

/** The five pitch levels of the tone chart on a 12-tall box, for drawing its staff. */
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
