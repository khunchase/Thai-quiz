import { useEffect, useMemo, useState } from 'react';
import { TopBar } from '../components/ui/TopBar';
import { PracticeSession } from '../components/practice/PracticeSession';
import { DailyQuiz } from '../components/quiz/DailyQuiz';
import { AccentButton, SecondaryButton } from '../components/ui/Button';
import {
  BlankIcon,
  BoltIcon,
  CardsIcon,
  CountIcon,
  CheckIcon,
  ChevronDownIcon,
  EarIcon,
  FlameIcon,
  KeyboardIcon,
  LetterIcon,
  MicIcon,
  PlayIcon,
  RulerIcon,
  SettingsIcon,
  SwapIcon,
  ToneIcon,
} from '../components/ui/icons';
import { DAILY_QUIZ_LENGTH } from '../lib/daily-quiz';
import { todayKey } from '../lib/date-utils';
import { isExamUnlocked } from '../lib/learner-level';
import { DRILLS, type DrillIcon, type PracticeMode } from '../lib/practice-modes';
import { buildPopQuiz } from '../lib/pop-quiz';
import { resumeQuestions, usePausedUntil } from '../lib/question-pause';
import { hasThaiVoice, isSpeechSupported } from '../lib/speech';
import { isSetFinished, openDailySet, useDailySet, useToday } from '../lib/use-daily-set';
import { roundOptions, useLearner, useThaiVoice } from '../lib/use-learner';
import { usePracticeSeconds } from '../lib/use-practice-clock';
import type { DailySession } from '../stores/daily-store';
import { useAllWords } from '../stores/deck-store';
import { useNavigationStore } from '../stores/navigation-store';
import { displayedStreak, useProgressStore } from '../stores/progress-store';
import { useSettingsStore } from '../stores/settings-store';

const DRILL_ICONS: Record<DrillIcon, typeof CardsIcon> = {
  cards: CardsIcon,
  ear: EarIcon,
  blank: BlankIcon,
  keyboard: KeyboardIcon,
  swap: SwapIcon,
  tone: ToneIcon,
  mic: MicIcon,
  ruler: RulerIcon,
  letter: LetterIcon,
  count: CountIcon,
};

type View = 'start' | 'set-results' | 'continue' | 'pop' | PracticeMode;

export function PracticePage() {
  const [view, setView] = useState<View>('start');
  const today = useToday();
  const toStart = () => setView('start');
  const setBusy = useNavigationStore((s) => s.setBusy);
  const busy = view !== 'start';
  useEffect(() => {
    setBusy(busy);
    return () => setBusy(false);
  }, [busy, setBusy]);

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

/** One small block per minute or question. The count is in the text beside it, so screen readers skip this. */
function Ticks({ total, done, className, onClass, offClass }: { total: number; done: number; className: string; onClass: string; offClass: string }) {
  return (
    <div aria-hidden="true" className={`flex ${className}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`flex-1 rounded-[2px] ${i < done ? onClass : offClass}`} />
      ))}
    </div>
  );
}

function PausedNote({ what, until, onResume }: { what: string; until: number; onResume: () => void }) {
  return (
    <div className="pb-3 flex items-center justify-between gap-3 text-[15px]">
      <span>
        No {what} questions until {new Date(until).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
      </span>
      <SecondaryButton size="small" className="shrink-0" onClick={onResume}>
        Turn back on
      </SecondaryButton>
    </div>
  );
}

function StartScreen({ onOpen }: { onOpen: (view: View) => void }) {
  const setTab = useNavigationStore((s) => s.setTab);
  const today = todayKey();
  const words = useAllWords();
  const { level, examUnlocked, due, fresh } = useLearner();
  const { result, session } = useDailySet(today);
  const seconds = usePracticeSeconds(today);
  const streak = useProgressStore((s) => displayedStreak(s));
  const goal = useSettingsStore((s) => s.settings.dailyGoalMinutes);
  const audioEnabled = useSettingsStore((s) => s.settings.audioEnabled);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const thaiVoice = useThaiVoice();
  const listeningBackAt = usePausedUntil('listening');
  const typingBackAt = usePausedUntil('typed');
  /** Listening was tapped but there's no sound to start it with. */
  const [listeningBlocked, setListeningBlocked] = useState(false);

  /** A trial round, to know whether there are mistakes to ask about. */
  const hasPopQuiz = useMemo(() => {
    const { reviewStates, dailyLog } = useProgressStore.getState();
    return buildPopQuiz(roundOptions(words, reviewStates, useSettingsStore.getState().settings, hasThaiVoice()), dailyLog).length > 0;
  }, [words]);

  const partway = !result && !!session && session.answered > 0 && session.answered < session.total;
  const hasResults = !!result && !!session && !session.queue.length;

  function startContinue() {
    // Checked at the tap: midnight may have passed since this screen was drawn.
    if (!isSetFinished()) openDailySet(words, examUnlocked);
    onOpen('continue');
  }

  function startDrill(mode: PracticeMode) {
    if (mode === 'listening' && (!isSpeechSupported() || !audioEnabled)) setListeningBlocked(true);
    else {
      // Choosing Listening or Typing means the learner can do it again.
      if (mode === 'listening' || mode === 'typed') resumeQuestions(mode);
      onOpen(mode);
    }
  }

  const setScore = result && (
    <>
      <span className="flex-1 text-left font-medium">Today's set</span>
      <CheckIcon className="w-5 h-5 text-txt-secondary" />
      <span className="font-semibold">
        {result.correct}/{result.total}
      </span>
    </>
  );
  const scoreRow = 'mt-4 min-h-12 px-4 flex items-center gap-2 rounded-lg border border-border bg-app-card';
  const minutes = Math.floor(seconds / 60);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <TopBar className="px-5 justify-between">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Practice</h1>
        <button
          type="button"
          onClick={() => setTab('settings')}
          aria-label="Settings"
          className="glass w-11 h-11 -mr-2 rounded-full text-txt-primary flex items-center justify-center active:scale-95 transition-transform"
        >
          <SettingsIcon />
        </button>
      </TopBar>

      <div className="under-top flex-1 min-h-0 overflow-y-auto px-5 pb-1 flex flex-col [&>*]:shrink-0">
        <section className="pt-[clamp(8px,2.4vh,24px)]">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold leading-5">Today</h2>
            <span className="flex items-center gap-1.5 text-[15px] text-txt-secondary">
              <FlameIcon className="w-5 h-5" />
              Streak <b className="text-base font-semibold text-txt-primary">{streak}</b>
            </span>
          </div>
          <p className="mt-1 mb-3 text-txt-secondary">
            <b className="mr-1 text-[32px] leading-10 font-semibold tracking-[-0.03em] text-txt-primary">{minutes}</b> /{' '}
            {goal} min
          </p>
          <Ticks
            total={goal}
            done={minutes}
            className={`h-2.5 ${goal > 30 ? 'gap-0.5' : 'gap-1'}`}
            onClass="bg-bar"
            // Daylight's track is white, which doesn't show on its ground.
            offClass="bg-track light:bg-edge/50"
          />
          {setScore &&
            (hasResults ? (
              <button
                type="button"
                onClick={() => onOpen('set-results')}
                className={`${scoreRow} w-full light:border-edge active:scale-[0.98] transition-transform`}
              >
                {setScore}
                <ChevronDownIcon className="w-5 h-5 -mr-1 -rotate-90 text-txt-secondary" />
              </button>
            ) : (
              <div className={scoreRow}>{setScore}</div>
            ))}
        </section>

        {hasPopQuiz && (
          <button
            type="button"
            onClick={() => onOpen('pop')}
            className="mt-[clamp(16px,2.6vh,28px)] min-h-16 px-4 py-2 flex items-center gap-3 rounded-lg border border-transparent light:border-border bg-app-card text-left active:scale-[0.98] transition-transform"
          >
            <BoltIcon className="w-[22px] h-[22px] shrink-0 text-txt-secondary" />
            <span className="flex-1 min-w-0">
              <span className="block font-medium leading-5">Pop quiz</span>
              <span className="block text-[15px] leading-5 text-txt-secondary">Made from your mistakes</span>
            </span>
            <ChevronDownIcon className="w-5 h-5 -mr-1 -rotate-90 text-txt-secondary" />
          </button>
        )}

        <h2 className="mt-[clamp(20px,3.2vh,40px)] mb-3 font-semibold leading-5">Practise one thing</h2>
        <div className="flex-1 min-h-70 max-h-120 grid grid-cols-2 auto-rows-fr rounded-lg border border-transparent light:border-border bg-app-card">
          {DRILLS.map((d) => {
            const Icon = DRILL_ICONS[d.icon];
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => startDrill(d.id)}
                className="px-4 flex items-center gap-3 text-left font-medium border-border not-nth-[-n+2]:border-t odd:border-r last:odd:col-span-2 last:odd:border-r-0 -outline-offset-2! active:opacity-60 transition-opacity"
              >
                <Icon className="w-[22px] h-[22px] shrink-0 text-txt-secondary" />
                {d.label}
              </button>
            );
          })}
        </div>
        {audioEnabled && thaiVoice === false && (
          <p role="status" className="mt-3 text-sm text-txt-secondary">
            No Thai voice found on this device, so words may be silent or sound wrong. You can usually add one in the
            device's text-to-speech settings.
          </p>
        )}
      </div>

      <div className="shrink-0 px-5 pt-3 pb-(--menu-room)">
        {/* Beside Continue, so it's in sight however far the rest is scrolled. */}
        <div role="status">
          {listeningBackAt !== null && !listeningBlocked && (
            <PausedNote what="listening" until={listeningBackAt} onResume={() => resumeQuestions('listening')} />
          )}
          {typingBackAt !== null && (
            <PausedNote what="typing" until={typingBackAt} onResume={() => resumeQuestions('typed')} />
          )}
          {listeningBlocked && !isSpeechSupported() && (
            <p className="pb-3 text-[15px]">This browser can't read Thai aloud.</p>
          )}
          {listeningBlocked && isSpeechSupported() && (
            <div className="pb-3 flex items-center justify-between gap-3 text-[15px]">
              Audio pronunciation is off.
              <SecondaryButton
                className="shrink-0"
                onClick={() => {
                  updateSettings({ audioEnabled: true });
                  onOpen('listening');
                }}
              >
                Turn it on
              </SecondaryButton>
            </div>
          )}
        </div>
        <AccentButton onClick={startContinue} className="h-auto! px-5 pt-4 pb-5 flex items-center gap-4 text-left">
          <PlayIcon className="w-[34px] h-[34px] shrink-0" />
          <span className="flex-1 min-w-0">
            <span className="block text-2xl leading-[30px] tracking-[-0.01em]">Continue</span>
            <span className="block text-[15px] leading-5 font-medium">
              {result ? `${due} due · ${fresh} new · Lv ${level}` : setDetail(session)}
            </span>
            {partway && (
              <Ticks
                total={session.total}
                done={session.answered}
                className="mt-3 h-2 gap-[3px]"
                onClass="bg-on-accent"
                offClass="bg-on-accent/25 light:bg-transparent light:border light:border-on-accent"
              />
            )}
          </span>
        </AccentButton>
      </div>
    </div>
  );
}
