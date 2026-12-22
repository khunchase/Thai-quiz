import { describe, expect, it } from 'vitest';
import { isListeningPaused } from './listening-pause';

const NOW = 1_800_000_000_000;
const minutes = (n: number) => n * 60_000;

describe('isListeningPaused', () => {
  it('lasts until the end time, and not after', () => {
    expect(isListeningPaused(NOW + minutes(30), NOW)).toBe(true);
    expect(isListeningPaused(NOW + 1, NOW)).toBe(true);
    expect(isListeningPaused(NOW, NOW)).toBe(false);
  });

  it('is off when never used, or when the clock was turned back', () => {
    expect(isListeningPaused(0, NOW)).toBe(false);
    expect(isListeningPaused(NOW + minutes(31), NOW)).toBe(false);
  });
});
