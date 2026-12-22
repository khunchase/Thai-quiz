import { useState, type ReactNode } from 'react';
import type { WordLevel } from '../types/word';
import type { Look } from '../lib/look';
import { useLearner } from '../lib/use-learner';
import { offerCalibrationAgain } from '../lib/speak-calibration';
import { useSettingsStore, type QuizSettings, type ThaiFontStyle } from '../stores/settings-store';
import { useProgressStore } from '../stores/progress-store';
import { useDailyStore } from '../stores/daily-store';
import { useNavigationStore } from '../stores/navigation-store';
import { usePwaStore } from '../stores/pwa-store';
import { Card } from '../components/ui/Card';
import { GhostButton, SecondaryButton } from '../components/ui/Button';
import { Segmented } from '../components/ui/Segmented';
import { BackIcon, CheckIcon, TrashIcon } from '../components/ui/icons';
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

const LOOKS: { id: Look; label: string }[] = [
  { id: 'dark', label: 'Dark' },
  { id: 'light', label: 'Light' },
  { id: 'auto', label: 'Match phone' },
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 text-base leading-5 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** Settings that belong together, one under the other with a line between. */
function Rows({ children }: { children: ReactNode }) {
  return <Card className="py-0! divide-y divide-border">{children}</Card>;
}

/** A label over its choices. */
function Choice<T extends string>({
  label,
  caption,
  ...choices
}: {
  label: string;
  options: { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  caption?: string;
}) {
  return (
    <div>
      <div className="mb-2 text-[15px] leading-5">{label}</div>
      <Segmented label={label} {...choices} />
      {caption && <div className="mt-2 text-txt-secondary text-sm">{caption}</div>}
    </div>
  );
}

/** A setting that's on or off; the whole row can be tapped. */
function Toggle({
  label,
  caption,
  checked,
  onChange,
}: {
  label: string;
  caption?: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) {
  return (
    <label className="min-h-14 py-3 flex items-center justify-between gap-4 cursor-pointer">
      <span>
        <span className="block">{label}</span>
        {caption && <span className="block mt-0.5 text-txt-secondary text-sm">{caption}</span>}
      </span>
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="appearance-none w-12 h-7 shrink-0 m-0 p-[3px] rounded-full border border-edge bg-app-bg cursor-pointer transition-colors checked:bg-bar checked:border-bar before:block before:w-5 before:h-5 before:rounded-full before:bg-txt-secondary before:transition-transform checked:before:bg-app-bg checked:before:translate-x-5"
      />
    </label>
  );
}

export function SettingsPage() {
  const settings = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const resetProgress = useProgressStore((s) => s.resetProgress);
  const setTab = useNavigationStore((s) => s.setTab);
  const { level, automaticLevel } = useLearner();
  const [reset, setReset] = useState<'untouched' | 'asking' | 'closed'>('untouched');
  const offlineReady = usePwaStore((s) => s.offlineReady);
  const needRefresh = usePwaStore((s) => s.needRefresh);
  const updateServiceWorker = usePwaStore((s) => s.updateServiceWorker);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <header className="h-13 shrink-0 px-5 flex items-center">
        <button
          type="button"
          onClick={() => setTab('practice')}
          aria-label="Back"
          className="w-12 h-12 -ml-[15px] shrink-0 rounded-full text-txt-secondary flex items-center justify-center active:scale-95 transition-transform"
        >
          <BackIcon className="w-[26px] h-[26px]" />
        </button>
        <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Settings</h1>
      </header>

      <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-3 pb-8 flex flex-col gap-8 [&>*]:shrink-0">
        <AccountCard />

        <Section title="Practice">
          <div className="flex flex-col gap-5">
            <Choice
              label="Your level"
              options={[{ id: 'auto', label: 'Auto' }, ...LEVELS.map((l) => ({ id: String(l), label: String(l) }))]}
              value={String(settings.pinnedLevel ?? 'auto')}
              onChange={(id) => updateSettings({ pinnedLevel: id === 'auto' ? null : (Number(id) as WordLevel) })}
              caption={
                settings.pinnedLevel === null
                  ? `Lv ${automaticLevel} (automatic)`
                  : `Lv ${level} (pinned) · new words come from this level`
              }
            />
            <Choice
              label="Daily goal"
              options={GOALS.map((g) => ({ id: String(g), label: `${g} min` }))}
              value={String(settings.dailyGoalMinutes)}
              onChange={(g) => updateSettings({ dailyGoalMinutes: Number(g) })}
            />
            <Choice
              label="Question direction"
              options={DIRECTIONS}
              value={settings.quizDirection}
              onChange={(d) => updateSettings({ quizDirection: d })}
            />
          </div>
        </Section>

        <Section title="Look">
          <Segmented label="Look" options={LOOKS} value={settings.look} onChange={(look) => updateSettings({ look })} />
        </Section>

        <Section title="Thai font style">
          <Segmented
            label="Thai font style"
            options={FONT_STYLES}
            value={settings.thaiFontStyle}
            onChange={(thaiFontStyle) => updateSettings({ thaiFontStyle })}
          />
          <ThaiWord text="สวัสดี" pronunciation="sà wàt dii" size="md" className="mt-3" />
          <div className="text-txt-secondary text-sm text-center">
            {settings.thaiFontStyle === 'looped'
              ? 'Traditional letterforms everywhere'
              : 'Modern, simplified letterforms everywhere'}
          </div>
        </Section>

        <Section title="Reading">
          <Rows>
            <div>
              <Toggle
                label="Tone colors"
                caption="Color each Thai syllable by its tone"
                checked={settings.toneColors}
                onChange={(toneColors) => updateSettings({ toneColors })}
              />
              {settings.toneColors && (
                <div className="pb-4 grid grid-cols-5 gap-1.5">
                  {TONE_ORDER.map(({ tone, label }) => (
                    <div key={tone} className={`flex flex-col items-center gap-2 rounded-med pt-3 pb-2 ${TONE_STYLE[tone].chip}`}>
                      <ToneContour tone={tone} className="w-10 h-6" staff />
                      <span className="text-[13px] leading-4 font-medium">{label}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <Toggle
              label="Thai script practice"
              caption="Hide romanization hints — read the script directly"
              checked={settings.scriptPracticeMode}
              onChange={(scriptPracticeMode) => updateSettings({ scriptPracticeMode })}
            />
          </Rows>
        </Section>

        <Section title={import.meta.env.VITE_NO_MIC ? 'Sound' : 'Sound and speaking'}>
          <Rows>
            <Toggle
              label="Audio pronunciation"
              checked={settings.audioEnabled}
              onChange={(audioEnabled) => updateSettings({ audioEnabled })}
            />
            {!import.meta.env.VITE_NO_MIC && (
              <Toggle
                label="Check the sounds too"
                caption="In Speak, also check the word itself with your phone's Thai speech recognition (needs internet)."
                checked={settings.speakWordCheck}
                onChange={(speakWordCheck) => updateSettings({ speakWordCheck })}
              />
            )}
            {!import.meta.env.VITE_NO_MIC && (
              <div className="min-h-14 py-3 flex items-center justify-between gap-4">
                <div>
                  <div>Your normal pitch</div>
                  <div className="mt-0.5 text-txt-secondary text-sm">
                    {settings.voiceBaselineHz
                      ? `${settings.voiceBaselineHz} Hz. Used by Speak to tell low from mid.`
                      : 'Not set. The Speak quiz asks you to say มา once to set it.'}
                  </div>
                </div>
                {settings.voiceBaselineHz !== null && (
                  <GhostButton
                    className="shrink-0 -mr-3"
                    onClick={() => {
                      updateSettings({ voiceBaselineHz: null });
                      offerCalibrationAgain();
                    }}
                  >
                    Reset
                  </GhostButton>
                )}
              </div>
            )}
          </Rows>
        </Section>

        <Section title="Offline mode">
          <Card>
            {offlineReady ? (
              <div className="flex gap-2 text-[15px]">
                <CheckIcon className="w-5 h-5 mt-0.5 shrink-0" />
                Ready — words, flashcards and quizzes work without wifi
              </div>
            ) : (
              <div className="text-txt-secondary text-[15px]">
                Studying works offline once the app has been cached. Keep this screen open on wifi for a moment to finish
                caching.
              </div>
            )}
            {needRefresh && (
              <div className="mt-3 flex items-center justify-between gap-3">
                <div className="text-[15px]">An update is ready.</div>
                <SecondaryButton onClick={() => updateServiceWorker?.(true)}>Update now</SecondaryButton>
              </div>
            )}
          </Card>
        </Section>

        <AppVersionCard />

        {/* Each button replaces the one just tapped, so it takes the focus over. */}
        {reset === 'asking' ? (
          <div role="alertdialog" aria-label="Reset progress" aria-describedby="reset-warning">
            <Card>
              <p id="reset-warning">This clears all quiz progress, streaks, and XP. This can't be undone.</p>
              <div className="mt-4 flex gap-2">
                <SecondaryButton
                  onClick={() => {
                    resetProgress();
                    useDailyStore.getState().clear();
                    setReset('closed');
                  }}
                >
                  Confirm reset
                </SecondaryButton>
                <GhostButton autoFocus onClick={() => setReset('closed')}>
                  Cancel
                </GhostButton>
              </div>
            </Card>
          </div>
        ) : (
          <GhostButton
            autoFocus={reset === 'closed'}
            onClick={() => setReset('asking')}
            className="self-start -ml-3 flex items-center gap-2"
          >
            <TrashIcon className="w-5 h-5" />
            Reset progress
          </GhostButton>
        )}
      </div>
    </div>
  );
}
