import { motion } from 'framer-motion';
import type { Word } from '../types/word';
import { useProgressStore } from '../stores/progress-store';
import { learnedPercent } from '../lib/srs';
import { useCardFocus } from '../lib/use-card-focus';
import { ProgressBar } from './ui/ProgressBar';
import { CloseIcon } from './ui/icons';
import { AudioButton } from './quiz/AudioButton';
import { ReadingButtons } from './quiz/ReadingButtons';
import { WordDetails } from './quiz/ItemSheet';
import { SwipeToMark, SwipeHint } from './quiz/SwipeToMark';

/** A word's card as a bottom sheet over the Words list: tap outside, ✕ or Escape to close. */
export function WordSheet({ word, onClose }: { word: Word; onClose: () => void }) {
  const percent = learnedPercent(useProgressStore((s) => s.reviewStates[word.id]));
  const cardRef = useCardFocus(word.id, onClose);

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-x-0 bottom-0 -top-[env(safe-area-inset-top)] bg-black/60"
      />
      <SwipeToMark
        ref={cardRef}
        tabIndex={-1}
        word={word}
        onMarked={onClose}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 42 }}
        role="dialog"
        aria-modal="true"
        aria-label={word.english}
        className="relative max-h-[85%] flex flex-col rounded-t-3xl border-t border-border bg-app-card outline-none!"
      >
        <div className="shrink-0 flex items-center gap-3 pl-5 pr-3 pt-3 pb-2">
          <AudioButton text={word.thai} />
          <div className="flex-1 flex items-center gap-3">
            <ProgressBar value={percent} className="flex-1" />
            <span className="w-10 shrink-0 text-right text-[15px] font-semibold">{percent}%</span>
          </div>
          <ReadingButtons className="-mr-3" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 shrink-0 rounded-full flex items-center justify-center text-txt-secondary active:scale-90 transition-transform"
          >
            <CloseIcon />
          </button>
        </div>
        {/* touch-pan-y: a scrolling box doesn't take it from the card, and without it the browser takes sideways swipes. */}
        <div className="flex-1 min-h-0 touch-pan-y overflow-x-hidden overflow-y-auto px-5 pb-5">
          <WordDetails word={word} />
        </div>
        <SwipeHint word={word} className="min-h-12 px-5 pb-[env(safe-area-inset-bottom)] box-content border-t border-border" />
      </SwipeToMark>
    </div>
  );
}
