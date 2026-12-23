import { describe, expect, it } from 'vitest';
import { isPaused } from './question-pause';

const NOW = 1_800_000_000_000;
const minutes = (n: number) => n * 60_000;

describe('isPaused', () => {
  it('lasts until the end time, and not after', () => {
    expect(isPaused(NOW + minutes(30), NOW)).toBe(true);
    expect(isPaused(NOW + 1, NOW)).toBe(true);
    expect(isPaused(NOW, NOW)).toBe(false);
  });

  it('is off when never used, or when the clock was turned back', () => {
    expect(isPaused(0, NOW)).toBe(false);
    expect(isPaused(NOW + minutes(31), NOW)).toBe(false);
  });
});
