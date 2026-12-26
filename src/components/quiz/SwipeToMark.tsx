import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useTransform, type HTMLMotionProps, type MotionValue } from 'framer-motion';
import type { Word } from '../../types/word';
import { idToMark } from '../../stores/deck-store';
import { useProgressStore } from '../../stores/progress-store';
import { GRADE_GIVE_UP, GRADE_KNOWN } from '../../lib/srs';
import { isSwipeable, isTrackable } from '../../lib/trackable-word';
import { BookmarkIcon, CheckIcon } from '../ui/icons';

const SWIPE_THRESHOLD = 100;

interface Props extends Omit<HTMLMotionProps<'div'>, 'children'> {
  word: Word;
  /** Called after the swipe is recorded, e.g. to close the card. */
  onMarked: (known: boolean) => void;
  children: ReactNode;
}

/**
 * A word card that can be swiped like a flashcard: right for "know it", left for "learn it".
 * The swipe counts toward the word's learning progress. A word from outside the deck is added to the learner's own.
 */
export function SwipeToMark({ word, onMarked, children, className = '', style, ...rest }: Props) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-10, 10]);
  const done = useRef(false);

  if (!isSwipeable(word)) {
    return (
      <motion.div className={className} style={style} {...rest}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      dragDirectionLock
      onDragEnd={(_, info) => {
        if (done.current) return;
        const known = info.offset.x > SWIPE_THRESHOLD;
        if (!known && info.offset.x >= -SWIPE_THRESHOLD) return;
        done.current = true;
        recordAnswer(idToMark(word), known ? GRADE_KNOWN : GRADE_GIVE_UP, known, { markedKnown: known });
        onMarked(known);
      }}
      style={{ ...style, x, rotate, touchAction: 'pan-y' }}
      className={`${className} cursor-grab active:cursor-grabbing`}
      {...rest}
    >
      <SwipeBadges x={x} />
      {children}
    </motion.div>
  );
}

const BADGE =
  'absolute z-20 top-3 left-1/2 -translate-x-1/2 h-11 px-4 flex items-center gap-2 rounded-full border whitespace-nowrap font-semibold pointer-events-none';

/** While a card is dragged: what letting go does, solid by the time it counts. Filled for "know it", outlined for "learn it". */
export function SwipeBadges({ x }: { x: MotionValue<number> }) {
  const learnOpacity = useTransform(x, [-85, -30], [1, 0]);
  const knownOpacity = useTransform(x, [30, 85], [0, 1]);
  return (
    <>
      <motion.div style={{ opacity: learnOpacity }} className={`${BADGE} border-edge bg-app-bg text-txt-primary`}>
        <BookmarkIcon className="w-5 h-5" />
        Learn it
      </motion.div>
      <motion.div style={{ opacity: knownOpacity }} className={`${BADGE} border-correct bg-correct text-on-correct`}>
        <CheckIcon className="w-5 h-5" />
        Know it
      </motion.div>
    </>
  );
}

/** The small line under a swipeable card that says what swiping does. `className` is for its size and place. */
export function SwipeHint({ word, className = '' }: { word: Word; className?: string }) {
  if (!isSwipeable(word)) {
    if (!word.english) return null;
    return (
      <div className={`shrink-0 flex items-center justify-center text-sm text-txt-secondary ${className}`}>
        Not a word to practise on its own
      </div>
    );
  }
  return (
    <div className={`shrink-0 flex items-center justify-between text-sm text-txt-secondary ${className}`}>
      <span className="inline-flex items-center gap-1.5 font-medium text-txt-primary">
        ← <BookmarkIcon className="w-4 h-4" /> Learn it
      </span>
      <span>{isTrackable(word) ? 'Swipe' : 'Swipe to add'}</span>
      <span className="inline-flex items-center gap-1.5 font-medium text-txt-primary">
        Know it <CheckIcon className="w-4 h-4" /> →
      </span>
    </div>
  );
}
