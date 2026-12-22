import { useState } from 'react';
import type { WordLevel } from '../types/word';
import { useLearner } from '../lib/use-learner';
import { offerCalibrationAgain } from '../lib/speak-calibration';
import { useSettingsStore, type QuizSettings, type ThaiFontStyle } from '../stores/settings-store';
import { useProgressStore } from '../stores/progress-store';
import { useDailyStore } from '../stores/daily-store';
import { useNavigationStore } from '../stores/navigation-store';
import { usePwaStore } from '../stores/pwa-store';
import { Card } from '../components/ui/Card';
import { GhostButton, SecondaryButton } from '../components/ui/Button';
import { BackIcon } from '../components/ui/icons';
import { AccountCard } from '../components/AccountCard';
import { AppVersionCard } from '../components/AppVersionCard';
import { ThaiWord } from '../components/quiz/ThaiWord';
import { ToneContour } from '../components/quiz/ToneContour';
import { TONE_ORDER, TONE_STYLE } from '../components/quiz/tone-style';

const FONT_STYLES: { id: ThaiFontStyle; label: string }[] = [
  { id: 'looped', label: 'Looped' },
  { id: 'loopless', label: 'Loopless' },
];

const LEVELS: WordLevel[] = [1, 2, 3, 4, 5];
const GOALS = [15, 30, 45, 60];
const DIRECTIONS: { id: QuizSettings['quizDirection']; label: string }[] = [
  { id: 'both', label: 'Both' },
  { id: 'th-en', label: 'TH → EN' },
  { id: 'en-th', label: 'EN → TH' },
];

/** A row of equal buttons in the style of the Thai font row. */
function ChoiceRow<T extends string | number>({
  label,
  options,
  value,
  onChange,
  caption,
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  caption?: string;
}) {
  return (
    <div>
      <div className="mb-2">{label}</div>
      <div className="flex gap-2">
        {options.map((o) => (
          <button
            key={String(o.id)}
            onClick={() => onChange(o.id)}
            aria-pressed={value === o.id}
            className={`flex-1 h-11 rounded-lg text-sm font-semibold ${
              value === o.id ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>
      {caption && <div className="text-txt-secondary text-xs mt-2">{caption}</div>}
    </div>
  );
}

export function SettingsPage() {
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const setTab = useNavigationStore((s) => s.setTab);
  const { level, automaticLevel } = useLearner();
  const [confirmReset, setConfirmReset] = useState(false);
  const offlineReady = usePwaStore((s) => s.offlineReady);
  const needRefresh = usePwaStore((s) => s.needRefresh);
  const updateServiceWorker = usePwaStore((s) => s.updateServiceWorker);

  return (
    <div className="flex-1 min-h-0 overflow-y-auto p-4 flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => setTab('practice')}
          aria-label="Back"
          className="w-11 h-11 shrink-0 rounded-full border border-border bg-app-card flex items-center justify-center active:scale-95 transition-transform"
        >
          <BackIcon className="w-5 h-5" />
        </button>
        <h1 className="text-2xl font-bold">Settings</h1>
      </div>

      <AccountCard />

      <Card>
        <div className="text-txt-secondary text-xs font-semibold uppercase tracking-wide mb-3">Practice</div>
        <div className="flex flex-col gap-5">
          <ChoiceRow
            label="Your level"
            options={[{ id: 0, label: 'Auto' }, ...LEVELS.map((l) => ({ id: l as number, label: String(l) }))]}
            value={settings.pinnedLevel ?? 0}
            onChange={(id) => updateSettings({ pinnedLevel: id === 0 ? null : (id as WordLevel) })}
            caption={
              settings.pinnedLevel === null
                ? `Lv ${automaticLevel} (automatic)`
                : `Lv ${level} (pinned) · new words come from this level`
            }
          />
          <ChoiceRow
            label="Daily goal"
            options={GOALS.map((g) => ({ id: g, label: `${g} min` }))}
            value={settings.dailyGoalMinutes}
            onChange={(g) => updateSettings({ dailyGoalMinutes: g })}
          />
          <ChoiceRow
            label="Question direction"
            options={DIRECTIONS}
            value={settings.quizDirection}
            onChange={(d) => updateSettings({ quizDirection: d })}
          />
        </div>
      </Card>

      <Card>
        <div className="text-txt-secondary text-xs font-semibold uppercase tracking-wide mb-3">Offline mode</div>
        {offlineReady ? (
          <div className="flex items-center gap-2 text-success text-sm font-semibold">
            <span>✓</span>
            <span>Ready — words, flashcards and quizzes work without wifi</span>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <div className="text-txt-secondary text-sm">
              Studying works offline once the app has been cached. Keep this screen open on wifi for a moment to
              finish caching.
            </div>
          </div>
        )}
        {needRefresh && (
          <div className="mt-3 flex items-center justify-between gap-3">
            <div className="text-txt-secondary text-xs">An update is ready.</div>
            <SecondaryButton onClick={() => updateServiceWorker?.(true)}>Update now</SecondaryButton>
          </div>
        )}
      </Card>

      <Card>
        <div className="text-txt-secondary text-xs font-semibold uppercase tracking-wide mb-3">Thai font style</div>
        <div className="flex gap-2">
          {FONT_STYLES.map((f) => (
            <button
              key={f.id}
              onClick={() => updateSettings({ thaiFontStyle: f.id })}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
                settings.thaiFontStyle === f.id ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="flex justify-center py-4">
          <ThaiWord text="สวัสดี" pronunciation="sà wàt dii" size="sm" />
        </div>
        <div className="text-txt-tertiary text-[11px] text-center -mt-2">
          {settings.thaiFontStyle === 'looped'
            ? 'Traditional letterforms everywhere'
            : 'Modern, simplified letterforms everywhere'}
        </div>
      </Card>

      <Card>
        <label className="flex items-center justify-between py-1">
          <div>
            <div>Tone colors</div>
            <div className="text-txt-tertiary text-xs mt-0.5">Color each Thai syllable by its tone</div>
          </div>
          <input
            type="checkbox"
            checked={settings.toneColors}
            onChange={(e) => updateSettings({ toneColors: e.target.checked })}
            className="w-5 h-5 accent-accent shrink-0 ml-3"
          />
        </label>
        <div className="mt-3 grid grid-cols-5 gap-1.5">
          {TONE_ORDER.map(({ tone, label }) => (
            <div key={tone} className={`flex flex-col items-center gap-1 rounded-lg py-2 ${TONE_STYLE[tone].chip}`}>
              <ToneContour tone={tone} className="w-12 h-7" staff />
              <span className="text-[11px] font-semibold">{label}</span>
            </div>
          ))}
        </div>
      </Card>

      {!import.meta.env.VITE_NO_MIC && (
        <>
          <Card>
            <label className="flex items-center justify-between py-1">
              <div>
                <div>Check the sounds too</div>
                <div className="text-txt-tertiary text-xs mt-0.5">
                  In 🎤 Speak, also check the word itself with your phone's Thai speech recognition (needs internet).
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.speakWordCheck}
                onChange={(e) => updateSettings({ speakWordCheck: e.target.checked })}
                className="w-5 h-5 accent-accent shrink-0 ml-3"
              />
            </label>
          </Card>

          <Card>
            <div className="flex items-center justify-between gap-3">
              <div>
                <div>Your normal pitch</div>
                <div className="text-txt-tertiary text-xs mt-0.5">
                  {settings.voiceBaselineHz
                    ? `${settings.voiceBaselineHz} Hz. Used by 🎤 Speak to tell low from mid.`
                    : 'Not set. The 🎤 Speak quiz asks you to say มา once to set it.'}
                </div>
              </div>
              {settings.voiceBaselineHz !== null && (
                <GhostButton
                  onClick={() => {
                    updateSettings({ voiceBaselineHz: null });
                    offerCalibrationAgain();
                  }}
                >
                  Reset
                </GhostButton>
              )}
            </div>
          </Card>
        </>
      )}

      <Card>
        <label className="flex items-center justify-between py-1">
          <div>
            <div>Thai script practice</div>
            <div className="text-txt-tertiary text-xs mt-0.5">
              Hide romanization hints — read the script directly
            </div>
          </div>
          <input
            type="checkbox"
            checked={settings.scriptPracticeMode}
            onChange={(e) => updateSettings({ scriptPracticeMode: e.target.checked })}
            className="w-5 h-5 accent-accent shrink-0 ml-3"
          />
        </label>
        <label className="flex items-center justify-between py-1 mt-2">
          <div>Audio pronunciation</div>
          <input
            type="checkbox"
            checked={settings.audioEnabled}
            onChange={(e) => updateSettings({ audioEnabled: e.target.checked })}
            className="w-5 h-5 accent-accent shrink-0 ml-3"
          />
        </label>
      </Card>

      <AppVersionCard />

      <Card>
        {confirmReset ? (
          <div className="flex flex-col gap-3">
            <div className="text-sm text-danger">
              This clears all quiz progress, streaks, and XP. This can't be undone.
            </div>
            <div className="flex gap-2">
              <SecondaryButton
                className="text-danger bg-danger/15"
                onClick={() => {
                  resetProgress();
                  useDailyStore.getState().clear();
                  setConfirmReset(false);
                }}
              >
                Confirm reset
              </SecondaryButton>
              <GhostButton onClick={() => setConfirmReset(false)}>Cancel</GhostButton>
            </div>
          </div>
        ) : (
          <GhostButton onClick={() => setConfirmReset(true)} className="text-danger">
            Reset progress
          </GhostButton>
        )}
      </Card>
    </div>
  );
}
