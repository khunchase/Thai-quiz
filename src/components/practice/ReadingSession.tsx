import { useState } from 'react';
import { READINGS } from '../../data/readings';
import type { Grade } from '../../types/quiz';
import type { Reading } from '../../types/reading';
import { todayKey } from '../../lib/date-utils';
import { nextReading, readingScoreId } from '../../lib/readings';
import { stopSpeaking } from '../../lib/speech';
import { usePracticeClock, usePracticeSeconds } from '../../lib/use-practice-clock';
import { useQuizActive } from '../../stores/navigation-store';
import { useProgressStore } from '../../stores/progress-store';
import { ExerciseHeader } from '../quiz/ExerciseLayout';
import { ReadingQuestion } from '../quiz/ReadingQuestion';
import { StoryText } from '../quiz/StoryText';
import { AccentButton, GhostButton } from '../ui/Button';
import { Results } from './Results';

const pickReading = () => nextReading(READINGS, useProgressStore.getState().reviewStates);

/** A short story to read, then its questions, for as many stories as the learner likes. Starts with `first`, or the next one due. */
export function ReadingSession({ first, onExit }: { first?: Reading; onExit: () => void }) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const minutesToday = Math.floor(usePracticeSeconds(todayKey()) / 60);
  const [reading, setReading] = useState(() => first ?? pickReading());
  /** The question on screen, from 0; -1 while reading. */
  const [index, setIndex] = useState(-1);
  const [correctCount, setCorrectCount] = useState(0);
  const { length } = reading.questions;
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
    recordAnswer(readingScoreId(reading, index), grade, correct, { firstTry: { type: 'reading' } });
    markAnswer();
    if (correct) setCorrectCount((n) => n + 1);
  }

  function nextStory() {
    setReading(pickReading());
    setCorrectCount(0);
    goTo(-1);
  }

  if (index === -1) {
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        <ExerciseHeader title="Reading" subtitle="Tap any word" onExit={exit} />
        {/* A touch counts as activity, so a long read isn't taken for a phone left lying. */}
        <div
          key={reading.id}
          onPointerDownCapture={() => markAnswer(false)}
          className="flex-1 min-h-0 overflow-y-auto px-5 pb-4"
        >
          <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 py-4">
            <StoryText reading={reading} />
          </div>
        </div>
        <div className="shrink-0 px-5 py-3">
          <AccentButton onClick={() => { markAnswer(false); goTo(0); }}>Answer {length} questions</AccentButton>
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
    <ReadingQuestion
      key={`${reading.id}:${index}`}
      reading={reading}
      index={index}
      title="Reading"
      subtitle={`${index + 1} / ${length}`}
      onExit={exit}
      onNext={() => goTo(index + 1)}
      onAnswered={handleAnswered}
    />
  );
}
