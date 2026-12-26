import type { SupabaseClient, User } from '@supabase/supabase-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthStore } from '../stores/auth-store';
import { useDailyStore } from '../stores/daily-store';
import { useDeckStore } from '../stores/deck-store';
import { useProgressStore } from '../stores/progress-store';
import { todayKey } from './date-utils';
import { startSync, useSyncStatus } from './sync';
import { BLANK_PROGRESS } from './sync-merge';
import { addWaitingTime, waitingSeconds } from './waiting-time';

type Row = Record<string, unknown> & { updated_at: string };
type Result = { data: Row[] | Row | null; error: { code?: string; message: string } | null };
const PROGRESS = 'thai_quiz_progress';
const DECK = 'thai_quiz_deck';

/** The two tables behind the few calls sync makes; results come back as supabase-js gives them, never thrown. */
class FakeSupabase {
  rows: Record<string, Record<string, Row>> = { [PROGRESS]: {}, [DECK]: {} };
  writes: { table: string; userId: string }[] = [];
  reads = 0;
  readDelay = 0;
  writeDelay = 0;
  failReads = false;
  failWrites = false;
  /** The write lands, but its answer never gets back. */
  loseReplies = false;

  /** The sign-in ran out: requests go out as nobody, who sees no rows and may write none. */
  lapsed = false;

  client = {
    from: (table: string) => this.table(table),
    auth: { getSession: async () => ({ data: { session: this.lapsed ? null : { user: useAuthStore.getState().user } }, error: null }) },
  } as unknown as SupabaseClient;

  private table(table: string) {
    const later = async (ms: number) => void (ms && (await new Promise((r) => setTimeout(r, ms))));
    const down = { data: null, error: { message: 'down' } };
    const write = (values: Row, test: (now: Row | undefined) => Result | null) => {
      const body = structuredClone(values);
      return (async (): Promise<Result> => {
        await later(this.writeDelay);
        if (this.failWrites || this.lapsed) return down;
        const userId = body.user_id as string;
        const refused = test(this.rows[table][userId]);
        if (refused) return refused;
        this.rows[table][userId] = body;
        this.writes.push({ table, userId });
        return this.loseReplies ? down : { data: [body], error: null };
      })();
    };
    return {
      select: () => ({
        eq: (_: string, userId: string) => ({
          maybeSingle: async (): Promise<Result> => {
            await later(this.readDelay);
            this.reads++;
            return this.failReads ? down : { data: this.lapsed ? null : structuredClone(this.rows[table][userId] ?? null), error: null };
          },
        }),
      }),
      insert: (values: Row) => ({
        select: () => write(values, (now) => (now ? { data: null, error: { code: '23505', message: 'duplicate' } } : null)),
      }),
      update: (values: Row) => ({
        eq: (_: string, userId: string) => ({
          eq: (_: string, version: string) => ({
            select: () => write({ ...values, user_id: userId }, (now) => (now?.updated_at === version ? null : { data: [], error: null })),
          }),
        }),
      }),
    };
  }

  states = (userId = 'u') => Object.keys((this.rows[PROGRESS][userId]?.review_states as object) ?? {}).sort();
  words = (userId = 'u') => ((this.rows[DECK][userId]?.custom_words as { english: string }[]) ?? []).map((w) => w.english).sort();
}

let fake: FakeSupabase;
let app: ReturnType<typeof startSync> | null = null;
let version = 0;
const page = Object.assign(new EventTarget(), { visibilityState: 'visible' });
const progress = () => useProgressStore.getState();
const deck = () => useDeckStore.getState();
const answer = (id: string) => progress().recordAnswer(id, 4, true);
const addWord = (english: string) => deck().addWord({ thai: 'ก', romanization: 'k', english, categoryId: 'c' });
const states = () => Object.keys(progress().reviewStates).sort();
const wait = (ms: number) => vi.advanceTimersByTimeAsync(ms);
const signIn = (id: string | null) => useAuthStore.setState({ user: id ? ({ id } as User) : null });
const marker = () => JSON.parse(localStorage.getItem('thai-quiz-unsent') ?? 'null');
const unsent = () => Boolean(marker()?.progress || marker()?.deck);
function show(visibilityState: 'visible' | 'hidden') {
  page.visibilityState = visibilityState;
  page.dispatchEvent(new Event('visibilitychange'));
}
/** Closes the app without warning. What's saved on the device stays. */
function close() {
  app?.stop();
  app = null;
}
async function open(user: string | null = 'u') {
  useAuthStore.setState({ user: null });
  app = startSync(fake.client);
  signIn(user);
  await wait(0);
}
/** Another device reads the row, changes it and writes it as old versions of the app do: unconditionally. */
function elsewhere(ids: string[], userId = 'u') {
  const row = fake.rows[PROGRESS][userId];
  const at = Date.now();
  const added = Object.fromEntries(ids.map((id) => [id, { wordId: id, easeFactor: 2.5, intervalDays: 1, repetitions: 1, dueAt: at, lastReviewedAt: at, lapses: 0 }]));
  fake.rows[PROGRESS][userId] = { ...row, review_states: { ...(row?.review_states as object), ...added }, updated_at: `other-${++version}` };
}

beforeEach(async () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 22, 12) });
  vi.stubGlobal('document', page);
  vi.stubGlobal('window', new EventTarget());
  page.visibilityState = 'visible';
  progress().hydrate(BLANK_PROGRESS);
  deck().hydrate({ customWords: [], customCategories: [] });
  localStorage.clear();
  fake = new FakeSupabase();
  // An account that already has a row, on a device that is in step with it.
  answer('old');
  await open();
  expect(fake.states()).toEqual(['old']);
  expect(unsent()).toBe(false);
  await wait(5000);
  fake.writes = [];
});
afterEach(() => {
  close();
  signIn(null);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('answers survive', () => {
  it('being given offline, then reopening online', async () => {
    fake.failReads = fake.failWrites = true;
    answer('a');
    await wait(3000);
    close();
    fake.failReads = fake.failWrites = false;
    elsewhere(['b']);
    await open();
    expect(states()).toEqual(['a', 'b', 'old']);
    expect(fake.states()).toEqual(['a', 'b', 'old']);
    expect(unsent()).toBe(false);
  });

  it('being given while the pull is still running', async () => {
    close();
    elsewhere(['b']);
    fake.readDelay = 3000;
    await open();
    answer('a');
    await wait(5000);
    expect(states()).toEqual(['a', 'b', 'old']);
    expect(fake.states()).toEqual(['a', 'b', 'old']);
  });

  it('closing right after', async () => {
    answer('a');
    close();
    expect(fake.states()).toEqual(['old']);
    await open();
    expect(states()).toEqual(['a', 'old']);
    expect(fake.states()).toEqual(['a', 'old']);
  });

  it('being given before the sign-in is known, as when its token expired offline', async () => {
    close();
    await open(null);
    answer('a');
    signIn('u');
    await wait(0);
    expect(fake.states()).toEqual(['a', 'old']);
  });

  it('another device having written since this one last read', async () => {
    elsewhere(['b', 'c']);
    answer('a');
    await wait(2000);
    expect(fake.states()).toEqual(['a', 'b', 'c', 'old']);
    expect(states()).toEqual(['a', 'b', 'c', 'old']);
  });
});

describe('the unsent mark', () => {
  it('stays when an answer is given while a push is on its way', async () => {
    fake.writeDelay = 1000;
    answer('a');
    await wait(1700);
    answer('b');
    await wait(600);
    expect(fake.states()).toEqual(['a', 'old']);
    expect(unsent()).toBe(true);
    await wait(5000);
    expect(fake.states()).toEqual(['a', 'b', 'old']);
    expect(unsent()).toBe(false);
  });

  it('stays when the push is refused, which is then tried again', async () => {
    fake.failWrites = true;
    answer('a');
    await wait(2000);
    expect(marker()).toMatchObject({ userId: 'u' });
    expect(unsent()).toBe(true);
    fake.failWrites = false;
    await wait(20_000);
    expect(fake.states()).toEqual(['a', 'old']);
    expect(unsent()).toBe(false);
  });

  it('counts nothing twice when a push lands but its reply is lost', async () => {
    fake.loseReplies = true;
    answer('a');
    await wait(1300);
    expect(unsent()).toBe(true);
    fake.loseReplies = false;
    await wait(20_000);
    expect(unsent()).toBe(false);
    expect(Object.values(progress().dailyLog)[0].reviewed).toBe(2);
    expect(fake.rows[PROGRESS].u.xp).toBe(20);
  });
});

describe('a failed read', () => {
  it('is never taken for an empty account', async () => {
    close();
    progress().hydrate(BLANK_PROGRESS);
    localStorage.clear();
    fake.failReads = true;
    await open();
    answer('a');
    show('hidden');
    await wait(10_000);
    expect(fake.writes).toEqual([]);
    expect(states()).toEqual(['a']);
    fake.failReads = false;
    await wait(60_000);
    expect(fake.states()).toEqual(['a', 'old']);
  });

  it.each([
    ['the connection returns', () => window.dispatchEvent(new Event('online'))],
    ['the app is opened again', () => show('visible')],
  ])('is tried again when %s', async (_, event) => {
    close();
    elsewhere(['b']);
    fake.failReads = true;
    await open();
    expect(states()).toEqual(['old']);
    fake.failReads = false;
    event();
    await wait(0);
    expect(states()).toEqual(['b', 'old']);
    expect(fake.writes).toEqual([]);
  });

  it('includes one made with a sign-in that ran out, which finds no rows', async () => {
    close();
    fake.lapsed = true;
    await open();
    expect(unsent()).toBe(false);
    fake.lapsed = false;
    elsewhere(['b']);
    await wait(10_000);
    expect(states()).toEqual(['b', 'old']);
    expect(fake.writes).toEqual([]);
  });

  it('is retried less and less often', async () => {
    close();
    fake.failReads = true;
    fake.reads = 0;
    await open();
    await wait(60_000);
    expect(fake.reads).toBeLessThan(16);
    const soFar = fake.reads;
    await wait(3_600_000);
    expect(fake.reads - soFar).toBeGreaterThan(10);
    expect(fake.reads - soFar).toBeLessThan(40);
  });
});

describe('pushing', () => {
  it('happens at once when the app is hidden or closed, only if something is unsent', async () => {
    show('hidden');
    await wait(0);
    expect(fake.writes).toEqual([]);
    show('visible');
    answer('a');
    show('hidden');
    await wait(0);
    expect(fake.states()).toEqual(['a', 'old']);
    answer('b');
    window.dispatchEvent(new Event('pagehide'));
    await wait(0);
    expect(fake.states()).toEqual(['a', 'b', 'old']);
  });

  it('happens when the connection returns', async () => {
    fake.failReads = fake.failWrites = true;
    answer('a');
    await wait(200_000);
    fake.failReads = fake.failWrites = false;
    window.dispatchEvent(new Event('online'));
    await wait(0);
    expect(fake.states()).toEqual(['a', 'old']);
  });

  it('sends only what changed, once', async () => {
    answer('a');
    await wait(60_000);
    expect(fake.writes).toEqual([{ table: PROGRESS, userId: 'u' }]);
    close();
    await open();
    await wait(60_000);
    expect(fake.writes).toHaveLength(1);
  });

  it('gives up for now when the row never stops changing under it', async () => {
    const { client } = fake;
    const from = client.from.bind(client);
    client.from = ((table: string) => {
      elsewhere([]);
      return from(table);
    }) as typeof client.from;
    fake.reads = 0;
    answer('a');
    await wait(1300);
    expect(fake.reads).toBeLessThan(10);
    expect(unsent()).toBe(true);
  });
});

describe('own words and reset', () => {
  it('keeps a word deleted offline deleted, and one added elsewhere', async () => {
    const gone = addWord('gone');
    addWord('kept');
    await wait(2000);
    deck().deleteWord(gone.id);
    addWord('new');
    close();
    const row = fake.rows[DECK].u;
    fake.rows[DECK].u = { ...row, custom_words: [...(row.custom_words as object[]), { id: 'e', english: 'elsewhere' }], updated_at: 'other' };
    await open();
    expect(deck().customWords.map((w) => w.english).sort()).toEqual(['elsewhere', 'kept', 'new']);
    expect(fake.words()).toEqual(['elsewhere', 'kept', 'new']);
  });

  it('takes the deck from the row when only answers are unsent, so words deleted elsewhere stay deleted', async () => {
    addWord('gone');
    await wait(2000);
    answer('a');
    close();
    fake.rows[DECK].u = { ...fake.rows[DECK].u, custom_words: [], updated_at: 'other' };
    await open();
    expect(deck().customWords).toEqual([]);
    expect(fake.states()).toEqual(['a', 'old']);
  });

  it('keeps a reset done offline, with the answers since', async () => {
    await wait(1000);
    progress().resetProgress();
    await wait(1);
    answer('a');
    close();
    await open();
    expect(states()).toEqual(['a']);
    expect(fake.states()).toEqual(['a']);
    expect(fake.rows[PROGRESS].u.xp).toBe(10);
  });
});

describe('accounts', () => {
  it("never puts one user's data in another's row, and gives unsent answers back to their owner", async () => {
    answer('mine');
    addWord('my word');
    addWaitingTime('2026-12-22', 30);
    useDailyStore.getState().start('2026-12-22', []);
    signIn(null);
    fake.rows[PROGRESS].v = { user_id: 'v', review_states: {}, daily_log: {}, xp: 1, updated_at: 'v1' };
    signIn('v');
    await wait(5000);
    expect(states()).toEqual([]);
    expect(waitingSeconds('2026-12-22')).toBe(0);
    expect(useDailyStore.getState().session).toBeNull();
    answer('theirs');
    await wait(5000);
    expect(fake.states('v')).toEqual(['theirs']);
    expect(fake.words('v')).toEqual([]);
    expect(fake.states('u')).toEqual(['old']);

    signIn(null);
    signIn('u');
    await wait(5000);
    expect(states()).toEqual(['mine', 'old']);
    expect(fake.states('u')).toEqual(['mine', 'old']);
    expect(fake.words('u')).toEqual(['my word']);
    expect(fake.states('v')).toEqual(['theirs']);
  });

  it('does not seed a new account from the last user, even answering during its first pull', async () => {
    fake.readDelay = 1000;
    signIn('v');
    answer('theirs');
    await wait(5000);
    expect(fake.states('v')).toEqual(['theirs']);
    expect(fake.states('u')).toEqual(['old']);
  });

  it('drops a pull and a push still running for the last user', async () => {
    fake.writeDelay = 1000;
    answer('a');
    show('hidden');
    signIn('v');
    await wait(5000);
    expect(fake.states('u')).toEqual(['a', 'old']);
    expect(fake.states('v')).toEqual([]);
    expect(marker()).toEqual({ userId: 'v' });
  });

  it('sends what is unsent before signing out', async () => {
    answer('a');
    await app!.flush();
    expect(fake.states()).toEqual(['a', 'old']);
  });

  it('does not hold up signing out when offline', async () => {
    fake.writeDelay = 1e9;
    answer('a');
    const done = vi.fn();
    void app!.flush().then(done);
    await wait(3000);
    expect(done).toHaveBeenCalled();
  });

  describe('signed-out progress at the first sign-in', () => {
    beforeEach(() => {
      close();
      localStorage.clear();
      progress().hydrate(BLANK_PROGRESS);
    });

    it('starts a new account', async () => {
      await open(null);
      answer('a');
      expect(marker()).toBeNull();
      signIn('new');
      await wait(0);
      expect(fake.states('new')).toEqual(['a']);
      expect(fake.rows[DECK].new).toBeDefined();
    });

    it('is joined with an account that has progress, own words included', async () => {
      await open(null);
      answer('a');
      addWord('mine');
      signIn('u');
      expect(useSyncStatus.getState().saved).toBe(false);
      await wait(0);
      expect(states()).toEqual(['a', 'old']);
      expect(fake.states()).toEqual(['a', 'old']);
      expect(fake.words()).toEqual(['mine']);
      expect(useSyncStatus.getState().saved).toBe(true);
    });

    it('keeps the better known side of a word, even after more answers before it is sent', async () => {
      fake.rows[PROGRESS].u.review_states = { w: review(1, 2000), v: review(50, 1000) };
      await open(null);
      progress().hydrate({ ...BLANK_PROGRESS, reviewStates: { w: review(95, 1000), v: review(1, 2000) } });
      fake.failReads = true;
      signIn('u');
      await wait(0);
      answer('a');
      fake.failReads = false;
      await wait(60_000);
      expect(progress().reviewStates.w.intervalDays).toBe(95);
      expect(progress().reviewStates.v.intervalDays).toBe(50);
      expect(fake.states()).toEqual(['a', 'v', 'w']);
    });

    const review = (intervalDays: number, lastReviewedAt: number) => ({ wordId: 'w', easeFactor: 2.5, intervalDays, repetitions: 1, dueAt: 0, lastReviewedAt, lapses: 0 });

    it('keeps what the account knows when a blank device answers before its first read', async () => {
      fake.rows[PROGRESS].u.review_states = { w: review(95, 1000) };
      fake.failReads = true;
      await open(null);
      signIn('u');
      await wait(0);
      answer('w');
      fake.failReads = false;
      await wait(60_000);
      expect((fake.rows[PROGRESS].u.review_states as Record<string, { intervalDays: number }>).w.intervalDays).toBe(95);
    });

    it('lets the newer review win once joined, though nothing has been sent', async () => {
      fake.rows[PROGRESS].u.review_states = { w: review(95, 1000) };
      await open(null);
      answer('a');
      fake.failWrites = true;
      signIn('u');
      await wait(0);
      progress().hydrate({ ...progress(), reviewStates: { ...progress().reviewStates, w: review(3, 2000) } });
      close();
      fake.failWrites = false;
      await open();
      await wait(60_000);
      expect(progress().reviewStates.w.intervalDays).toBe(3);
    });

    it('carries on a streak from the other side', async () => {
      const yesterday = todayKey(new Date(Date.now() - 86_400_000));
      Object.assign(fake.rows[PROGRESS].u, { current_streak: 100, longest_streak: 100, last_active_date: yesterday });
      await open(null);
      answer('a');
      signIn('u');
      await wait(0);
      expect(progress().currentStreak).toBe(101);
      expect(fake.rows[PROGRESS].u).toMatchObject({ current_streak: 101, longest_streak: 101 });
    });

    it('is not called unsaved when offline with nothing to send', async () => {
      await open();
      close();
      fake.failReads = true;
      await open();
      expect(useSyncStatus.getState().saved).toBe(true);
      answer('a');
      expect(useSyncStatus.getState().saved).toBe(false);
    });

    it('changes nothing in the account when there is none', async () => {
      fake.writes = [];
      await open();
      expect(states()).toEqual(['old']);
      expect(fake.writes).toEqual([]);
    });
  });

  it('survives a broken mark', async () => {
    close();
    localStorage.setItem('thai-quiz-unsent', '{oops');
    await open();
    expect(states()).toEqual(['old']);
  });
});
