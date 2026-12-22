import { expect, it } from 'vitest';
import { PracticeClock } from './practice-clock';

it('counts the time between answers', () => {
  const c = new PracticeClock(0);
  expect(c.answer(20_000)).toBe(20);
  expect(c.answer(35_000)).toBe(15);
});

it('caps one gap at 90 seconds', () => {
  expect(new PracticeClock(0).answer(600_000)).toBe(90);
});

it('does not count time while hidden, and keeps what came before', () => {
  const c = new PracticeClock(0);
  expect(c.pause(30_000)).toBe(30);
  c.resume(500_000);
  expect(c.answer(510_000)).toBe(10);
});

it('shares one 90 second cap across pauses in the same gap', () => {
  const c = new PracticeClock(0);
  expect(c.pause(80_000)).toBe(80);
  c.resume(100_000);
  expect(c.answer(200_000)).toBe(10);
});

it('ignores a second pause, an answer while paused, and a clock set back', () => {
  const c = new PracticeClock(10_000);
  expect(c.pause(5_000)).toBe(0);
  expect(c.pause(50_000)).toBe(0);
  expect(c.answer(60_000)).toBe(0);
});
