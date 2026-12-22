import { useState } from 'react';
import { motion } from 'framer-motion';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForFlashcard, type FlashcardRating } from '../../lib/srs';
import { CheckIcon, CloseIcon } from '../ui/icons';
import { ANSWER_STYLE } from './answer-style';
import { ClassifierNote } from './ClassifierNote';
import { ExerciseLayout, ExerciseTools, StageMeaning, StageWord, type ExerciseFrame } from './ExerciseLayout';
import { Romanization } from './Romanization';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean) => void;
}

const ratingButtons: { rating: FlashcardRating; label: string; Icon?: typeof CheckIcon }[] = [
  { rating: 'again', label: "Don't know", Icon: CloseIcon },
  { rating: 'hard', label: 'Struggled' },
  { rating: 'good', label: 'Know it', Icon: CheckIcon },
  { rating: 'easy', label: 'Easy' },
];

const FACE =
  'absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-lg border border-transparent light:border-border bg-app-card px-4 text-center [backface-visibility:hidden]';

export function FlashcardQuestion({ question, onAnswered, ...frame }: Props) {
  const [flipped, setFlipped] = useState(false);
  const [grade, setGrade] = useState<Grade | null>(null);
  const { word, direction } = question;

  function rate(rating: FlashcardRating) {
    setGrade(gradeForFlashcard(rating));
  }

  function next() {
    if (grade !== null) onAnswered(grade, grade >= 3);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={grade !== null}
      pendingGrade={grade}
      onNext={next}
      ownTools
      playText={word.thai}
      playDisabled={direction === 'en-th' && !flipped}
    >
      <div
        role="button"
        tabIndex={0}
        className="flex-[1_0_16rem] flex rounded-lg [perspective:1000px] cursor-pointer"
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          setFlipped((f) => !f);
        }}
      >
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.3 }}
          className="relative flex-1 [transform-style:preserve-3d]"
        >
          <div className={FACE} aria-hidden={flipped}>
            {direction === 'th-en' ? (
              <StageWord text={word.thai} pronunciation={word.pronunciation} />
            ) : (
              <StageMeaning text={word.english} />
            )}
            <div className="text-txt-secondary text-sm">Tap to flip</div>
          </div>
          <div className={FACE} style={{ transform: 'rotateY(180deg)' }} aria-hidden={!flipped}>
            {direction === 'en-th' ? (
              <StageWord text={word.thai} pronunciation={word.pronunciation} />
            ) : (
              <StageMeaning text={word.english} />
            )}
            <Romanization word={word} />
            <ClassifierNote word={word} compact />
          </div>
        </motion.div>
      </div>
      <ExerciseTools />
      {/* The buttons' room is kept while they're hidden, so the card doesn't shrink as it turns. */}
      <div className={`grid grid-cols-2 gap-2 pb-3 ${flipped ? '' : 'invisible'}`}>
        {ratingButtons.map(({ rating, label, Icon }) => {
          const chosen = grade !== null && gradeForFlashcard(rating) === grade;
          return (
            <button
              key={rating}
              type="button"
              onClick={() => rate(rating)}
              disabled={grade !== null}
              aria-pressed={chosen}
              className={`h-14 rounded-lg border flex items-center justify-center gap-2 text-base transition-colors ${
                ANSWER_STYLE[grade === null ? 'open' : chosen ? 'right' : 'other']
              } ${chosen ? '' : 'font-medium'}`}
            >
              {Icon && <Icon className="w-5 h-5" />}
              {label}
            </button>
          );
        })}
      </div>
    </ExerciseLayout>
  );
}
