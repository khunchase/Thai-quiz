import { useEffect, useSyncExternalStore } from 'react';
import { useSettingsStore } from '../stores/settings-store';

/** Evening ('dark'), Daylight ('light'), or whichever the phone is set to. */
export type Look = 'dark' | 'light' | 'auto';

/** The ground colours, for the phone's status bar. Same as --color-app-bg in index.css. */
const GROUND = { dark: '#191511', light: '#E9F2F6' };

// index.html repeats this choice in its head, so the right look is there from the first paint.
export function resolveLook(look: Look, phoneIsLight: boolean): 'dark' | 'light' {
  return look === 'light' || (look === 'auto' && phoneIsLight) ? 'light' : 'dark';
}

export function applyLook(shown: 'dark' | 'light'): void {
  document.documentElement.dataset.look = shown;
  document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')!.content = GROUND[shown];
}

const PHONE_IS_LIGHT = '(prefers-color-scheme: light)';

function onPhoneChange(changed: () => void) {
  const query = matchMedia(PHONE_IS_LIGHT);
  query.addEventListener('change', changed);
  return () => query.removeEventListener('change', changed);
}

/** Keeps the page in the look chosen in Settings, following the phone when that's 'auto', and tone colors on or off. */
export function useApplyLook(): void {
  const look = useSettingsStore((s) => s.settings.look);
  const phoneIsLight = useSyncExternalStore(onPhoneChange, () => matchMedia(PHONE_IS_LIGHT).matches);
  const shown = resolveLook(look, phoneIsLight);
  useEffect(() => applyLook(shown), [shown]);

  const toneColors = useSettingsStore((s) => s.settings.toneColors);
  useEffect(() => {
    document.documentElement.dataset.tones = toneColors ? 'on' : 'off';
  }, [toneColors]);
}
