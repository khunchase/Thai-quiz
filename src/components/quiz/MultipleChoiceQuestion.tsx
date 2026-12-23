import { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { MultipleChoiceOption, QuizQuestion, Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import { gradeForMultipleChoice, GRADE_GIVE_UP, GRADE_KNOWN, type ScheduleOptions } from '../../lib/srs';
import { useCardFocus } from '../../lib/use-card-focus';
import { speakThai } from '../../lib/speech';
import { AudioButton } from './AudioButton';
import { FontToggle } from './FontToggle';
import { GhostButton } from '../ui/Button';
import { CloseIcon, TurtleIcon } from '../ui/icons';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { BreakdownHeadword, WordBreakdown } from './WordBreakdown';
import { ToneSiblingsSection } from './ToneSiblings';
import { ToneExplanation } from './ToneExplanation';
import { ExerciseLayout, StageMeaning, StageWord, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { AnswerRow, MarkedAs } from './AnswerRow';
import { answerState, spokenResult } from './answer-style';
import { Romanization } from './Romanization';
import { ToneColoredThai } from './ThaiWord';
import { fitThai } from './thai-size';
import { PosTag } from './PosTag';
import { SwipeBadges, SwipeHint } from './SwipeToMark';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
  onMarkWord?: (wordId: string, grade: Grade, correct: boolean) => void;
  /** Skips a listening question without an answer; without it there's no such button. */
  onCantListen?: () => void;
}

const GAVE_UP = Symbol('gave-up');

interface Pending {
  grade: Grade;
  correct: boolean;
  answer?: string;
  markedKnown?: boolean;
}

export type ReviewStatus = 'known' | 'learn';

/**
 * Pick a word's match from four choices. In a 'listening' question the word
 * is only heard: it plays by itself, and its spelling shows after answering.
 */
export function MultipleChoiceQuestion({ question, onAnswered, onMarkWord, onCantListen, ...frame }: Props) {
  const [selected, setSelected] = useState<string | typeof GAVE_UP | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [reviewed, setReviewed] = useState<Record<string, ReviewStatus>>({});
  const [detailWord, setDetailWord] = useState<Word | null>(null);
  const scriptPractice = useSettingsStore((s) => s.settings.scriptPracticeMode);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word, direction, options = [] } = question;

  const correctText = direction === 'th-en' ? word.english : word.thai;
  const listening = question.type === 'listening';
  const answered = !!selected;
  const showRomanization = direction === 'th-en' && (listening || !scriptPractice);

  useEffect(() => {
    if (listening) speakThai(word.thai);
  }, [listening, word.thai]);

  function choose(option: MultipleChoiceOption) {
    if (selected) return;
    setSelected(option.text);
    const correct = option.text === correctText;
    setPending({ grade: gradeForMultipleChoice(correct), correct, answer: option.word.id });
  }

  function giveUp() {
    if (selected) return;
    setSelected(GAVE_UP);
    setPending({ grade: GRADE_GIVE_UP, correct: false });
  }

  function next() {
    if (!pending) return;
    onAnswered(pending.grade, pending.correct, pending.answer, { markedKnown: pending.markedKnown });
  }

  function reviewWord(wordId: string, status: ReviewStatus) {
    if (reviewed[wordId]) return;
    setReviewed((r) => ({ ...r, [wordId]: status }));
    if (wordId === word.id) {
      // The question word is recorded once, on "Next question" — the swipe
      // replaces the answer's grade rather than adding a second review.
      setPending(
        (p) => p && { ...p, grade: status === 'known' ? GRADE_KNOWN : GRADE_GIVE_UP, markedKnown: status === 'known' }
      );
    } else if (status === 'known') onMarkWord?.(wordId, GRADE_KNOWN, true);
    else onMarkWord?.(wordId, GRADE_GIVE_UP, false);
    setDetailWord(null);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={answered}
      spoken={answered ? spokenResult(selected === GAVE_UP ? 'gave-up' : selected === correctText ? 'right' : 'wrong', correctText) : ''}
      pendingGrade={pending?.grade}
      pendingOptions={{ markedKnown: pending?.markedKnown }}
      onNext={next}
      playText={word.thai}
      // Hearing the Thai would give away an English → Thai question.
      playDisabled={direction === 'en-th' && !answered}
    >
      <WordStage
        label={listening ? 'What did you hear?' : direction === 'th-en' ? 'What does this mean?' : 'Find the word'}
        beforePlay={
          listening &&
          !answered && (
            <button
              type="button"
              onClick={() => speakThai(word.thai, 0.5)}
              className="h-12 px-2 rounded-lg flex items-center gap-1.5 text-txt-secondary text-[15px] font-medium active:scale-95 transition-transform"
            >
              <TurtleIcon className="w-[23px] h-[23px]" />
              Slower
            </button>
          )
        }
      >
        {direction === 'en-th' ? (
          <StageMeaning text={word.english} />
        ) : (
          (!listening || answered) && <StageWord text={word.thai} pronunciation={word.pronunciation} />
        )}
        {showRomanization && (!listening || answered) && <Romanization word={word} />}
      </WordStage>
      <div className="flex flex-col">
        <div className="flex flex-col gap-2">
          {options.map((option) => (
            <AnswerRow
              key={option.word.id}
              state={answerState(answered, option.text === correctText, option.text === selected)}
              marked={reviewed[option.word.id]}
              audio={direction === 'en-th' ? option.text : undefined}
              // Before answering a tap picks it; after, a tap opens its card.
              onClick={() => (answered ? setDetailWord(option.word) : choose(option))}
            >
              {direction === 'en-th' ? (
                <span className={`${thaiFont} block leading-normal`} style={{ fontSize: fitThai(option.text, '28px', 20) }}>
                  <ToneColoredThai text={option.text} pronunciation={option.word.pronunciation} />
                </span>
              ) : (
                option.text
              )}
            </AnswerRow>
          ))}
        </div>
        <UnderAnswers>
          {answered ? (
            'Tap a word to see details, then swipe to mark it known or to learn'
          ) : (
            <div className="flex flex-wrap justify-center gap-x-2">
              <GhostButton onClick={giveUp}>I don't know</GhostButton>
              {listening && onCantListen && <GhostButton onClick={onCantListen}>Can't listen now</GhostButton>}
            </div>
          )}
        </UnderAnswers>
      </div>

      {detailWord && (
        <WordDetailPopup
          word={detailWord}
          reviewStatus={reviewed[detailWord.id]}
          onClose={() => setDetailWord(null)}
          onReview={(status) => reviewWord(detailWord.id, status)}
        />
      )}
    </ExerciseLayout>
  );
}

interface WordDetailPopupProps {
  word: Word;
  reviewStatus?: ReviewStatus;
  onClose: () => void;
  onReview: (status: ReviewStatus) => void;
}

const SWIPE_THRESHOLD = 100;

export function WordDetailPopup({ word, reviewStatus, onClose, onReview }: WordDetailPopupProps) {
  const cardRef = useCardFocus(word.id, onClose);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);

  const draggable = !reviewStatus;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <motion.div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        tabIndex={-1}
        aria-label={word.english}
        drag={draggable ? 'x' : false}
        style={draggable ? { x, rotate, touchAction: 'pan-y' } : undefined}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.85}
        onDragEnd={(_, info) => {
          if (info.offset.x > SWIPE_THRESHOLD) onReview('known');
          else if (info.offset.x < -SWIPE_THRESHOLD) onReview('learn');
        }}
        onClick={(e) => e.stopPropagation()}
        className={`outline-none! relative w-full max-w-sm max-h-[85%] flex flex-col rounded-lg border border-border bg-app-card overflow-hidden ${
          draggable ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {draggable && <SwipeBadges x={x} />}
        <div className="shrink-0 h-12 px-1.5 flex items-center justify-end">
          <FontToggle />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 flex items-center justify-center rounded-full text-txt-secondary active:scale-90 transition-transform"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 min-h-0 touch-pan-y overflow-x-hidden overflow-y-auto px-5 pt-2 pb-5 flex flex-col items-center gap-3 [&>*]:shrink-0">
          <BreakdownHeadword word={word} className="text-5xl font-medium! leading-snug!" />
          <Romanization word={word} />
          <div className="text-xl leading-snug font-semibold text-center text-balance">
            <PosTag thai={word.thai} english={word.english} className="text-[0.7em]" />
            {word.english}
          </div>
          <AudioButton text={word.thai} />

          <WordBreakdown word={word} />
          <ToneExplanation word={word} />
          <ToneSiblingsSection word={word} className="mt-2 pt-4 border-t border-border" />
        </div>
        {draggable ? (
          <SwipeHint word={word} className="min-h-12 px-5 border-t border-border" />
        ) : (
          <div className="shrink-0 min-h-12 px-5 border-t border-border flex items-center justify-center text-txt-secondary">
            <MarkedAs status={reviewStatus} />
          </div>
        )}
      </motion.div>
    </div>
  );
}
