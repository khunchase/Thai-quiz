import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useProgressStore } from '../stores/progress-store';
import { addWaitingTime, clearWaitingTime, subscribeWaitingTime, takeWaitingTime, waitingSeconds } from './waiting-time';

const KEY = 'thai-quiz-pending-time';
const saved = () => JSON.parse(localStorage.getItem(KEY) ?? 'null');

beforeEach(() => localStorage.removeItem(KEY));

describe('waiting practice time', () => {
  it('adds up per day in its own key', () => {
    addWaitingTime('2026-12-22', 30);
    addWaitingTime('2026-12-22', 15);
    addWaitingTime('2026-12-23', 5);
    expect(saved()).toEqual({ '2026-12-22': 45, '2026-12-23': 5 });
    expect(waitingSeconds('2026-12-22')).toBe(45);
    expect(waitingSeconds('2026-12-24')).toBe(0);
  });

  it('adds to what another window has written since', () => {
    addWaitingTime('2026-12-22', 30);
    localStorage.setItem(KEY, JSON.stringify({ '2026-12-22': 100 }));
    addWaitingTime('2026-12-22', 5);
    expect(waitingSeconds('2026-12-22')).toBe(105);
  });

  it('is handed over once', () => {
    addWaitingTime('2026-12-22', 30);
    expect(takeWaitingTime()).toEqual({ '2026-12-22': 30 });
    expect(takeWaitingTime()).toEqual({});
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('ignores zero and negative time', () => {
    addWaitingTime('2026-12-22', 0);
    addWaitingTime('2026-12-22', -5);
    expect(localStorage.getItem(KEY)).toBeNull();
  });

  it('ignores anything malformed and starts afresh', () => {
    for (const bad of ['{oops', 'null', '7', '"x"', '[60]']) {
      localStorage.setItem(KEY, bad);
      expect(waitingSeconds('2026-12-22')).toBe(0);
      expect(takeWaitingTime()).toEqual({});
      localStorage.setItem(KEY, bad);
      addWaitingTime('2026-12-22', 3);
      expect(saved()).toEqual({ '2026-12-22': 3 });
    }
    localStorage.setItem(KEY, JSON.stringify({ '2026-12-22': 4, '2026-12-23': 'x', '2026-12-24': -1, __proto: 9 }));
    expect(takeWaitingTime()).toEqual({ '2026-12-22': 4 });
  });

  it('puts up with blocked storage', () => {
    const real = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')!;
    Object.defineProperty(globalThis, 'localStorage', {
      configurable: true,
      get() {
        throw new Error('blocked');
      },
    });
    try {
      addWaitingTime('2026-12-22', 30);
      expect(waitingSeconds('2026-12-22')).toBe(0);
      expect(takeWaitingTime()).toEqual({});
      clearWaitingTime();
    } finally {
      Object.defineProperty(globalThis, 'localStorage', real);
    }
  });

  it('tells the screen when it changes', () => {
    const onChange = vi.fn();
    const stop = subscribeWaitingTime(onChange);
    addWaitingTime('2026-12-22', 1);
    takeWaitingTime();
    expect(onChange).toHaveBeenCalledTimes(2);
    stop();
    addWaitingTime('2026-12-22', 1);
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('is cleared by resetting progress', () => {
    addWaitingTime('2026-12-22', 30);
    useProgressStore.getState().resetProgress();
    expect(localStorage.getItem(KEY)).toBeNull();
  });
});
