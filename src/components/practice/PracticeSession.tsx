import { useState } from 'react';
import type { Grade, QuizQuestion } from '../../types/quiz';
import { GRAMMAR_POINTS } from '../../data/grammar-points';
import type { GrammarTag } from '../../data/word-order';
import { GRADE_KNOWN } from '../../lib/srs';
import { retryQuestion } from '../../lib/daily-quiz';
import { todayKey } from '../../lib/date-utils';
import { generateClassifierQuiz } from '../../lib/classifier-quiz';
import { generateFillIn } from '../../lib/fill-in';
import { firstTryOf, scoreId } from '../../lib/grammar-points';
import { isExamWord, practicePool, sentenceWords } from '../../lib/learner-level';
import { isCard, passCards, replaceQuestion } from '../../lib/new-word-cards';
import { drillTitle, type DrillMode } from '../../lib/practice-modes';
import { askedIds, baseId, skipSolved, skipType, spareQuestion } from '../../lib/practice-round';
import { buildContinueRound } from '../../lib/pop-quiz';
import { pauseQuestions, type PausableType } from '../../lib/question-pause';
import { LISTEN_ITEM_PREFIX, TYPE_ITEM_PREFIX, generateQuiz, sayId } from '../../lib/quiz-generator';
import { askedSentenceKey, solvedKeys } from '../../lib/seen-sentences';
import { hasThaiVoice, stopSpeaking } from '../../lib/speech';
import { SPEAK_ITEM_PREFIX } from '../../lib/tone';
import { dayStep, isSetFinished, openDailySet, type DayStep } from '../../lib/use-daily-set';
import { roundOptions } from '../../lib/use-learner';
import { usePracticeClock, usePracticeSeconds } from '../../lib/use-practice-clock';
import { buildWorkOnRound } from '../../lib/work-on';
import { useAllWords } from '../../stores/deck-store';
import { useQuizActive } from '../../stores/navigation-store';
import { displayedStreak, useProgressStore, type SavedAnswer } from '../../stores/progress-store';
import { useSettingsStore } from '../../stores/settings-store';
import { DailyQuiz } from '../quiz/DailyQuiz';
import { QuestionRenderer, type AnswerOptions } from '../quiz/QuestionRenderer';
import { SolvedNote } from '../quiz/SolvedButton';
import { AccentButton } from '../ui/Button';
import { RoundCard } from './RoundCard';
import { StreakNote } from './StreakNote';

type Stage = Exclude<DayStep, 'rounds'> | 'asking' | 'round-done' | 'caught-up';

/** Drill questions picked at a time — small, so each batch reflects the latest answers. */
const BATCH_SIZE = 5;
/** Words a drill asked this recently sit out the next batch so nothing comes straight back. */
const RECENT_GAP = 3;

/** Drills that keep their progress apart from the word's own. */
const ITEM_PREFIX: Partial<Record<DrillMode, string>> = {
  listening: LISTEN_ITEM_PREFIX,
  typed: TYPE_ITEM_PREFIX,
  speak: SPEAK_ITEM_PREFIX,
};

interface Props {
  /**
   * 'continue' plays the day's Pop quiz and set first (opened by `openDay`), then rounds of 10. 'work-on' plays rounds
   * of the words on Progress. Any other mode asks one question type for as long as there's something to ask.
   */
  mode: 'continue' | 'work-on' | DrillMode;
  /** For the Order drill: ask only this grammar point. */
  point?: GrammarTag;
  onExit: () => void;
}

/** Runs questions until Back, Done, or nothing is left to ask. */
export function PracticeSession({ mode, point, onExit }: Props) {
  const inRounds = mode === 'continue' || mode === 'work-on';
  const words = useAllWords();
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const streak = useProgressStore((s) => displayedStreak(s));
  const minutesToday = Math.floor(usePracticeSeconds(todayKey()) / 60);

  const [step] = useState<DayStep>(() => (mode === 'continue' ? dayStep() : 'rounds'));
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => (step === 'rounds' ? nextQuestions() : []));
  const [stage, setStage] = useState<Stage>(() => {
    if (step !== 'rounds') return step;
    return questions.length ? 'asking' : 'caught-up';
  });
  const [index, setIndex] = useState(0);
  /** How many of `questions` are first tries, cards not counted; a round's missed ones are queued again behind them. */
  const [total, setTotal] = useState(() => questions.filter((q) => !isCard(q)).length);
  const [answered, setAnswered] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedIds, setMissedIds] = useState<string[]>([]);
  /** The answer to the question on screen, once it's given. */
  const [given, setGiven] = useState<SavedAnswer | null>(null);

  /** The questions before the last "Skip", while it can be undone. */
  const [beforeSolved, setBeforeSolved] = useState<{ questions: QuizQuestion[]; index: number; total: number } | null>(null);

  const asking = stage === 'asking';
  /** The question on screen is this one of the round's, from 0. */
  const place = questions.slice(0, index).filter((q) => !isCard(q)).length;
  const retrying = place >= total;
  const markAnswer = usePracticeClock(asking);
  useQuizActive(asking);

  // A declaration, since the first round is picked above it.
  function currentOptions() {
    return roundOptions(words, useProgressStore.getState().reviewStates, useSettingsStore.getState().settings, hasThaiVoice());
  }

  /** A round, or a batch for a drill, picked from the latest answers. `lastIds`: what was asked before it, if anything. */
  function nextQuestions(lastIds?: string[]): QuizQuestion[] {
    const options = currentOptions();
    if (lastIds) options.previousWordIds = lastIds;
    if (mode === 'continue') return buildContinueRound(options, useProgressStore.getState().dailyLog);
    if (mode === 'work-on') return buildWorkOnRound(options, useProgressStore.getState().dailyLog);

    const { reviewStates, level, examUnlocked, direction } = options;
    if (mode === 'classifier') {
      const { dailyLog } = useProgressStore.getState();
      return generateClassifierQuiz({ words, reviewStates, dailyLog, level, sessionLength: BATCH_SIZE, askedIds: lastIds ?? [] });
    }
    const pool = mode === 'order'
      ? words
      : mode === 'tone'
        ? sentenceWords(words, reviewStates, level, examUnlocked)
        : practicePool(words, reviewStates, level, examUnlocked, ITEM_PREFIX[mode]);
    const recent = (lastIds ?? []).slice(-RECENT_GAP);
    // If too few words are left to keep the recent ones out, they're let back in rather than ending the quiz.
    for (const excludeWordIds of [recent, recent.slice(-1), []]) {
      const quizOptions = {
        words: pool,
        // Locked exam words don't show up as wrong answers either.
        distractorWords: examUnlocked ? words : words.filter((w) => !isExamWord(w)),
        reviewStates,
        sessionLength: BATCH_SIZE,
        direction,
        forceType: mode,
        point,
        excludeWordIds,
      };
      const batch =
        mode === 'context'
          ? generateFillIn({ ...quizOptions, allWords: words, level, askedIds: lastIds ?? [] })
          : generateQuiz(quizOptions);
      if (batch.length) return batch;
    }
    return [];
  }

  function play(next: QuizQuestion[]) {
    setQuestions(next);
    setTotal(next.filter((q) => !isCard(q)).length);
    setIndex(0);
    setStage(next.length ? 'asking' : 'caught-up');
  }

  function playRound() {
    setAnswered(0);
    setCorrectCount(0);
    setMissedIds([]);
    // The day's quizzes keep their own questions, so the round after them starts like any first round.
    play(nextQuestions(stage === 'pop' || stage === 'set' ? undefined : askedIds(questions)));
  }

  function goToSet() {
    // Another device may have finished today's set meanwhile.
    if (isSetFinished()) {
      playRound();
      return;
    }
    openDailySet(words, currentOptions().examUnlocked);
    setStage('set');
  }

  function handleAnswered(grade: Grade, correct: boolean, answer?: string, { spoken, ...options }: AnswerOptions = {}) {
    setBeforeSolved(null);
    const question = questions[index];
    // "Can't speak now" is no mistake, though it does bring the word back sooner.
    const cantSpeak = question.type === 'speak' && !answer;
    const saved = recordAnswer(spoken ? sayId(question.word.id) : scoreId(question), grade, correct, {
      ...options,
      sentence: askedSentenceKey(question),
      firstTry: retrying || cantSpeak ? undefined : firstTryOf(question, answer, spoken),
      replaces: given ?? undefined,
    });
    if (!given) markAnswer();
    setGiven(saved);
  }

  function handleNext() {
    setBeforeSolved(null);
    const { reviewStates } = useProgressStore.getState();
    const next = [...questions.slice(0, index + 1), ...passCards(questions.slice(index + 1), reviewStates)];
    if (isCard(questions[index])) {
      markAnswer(false);
      setQuestions(next);
      setIndex(index + 1);
      return;
    }
    if (!given) return;
    const { correct } = given;
    setGiven(null);
    if (!retrying) {
      setAnswered((n) => n + 1);
      if (correct) setCorrectCount((n) => n + 1);
      else setMissedIds((ids) => [...ids, baseId(questions[index].word.id)]);
    }
    const askAgain = inRounds && !correct;
    if (askAgain) next.push(retryQuestion(questions[index]));
    setQuestions(next);
    if (index + 1 < next.length) setIndex(index + 1);
    else if (inRounds) setStage('round-done');
    else play(nextQuestions(askedIds(questions)));
  }

  /** Leaves this question and the round's others of its type unanswered; nothing is recorded for them. */
  function handleCantNow(type: PausableType) {
    setBeforeSolved(null);
    stopSpeaking();
    pauseQuestions(type);
    if (mode === type) {
      onExit();
      return;
    }
    goOn(skipType(type, questions, index, total), index);
  }

  /** "I know this" on a card: like a swipe in passing, it doesn't count as an answer. */
  function handleKnown() {
    setBeforeSolved(null);
    const { id } = questions[index].word;
    recordAnswer(id, GRADE_KNOWN, true, { countActivity: false, markedKnown: true });
    markAnswer();
    const spare = spareQuestion(currentOptions(), questions.map((q) => q.word.id));
    goOn(replaceQuestion(questions, index, total, id, spare), index + 1);
  }

  /** Keeps this question away for a week. In a round another takes its place, unless it was only being asked again. */
  function handleSolved() {
    stopSpeaking();
    markAnswer(false);
    useProgressStore.getState().setSolved(solvedKeys(questions[index]), true);
    setBeforeSolved({ questions, index, total });
    const spare = inRounds && !retrying ? spareQuestion(currentOptions(), questions.map((q) => q.word.id)) : undefined;
    const left = skipSolved(questions, index, total, spare);
    if (inRounds || index < left.questions.length) goOn(left, index);
    else play(nextQuestions(askedIds(questions)));
  }

  function undoSolved() {
    const { questions, index, total } = beforeSolved!;
    stopSpeaking();
    useProgressStore.getState().setSolved(solvedKeys(questions[index]), false);
    setQuestions(questions);
    setIndex(index);
    setTotal(total);
    setBeforeSolved(null);
  }

  /** Carries on at `at` after the round changed, if anything is left there. */
  function goOn(left: { questions: QuizQuestion[]; total: number }, at: number) {
    if (at < left.questions.length) {
      setQuestions(left.questions);
      setTotal(left.total);
      setIndex(at);
    } else if (answered > 0) setStage('round-done');
    else playRound();
  }

  if (stage === 'pop') return <DailyQuiz key="pop" kind="pop" onExit={onExit} onKeepGoing={goToSet} />;
  if (stage === 'set') return <DailyQuiz key="set" onExit={onExit} onKeepGoing={playRound} />;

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
                : 'Everything here is learned or hidden for now — come back when reviews are due.'}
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
        <div className="shrink-0 px-5 pt-3 pb-(--menu-room)">
          <AccentButton onClick={onExit}>Done</AccentButton>
        </div>
      </div>
    );
  }

  const question = questions[index];
  const position = retrying ? `Try again · ${questions.length - index} left` : `${place + 1} / ${total}`;
  return (
    <div className="relative flex-1 min-h-0 flex flex-col">
      {beforeSolved && (
        <SolvedNote
          key={beforeSolved.questions[beforeSolved.index].id}
          onUndo={undoSolved}
          onDone={() => setBeforeSolved(null)}
        />
      )}
      <QuestionRenderer
        key={question.id}
        question={question}
        title={inRounds ? 'Practice' : point ? GRAMMAR_POINTS[point].name : drillTitle(mode)}
        subtitle={inRounds ? position : undefined}
        onExit={onExit}
        onNext={handleNext}
        onAnswered={handleAnswered}
        onCantNow={handleCantNow}
        onKnown={handleKnown}
        onSolved={handleSolved}
        // Only swipes mark other words, so a correct one is a "known" swipe.
        onMarkWord={(wordId, grade, correct) =>
          recordAnswer(wordId, grade, correct, { countActivity: false, markedKnown: correct })
        }
      />
    </div>
  );
}
