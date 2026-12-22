import { useEffect, useState } from 'react';
import { LOCKED_CATEGORY_IDS } from '../../data/categories';
import { DAILY_QUIZ_LENGTH, generateDailyQuiz } from '../../lib/daily-quiz';
import { todayKey } from '../../lib/date-utils';
import { useDailyStore } from '../../stores/daily-store';
import { useAllWords } from '../../stores/deck-store';
import { useProgressStore } from '../../stores/progress-store';
import { AccentButton, SecondaryButton } from '../ui/Button';
import { Card } from '../ui/Card';
import { ProgressBar } from '../ui/ProgressBar';

/** Today's date key, refreshed when the app comes back to the front, since it can stay open overnight. */
function useToday(): string {
  const [today, setToday] = useState(() => todayKey());
  useEffect(() => {
    const refresh = () => setToday(todayKey());
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      document.removeEventListener('visibilitychange', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);
  return today;
}

/** The Quiz page's way into the Daily Quiz: start it, carry on with it, or see today's score. */
export function DailyQuizCard({ examWordsUnlocked, onOpen }: { examWordsUnlocked: boolean; onOpen: () => void }) {
  const today = useToday();
  const words = useAllWords();
  const saved = useDailyStore((s) => s.session);
  // The log syncs between devices, so finishing on one marks the day done on the others.
  const result = useProgressStore((s) => s.dailyLog[today]?.dailyQuiz);
  const session = saved?.date === today ? saved : null;
  const inProgress = !result && !!session?.queue.length;

  function open() {
    const now = todayKey();
    const { session: current } = useDailyStore.getState();
    if (!(current?.date === now && current.queue.length)) {
      const open = examWordsUnlocked ? words : words.filter((w) => !LOCKED_CATEGORY_IDS.includes(w.categoryId));
      useDailyStore.getState().start(now, generateDailyQuiz(open, useProgressStore.getState().reviewStates));
    }
    onOpen();
  }

  let detail = `${DAILY_QUIZ_LENGTH} questions, a mix of types, picked from your progress`;
  if (result) detail = 'Done for today. A new quiz is ready tomorrow.';
  else if (inProgress) {
    detail =
      session.answered < session.total
        ? `${session.answered} of ${session.total} answered`
        : `${session.queue.length} missed ${session.queue.length === 1 ? 'question' : 'questions'} to retry`;
  }

  return (
    <Card className="border-accent/50! shrink-0">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="font-bold text-lg">📅 Daily Quiz</div>
          <div className="text-txt-secondary text-xs mt-0.5">{detail}</div>
        </div>
        {result && (
          <div className="shrink-0 text-success font-bold text-xl">
            ✓ {result.correct}/{result.total}
          </div>
        )}
      </div>
      {inProgress && <ProgressBar value={(session.answered / session.total) * 100} className="mt-3" />}
      {!result && (
        <AccentButton size="medium" className="mt-3" onClick={open}>
          {inProgress ? 'Continue' : 'Start Daily Quiz'}
        </AccentButton>
      )}
      {result && session && !session.queue.length && (
        <SecondaryButton className="mt-3 w-full" onClick={onOpen}>
          See results
        </SecondaryButton>
      )}
    </Card>
  );
}
