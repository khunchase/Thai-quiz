import { useEffect, useState } from 'react';
import { useSettingsStore } from '../stores/settings-store';

/** How long "Can't listen now" keeps listening questions away. */
export const LISTENING_PAUSE_MINUTES = 30;
const PAUSE_MS = LISTENING_PAUSE_MINUTES * 60 * 1000;

/** Whether listening questions are off for now. An end more than a full pause away means the clock was changed, so it's ignored. */
export function isListeningPaused(pausedUntil: number, now = Date.now()): boolean {
  return pausedUntil > now && pausedUntil - now <= PAUSE_MS;
}

export function pauseListening(): void {
  useSettingsStore.getState().updateSettings({ listeningPausedUntil: Date.now() + PAUSE_MS });
}

export function resumeListening(): void {
  useSettingsStore.getState().updateSettings({ listeningPausedUntil: 0 });
}

/** When listening comes back, while it's paused; null otherwise. */
export function useListeningPause(): number | null {
  const pausedUntil = useSettingsStore((s) => s.settings.listeningPausedUntil);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const left = pausedUntil - Date.now();
    // Redraws once now, as the pause may have started since, and once when it ends.
    const timers = [0, ...(left > 0 && left <= PAUSE_MS ? [left] : [])].map((ms) => setTimeout(() => setNow(Date.now()), ms));
    return () => timers.forEach(clearTimeout);
  }, [pausedUntil]);
  return isListeningPaused(pausedUntil, now) ? pausedUntil : null;
}
