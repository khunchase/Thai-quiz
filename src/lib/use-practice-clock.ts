import { useCallback, useEffect, useRef } from 'react';
import { useProgressStore } from '../stores/progress-store';
import { PracticeClock } from './practice-clock';

/**
 * Counts practice time while `running` and the page is visible. Call the returned function on every answer.
 * Time is saved as soon as the page is hidden, since a phone can kill a backgrounded app without warning.
 */
export function usePracticeClock(running: boolean): () => void {
  const addPracticeSeconds = useProgressStore((s) => s.addPracticeSeconds);
  const clockRef = useRef<PracticeClock | null>(null);

  useEffect(() => {
    if (!running) return;
    const clock = new PracticeClock(Date.now());
    clockRef.current = clock;

    const pause = () => addPracticeSeconds(clock.pause(Date.now()));
    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') pause();
      else clock.resume(Date.now());
    };
    // The page may already be hidden when the session starts.
    onVisibilityChange();

    document.addEventListener('visibilitychange', onVisibilityChange);
    // Some browsers bring a page back from their cache without a visibilitychange.
    window.addEventListener('pageshow', onVisibilityChange);
    window.addEventListener('pagehide', pause);
    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onVisibilityChange);
      window.removeEventListener('pagehide', pause);
      pause();
      clockRef.current = null;
    };
  }, [running, addPracticeSeconds]);

  return useCallback(() => {
    if (clockRef.current) addPracticeSeconds(clockRef.current.answer(Date.now()));
  }, [addPracticeSeconds]);
}
