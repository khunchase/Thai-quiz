import { useEffect, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { QuizQuestion, Grade, MultipleChoiceOption, Direction } from '../../types/quiz';
import type { Word } from '../../types/word';
import { gradeForMultipleChoice, GRADE_GIVE_UP, GRADE_KNOWN, type ScheduleOptions } from '../../lib/srs';
import { speakThai } from '../../lib/speech';
import { AudioButton } from './AudioButton';
import { ThaiWord } from './ThaiWord';
import { GhostButton } from '../ui/Button';
import { useSettingsStore } from '../../stores/settings-store';
import { BreakdownHeadword, WordBreakdown } from './WordBreakdown';
import { ToneSiblingsSection } from './ToneSiblings';
import { ToneExplanation } from './ToneExplanation';
import { ExerciseLayout, ExercisePrompt, type ExerciseFrame } from './ExerciseLayout';
import { PosTag } from './PosTag';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
  onMarkWord?: (wordId: string, grade: Grade, correct: boolean) => void;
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
export function MultipleChoiceQuestion({ question, onAnswered, onMarkWord, ...frame }: Props) {
  const [selected, setSelected] = useState<string | typeof GAVE_UP | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [reviewed, setReviewed] = useState<Record<string, ReviewStatus>>({});
  const [detailWord, setDetailWord] = useState<Word | null>(null);
  const scriptPractice = useSettingsStore((s) => s.settings.scriptPracticeMode);
  const { word, direction, options = [] } = question;

  const promptText = direction === 'th-en' ? word.thai : word.english;
  const correctText = direction === 'th-en' ? word.english : word.thai;
  const listening = question.type === 'listening';
  const answered = !!selected;
  const showRomanization = direction === 'th-en' && (listening || !scriptPractice);

  useEffect(() => {
    if (listening) speakThai(word.thai);
  }, [listening, word.thai]);

  function choose(option: string) {
    if (selected) return;
    setSelected(option);
    const correct = option === correctText;
    setPending({ grade: gradeForMultipleChoice(correct), correct, answer: option });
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
      pendingGrade={pending?.grade}
      pendingOptions={{ markedKnown: pending?.markedKnown }}
      onNext={next}
    >
      <ExercisePrompt
        label={listening ? 'What did you hear?' : direction === 'th-en' ? 'What does this mean?' : 'Find the word'}
        playText={word.thai}
        // Hearing the Thai would give away an English → Thai question.
        playDisabled={direction === 'en-th' && !answered}
      >
        {listening && !answered ? (
          <button
            type="button"
            onClick={() => speakThai(word.thai, 0.5)}
            className="h-14 px-5 rounded-xl border border-border bg-app-card text-txt-secondary font-semibold active:scale-95 transition-transform"
          >
            🐢 Slower
          </button>
        ) : direction === 'th-en' ? (
          <ThaiWord text={promptText} pronunciation={word.pronunciation} size="lg" align="left" />
        ) : (
          <div className="text-3xl font-bold">{promptText}</div>
        )}
        {showRomanization && (!listening || answered) && (
          <div className="text-txt-secondary text-lg mt-1">{word.pronunciation ?? word.romanization}</div>
        )}
      </ExercisePrompt>
      {/* Choices sit at the bottom, within thumb reach. */}
      <div className="mt-auto flex flex-col gap-4">
        <div className="grid grid-cols-1 gap-2">
          {options.map((option) => {
            const isCorrectOption = option.text === correctText;
            const isSelected = option.text === selected;
            return (
              <OptionCard
                key={option.word.id}
                option={option}
                direction={direction}
                isCorrectOption={isCorrectOption}
                isSelected={isSelected}
                answered={answered}
                reviewStatus={reviewed[option.word.id]}
                onSelect={() => choose(option.text)}
                onOpenDetail={() => setDetailWord(option.word)}
              />
            );
          })}
        </div>
        {!answered && (
          <GhostButton onClick={giveUp} className="self-center">
            I don't know
          </GhostButton>
        )}
        {answered && (
          <div className="text-txt-tertiary text-xs text-center">
            Tap a word to see details, then swipe to mark it known or to learn
          </div>
        )}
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

interface OptionCardProps {
  option: MultipleChoiceOption;
  direction: Direction;
  isCorrectOption: boolean;
  isSelected: boolean;
  answered: boolean;
  reviewStatus?: ReviewStatus;
  onSelect: () => void;
  onOpenDetail: () => void;
}

function OptionCard({
  option,
  direction,
  isCorrectOption,
  isSelected,
  answered,
  reviewStatus,
  onSelect,
  onOpenDetail,
}: OptionCardProps) {
  let style = 'bg-app-card border-border text-txt-primary';
  if (answered) {
    if (isCorrectOption) style = 'bg-success/15 border-success text-success';
    else if (isSelected) style = 'bg-danger/15 border-danger text-danger';
    else style = 'bg-app-card border-border text-txt-tertiary';
  }

  const handleActivate = answered ? onOpenDetail : onSelect;

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleActivate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate();
        }
      }}
      className={`w-full rounded-lg border font-medium transition-colors overflow-hidden cursor-pointer flex items-stretch ${style} ${
        reviewStatus ? 'opacity-50' : ''
      }`}
    >
      <div className="flex-1 min-w-0 px-4 py-4 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          {direction === 'en-th' ? (
            <ThaiWord text={option.text} pronunciation={option.word.pronunciation} size="sm" align="left" />
          ) : (
            option.text
          )}
        </div>
        {reviewStatus === 'known' && (
          <span className="text-success text-lg shrink-0" aria-label="Marked as known">
            ✓
          </span>
        )}
        {reviewStatus === 'learn' && (
          <span className="text-warning text-lg shrink-0" aria-label="Marked to learn">
            📖
          </span>
        )}
      </div>
      {direction === 'en-th' && <AudioButton text={option.text} variant="zone" />}
    </div>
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
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);
  const tint = useTransform(
    x,
    [-160, 0, 160],
    ['rgba(255, 92, 92, 0.3)', 'rgba(0, 0, 0, 0)', 'rgba(74, 222, 128, 0.3)']
  );
  const learnOpacity = useTransform(x, [-120, -20], [1, 0]);
  const knownOpacity = useTransform(x, [20, 120], [0, 1]);

  const draggable = !reviewStatus;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" onClick={onClose}>
      <motion.div
        drag={draggable ? 'x' : false}
        style={draggable ? { x, rotate, touchAction: 'pan-y' } : undefined}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.85}
        onDragEnd={(_, info) => {
          if (info.offset.x > SWIPE_THRESHOLD) onReview('known');
          else if (info.offset.x < -SWIPE_THRESHOLD) onReview('learn');
        }}
        onClick={(e) => e.stopPropagation()}
        className={`relative bg-app-card-light border border-border-accent rounded-2xl px-5 py-6 max-w-sm w-full max-h-full flex flex-col items-center gap-3 overflow-x-hidden overflow-y-auto ${
          draggable ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
      >
        {draggable && (
          <motion.div className="absolute inset-0 pointer-events-none" style={{ background: tint }} />
        )}
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute z-10 top-3 right-3 w-7 h-7 flex items-center justify-center rounded-full bg-app-surface text-txt-secondary text-sm"
        >
          ✕
        </button>
        <BreakdownHeadword word={word} className="text-4xl" />
        <div className="text-txt-secondary text-lg">{word.pronunciation ?? word.romanization}</div>
        <div className="text-txt-primary text-lg font-semibold text-center"><PosTag thai={word.thai} english={word.english} className="text-[0.7em]" />{word.english}</div>
        <AudioButton text={word.thai} />

        <WordBreakdown word={word} />
        <ToneExplanation word={word} />
        <ToneSiblingsSection word={word} className="mt-2 pt-3 border-t border-border" />

        {draggable ? (
          <>
            <div className="flex items-center justify-between w-full text-xs mt-2">
              <motion.span style={{ opacity: learnOpacity }} className="text-warning font-semibold">
                ← learn it
              </motion.span>
              <motion.span style={{ opacity: knownOpacity }} className="text-success font-semibold">
                know it →
              </motion.span>
            </div>
            <div className="text-txt-tertiary text-[11px] -mt-1">Swipe the card to mark this word</div>
          </>
        ) : (
          <div
            className={`text-xs font-semibold mt-2 ${reviewStatus === 'known' ? 'text-success' : 'text-warning'}`}
          >
            {reviewStatus === 'known' ? '✓ Marked as known' : '📖 Marked to learn'}
          </div>
        )}
      </motion.div>
    </div>
  );
}
