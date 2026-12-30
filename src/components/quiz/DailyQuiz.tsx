import { useState } from 'react';
import { useStore } from 'zustand';
import type { Grade } from '../../types/quiz';
import { firstTryOf, scoreId } from '../../lib/grammar-points';
import { isCard } from '../../lib/new-word-cards';
import { baseId, spareQuestion } from '../../lib/practice-round';
import { pauseQuestions, type PausableType } from '../../lib/question-pause';
import { sayId } from '../../lib/quiz-generator';
import { askedSentenceKey, solvedKeys } from '../../lib/seen-sentences';
import { hasThaiVoice, stopSpeaking } from '../../lib/speech';
import { GRADE_KNOWN, gradeForMultipleChoice } from '../../lib/srs';
import { openDailySet } from '../../lib/use-daily-set';
import { roundOptions } from '../../lib/use-learner';
import { usePracticeClock } from '../../lib/use-practice-clock';
import { useDailyStore, usePopStore, type DailySession } from '../../stores/daily-store';
import { useAllWords } from '../../stores/deck-store';
import { useQuizActive } from '../../stores/navigation-store';
import { displayedStreak, useProgressStore, type SavedAnswer } from '../../stores/progress-store';
import { useSettingsStore } from '../../stores/settings-store';
import { Results } from '../practice/Results';
import { StreakNote } from '../practice/StreakNote';
import { AccentButton, GhostButton } from '../ui/Button';
import type { MissedPairs } from './MatchQuestion';
import { QuestionRenderer, type AnswerOptions } from './QuestionRenderer';
import { SolvedNote } from './SolvedButton';

interface Props {
  /** The Pop quiz that opens the day asks each question once; today's set asks the missed ones again. */
  kind?: 'pop' | 'set';
  onExit: () => void;
  /** Goes on to more practice from the score; left out when only looking back at it. */
  onKeepGoing?: () => void;
}

/** Runs the day's Pop quiz or set from its store: the questions, the set's missed ones again, then the score. */
export function DailyQuiz({ kind = 'set', onExit, onKeepGoing }: Props) {
  const store = kind === 'pop' ? usePopStore : useDailyStore;
  const stored = useStore(store, (s) => s.session);
  /** Once answered, the store has moved on to the next question; this is the set as it was, shown until Next. */
  const [given, setGiven] = useState<{ session: DailySession; saved?: SavedAnswer } | null>(null);
  /** The set before the last "Skip", while it can be undone. */
  const [beforeSolved, setBeforeSolved] = useState<DailySession | null>(null);
  const session = given?.session ?? stored;
  const words = useAllWords();
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const questionShowing = !!session?.queue.length;
  useQuizActive(questionShowing);
  const markAnswer = usePracticeClock(questionShowing);
  if (!session) return null;

  const question = session.queue[0];
  if (!question) return kind === 'pop' ? <PopSummary session={session} onExit={onExit} onKeepGoing={onKeepGoing} /> : <DailySummary onExit={onExit} onKeepGoing={onKeepGoing} />;

  const retrying = session.answered >= session.total;

  function countInSet(correct: boolean, missedWordIds: string[]) {
    setBeforeSolved(null);
    markAnswer();
    store.getState().answer(correct, missedWordIds);
    saveIfFinished();
  }

  function saveIfFinished() {
    // The day's score is the set's.
    if (kind === 'pop') return;
    const after = useDailyStore.getState().session;
    if (after && !after.queue.length) {
      useProgressStore.getState().recordDailyQuiz(after.date, after.correct, after.total);
    }
  }

  /** Leaves this question and the set's others of its type unanswered; nothing is recorded for them. */
  function handleCantNow(type: PausableType) {
    setBeforeSolved(null);
    pauseQuestions(type);
    store.getState().skip(type);
    saveIfFinished();
  }

  function handleNext() {
    setBeforeSolved(null);
    const onCard = isCard(question);
    if (onCard) markAnswer(false);
    store.getState().passCards(onCard ? question.word.id : undefined);
    setGiven(null);
  }

  /** "I know this" on a card: like a swipe in passing, it doesn't count as an answer. */
  function handleKnown() {
    setBeforeSolved(null);
    const { id } = question.word;
    recordAnswer(id, GRADE_KNOWN, true, { countActivity: false, markedKnown: true });
    markAnswer();
    store.getState().replaceKnown(id, findSpare());
    saveOrStartOver();
  }

  function currentOptions() {
    return roundOptions(words, useProgressStore.getState().reviewStates, useSettingsStore.getState().settings, hasThaiVoice());
  }

  function findSpare() {
    const options = currentOptions();
    const inSet = session!.queue.flatMap((q) => q.pairs ?? [q.word]).map((w) => w.id);
    // The set's answered words aren't in its queue any more, but they're among the recent ones.
    return spareQuestion(options, [...(options.previousWordIds ?? []), ...inSet]);
  }

  function saveOrStartOver() {
    // Every word so far was known, so there's no score to show yet.
    if (kind === 'set' && !store.getState().session?.total) openDailySet(words, currentOptions().examUnlocked);
    else saveIfFinished();
  }

  /** Keeps this question away for a week, with another in its place unless it was only being asked again. */
  function handleSolved() {
    stopSpeaking();
    markAnswer(false);
    useProgressStore.getState().setSolved(solvedKeys(question), true);
    store.getState().dropSolved(retrying ? undefined : findSpare());
    setBeforeSolved(session);
    saveOrStartOver();
  }

  function undoSolved() {
    stopSpeaking();
    useProgressStore.getState().setSolved(solvedKeys(beforeSolved!.queue[0]), false);
    store.getState().restore(beforeSolved!);
    setBeforeSolved(null);
  }

  function handleAnswered(grade: Grade, correct: boolean, answer?: string, { spoken, ...options }: AnswerOptions = {}) {
    const saved = recordAnswer(spoken ? sayId(question.word.id) : scoreId(question), grade, correct, {
      ...options,
      sentence: askedSentenceKey(question),
      firstTry: retrying || question.again ? undefined : firstTryOf(question, answer, spoken),
      replaces: given?.saved,
    });
    // A swipe replaces the word's grade only: right or wrong, the set has already counted it.
    if (!given) countInSet(correct, correct ? [] : [baseId(question.word.id)]);
    setGiven({ session: session!, saved });
  }

  function handlePairs(missed: MissedPairs) {
    const missedWordIds = Object.keys(missed);
    for (const word of question.pairs ?? []) {
      // On a retry, words that were right the first time aren't counted again.
      if (retrying && !session!.missedWordIds.includes(word.id) && !missedWordIds.includes(word.id)) continue;
      const correct = !missedWordIds.includes(word.id);
      recordAnswer(word.id, gradeForMultipleChoice(correct), correct, {
        firstTry: retrying ? undefined : { type: question.type, answer: missed[word.id] },
      });
    }
    countInSet(missedWordIds.length === 0, missedWordIds);
    setGiven({ session: session! });
  }

  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      {beforeSolved && (
        <SolvedNote key={beforeSolved.queue[0].id} onUndo={undoSolved} onDone={() => setBeforeSolved(null)} />
      )}
      <QuestionRenderer
        key={question.id}
        question={question}
        title={kind === 'pop' ? 'Pop quiz' : "Today's set"}
        subtitle={retrying ? `Try again · ${session.queue.length} left` : `${session.answered + 1} of ${session.total}`}
        onExit={onExit}
        onNext={handleNext}
        onAnswered={handleAnswered}
        onPairsAnswered={handlePairs}
        onCantNow={handleCantNow}
        onKnown={handleKnown}
        onSolved={handleSolved}
        onMarkWord={(wordId, grade, correct) =>
          recordAnswer(wordId, grade, correct, { countActivity: false, markedKnown: correct })
        }
      />
    </div>
  );
}

/** The Pop quiz's score, and where its missed questions go. */
function PopSummary({ session, onExit, onKeepGoing }: Pick<Props, 'onExit' | 'onKeepGoing'> & { session: DailySession }) {
  const words = useAllWords();
  const missedCount = session.missed?.length ?? 0;

  return (
    <Results
      title="Pop quiz done"
      correct={session.correct}
      total={session.total}
      missed={words.filter((w) => session.missedWordIds.includes(w.id))}
      detail={
        missedCount
          ? `What you missed comes back in today's set, and some of it in the next Pop quiz.`
          : "Nothing missed. On to today's set."
      }
    >
      <AccentButton onClick={onKeepGoing}>Start today's set</AccentButton>
      <GhostButton onClick={onExit}>Done</GhostButton>
    </Results>
  );
}

/** The day's score and the words that were missed. */
function DailySummary({ onExit, onKeepGoing }: Omit<Props, 'kind'>) {
  const session = useDailyStore((s) => s.session)!;
  const words = useAllWords();
  const streak = useProgressStore((s) => displayedStreak(s));
  const missed = words.filter((w) => session.missedWordIds.includes(w.id));

  return (
    <Results
      title={
        <>
          Today's set done <span aria-hidden="true">🎉</span>
        </>
      }
      correct={session.correct}
      total={session.total}
      missed={missed}
      detail={
        <>
          <span className="whitespace-nowrap">right on the first try ·</span> <StreakNote days={streak} />
        </>
      }
    >
      {onKeepGoing ? (
        <>
          <AccentButton onClick={onKeepGoing}>Keep going</AccentButton>
          <GhostButton onClick={onExit}>Done</GhostButton>
        </>
      ) : (
        <AccentButton onClick={onExit}>Done</AccentButton>
      )}
    </Results>
  );
}
