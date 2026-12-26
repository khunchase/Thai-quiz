import type { DeckData, ProgressData } from './sync-merge';

/**
 * Notes on this device, never synced: whose progress and deck it holds, and which of the two have changes the
 * server hasn't confirmed. They outlive the app being closed, so the next start knows to merge, not replace.
 */
const KEY = 'thai-quiz-unsent';
/** Unsent work of a user who is signed out while someone else uses the device, kept until they're back. */
const parkedKey = (userId: string) => `${KEY}-${userId}`;

export interface Change {
  /** New with every change, so a push only clears the mark if nothing changed after it was sent. */
  rev: string;
}
export interface Unsent {
  userId: string | null;
  progress?: Change & {
    /** When it was reset, if it was: older progress in the row must not come back. */
    resetAt?: number;
    /** It was made before anyone signed in here, so it shares no past with the account's. */
    joining?: true;
  };
  deck?: Change & { /** Words and categories deleted here, which the row may still have. */ deletedIds: string[] };
}
export interface Parked {
  unsent: Unsent;
  progress: ProgressData;
  deck: DeckData;
}

function read<T>(key: string): T | null {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(key) ?? 'null');
    return typeof saved === 'object' ? (saved as T | null) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: Unsent | Parked): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: sync still works from memory until the app closes.
  }
}

export function readUnsent(): Unsent {
  const saved = read<Unsent>(KEY);
  return typeof saved?.userId === 'string' ? saved : { userId: null };
}
export const writeUnsent = (unsent: Unsent) => write(KEY, unsent);

export const park = (userId: string, parked: Parked) => write(parkedKey(userId), parked);
export const readParked = (userId: string) => read<Parked>(parkedKey(userId));
export function clearParked(userId: string): void {
  try {
    localStorage.removeItem(parkedKey(userId));
  } catch {
    // Merging it again later changes nothing.
  }
}
