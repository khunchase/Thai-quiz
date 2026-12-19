import { useRef, type ReactNode } from 'react';
import { motion, useMotionValue, useTransform, type HTMLMotionProps } from 'framer-motion';
import type { Word } from '../../types/word';
import { useProgressStore } from '../../stores/progress-store';
import { GRADE_GIVE_UP, GRADE_KNOWN } from '../../lib/srs';
import { isTrackable } from '../../lib/trackable-word';

const SWIPE_THRESHOLD = 100;

interface Props extends Omit<HTMLMotionProps<'div'>, 'children'> {
  word: Word;
  /** Called after the swipe is recorded, e.g. to close the card. */
  onMarked: (known: boolean) => void;
  children: ReactNode;
}

/**
 * A word card that can be swiped like a flashcard: right for "know it", left for "learn it".
 * The swipe counts toward the word's learning progress. Words that aren't in a deck don't swipe.
 */
export function SwipeToMark({ word, onMarked, children, className = '', style, ...rest }: Props) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-10, 10]);
  const tint = useTransform(
    x,
    [-160, 0, 160],
    ['rgba(255, 92, 92, 0.3)', 'rgba(0, 0, 0, 0)', 'rgba(74, 222, 128, 0.3)']
  );
  const learnOpacity = useTransform(x, [-120, -20], [1, 0]);
  const knownOpacity = useTransform(x, [20, 120], [0, 1]);
  const done = useRef(false);
  const swipeable = isTrackable(word);

  if (!swipeable) {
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
        recordAnswer(word.id, known ? GRADE_KNOWN : GRADE_GIVE_UP, known, { markedKnown: known });
        onMarked(known);
      }}
      style={{ ...style, x, rotate, touchAction: 'pan-y' }}
      className={`${className} cursor-grab active:cursor-grabbing`}
      {...rest}
    >
      <motion.div className="absolute inset-0 pointer-events-none rounded-[inherit]" style={{ background: tint }} />
      <motion.div
        style={{ opacity: learnOpacity }}
        className="absolute z-20 top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-warning/20 text-warning text-sm font-bold pointer-events-none"
      >
        ← learn it
      </motion.div>
      <motion.div
        style={{ opacity: knownOpacity }}
        className="absolute z-20 top-4 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-success/20 text-success text-sm font-bold pointer-events-none"
      >
        know it →
      </motion.div>
      {children}
    </motion.div>
  );
}

/** The small line under a swipeable card that says what swiping does. */
export function SwipeHint({ word }: { word: Word }) {
  if (!isTrackable(word)) return null;
  return (
    <div className="w-full text-center text-txt-tertiary text-xs mt-4">
      Swipe <span className="text-warning font-semibold">← learn it</span> ·{' '}
      <span className="text-success font-semibold">know it →</span>
    </div>
  );
}
