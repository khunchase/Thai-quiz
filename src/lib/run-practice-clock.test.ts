import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useProgressStore } from '../stores/progress-store';
import { runPracticeClock } from './run-practice-clock';
import { waitingSeconds } from './waiting-time';

const progress = () => useProgressStore.getState();
const page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
const seconds = (n: number) => vi.advanceTimersByTime(n * 1000);
function show(visibilityState: 'visible' | 'hidden') {
  page.visibilityState = visibilityState;
  page.dispatchEvent(new Event('visibilitychange'));
}

beforeEach(() => {
  vi.useFakeTimers({ now: new Date(2026, 11, 22, 12) });
  page.visibilityState = 'visible';
  vi.stubGlobal('document', page);
  vi.stubGlobal('window', new EventTarget());
  progress().resetProgress();
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('never touches the progress store when practice pauses', () => {
  progress().recordAnswer('w', 4, true);
  const before = progress();
  const onChange = vi.fn();
  const unsubscribe = useProgressStore.subscribe(onChange);

  const clock = runPracticeClock();
  seconds(10);
  show('hidden');
  seconds(500);
  show('visible');
  seconds(5);
  window.dispatchEvent(new Event('pagehide'));
  window.dispatchEvent(new Event('pageshow'));
  seconds(2);
  clock.stop();
  unsubscribe();

  expect(onChange).not.toHaveBeenCalled();
  expect(progress()).toBe(before);
  expect(waitingSeconds('2026-12-22')).toBe(17);
});

it('saves the waiting time with the next answer, once, even after the app was closed', async () => {
  const first = runPracticeClock();
  seconds(20);
  first.stop();

  await useProgressStore.persist.rehydrate();
  const second = runPracticeClock();
  seconds(5);
  second.answer();
  expect(progress().dailyLog['2026-12-22'].seconds).toBe(25);
  expect(waitingSeconds('2026-12-22')).toBe(0);
  seconds(3);
  second.answer();
  second.stop();
  expect(progress().dailyLog['2026-12-22'].seconds).toBe(28);
});

it('saves the time in one change to the store', () => {
  const clock = runPracticeClock();
  seconds(10);
  show('hidden');
  show('visible');
  seconds(5);
  const onChange = vi.fn();
  const unsubscribe = useProgressStore.subscribe(onChange);
  clock.answer();
  unsubscribe();
  clock.stop();
  expect(onChange).toHaveBeenCalledTimes(1);
});

it('files time under the day it was practised', () => {
  vi.setSystemTime(new Date(2026, 11, 22, 23, 59));
  const clock = runPracticeClock();
  seconds(30);
  show('hidden');
  seconds(600);
  show('visible');
  seconds(12);
  clock.answer();
  clock.stop();
  expect(progress().dailyLog['2026-12-22']).toMatchObject({ date: '2026-12-22', seconds: 30 });
  expect(progress().dailyLog['2026-12-23']).toMatchObject({ date: '2026-12-23', seconds: 12 });
});

it('does not count time before a hidden page is shown, or after it stops', () => {
  page.visibilityState = 'hidden';
  const clock = runPracticeClock();
  seconds(30);
  clock.stop();
  show('visible');
  seconds(30);
  show('hidden');
  expect(waitingSeconds('2026-12-22')).toBe(0);
});
