/**
 * Practice time counted when a question was left (Back, app switch, page closed), waiting for the next answer.
 * It has its own key on this device because writing the progress store saves and syncs all of it, and a window
 * or device that nobody answered on may hold an old copy, which would wipe newer answers made elsewhere.
 */
const KEY = 'thai-quiz-pending-time';

/** Seconds per date key. */
export type SecondsByDay = Record<string, number>;

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

/** Read from storage each time, so windows add to each other's time. Anything malformed is ignored. */
function read(): SecondsByDay {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    if (typeof saved !== 'object' || saved === null) return {};
    return Object.fromEntries(
      Object.entries(saved).filter(
        ([day, seconds]) => /^\d{4}-\d{2}-\d{2}$/.test(day) && Number.isFinite(seconds) && seconds > 0
      )
    );
  } catch {
    return {};
  }
}

export function addWaitingTime(day: string, seconds: number): void {
  if (!(seconds > 0)) return;
  const waiting = read();
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...waiting, [day]: (waiting[day] ?? 0) + seconds }));
  } catch {
    // Storage is full or blocked: this stretch isn't counted.
  }
  notify();
}

/** Hands over everything waiting and clears it, for saving along with an answer. */
export function takeWaitingTime(): SecondsByDay {
  const waiting = read();
  // If it can't be cleared, leave it: taking it now would count it again next time.
  return clearWaitingTime() ? waiting : {};
}

/** Whether it's gone. */
export function clearWaitingTime(): boolean {
  try {
    localStorage.removeItem(KEY);
  } catch {
    return false;
  }
  notify();
  return true;
}

export function waitingSeconds(day: string): number {
  return read()[day] ?? 0;
}

/** Calls back when waiting time changes, in this window or another. */
export function subscribeWaitingTime(listener: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) listener();
  };
  listeners.add(listener);
  globalThis.window?.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    globalThis.window?.removeEventListener('storage', onStorage);
  };
}
