import type { SupabaseClient, User } from '@supabase/supabase-js';
import { beforeEach, expect, it } from 'vitest';
import { useAuthStore } from '../stores/auth-store';
import { useSettingsStore } from '../stores/settings-store';
import { syncChoices } from './sync-choices';

let account: Record<string, unknown>;
const client = {
  auth: {
    getUser: async () => ({ data: { user: { id: 'u', user_metadata: account } } }),
    updateUser: async ({ data }: { data: object }) => void (account = { ...account, ...data }),
  },
} as unknown as SupabaseClient;
const settings = () => useSettingsStore.getState().settings;

beforeEach(() => {
  account = { full_name: 'A' };
  useSettingsStore.getState().resetSettings();
  useAuthStore.setState({ user: { id: 'u' } as User });
});

it('gives a new account this device\'s goal and level, and a new device the account\'s', async () => {
  useSettingsStore.getState().updateSettings({ dailyGoalMinutes: 45, pinnedLevel: 3 });
  await syncChoices(client);
  expect(account).toMatchObject({ full_name: 'A', thai_quiz: { dailyGoalMinutes: 45, pinnedLevel: 3 } });

  useSettingsStore.getState().resetSettings();
  await syncChoices(client);
  expect(settings()).toMatchObject({ dailyGoalMinutes: 45, pinnedLevel: 3 });
});

it('lets the latest choice win, and other settings count as none', async () => {
  account.thai_quiz = { dailyGoalMinutes: 15, pinnedLevel: null, choicesAt: 1000 };
  useSettingsStore.getState().updateSettings({ audioEnabled: false });
  expect(settings().choicesAt).toBe(0);
  useSettingsStore.getState().updateSettings({ dailyGoalMinutes: 60 });
  await syncChoices(client);
  expect(settings().dailyGoalMinutes).toBe(60);
  expect(account.thai_quiz).toMatchObject({ dailyGoalMinutes: 60 });
});

it('never sends untouched defaults, nor lets them replace a choice from before choices had times', async () => {
  await syncChoices(client);
  expect(account.thai_quiz).toBeUndefined();

  account.thai_quiz = { dailyGoalMinutes: 30, pinnedLevel: null, choicesAt: Date.now() };
  useSettingsStore.getState().updateSettings({ dailyGoalMinutes: 45, pinnedLevel: 3, choicesAt: 0 });
  await syncChoices(client);
  expect(settings()).toMatchObject({ dailyGoalMinutes: 45, pinnedLevel: 3 });
  expect(account.thai_quiz).toMatchObject({ dailyGoalMinutes: 45, pinnedLevel: 3 });
});

it("doesn't give one user's choices to the next", async () => {
  useSettingsStore.getState().updateSettings({ dailyGoalMinutes: 60 });
  await syncChoices(client);
  account = { full_name: 'B' };
  const other = { auth: { ...client.auth, getUser: async () => ({ data: { user: { id: 'v', user_metadata: account } } }) } } as unknown as SupabaseClient;
  useAuthStore.setState({ user: { id: 'v' } as User });
  await syncChoices(other);
  expect(settings()).toMatchObject({ dailyGoalMinutes: 30, choicesAt: 0, choicesBy: 'v' });
  expect(account.thai_quiz).toBeUndefined();
});

it('counts a new choice as later than one from a device whose clock is ahead', async () => {
  const ahead = Date.now() + 86_400_000;
  account.thai_quiz = { dailyGoalMinutes: 45, pinnedLevel: null, choicesAt: ahead };
  await syncChoices(client);
  useSettingsStore.getState().updateSettings({ dailyGoalMinutes: 15 });
  await syncChoices(client);
  expect(account.thai_quiz).toMatchObject({ dailyGoalMinutes: 15, choicesAt: ahead + 1 });
});
