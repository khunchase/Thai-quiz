import { useProgressStore } from '../stores/progress-store';
import { todayKey } from './date-utils';
import { PracticeClock } from './practice-clock';
import { addWaitingTime, takeWaitingTime } from './waiting-time';

/**
 * Counts practice time while the page is visible. An answer saves it to the day's log; a pause only sets it
 * aside until the next answer, so that leaving a question never writes the progress store. It's set aside as
 * soon as the page is hidden, since a phone can kill a backgrounded app without warning. `pass` is for a "New word"
 * card, which counts time like a question but has no answer to save.
 */
export function runPracticeClock(): { answer: () => void; pass: () => void; stop: () => void } {
  const clock = new PracticeClock(Date.now());

  const pause = () => addWaitingTime(todayKey(), clock.pause(Date.now()));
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

  return {
    answer: () => useProgressStore.getState().addPracticeSeconds(clock.answer(Date.now()), takeWaitingTime()),
    pass: () => addWaitingTime(todayKey(), clock.answer(Date.now())),
    stop: () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pageshow', onVisibilityChange);
      window.removeEventListener('pagehide', pause);
      pause();
    },
  };
}
