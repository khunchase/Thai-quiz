import { useState } from 'react';
import type { Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import { gradeForMultipleChoice, type ScheduleOptions } from '../../lib/srs';
import { usePracticeClock } from '../../lib/use-practice-clock';
import { useDailyStore } from '../../stores/daily-store';
import { useAllWords } from '../../stores/deck-store';
import { displayedStreak, useProgressStore } from '../../stores/progress-store';
import { AccentButton, GhostButton } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { QuestionRenderer } from './QuestionRenderer';
import { ThaiWord } from './ThaiWord';
import { WordPopup } from './WordBreakdown';

interface Props {
  onExit: () => void;
  /** Goes on to more practice from the score; left out when only looking back at it. */
  onKeepGoing?: () => void;
}

/** Runs today's set from the daily store: its questions, then the missed ones again, then the score. */
export function DailyQuiz({ onExit, onKeepGoing }: Props) {
  const session = useDailyStore((s) => s.session);
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const markAnswer = usePracticeClock(!!session?.queue.length);
  if (!session) return null;

  const question = session.queue[0];
  if (!question) return <DailySummary onExit={onExit} onKeepGoing={onKeepGoing} />;

  const retrying = session.answered >= session.total;

  function advance(correct: boolean, missedWordIds: string[]) {
    markAnswer();
    useDailyStore.getState().answer(correct, missedWordIds);
    const after = useDailyStore.getState().session;
    if (after && !after.queue.length) {
      useProgressStore.getState().recordDailyQuiz(after.date, after.correct, after.total);
    }
  }

  function handleAnswered(grade: Grade, correct: boolean, _userAnswer?: string, options?: ScheduleOptions) {
    recordAnswer(question.word.id, grade, correct, options);
    advance(correct, correct ? [] : [question.word.id]);
  }

  function handlePairs(missedWordIds: string[]) {
    for (const word of question.pairs ?? []) {
      // On a retry, words that were right the first time aren't counted again.
      if (retrying && !session!.missedWordIds.includes(word.id) && !missedWordIds.includes(word.id)) continue;
      const correct = !missedWordIds.includes(word.id);
      recordAnswer(word.id, gradeForMultipleChoice(correct), correct);
    }
    advance(missedWordIds.length === 0, missedWordIds);
  }

  return (
    <>
      <ProgressBar value={(session.answered / session.total) * 100} className="shrink-0 rounded-none!" />
      <QuestionRenderer
        key={question.id}
        question={question}
        title="Today's set"
        subtitle={retrying ? `Try again · ${session.queue.length} left` : `${session.answered + 1} of ${session.total}`}
        onExit={onExit}
        onAnswered={handleAnswered}
        onPairsAnswered={handlePairs}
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
  const streak = useProgressStore((s) => displayedStreak(s.currentStreak, s.lastActiveDate));
  const [peek, setPeek] = useState<Word | null>(null);
  const missed = words.filter((w) => session.missedWordIds.includes(w.id));

  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 gap-5 overflow-y-auto">
      <div className="text-center pt-8">
        <div className="text-5xl">🎉</div>
        <div className="text-2xl font-bold mt-4">Today's set done</div>
        <div className="text-5xl font-bold text-accent mt-4">
          {session.correct}/{session.total}
        </div>
        <div className="text-txt-secondary text-sm mt-2">right on the first try · 🔥 {streak} day streak</div>
      </div>

      {missed.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-txt-secondary text-xs font-semibold uppercase tracking-wide">Words to remember</div>
          {missed.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setPeek(w)}
              className="w-full rounded-lg border border-border bg-app-card px-4 py-3 flex items-center justify-between gap-4 text-left"
            >
              <ThaiWord text={w.thai} pronunciation={w.pronunciation} size="sm" align="left" className="text-2xl!" />
              <span className="text-txt-secondary text-sm text-right">{w.english}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-auto flex flex-col gap-2">
        {onKeepGoing ? (
          <>
            <AccentButton onClick={onKeepGoing}>Keep going</AccentButton>
            <GhostButton onClick={onExit} className="h-11">
              Done
            </GhostButton>
          </>
        ) : (
          <AccentButton onClick={onExit}>Done</AccentButton>
        )}
      </div>
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </div>
  );
}
