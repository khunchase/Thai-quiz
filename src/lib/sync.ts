import type { SupabaseClient } from '@supabase/supabase-js';
import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { onBeforeSignOut, useAuthStore } from '../stores/auth-store';
import { useDailyStore } from '../stores/daily-store';
import { useProgressStore } from '../stores/progress-store';
import { useDeckStore } from '../stores/deck-store';
import { startChoiceSync } from './sync-choices';
import { generateId } from './id';
import { BLANK_DECK, BLANK_PROGRESS, mergeDeck, mergeProgress, type DeckData, type ProgressData } from './sync-merge';
import { clearParked, park, readParked, readUnsent, writeUnsent, type Unsent } from './unsent';
import { clearWaitingTime } from './waiting-time';

const PUSH_DEBOUNCE_MS = 1200;
const FIRST_RETRY_MS = 2000;
const MAX_RETRY_MS = 5 * 60_000;
/** A request can hang on a bad connection; without a limit it would block every later one. */
const REQUEST_TIMEOUT_MS = 60_000;
const SIGN_OUT_WAIT_MS = 3000;
const MAX_CONFLICTS = 3;

const PARTS = ['progress', 'deck'] as const;
type Part = (typeof PARTS)[number];
const TABLES: Record<Part, string> = { progress: 'thai_quiz_progress', deck: 'thai_quiz_deck' };

/** Whether the account has everything on this device, as far as is known here. */
export const useSyncStatus = create<{ saved: boolean }>(() => ({ saved: false }));

/** One signed-in stretch. Work still running when it ends must not touch what comes after. */
interface Session {
  userId: string;
  /** Nothing is pushed before the row has been read. */
  pulled: boolean;
  /** `updated_at` of each row as last read or written here; null when there is no row. */
  versions: Partial<Record<Part, string | null>>;
  running: Promise<void> | null;
  /** Something asked for a sync while one was running. */
  again: boolean;
  failures: number;
  timer?: ReturnType<typeof setTimeout>;
}

function localProgress(): ProgressData {
  const { reviewStates, dailyLog, xp, currentStreak, longestStreak, lastActiveDate } = useProgressStore.getState();
  return { reviewStates, dailyLog, xp, currentStreak, longestStreak, lastActiveDate };
}
function localDeck(): DeckData {
  const { customWords, customCategories } = useDeckStore.getState();
  return { customWords, customCategories };
}

/** Resolves to null when the request fails, is refused or takes too long: supabase-js returns errors, not throws. */
async function request<T extends { error: { code?: string } | null }>(sent: PromiseLike<T>): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<null>((resolve) => {
    timer = setTimeout(() => resolve(null), REQUEST_TIMEOUT_MS);
  });
  try {
    return await Promise.race([sent, timeout]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function startSync(client: SupabaseClient) {
  let session: Session | null = null;
  /** This window's own copy of the notes: whose data the stores hold, and what in them is unsent. */
  let local = readUnsent();
  let hydrating = false;

  const hasUnsent = () => Boolean(local.progress || local.deck);

  function hydrate(progress: ProgressData | null, deck: DeckData | null) {
    hydrating = true;
    try {
      if (progress) useProgressStore.getState().hydrate(progress);
      if (deck) useDeckStore.getState().hydrate(deck);
    } finally {
      hydrating = false;
    }
  }

  function markUnsent<P extends Part>(userId: string, part: P, change: NonNullable<Unsent[P]>) {
    useSyncStatus.setState({ saved: false });
    local = { ...local, userId, [part]: change };
    // Another window may have marked the other part.
    const saved = readUnsent();
    writeUnsent({ ...(saved.userId === userId ? saved : {}), userId, [part]: change });
  }

  function confirmSent(userId: string, part: Part, rev: string) {
    if (local.userId === userId && local[part]?.rev === rev) local = { ...local, [part]: undefined };
    const saved = readUnsent();
    if (saved.userId === userId && saved[part]?.rev === rev) writeUnsent({ ...saved, [part]: undefined });
  }

  /** From here on this device and the account share a past, so the newer review of a word wins. */
  function joined(userId: string) {
    if (!local.joining || local.userId !== userId) return;
    local = { ...local, joining: undefined };
    const saved = readUnsent();
    if (saved.userId === userId) writeUnsent({ ...saved, joining: undefined });
  }

  /** Whose data a change belongs to. Signed out, it's still the last user's: a sign-in can lapse while offline. */
  function changedBy(): string | null {
    return hydrating ? null : (session?.userId ?? local.userId);
  }

  function schedule(delay: number) {
    const s = session;
    if (!s) return;
    clearTimeout(s.timer);
    s.timer = setTimeout(() => void syncNow(), delay);
  }

  const unsubscribeProgress = useProgressStore.subscribe((next) => {
    const userId = changedBy();
    if (!userId) return;
    // Only a reset leaves nothing at all.
    const wasReset = !Object.keys(next.reviewStates).length && !Object.keys(next.dailyLog).length;
    const resetAt = wasReset ? Date.now() : local.progress?.resetAt;
    markUnsent(userId, 'progress', { rev: generateId('rev'), ...(resetAt !== undefined && { resetAt }) });
    schedule(PUSH_DEBOUNCE_MS);
  });

  const unsubscribeDeck = useDeckStore.subscribe((next, prev) => {
    const userId = changedBy();
    if (!userId) return;
    const ids = (deck: DeckData) => [...deck.customWords, ...deck.customCategories].map((item) => item.id);
    const left = new Set(ids(next));
    const deletedIds = [...new Set([...(local.deck?.deletedIds ?? []), ...ids(prev)])].filter((id) => !left.has(id));
    markUnsent(userId, 'deck', { rev: generateId('rev'), deletedIds });
    schedule(PUSH_DEBOUNCE_MS);
  });

  /** Reads both rows and brings the stores in step. False if either read failed: that says nothing about the account. */
  async function pull(s: Session): Promise<boolean> {
    // With an expired sign-in, supabase-js asks as nobody, and the server answers "no row" instead of an error.
    const auth = await request(client.auth.getSession());
    if (session !== s || auth?.data.session?.user.id !== s.userId) return false;

    const read = (part: Part) => request(client.from(TABLES[part]).select('*').eq('user_id', s.userId).maybeSingle());
    const [progressRead, deckRead] = await Promise.all([read('progress'), read('deck')]);
    if (session !== s || !progressRead || progressRead.error || !deckRead || deckRead.error) return false;

    const progressRow = progressRead.data;
    if (!progressRow) {
      // A new account starts from what's on this device.
      if (!local.progress) markUnsent(s.userId, 'progress', { rev: generateId('rev') });
    } else if (progressRow.updated_at !== s.versions.progress) {
      const row: ProgressData = {
        reviewStates: progressRow.review_states ?? {},
        dailyLog: progressRow.daily_log ?? {},
        xp: progressRow.xp ?? 0,
        currentStreak: progressRow.current_streak ?? 0,
        longestStreak: progressRow.longest_streak ?? 0,
        lastActiveDate: progressRow.last_active_date ?? null,
      };
      hydrate(local.progress ? mergeProgress(row, localProgress(), local.progress.resetAt, local.joining) : row, null);
      joined(s.userId);
    }

    const deckRow = deckRead.data;
    if (!deckRow) {
      if (!local.deck) markUnsent(s.userId, 'deck', { rev: generateId('rev'), deletedIds: [] });
    } else if (deckRow.updated_at !== s.versions.deck) {
      const row: DeckData = { customWords: deckRow.custom_words ?? [], customCategories: deckRow.custom_categories ?? [] };
      hydrate(null, local.deck ? mergeDeck(row, localDeck(), local.deck.deletedIds) : row);
    }

    s.versions = { progress: progressRow?.updated_at ?? null, deck: deckRow?.updated_at ?? null };
    s.pulled = true;
    return true;
  }

  /** Writes one part, but only over the version last seen here, so an out-of-date device can't undo a newer one. */
  async function pushPart(s: Session, part: Part): Promise<'ok' | 'conflict' | 'failed'> {
    const rev = local[part]?.rev;
    if (!rev) return 'ok';

    const progress = localProgress();
    const deck = localDeck();
    const sentAt = new Date().toISOString();
    const body: Record<string, unknown> = {
      user_id: s.userId,
      ...(part === 'progress'
        ? {
            review_states: progress.reviewStates,
            daily_log: progress.dailyLog,
            xp: progress.xp,
            current_streak: progress.currentStreak,
            longest_streak: progress.longestStreak,
            last_active_date: progress.lastActiveDate,
          }
        : { custom_words: deck.customWords, custom_categories: deck.customCategories }),
      updated_at: sentAt,
    };
    const table = client.from(TABLES[part]);
    const version = s.versions[part];
    const result = await request(
      version
        ? table.update(body).eq('user_id', s.userId).eq('updated_at', version).select('updated_at')
        : table.insert(body).select('updated_at')
    );
    // 23505: a row has appeared since the read.
    if (result?.error?.code === '23505') return 'conflict';
    if (!result || result.error) return 'failed';
    if (result.data?.length === 0) return 'conflict';
    s.versions[part] = result.data?.[0]?.updated_at ?? sentAt;
    confirmSent(s.userId, part, rev);
    if (part === 'progress') joined(s.userId);
    return 'ok';
  }

  async function settle(s: Session): Promise<void> {
    let conflicts = 0;
    while (session === s) {
      s.again = false;
      let ok = s.pulled || (await pull(s));
      if (session !== s) return;
      if (ok) {
        const results = await Promise.all(PARTS.map((part) => pushPart(s, part)));
        if (results.includes('conflict')) {
          s.pulled = false;
          if (++conflicts < MAX_CONFLICTS) continue;
        }
        ok = results.every((r) => r === 'ok');
      }
      if (session !== s) return;
      if (ok) s.failures = 0;
      useSyncStatus.setState({ saved: !hasUnsent() && !local.joining });
      if (s.again && (!ok || hasUnsent())) continue;
      if (!ok) schedule(Math.min(FIRST_RETRY_MS * 2 ** s.failures++, MAX_RETRY_MS));
      return;
    }
  }

  /** Pulls if that hasn't worked yet, then pushes what's unsent. Only one runs at a time. */
  function syncNow(): Promise<void> {
    const s = session;
    if (!s) return Promise.resolve();
    if (s.running) {
      s.again = true;
      return s.running;
    }
    clearTimeout(s.timer);
    s.running = settle(s).finally(() => {
      s.running = null;
    });
    return s.running;
  }

  /** The stores hold someone else's data: puts it away if it has unsent work, and starts clean or from the new user's own. */
  function switchUser(from: string, to: string) {
    if (hasUnsent()) park(from, { unsent: local, progress: localProgress(), deck: localDeck() });
    // Before the stores change, so that a crash in between can't leave this data marked as the wrong user's.
    writeUnsent({ userId: to });
    const parked = readParked(to);
    hydrate(parked?.progress ?? BLANK_PROGRESS, parked?.deck ?? BLANK_DECK);
    clearWaitingTime();
    useDailyStore.getState().clear();
    local = parked?.unsent ?? { userId: to, joining: true };
    writeUnsent(local);
    clearParked(to);
  }

  /** Nobody has signed in on this device before: what was done on it is unsent work of the first who does. */
  function claimSignedOutWork(userId: string) {
    const { reviewStates, dailyLog } = localProgress();
    const { customWords, customCategories } = localDeck();
    const rev = generateId('rev');
    // In one write, so that a crash can't leave the work owned but not marked.
    local = {
      userId,
      joining: true,
      ...((Object.keys(reviewStates).length || Object.keys(dailyLog).length) && { progress: { rev } }),
      ...((customWords.length || customCategories.length) && { deck: { rev, deletedIds: [] } }),
    };
    writeUnsent(local);
  }

  function onUser(userId: string | null) {
    if (userId === (session?.userId ?? null)) return;
    clearTimeout(session?.timer);
    session = null;
    useSyncStatus.setState({ saved: false });
    if (!userId) return;
    if (local.userId && local.userId !== userId) switchUser(local.userId, userId);
    if (!local.userId) claimSignedOutWork(userId);
    session = { userId, pulled: false, versions: {}, running: null, again: false, failures: 0 };
    useSyncStatus.setState({ saved: !hasUnsent() && !local.joining });
    void syncNow();
  }

  const pushUnsent = () => {
    if (hasUnsent()) void syncNow();
  };
  const catchUp = () => {
    if (session && (!session.pulled || hasUnsent())) void syncNow();
  };
  const onVisibilityChange = () => (document.visibilityState === 'hidden' ? pushUnsent() : catchUp());

  document.addEventListener('visibilitychange', onVisibilityChange);
  window.addEventListener('pagehide', pushUnsent);
  window.addEventListener('online', catchUp);
  const unsubscribeAuth = useAuthStore.subscribe((state) => onUser(state.user?.id ?? null));
  onUser(useAuthStore.getState().user?.id ?? null);

  return {
    /** Sends what's unsent, without waiting long: offline, the mark keeps it for the next sign-in. */
    async flush(): Promise<void> {
      if (!session || !hasUnsent()) return;
      await Promise.race([syncNow(), new Promise((resolve) => setTimeout(resolve, SIGN_OUT_WAIT_MS))]);
    },
    stop() {
      clearTimeout(session?.timer);
      session = null;
      unsubscribeAuth();
      unsubscribeProgress();
      unsubscribeDeck();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', pushUnsent);
      window.removeEventListener('online', catchUp);
    },
  };
}

let started = false;

/** Call at app startup; React's StrictMode does so twice. No-op if Supabase env vars aren't configured. */
export function initSync() {
  if (!supabase || started) return;
  started = true;
  onBeforeSignOut(startSync(supabase).flush);
  startChoiceSync(supabase);
}
