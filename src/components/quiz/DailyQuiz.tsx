import { useState } from 'react';
import type { Grade } from '../../types/quiz';
import { firstTryOf, scoreId } from '../../lib/grammar-points';
import { isCard } from '../../lib/new-word-cards';
import { baseId, spareQuestion } from '../../lib/practice-round';
import { pauseQuestions, type PausableType } from '../../lib/question-pause';
import { sayId } from '../../lib/quiz-generator';
import { askedSentenceKey } from '../../lib/seen-sentences';
import { hasThaiVoice } from '../../lib/speech';
import { GRADE_KNOWN, gradeForMultipleChoice } from '../../lib/srs';
import { openDailySet } from '../../lib/use-daily-set';
import { roundOptions } from '../../lib/use-learner';
import { usePracticeClock } from '../../lib/use-practice-clock';
import { useDailyStore, type DailySession } from '../../stores/daily-store';
import { useAllWords } from '../../stores/deck-store';
import { useQuizActive } from '../../stores/navigation-store';
import { displayedStreak, useProgressStore, type SavedAnswer } from '../../stores/progress-store';
import { useSettingsStore } from '../../stores/settings-store';
import { Results } from '../practice/Results';
import { StreakNote } from '../practice/StreakNote';
import { AccentButton, GhostButton } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import type { MissedPairs } from './MatchQuestion';
import { QuestionRenderer, type AnswerOptions } from './QuestionRenderer';

interface Props {
  onExit: () => void;
  /** Goes on to more practice from the score; left out when only looking back at it. */
  onKeepGoing?: () => void;
}

/** Runs today's set from the daily store: its questions, then the missed ones again, then the score. */
export function DailyQuiz({ onExit, onKeepGoing }: Props) {
  const stored = useDailyStore((s) => s.session);
  /** Once answered, the store has moved on to the next question; this is the set as it was, shown until Next. */
  const [given, setGiven] = useState<{ session: DailySession; saved?: SavedAnswer } | null>(null);
  const session = given?.session ?? stored;
  const words = useAllWords();
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const questionShowing = !!session?.queue.length;
  useQuizActive(questionShowing);
  const markAnswer = usePracticeClock(questionShowing);
  if (!session) return null;

  const question = session.queue[0];
  if (!question) return <DailySummary onExit={onExit} onKeepGoing={onKeepGoing} />;

  const retrying = session.answered >= session.total;

  function countInSet(correct: boolean, missedWordIds: string[]) {
    markAnswer();
    useDailyStore.getState().answer(correct, missedWordIds);
    saveIfFinished();
  }

  function saveIfFinished() {
    const after = useDailyStore.getState().session;
    if (after && !after.queue.length) {
      useProgressStore.getState().recordDailyQuiz(after.date, after.correct, after.total);
    }
  }

  /** Leaves this question and the set's others of its type unanswered; nothing is recorded for them. */
  function handleCantNow(type: PausableType) {
    pauseQuestions(type);
    useDailyStore.getState().skip(type);
    saveIfFinished();
  }

  function handleNext() {
    const onCard = isCard(question);
    if (onCard) markAnswer(false);
    useDailyStore.getState().passCards(onCard ? question.word.id : undefined);
    setGiven(null);
  }

  /** "I know this" on a card: like a swipe in passing, it doesn't count as an answer. */
  function handleKnown() {
    const { id } = question.word;
    recordAnswer(id, GRADE_KNOWN, true, { countActivity: false, markedKnown: true });
    markAnswer();
    const { reviewStates } = useProgressStore.getState();
    const options = roundOptions(words, reviewStates, useSettingsStore.getState().settings, hasThaiVoice());
    const inSet = session!.queue.flatMap((q) => q.pairs ?? [q.word]).map((w) => w.id);
    // The set's answered words aren't in its queue any more, but they're among the recent ones.
    const spare = spareQuestion(options, [...(options.previousWordIds ?? []), ...inSet]);
    useDailyStore.getState().replaceKnown(id, spare);
    // Every word so far was known, so there's no score to show yet.
    if (!useDailyStore.getState().session?.total) openDailySet(words, options.examUnlocked);
    else saveIfFinished();
  }

  function handleAnswered(grade: Grade, correct: boolean, answer?: string, { spoken, ...options }: AnswerOptions = {}) {
    const saved = recordAnswer(spoken ? sayId(question.word.id) : scoreId(question), grade, correct, {
      ...options,
      sentence: askedSentenceKey(question),
      firstTry: retrying ? undefined : firstTryOf(question, answer, spoken),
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
    <>
      <ProgressBar value={(session.answered / session.total) * 100} className="shrink-0 rounded-none! light:border-x-0 light:border-t-0 [&>div]:rounded-l-none" />
      <QuestionRenderer
        key={question.id}
        question={question}
        title="Today's set"
        subtitle={retrying ? `Try again · ${session.queue.length} left` : `${session.answered + 1} of ${session.total}`}
        onExit={onExit}
        onNext={handleNext}
        onAnswered={handleAnswered}
        onPairsAnswered={handlePairs}
        onCantNow={handleCantNow}
        onKnown={handleKnown}
        onMarkWord={(wordId, grade, correct) =>
          recordAnswer(wordId, grade, correct, { countActivity: false, markedKnown: correct })
        }
      />
    </>
  );
}

/** The day's score and the words that were missed. */
function DailySummary({ onExit, onKeepGoing }: Props) {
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
