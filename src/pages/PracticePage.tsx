import { useEffect, useState } from 'react';
import { PracticeSession } from '../components/practice/PracticeSession';
import { DailyQuiz } from '../components/quiz/DailyQuiz';
import { AccentButton, SecondaryButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ArrowRightIcon, SettingsIcon } from '../components/ui/icons';
import { DAILY_QUIZ_LENGTH } from '../lib/daily-quiz';
import { todayKey } from '../lib/date-utils';
import { isExamUnlocked } from '../lib/learner-level';
import { DRILLS, type DrillMode } from '../lib/practice-modes';
import { isSpeechSupported } from '../lib/speech';
import { isSetFinished, openDailySet, useDailySet, useToday } from '../lib/use-daily-set';
import { useLearner, useThaiVoice } from '../lib/use-learner';
import { usePracticeSeconds } from '../lib/use-practice-clock';
import type { DailySession } from '../stores/daily-store';
import { useAllWords } from '../stores/deck-store';
import { useNavigationStore } from '../stores/navigation-store';
import { displayedStreak, useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';

type View = 'start' | 'set-results' | 'continue' | DrillMode;

export function PracticePage() {
  const [view, setView] = useState<View>('start');
  const today = useToday();
  const toStart = () => setView('start');

  const words = useAllWords();
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const examWordsUnlocked = useSettingsStore((s) => s.settings.examWordsUnlocked);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  // The moment every level 1–4 word is known, exam words unlock for good.
  useEffect(() => {
    if (!examWordsUnlocked && isExamUnlocked(words, reviewStates, false)) updateSettings({ examWordsUnlocked: true });
  }, [examWordsUnlocked, words, reviewStates, updateSettings]);

  // Keyed by day, so the counts are redone when the app is reopened the next morning.
  if (view === 'start') return <StartScreen key={today} onOpen={setView} />;
  if (view === 'set-results') return <DailyQuiz onExit={toStart} />;
  return <PracticeSession mode={view} onExit={toStart} />;
}

/** What Continue plays next, in the order of the day: today's set, its missed questions, then rounds. */
function setDetail(session: DailySession | null): string {
  if (!session?.queue.length) return `Today's set · ${DAILY_QUIZ_LENGTH} questions`;
  if (session.answered >= session.total) return `Today's set · ${session.queue.length} missed to retry`;
  if (session.answered === 0) return `Today's set · ${session.total} questions`;
  return `Today's set · ${session.answered} of ${session.total}`;
}

function StartScreen({ onOpen }: { onOpen: (view: View) => void }) {
  const setTab = useNavigationStore((s) => s.setTab);
  const today = todayKey();
  const words = useAllWords();
  const { level, examUnlocked, due, fresh } = useLearner();
  const { result, session } = useDailySet(today);
  const seconds = usePracticeSeconds(today);
  const streak = useProgressStore((s) => displayedStreak(s.currentStreak, s.lastActiveDate));
  const goal = useSettingsStore((s) => s.settings.dailyGoalMinutes);
  const audioEnabled = useSettingsStore((s) => s.settings.audioEnabled);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const thaiVoice = useThaiVoice();
  /** Listening was tapped but there's no sound to start it with. */
  const [listeningBlocked, setListeningBlocked] = useState(false);

  const partway = !result && !!session && session.answered > 0 && session.answered < session.total;
  const hasResults = !!result && !!session && !session.queue.length;

  function startContinue() {
    // Checked at the tap: midnight may have passed since this screen was drawn.
    if (!isSetFinished()) openDailySet(words, examUnlocked);
    onOpen('continue');
  }

  function startDrill(mode: DrillMode) {
    if (mode === 'listening' && (!isSpeechSupported() || !audioEnabled)) setListeningBlocked(true);
    else onOpen(mode);
  }

  const setScore = result && (
    <>
      <span>Today's set</span>
      <span className="text-success font-semibold">
        ✓ {result.correct}/{result.total}
      </span>
    </>
  );

  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 gap-4 overflow-y-auto [&>*]:shrink-0">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Practice</h1>
        <button
          type="button"
          onClick={() => setTab('settings')}
          aria-label="Settings"
          className="w-11 h-11 -mr-2 rounded-full text-txt-secondary flex items-center justify-center active:scale-95 transition-transform"
        >
          <SettingsIcon />
        </button>
      </div>

      <AccentButton onClick={startContinue} className="h-auto! px-5 py-6 text-left">
        <span className="flex items-center gap-3 text-3xl font-bold">
          {/* The variant selector keeps phones from drawing ▶ as an emoji. */}
          <span aria-hidden="true">{'▶\uFE0E'}</span>
          Continue
        </span>
        <span className="block text-base font-medium mt-2">
          {result ? `${due} due · ${fresh} new · Lv ${level}` : setDetail(session)}
        </span>
        {partway && (
          <ProgressBar
            value={(session.answered / session.total) * 100}
            className="mt-4 bg-app-bg/20! [&>div]:bg-none [&>div]:bg-app-bg"
          />
        )}
      </AccentButton>

      <Card>
        <div className="flex items-center gap-3 text-sm">
          <span className="font-semibold">Today</span>
          <span className="text-txt-secondary whitespace-nowrap">
            {Math.floor(seconds / 60)} / {goal} min
          </span>
          <ProgressBar value={Math.min(100, (seconds / 60 / goal) * 100)} className="flex-1" />
          <span className="font-semibold whitespace-nowrap" aria-label={`${streak} day streak`}>
            🔥 {streak}
          </span>
        </div>
        {setScore &&
          (hasResults ? (
            <button
              type="button"
              onClick={() => onOpen('set-results')}
              className="w-full mt-3 -mb-4 h-12 border-t border-border flex items-center gap-2 text-sm text-txt-secondary active:opacity-70"
            >
              {setScore}
              <ArrowRightIcon className="w-4 h-4 ml-auto text-txt-tertiary" />
            </button>
          ) : (
            <div className="mt-3 -mb-4 h-12 border-t border-border flex items-center gap-2 text-sm text-txt-secondary">
              {setScore}
            </div>
          ))}
      </Card>

      <div className="mt-2 flex flex-col gap-3">
        <h2 className="font-semibold text-txt-secondary">Practise one thing</h2>
        <div className="flex flex-wrap gap-2">
          {DRILLS.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => startDrill(d.id)}
              className="h-11 px-4 rounded-full bg-app-surface text-sm font-semibold active:scale-[0.98] transition-transform"
            >
              {d.label}
            </button>
          ))}
        </div>
        <div role="status" className="text-sm">
          {listeningBlocked && !isSpeechSupported() && (
            <div className="text-danger">This browser can't read Thai aloud.</div>
          )}
          {listeningBlocked && isSpeechSupported() && (
            <div className="flex items-center justify-between gap-3">
              <span className="text-danger">Audio pronunciation is off.</span>
              <SecondaryButton
                className="h-11 shrink-0"
                onClick={() => {
                  updateSettings({ audioEnabled: true });
                  onOpen('listening');
                }}
              >
                Turn it on
              </SecondaryButton>
            </div>
          )}
          {audioEnabled && thaiVoice === false && (
            <div className="text-warning text-xs">
              No Thai voice found on this device, so words may be silent or sound wrong. You can usually add one in the
              device's text-to-speech settings.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
