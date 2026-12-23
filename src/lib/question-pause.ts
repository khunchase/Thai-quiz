import { useEffect, useState } from 'react';
import type { QuestionType } from '../types/quiz';
import { useSettingsStore } from '../stores/settings-store';

/** Questions with a "Can't … now" button. */
export type PausableType = Extract<QuestionType, 'listening' | 'typed'>;

/** How long the button keeps those questions away. */
const PAUSE_MS = 30 * 60 * 1000;

const SETTING = { listening: 'listeningPausedUntil', typed: 'typingPausedUntil' } as const;

/** Whether a pause is still on. An end more than a full pause away means the clock was changed, so it's ignored. */
export function isPaused(pausedUntil: number, now = Date.now()): boolean {
  return pausedUntil > now && pausedUntil - now <= PAUSE_MS;
}

export function pauseQuestions(type: PausableType): void {
  useSettingsStore.getState().updateSettings({ [SETTING[type]]: Date.now() + PAUSE_MS });
}

export function resumeQuestions(type: PausableType): void {
  useSettingsStore.getState().updateSettings({ [SETTING[type]]: 0 });
}

/** When these questions come back, while they're paused; null otherwise. */
export function usePausedUntil(type: PausableType): number | null {
  const pausedUntil = useSettingsStore((s) => s.settings[SETTING[type]]);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const left = pausedUntil - Date.now();
    // Redraws once now, as the pause may have started since, and once when it ends.
    const timers = [0, ...(left > 0 && left <= PAUSE_MS ? [left] : [])].map((ms) => setTimeout(() => setNow(Date.now()), ms));
    return () => timers.forEach(clearTimeout);
  }, [pausedUntil]);
  return isPaused(pausedUntil, now) ? pausedUntil : null;
}
