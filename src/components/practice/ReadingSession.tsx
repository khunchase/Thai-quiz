import { useState } from 'react';
import { READINGS } from '../../data/readings';
import type { Grade } from '../../types/quiz';
import type { Reading } from '../../types/reading';
import { todayKey } from '../../lib/date-utils';
import { nextReading, readingScoreId } from '../../lib/readings';
import { stopSpeaking } from '../../lib/speech';
import { usePracticeClock, usePracticeSeconds } from '../../lib/use-practice-clock';
import { isSolved, solvedKey } from '../../lib/solved';
import { useQuizActive } from '../../stores/navigation-store';
import { useProgressStore } from '../../stores/progress-store';
import { ExerciseHeader } from '../quiz/ExerciseLayout';
import { ReadingQuestion } from '../quiz/ReadingQuestion';
import { SolvedNote } from '../quiz/SolvedButton';
import { SolvedContext } from '../quiz/solved-context';
import { StoryText } from '../quiz/StoryText';
import { AccentButton, GhostButton } from '../ui/Button';
import { Results } from './Results';

/** Which of the story's questions to ask, from 0: the ones not marked solved. */
function openQuestions(reading: Reading): number[] {
  const { reviewStates } = useProgressStore.getState();
  return reading.questions.map((_, i) => i).filter((i) => !isSolved('reading', readingScoreId(reading, i), reviewStates));
}

const pickReading = () => nextReading(READINGS, useProgressStore.getState().reviewStates);

/** A short story to read, then its questions, for as many stories as the learner likes. Starts with `first`, or the next one due. */
export function ReadingSession({ first, onExit }: { first?: Reading; onExit: () => void }) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const minutesToday = Math.floor(usePracticeSeconds(todayKey()) / 60);
  const [reading, setReading] = useState(() => first ?? pickReading());
  const [asked, setAsked] = useState(() => openQuestions(reading));
  /** The last question marked solved, and its place, while that can be undone. */
  const [solved, setSolved] = useState<{ question: number; asked: number[]; index: number } | null>(null);
  /** The place in `asked` of the question on screen; -1 while reading. */
  const [index, setIndex] = useState(-1);
  const [correctCount, setCorrectCount] = useState(0);
  const { length } = asked;
  const busy = index < length;
  const markAnswer = usePracticeClock(busy);
  useQuizActive(busy);

  function goTo(next: number) {
    stopSpeaking();
    setIndex(next);
  }

  function exit() {
    stopSpeaking();
    onExit();
  }

  function handleAnswered(grade: Grade, correct: boolean) {
    setSolved(null);
    recordAnswer(readingScoreId(reading, asked[index]), grade, correct, { firstTry: { type: 'reading' } });
    markAnswer();
    if (correct) setCorrectCount((n) => n + 1);
  }

  function handleSolved() {
    markAnswer(false);
    const question = asked[index];
    useProgressStore.getState().setSolved([solvedKey('reading', readingScoreId(reading, question))], true);
    if (length === 1) {
      nextStory();
      return;
    }
    setSolved({ question, asked, index });
    setAsked(asked.filter((q) => q !== question));
    goTo(index);
  }

  function undoSolved() {
    useProgressStore.getState().setSolved([solvedKey('reading', readingScoreId(reading, solved!.question))], false);
    setAsked(solved!.asked);
    goTo(solved!.index);
    setSolved(null);
  }

  function nextStory() {
    const next = pickReading();
    setReading(next);
    setAsked(openQuestions(next));
    setSolved(null);
    setCorrectCount(0);
    goTo(-1);
  }

  if (index === -1) {
    return (
      <div className="relative flex-1 min-h-0 flex flex-col">
        <ExerciseHeader title="Reading" subtitle="Tap any word" onExit={exit} />
        {/* A touch counts as activity, so a long read isn't taken for a phone left lying. */}
        <div
          key={reading.id}
          onPointerDownCapture={() => markAnswer(false)}
          className="under-top flex-1 min-h-0 overflow-y-auto px-5 pb-[calc(5.5rem+var(--menu-bottom))]"
        >
          <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 py-4">
            <StoryText reading={reading} />
          </div>
        </div>
        <div className="bottom-fade absolute z-10 inset-x-0 bottom-0 px-5 pt-6 pb-(--menu-bottom)">
          {length > 0 ? (
            <AccentButton onClick={() => { markAnswer(false); goTo(0); }}>
              Answer {length} question{length > 1 && 's'}
            </AccentButton>
          ) : (
            <AccentButton onClick={nextStory}>Next story</AccentButton>
          )}
        </div>
      </div>
    );
  }

  if (index === length) {
    return (
      <Results title="Story done" correct={correctCount} total={length} missed={[]} detail={`correct · ${minutesToday} min today`}>
        <AccentButton onClick={nextStory}>Next story</AccentButton>
        <GhostButton onClick={exit}>Done</GhostButton>
      </Results>
    );
  }

  return (
    <SolvedContext value={handleSolved}>
      <div className="relative flex-1 min-h-0 flex flex-col">
        {solved && (
          <SolvedNote key={solved.question} onUndo={undoSolved} onDone={() => setSolved(null)} />
        )}
        <ReadingQuestion
          key={`${reading.id}:${asked[index]}`}
          reading={reading}
          index={asked[index]}
          title="Reading"
          subtitle={`${index + 1} / ${length}`}
          onExit={exit}
          onNext={() => goTo(index + 1)}
          onAnswered={handleAnswered}
        />
      </div>
    </SolvedContext>
  );
}
