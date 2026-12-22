import { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { Word } from '../types/word';
import { useProgressStore } from '../stores/progress-store';
import { learnedPercent } from '../lib/srs';
import { ProgressBar } from './ui/ProgressBar';
import { AudioButton } from './quiz/AudioButton';
import { WordDetails } from './quiz/ItemSheet';
import { SwipeToMark, SwipeHint } from './quiz/SwipeToMark';

/** A word's card as a bottom sheet over the Words list: tap outside, ✕ or Escape to close. */
export function WordSheet({ word, onClose }: { word: Word; onClose: () => void }) {
  const percent = learnedPercent(useProgressStore((s) => s.reviewStates[word.id]));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <SwipeToMark
        word={word}
        onMarked={onClose}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 42 }}
        role="dialog"
        aria-label={word.english}
        className="relative max-h-[85%] flex flex-col rounded-t-3xl border-t border-border bg-app-card shadow-[0_-8px_30px_rgba(0,0,0,0.45)]"
      >
        <div className="shrink-0 flex items-center gap-3 px-5 pt-4">
          <AudioButton text={word.thai} />
          <div className="flex-1 flex items-center gap-2">
            <ProgressBar value={percent} className="flex-1" />
            <span className="text-accent text-sm font-bold w-10 shrink-0">{percent}%</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-app-surface text-txt-secondary text-lg active:scale-90 transition-transform"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
          <WordDetails word={word} />
          <SwipeHint word={word} />
        </div>
      </SwipeToMark>
    </div>
  );
}
