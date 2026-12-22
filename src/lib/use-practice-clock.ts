import { useCallback, useEffect, useRef, useSyncExternalStore } from 'react';
import { useProgressStore } from '../stores/progress-store';
import { runPracticeClock } from './run-practice-clock';
import { subscribeWaitingTime, waitingSeconds } from './waiting-time';

/** Counts practice time while `running` and the page is visible. Call the returned function right after saving an answer. */
export function usePracticeClock(running: boolean): () => void {
  const clockRef = useRef<ReturnType<typeof runPracticeClock> | null>(null);

  useEffect(() => {
    if (!running) return;
    const clock = runPracticeClock();
    clockRef.current = clock;
    return () => {
      clock.stop();
      clockRef.current = null;
    };
  }, [running]);

  return useCallback(() => clockRef.current?.answer(), []);
}

/** Seconds practised on `day`: what's in the log, plus what's waiting to be saved with the next answer. */
export function usePracticeSeconds(day: string): number {
  const saved = useProgressStore((s) => s.dailyLog[day]?.seconds ?? 0);
  return saved + useSyncExternalStore(subscribeWaitingTime, () => waitingSeconds(day));
}
