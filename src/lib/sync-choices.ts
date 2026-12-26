import type { SupabaseClient } from '@supabase/supabase-js';
import { useAuthStore } from '../stores/auth-store';
import { DEFAULT_SETTINGS, useSettingsStore, type QuizSettings } from '../stores/settings-store';

type Choices = Pick<QuizSettings, 'dailyGoalMinutes' | 'pinnedLevel' | 'choicesAt'>;

/**
 * Keeps the level and daily goal the same on every device. They're saved with the account's own details, as the
 * tables have no column for them; the latest choice wins, so one made offline is sent the next time.
 */
export async function syncChoices(client: SupabaseClient): Promise<void> {
  const choicesBy = useAuthStore.getState().user?.id;
  if (!choicesBy) return;
  const last = useSettingsStore.getState().settings.choicesBy;
  // The last user's choices aren't this one's.
  if (last && last !== choicesBy) useSettingsStore.getState().updateSettings({ ...pick(DEFAULT_SETTINGS), choicesBy });
  // Asked from the server: the copy kept with the sign-in can be an hour old.
  const { data } = await client.auth.getUser();
  if (data.user?.id !== choicesBy || choicesBy !== useAuthStore.getState().user?.id) return;
  const saved = data.user.user_metadata?.thai_quiz as Choices | undefined;
  const { settings, updateSettings } = useSettingsStore.getState();
  // Choices from before they had times count as made now, unless either side shows there's nothing to win.
  const undated = isDefault(settings) || (saved && !isDefault(saved)) ? 0 : Math.max(Date.now(), (saved?.choicesAt ?? 0) + 1);
  const mine = { ...pick(settings), choicesAt: settings.choicesAt || undated };
  const savedAt = saved?.choicesAt ?? 0;
  if (saved && savedAt > mine.choicesAt) {
    updateSettings({ ...pick(saved), choicesBy });
    return;
  }
  updateSettings({ ...mine, choicesBy });
  if (mine.choicesAt > savedAt) await client.auth.updateUser({ data: { thai_quiz: mine } });
}

const pick = ({ dailyGoalMinutes, pinnedLevel, choicesAt }: Choices): Choices => ({ dailyGoalMinutes, pinnedLevel, choicesAt });
const isDefault = (c: Choices) =>
  c.dailyGoalMinutes === DEFAULT_SETTINGS.dailyGoalMinutes && c.pinnedLevel === DEFAULT_SETTINGS.pinnedLevel;

/** Syncs at sign-in, when the app is opened again or back online, and after a new choice. */
export function startChoiceSync(client: SupabaseClient): void {
  const run = () => {
    // Offline or refused: tried again at the next of these moments.
    if (useAuthStore.getState().user) syncChoices(client).catch(() => {});
  };
  useAuthStore.subscribe((now, before) => {
    if (now.user?.id !== before.user?.id) run();
  });
  useSettingsStore.subscribe((now, before) => {
    if (now.settings.choicesAt !== before.settings.choicesAt) run();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') run();
  });
  window.addEventListener('online', run);
  run();
}
