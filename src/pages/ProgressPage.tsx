import { useMemo, useState, type ReactNode } from 'react';
import { BarChart, Bar, Rectangle, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';
import { GRAMMAR_POINTS } from '../data/grammar-points';
import type { GrammarTag } from '../data/word-order';
import type { Word } from '../types/word';
import { useAllWords } from '../stores/deck-store';
import { useProgressStore, displayedStreak } from '../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../stores/settings-store';
import { nameOf, useAuthStore } from '../stores/auth-store';
import { isSupabaseConfigured } from '../services/supabase';
import { useSyncStatus } from '../lib/sync';
import { readUnsent } from '../lib/unsent';
import { useLearner } from '../lib/use-learner';
import { weakestPoints } from '../lib/grammar-points';
import { coachSummary } from '../lib/coach-summary';
import { rawData } from '../lib/raw-data';
import { knownCount } from '../lib/learner-level';
import { groupWords } from '../lib/word-groups';
import { xpProgress } from '../lib/level';
import { dateKey } from '../lib/date-utils';
import { mixedUpPairs, weakestQuiz, wordsToWorkOn } from '../lib/work-on';
import { TopBar } from '../components/ui/TopBar';
import { PracticeSession } from '../components/practice/PracticeSession';
import { MissedWords } from '../components/practice/MissedWords';
import { ThaiWord, ToneColoredSentence } from '../components/quiz/ThaiWord';
import { Avatar } from '../components/Avatar';
import { AccentButton, SecondaryButton } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ChevronDownIcon, FlameIcon } from '../components/ui/icons';
import { WordSheet } from '../components/WordSheet';

/** The button practises more of them, up to a round. */
const MAX_WORDS_SHOWN = 5;

const HEADING = 'mt-7 mb-3 text-base leading-5 font-semibold';

export function ProgressPage() {
  const words = useAllWords();
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const xp = useProgressStore((s) => s.xp);
  const currentStreak = useProgressStore((s) => displayedStreak(s));
  const longestStreak = useProgressStore((s) => s.longestStreak);
  const dailyLog = useProgressStore((s) => s.dailyLog);

  const [practising, setPractising] = useState<'words' | GrammarTag | null>(null);
  const [openWord, setOpenWord] = useState<Word | null>(null);

  const { level, into, span } = xpProgress(xp);

  const knownByLevel = useMemo(
    () =>
      groupWords(words).map((g) => ({
        id: g.id,
        name: g.name,
        total: g.words.length,
        known: knownCount(g.words, reviewStates),
      })),
    [words, reviewStates]
  );

  const last7Days = useMemo(() => {
    const days: { label: string; reviewed: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const key = dateKey(d);
      const entry = dailyLog[key];
      days.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }), reviewed: entry?.reviewed ?? 0 });
    }
    return days;
  }, [dailyLog]);

  const wordsLearned = knownCount(words, reviewStates);
  const practised = Object.values(dailyLog).reduce((sum, day) => sum + (day.seconds ?? 0), 0);
  // Time wasn't counted from the start, so a total that leaves days out says when it begins.
  const days = Object.keys(dailyLog).sort();
  const firstTimed = days.find((d) => dailyLog[d].seconds !== undefined);
  const timedSince =
    firstTimed && firstTimed !== days[0]
      ? ` since ${new Date(`${firstTimed}T00:00:00`).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}`
      : '';

  if (practising) {
    const stop = () => setPractising(null);
    if (practising === 'words') return <PracticeSession mode="work-on" onExit={stop} />;
    return <PracticeSession mode="order" point={practising} onExit={stop} />;
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <TopBar className="px-5">
        <h1 className="text-[26px] font-semibold tracking-[-0.02em]">Progress</h1>
      </TopBar>

      <div className="under-top [--top-gap:0.25rem] flex-1 min-h-0 overflow-y-auto px-5 pb-(--menu-room)">
        <Profile />
        <div className="mb-7 flex justify-between gap-4">
          <Stat value={currentStreak}>
            <FlameIcon className="w-[17px] h-[17px]" />
            Day streak
          </Stat>
          <Stat value={practised < 3600 ? Math.floor(practised / 60) : Math.floor(practised / 3600)} unit={practised < 3600 ? 'min' : 'h'}>
            Practised{timedSince}
          </Stat>
          <Stat value={wordsLearned}>Words learned</Stat>
        </div>

        <Coach />
        <WorkOnThese onOpenWord={setOpenWord} onPractise={setPractising} />

        <h2 className="mb-3 text-base leading-5 font-semibold">Last 7 days</h2>
        {/* No outline on a tap; from the keyboard, the day's band and count show where you are. */}
        <div className="h-44 [&_*]:outline-none!">
          <ResponsiveContainer>
            {/* The side margins take back half a gap, so the end bars line up with the rest of the page. */}
            <BarChart data={last7Days} margin={{ top: 0, right: -5, bottom: 0, left: -5 }} barCategoryGap={5}>
              <XAxis dataKey="label" height={24} interval={0} tickLine={false} axisLine={false} tick={DayLabel} />
              <YAxis hide />
              {/* Named colors, not their values, so the chart changes with the look. */}
              <Tooltip
                cursor={{ fill: 'var(--color-app-card)' }}
                contentStyle={{
                  background: 'var(--color-app-surface)',
                  border: '1px solid var(--color-edge)',
                  borderRadius: 10,
                }}
                labelStyle={{ color: 'var(--color-txt-primary)', fontWeight: 600 }}
                itemStyle={{ color: 'var(--color-txt-primary)' }}
              />
              <Bar
                dataKey="reviewed"
                radius={[5, 5, 0, 0]}
                shape={(bar) => <Rectangle {...bar} className={bar.index === TODAY ? 'fill-bar' : 'fill-bar/60'} />}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <h2 className={HEADING}>Known by level</h2>
        <div className="flex flex-col gap-4">
          {knownByLevel.map((g) => (
            <LabelledBar key={g.id} label={g.name} value={g.known} outOf={g.total} />
          ))}
        </div>

        <div className="mt-7 pt-5 border-t border-border flex flex-col gap-4">
          <LabelledBar label={`XP level ${level}`} value={into} outOf={span} unit="XP" />
          <div className="flex justify-between items-baseline text-[15px] leading-5">
            <span>Longest streak</span>
            <span className="text-txt-secondary text-sm">{longestStreak} days</span>
          </div>
        </div>
      </div>
      {openWord && <WordSheet word={openWord} onClose={() => setOpenWord(null)} />}
    </div>
  );
}

/** Who is signed in, their level, and whether their progress is safe; signed out, a way to sign in. */
function Profile() {
  const user = useAuthStore((s) => s.user);
  const loading = useAuthStore((s) => s.loading);
  const signInWithGoogle = useAuthStore((s) => s.signInWithGoogle);
  const saved = useSyncStatus((s) => s.saved);
  const { level } = useLearner();
  if (!isSupabaseConfigured || loading) return null;
  if (!user) {
    return (
      <section className="mb-5">
        <p className="mb-3 text-[15px] leading-5 text-txt-secondary">
          {/* Also shown when an account's sign-in has lapsed offline. */}
          {readUnsent().userId
            ? "You're signed out or offline. New progress stays on this device until you're back."
            : 'Your progress is only on this device.'}
        </p>
        <AccentButton size="medium" onClick={() => signInWithGoogle()}>
          Sign in with Google
        </AccentButton>
      </section>
    );
  }
  return (
    <section className="mb-4 flex items-center gap-3">
      <Avatar user={user} />
      <div className="min-w-0">
        <p className="font-semibold truncate">{nameOf(user)}</p>
        <p className="text-sm text-txt-secondary">
          Level {level} · {saved ? 'Progress saved to your account' : 'Waiting to save'}
        </p>
      </div>
    </section>
  );
}

/** Copies the learner's progress, to paste into Claude: with instructions for advice, or raw for new questions. */
function Coach() {
  const words = useAllWords();
  const { level } = useLearner();
  const [result, setResult] = useState<'coach' | 'raw' | 'failed' | null>(null);

  async function copy(what: 'coach' | 'raw') {
    const progress = useProgressStore.getState();
    const { reviewStates, dailyLog } = progress;
    const goalMinutes = useSettingsStore.getState().settings.dailyGoalMinutes;
    try {
      const data = { words, reviewStates, dailyLog, level, goalMinutes };
      await navigator.clipboard.writeText(what === 'raw' ? rawData(data) : coachSummary({ ...data, streak: displayedStreak(progress) }));
      setResult(what);
    } catch {
      setResult('failed');
    }
  }

  return (
    <section className="mb-7 pb-6 border-b border-border">
      <h2 className="mb-1 text-base leading-5 font-semibold">Ask Claude to coach you</h2>
      <p className="mb-3 text-[15px] leading-5 text-txt-secondary">
        Copies your scores and mistakes, without your name or email. Paste your progress into a Claude chat for advice
        and a weekly plan, or the raw data where you build this app, to get new Pop quiz questions.
      </p>
      <div className="flex flex-col gap-2">
        <SecondaryButton className="w-full" onClick={() => copy('coach')}>
          Copy my progress
        </SecondaryButton>
        <SecondaryButton className="w-full" onClick={() => copy('raw')}>
          Copy raw data
        </SecondaryButton>
      </div>
      <p role="status" className="mt-2 text-sm text-txt-secondary empty:hidden">
        {result === 'coach' && 'Copied. Open Claude and paste it into a new chat.'}
        {result === 'raw' && 'Raw data copied. Paste it into the chat where you build this app.'}
        {result === 'failed' && "Couldn't copy. Please try again."}
      </p>
    </section>
  );
}

/** What was missed lately. Parts with nothing to show are left out, and so is the section when that's all of them. */
function WorkOnThese({
  onOpenWord,
  onPractise,
}: {
  onOpenWord: (word: Word) => void;
  onPractise: (what: 'words' | GrammarTag) => void;
}) {
  const words = useAllWords();
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const dailyLog = useProgressStore((s) => s.dailyLog);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const missed = useMemo(() => wordsToWorkOn(words, reviewStates, dailyLog), [words, reviewStates, dailyLog]);
  const pairs = useMemo(() => mixedUpPairs(words, dailyLog), [words, dailyLog]);
  const points = useMemo(() => weakestPoints(reviewStates), [reviewStates]);
  const weakest = useMemo(() => weakestQuiz(dailyLog), [dailyLog]);
  if (!missed.length && !pairs.length && !points.length && !weakest) return null;

  return (
    <section className="mb-7 pb-6 border-b border-border">
      <h2 className="mb-3 text-base leading-5 font-semibold">Work on these</h2>
      <div className="flex flex-col gap-5">
        {missed.length > 0 && (
          <div>
            <MissedWords words={missed.slice(0, MAX_WORDS_SHOWN)} onOpen={onOpenWord} />
            <AccentButton size="medium" className="mt-3" onClick={() => onPractise('words')}>
              Practise these
            </AccentButton>
          </div>
        )}
        {pairs.length > 0 && (
          <div>
            <h3 className="mb-2 text-[15px] leading-5 text-txt-secondary">Often mixed up</h3>
            <ul className="rounded-lg bg-app-card border border-transparent light:border-border divide-y divide-border">
              {pairs.map((pair) => (
                <li key={pair.map((w) => w.id).join()} className="px-4 pt-2 pb-2.5 grid grid-cols-2 gap-4">
                  {pair.map((w) => (
                    <button key={w.id} type="button" onClick={() => onOpenWord(w)} className="min-w-0 text-left active:opacity-70">
                      <ThaiWord
                        text={w.thai}
                        pronunciation={w.pronunciation}
                        size="sm"
                        align="left"
                        className="text-2xl! leading-9! wrap-anywhere"
                      />
                      <span className="block text-txt-secondary text-[15px] leading-5 wrap-anywhere">{w.english}</span>
                    </button>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        )}
        {points.length > 0 && (
          <div>
            <h3 className="mb-2 text-[15px] leading-5 text-txt-secondary">Grammar to practise</h3>
            <ul className="rounded-lg bg-app-card border border-transparent light:border-border divide-y divide-border">
              {points.map(({ point, percent }) => {
                const { name, thai, english } = GRAMMAR_POINTS[point];
                return (
                  <li key={point}>
                    <button
                      type="button"
                      onClick={() => onPractise(point)}
                      className="w-full px-4 py-2.5 flex items-center gap-3 text-left -outline-offset-2! active:opacity-70"
                    >
                      <span className="flex-1 min-w-0">
                        <span className="flex items-baseline justify-between gap-3">
                          <span className="font-semibold">{name}</span>
                          <span className="text-txt-secondary text-sm">{percent}%</span>
                        </span>
                        <span className={`${thaiFont} block text-xl leading-normal`}>
                          <ToneColoredSentence text={thai} />
                        </span>
                        <span className="block text-txt-secondary text-[15px] leading-5">{english}</span>
                      </span>
                      <ChevronDownIcon className="w-5 h-5 shrink-0 -rotate-90 text-txt-secondary" />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        {weakest && (
          <div>
            <h3 className="mb-2 text-[15px] leading-5 text-txt-secondary">Weakest quiz, last 30 days</h3>
            <LabelledBar label={weakest.label} value={weakest.right} outOf={weakest.asked} unit="right" />
          </div>
        )}
      </div>
    </section>
  );
}

/** The last bar. */
const TODAY = 6;

function DayLabel({ x, y, index, payload }: { x: number | string; y: number | string; index: number; payload: { value: string } }) {
  return (
    <text
      x={x}
      y={y}
      dy={10}
      textAnchor="middle"
      className={`text-[13px] ${index === TODAY ? 'fill-txt-primary font-semibold' : 'fill-txt-secondary'}`}
    >
      {payload.value}
    </text>
  );
}

function Stat({ value, unit, children }: { value: number; unit?: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-lg leading-10 text-txt-secondary">
        <span className="mr-0.5 text-[32px] font-semibold tracking-[-0.03em] text-txt-primary">{value}</span>
        {unit}
      </p>
      <div className="flex items-center gap-1.5 text-sm leading-[18px] text-txt-secondary">{children}</div>
    </div>
  );
}

function LabelledBar({ label, value, outOf, unit }: { label: string; value: number; outOf: number; unit?: string }) {
  return (
    <div>
      <div className="mb-[5px] flex justify-between items-baseline gap-3 text-[15px] leading-5">
        <span>{label}</span>
        <span className="text-txt-secondary text-sm whitespace-nowrap">
          {value}/{outOf} {unit}
        </span>
      </div>
      <ProgressBar value={(value / outOf) * 100} />
    </div>
  );
}
