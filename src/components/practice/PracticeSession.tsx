import { useState } from 'react';
import type { Grade, QuizQuestion } from '../../types/quiz';
import type { ScheduleOptions } from '../../lib/srs';
import { retryQuestion } from '../../lib/daily-quiz';
import { todayKey } from '../../lib/date-utils';
import { isExamWord, practicePool } from '../../lib/learner-level';
import { drillTitle, type DrillMode } from '../../lib/practice-modes';
import { baseId, buildRound, skipType } from '../../lib/practice-round';
import { pauseQuestions, type PausableType } from '../../lib/question-pause';
import { LISTEN_ITEM_PREFIX, TYPE_ITEM_PREFIX, generateQuiz } from '../../lib/quiz-generator';
import { askedSentenceKey } from '../../lib/seen-sentences';
import { hasThaiVoice, stopSpeaking } from '../../lib/speech';
import { SPEAK_ITEM_PREFIX, TONE_ITEM_PREFIX } from '../../lib/tone';
import { isSetFinished } from '../../lib/use-daily-set';
import { roundOptions } from '../../lib/use-learner';
import { usePracticeClock, usePracticeSeconds } from '../../lib/use-practice-clock';
import { buildWorkOnRound } from '../../lib/work-on';
import { useAllWords } from '../../stores/deck-store';
import { useQuizActive } from '../../stores/navigation-store';
import { displayedStreak, useProgressStore, type SavedAnswer } from '../../stores/progress-store';
import { useSettingsStore } from '../../stores/settings-store';
import { DailyQuiz } from '../quiz/DailyQuiz';
import { QuestionRenderer } from '../quiz/QuestionRenderer';
import { AccentButton } from '../ui/Button';
import { RoundCard } from './RoundCard';
import { StreakNote } from './StreakNote';

type Stage = 'daily-set' | 'asking' | 'round-done' | 'caught-up';

/** Drill questions picked at a time — small, so each batch reflects the latest answers. */
const BATCH_SIZE = 5;
/** Words a drill asked this recently sit out the next batch so nothing comes straight back. */
const RECENT_GAP = 3;

/** Drills that keep their progress apart from the word's own. */
const ITEM_PREFIX: Partial<Record<DrillMode, string>> = {
  listening: LISTEN_ITEM_PREFIX,
  typed: TYPE_ITEM_PREFIX,
  tone: TONE_ITEM_PREFIX,
  speak: SPEAK_ITEM_PREFIX,
};

interface Props {
  /**
   * 'continue' plays today's set first (opened by `openDailySet`), then rounds of 10. 'work-on' plays rounds of the
   * words on Progress. Any other mode asks one question type for as long as there's something to ask.
   */
  mode: 'continue' | 'work-on' | DrillMode;
  onExit: () => void;
}

/** Runs questions until Back, Done, or nothing is left to ask. */
export function PracticeSession({ mode, onExit }: Props) {
  const inRounds = mode === 'continue' || mode === 'work-on';
  const words = useAllWords();
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const streak = useProgressStore((s) => displayedStreak(s));
  const minutesToday = Math.floor(usePracticeSeconds(todayKey()) / 60);

  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    mode === 'continue' && !isSetFinished() ? [] : nextQuestions()
  );
  const [stage, setStage] = useState<Stage>(() => {
    if (mode === 'continue' && !isSetFinished()) return 'daily-set';
    return questions.length ? 'asking' : 'caught-up';
  });
  const [index, setIndex] = useState(0);
  /** How many of `questions` are first tries; a round's missed ones are queued again behind them. */
  const [total, setTotal] = useState(questions.length);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  /** The answer to the question on screen, once it's given. */
  const [given, setGiven] = useState<SavedAnswer | null>(null);

  const asking = stage === 'asking';
  const retrying = index >= total;
  const markAnswer = usePracticeClock(asking);
  useQuizActive(asking);

  /** A round, or a batch for a drill, picked from the latest answers. `lastIds`: the questions before it, if any. */
  function nextQuestions(lastIds?: string[]): QuizQuestion[] {
    const { settings } = useSettingsStore.getState();
    const options = roundOptions(words, useProgressStore.getState().reviewStates, settings, hasThaiVoice());
    if (mode === 'continue') return buildRound({ ...options, previousWordIds: lastIds ?? options.previousWordIds });
    if (mode === 'work-on') return buildWorkOnRound(options, useProgressStore.getState().dailyLog);

    const { reviewStates, level, examUnlocked, direction } = options;
    const anyLevel = mode === 'connector' || mode === 'order';
    const pool = anyLevel ? words : practicePool(words, reviewStates, level, examUnlocked, ITEM_PREFIX[mode]);
    const recent = (lastIds ?? []).slice(-RECENT_GAP);
    // If too few words are left to keep the recent ones out, they're let back in rather than ending the quiz.
    for (const excludeWordIds of [recent, recent.slice(-1), []]) {
      const batch = generateQuiz({
        words: pool,
        // Locked exam words don't show up as wrong answers either.
        distractorWords: examUnlocked ? words : words.filter((w) => !isExamWord(w)),
        reviewStates,
        sessionLength: BATCH_SIZE,
        direction,
        forceType: mode,
        excludeWordIds,
      });
      if (batch.length) return batch;
    }
    return [];
  }

  function play(next: QuizQuestion[]) {
    setQuestions(next);
    setTotal(next.length);
    setIndex(0);
    setStage(next.length ? 'asking' : 'caught-up');
  }

  function playRound() {
    setAnswered(0);
    setCorrectCount(0);
    setMissedIds([]);
    // The set keeps its own questions, so the round after it starts like any first round.
    play(nextQuestions(stage === 'daily-set' ? undefined : questions.map((q) => q.word.id)));
  }

  function handleAnswered(grade: Grade, correct: boolean, answer?: string, options?: ScheduleOptions) {
    const question = questions[index];
    // "Can't speak now" is no mistake, though it does bring the word back sooner.
    const cantSpeak = question.type === 'speak' && !answer;
    const saved = recordAnswer(question.word.id, grade, correct, {
      ...options,
      sentence: askedSentenceKey(question),
      firstTry: retrying || cantSpeak ? undefined : { type: question.type, answer },
      replaces: given ?? undefined,
    });
    if (!given) markAnswer();
    setGiven(saved);
  }

  function handleNext() {
    if (!given) return;
    const { wordId, correct } = given;
    setGiven(null);
    if (!retrying) {
      setAnswered((n) => n + 1);
      if (correct) setCorrectCount((n) => n + 1);
      else setMissedIds((ids) => [...ids, baseId(wordId)]);
    }
    const askAgain = inRounds && !correct;
    if (askAgain) setQuestions([...questions, retryQuestion(questions[index])]);
    if (askAgain || index + 1 < questions.length) setIndex(index + 1);
    else if (inRounds) setStage('round-done');
    else play(nextQuestions(questions.map((q) => q.word.id)));
  }

  /** Leaves this question and the round's others of its type unanswered; nothing is recorded for them. */
  function handleCantNow(type: PausableType) {
    stopSpeaking();
    pauseQuestions(type);
    if (mode === type) {
      onExit();
      return;
    }
    const left = skipType(type, questions, index, total);
    if (index < left.questions.length) {
      setQuestions(left.questions);
      setTotal(left.total);
    } else if (answered > 0) setStage('round-done');
    else playRound();
  }

  if (stage === 'daily-set') return <DailyQuiz onExit={onExit} onKeepGoing={playRound} />;

  if (stage === 'round-done') {
    return (
      <RoundCard
        correct={correctCount}
        total={answered}
        missed={words.filter((w) => missedIds.includes(w.id))}
        minutesToday={minutesToday}
        onContinue={playRound}
        onDone={onExit}
      />
    );
  }

  if (stage === 'caught-up') {
    const nothingToType = mode === 'typed' && !words.some((w) => useProgressStore.getState().reviewStates[w.id]);
    return (
      <div className="flex-1 min-h-0 flex flex-col">
        <div className="flex-1 min-h-0 overflow-y-auto px-5 flex flex-col">
          <div className="my-auto py-6">
            <h1 className="text-[26px] leading-8 font-semibold tracking-[-0.02em]">
              {nothingToType ? 'No words to type yet' : <>All caught up <span aria-hidden="true">🎉</span></>}
            </h1>
            <p className="mt-2 text-txt-secondary text-base">
              {nothingToType
                ? "Typing asks words you've already met. Play a round of Continue first."
                : 'Everything here is learned — come back when reviews are due.'}
            </p>
            {answered > 0 && (
              <p className="mt-4 text-txt-secondary text-base">
                <span className="whitespace-nowrap">
                  {answered} answered · {correctCount} correct ·
                </span>{' '}
                <StreakNote days={streak} />
              </p>
            )}
          </div>
        </div>
        <div className="shrink-0 px-5 py-3">
          <AccentButton onClick={onExit}>Done</AccentButton>
        </div>
      </div>
    );
  }

  const question = questions[index];
  const position = retrying ? `Try again · ${questions.length - index} left` : `${index + 1} / ${total}`;
  return (
    <QuestionRenderer
      key={question.id}
      question={question}
      title={inRounds ? 'Practice' : drillTitle(mode)}
      subtitle={inRounds ? position : undefined}
      onExit={onExit}
      onNext={handleNext}
      onAnswered={handleAnswered}
      onCantNow={handleCantNow}
      // Only swipes mark other words, so a correct one is a "known" swipe.
      onMarkWord={(wordId, grade, correct) =>
        recordAnswer(wordId, grade, correct, { countActivity: false, markedKnown: correct })
      }
    />
  );
}
