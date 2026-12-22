import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import type { ExampleSentence, Word } from '../../types/word';
import type { Grade } from '../../types/quiz';
import { useProgressStore } from '../../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { useCardFocus } from '../../lib/use-card-focus';
import { createInitialReviewState, learnedPercent, scheduleNextReview, type ScheduleOptions } from '../../lib/srs';
import { GhostButton, NextButton } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { ChevronDownIcon, CloseIcon } from '../ui/icons';
import { AudioButton } from './AudioButton';
import { FontToggle } from './FontToggle';
import { BreakdownHeadword, WordBreakdown } from './WordBreakdown';
import { ClassifierNote } from './ClassifierNote';
import { classifierFor } from '../../data/classifiers';
import { examplesOf } from '../../data/example-sentences';
import { ToneSiblingsSection } from './ToneSiblings';
import { PosTag } from './PosTag';
import { Romanization } from './Romanization';
import { TonesHidden, useHiddenToneClasses } from './tones-hidden';

interface Props {
  word: Word;
  /** Pulled up to show the word's details; it can be opened before answering too, to peek. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The question has been answered, so Next is live. */
  answered: boolean;
  /** Leave out tone colors, chips and pitch lines, while the tones are the question. */
  hideTones?: boolean;
  /** The answer's grade before it's recorded, so the bar already shows where the word will land. */
  pendingGrade?: Grade | null;
  /** How the pending answer is scheduled, e.g. swiped "known". */
  pendingOptions?: ScheduleOptions;
  /** Omitted where something else moves on (e.g. swiping a flashcard). */
  onNext?: () => void;
  /** Leave out the "progress on this item" bar (e.g. Order, where the item is a sentence). */
  hideProgress?: boolean;
  /** Shown in the opened sheet in place of the word's details (e.g. Order's hints). */
  details?: ReactNode;
  /** Replaces Next with another bottom button, e.g. Order's Check → Next. */
  action?: { label: string; onClick: () => void; disabled?: boolean };
  /** A quieter button beside `action`, e.g. "I don't know". */
  secondaryAction?: { label: string; onClick: () => void };
}

const SPRING = { type: 'spring', stiffness: 420, damping: 42 } as const;

/** Bottom sheet: "progress on this item" while collapsed, the word's details when opened with Hint. Not draggable. */
export function ItemSheet({ word, open, onOpenChange, answered, hideTones = false, pendingGrade, pendingOptions, onNext, hideProgress, details, action, secondaryAction }: Props) {
  const reviewState = useProgressStore((s) => s.reviewStates[word.id]);
  const peekRef = useRef<HTMLDivElement>(null);
  const safeAreaRef = useRef<HTMLDivElement>(null);
  const sheetRef = useCardFocus(word.id, () => onOpenChange(false), open);
  /** When Check or "I don't know" was last pressed. */
  const checkedAt = useRef(-Infinity);
  const [travel, setTravel] = useState(0);
  // animate() below is told by hand: only motion components follow MotionConfig.
  const reducedMotion = useReducedMotion();
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, Math.max(travel, 1)], [1, 0]);
  // The details stay hidden while collapsed: the home-indicator strip below the peek row would show their top edge.
  const detailsOpacity = useTransform(y, [travel * 0.5, Math.max(travel, 1)], [1, 0]);

  const percent =
    pendingGrade == null
      ? learnedPercent(reviewState)
      : learnedPercent(
          scheduleNextReview(reviewState ?? createInitialReviewState(word.id), pendingGrade, undefined, pendingOptions)
        );

  const main = action ?? (onNext && { label: 'Next', onClick: onNext, disabled: !answered });

  const peeking = open && !answered;

  // Collapsed, only the peek row (plus the home-indicator inset) stays on screen.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    const peek = peekRef.current;
    const safeArea = safeAreaRef.current;
    if (!sheet || !peek || !safeArea) return;
    let first = true;
    const measure = () => {
      const next = Math.max(0, sheet.offsetHeight - peek.offsetHeight - safeArea.offsetHeight);
      setTravel(next);
      // Start collapsed without animating up from the open position.
      if (first) y.jump(next);
      first = false;
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [y, sheetRef]);

  useEffect(() => {
    const controls = animate(y, open ? 0 : travel, reducedMotion ? { duration: 0 } : SPRING);
    return () => controls.stop();
  }, [open, travel, y, reducedMotion]);

  return (
    <>
      <motion.div
        style={{ opacity: backdropOpacity }}
        onClick={() => onOpenChange(false)}
        className={`absolute inset-0 z-20 bg-black/50 ${open ? '' : 'pointer-events-none'}`}
      />
      <motion.div
        ref={sheetRef}
        tabIndex={-1}
        role={open ? 'dialog' : undefined}
        aria-modal={open || undefined}
        aria-label={open ? (details ? 'Hints' : 'Word info') : undefined}
        style={{ y }}
        // Closed, it's just the bottom of the screen; open, a sheet over it.
        className={`outline-none! absolute inset-x-0 bottom-0 z-30 h-[85%] flex flex-col border-t transition-colors ${
          open
            ? 'rounded-t-3xl border-border bg-app-card'
            : 'border-transparent bg-app-bg light:border-border light:bg-app-card'
        }`}
      >
        {!open && (
          // What scrolls under the footer fades out instead of being cut off.
          <div className="light:hidden absolute inset-x-0 bottom-full h-2 pointer-events-none bg-linear-to-t from-app-bg to-transparent" />
        )}
        <div ref={safeAreaRef} className="absolute w-0 h-[env(safe-area-inset-bottom)] invisible" />
        <div
          ref={peekRef}
          // Only Hint opens the sheet; tapping the peek row just closes it.
          onClick={open ? () => onOpenChange(false) : undefined}
          className="shrink-0 h-20 px-5 pt-4 pb-2 flex items-center gap-4"
        >
          {!hideProgress && (
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span className="text-txt-secondary truncate">Progress on this item</span>
                <span className="font-semibold">{percent}%</span>
              </div>
              <ProgressBar value={percent} className="mt-2" />
            </div>
          )}
          {/* Peeking before answering, there's nothing to go on to, so the way out is here instead. */}
          {peeking && <FontToggle className="ml-auto -mr-2" />}
          {peeking && (
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              aria-label="Close"
              className="w-11 h-11 -mr-2 shrink-0 rounded-full flex items-center justify-center text-txt-secondary active:scale-90 transition-transform"
            >
              <CloseIcon />
            </button>
          )}
          {secondaryAction && !peeking && (
            <GhostButton
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                checkedAt.current = e.timeStamp;
                secondaryAction.onClick();
              }}
              outline
              className="flex-1 h-14"
            >
              {secondaryAction.label}
            </GhostButton>
          )}
          {main && !peeking && (
            <NextButton
              onClick={(e) => {
                e.stopPropagation();
                // Check and "I don't know" turn into Next under the finger, so a double tap on them would skip the result.
                if (!answered) checkedAt.current = e.timeStamp;
                else if (e.timeStamp - checkedAt.current < 400) return;
                main.onClick();
              }}
              disabled={main.disabled}
              wide={hideProgress}
            >
              {main.label}
            </NextButton>
          )}
        </div>
        <motion.div
          style={{ opacity: detailsOpacity }}
          // Closed, it's out of sight, so keep it out of reach of the keyboard and screen readers too.
          inert={!open}
          className="flex-1 min-h-0 overflow-y-auto px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        >
          <TonesHidden value={hideTones}>{details ?? <WordDetails word={word} />}</TonesHidden>
        </motion.div>
      </motion.div>
    </>
  );
}

/** Everything about a word: headword, pronunciation, meaning, parts, classifier and example. */
export function WordDetails({ word }: { word: Word }) {
  const hasBreakdown = !!word.breakdown && word.breakdown.length >= 2;

  return (
    <div className={`flex flex-col ${useHiddenToneClasses()}`}>
      <div className="flex flex-col items-center gap-3 pt-4 pb-6">
        <BreakdownHeadword word={word} className="text-5xl font-medium! leading-snug!" />
        <Romanization word={word} />
        <div className="text-2xl leading-snug font-semibold text-center text-balance">
          <PosTag thai={word.thai} english={word.english} />
          {word.english}
        </div>
      </div>

      {hasBreakdown && (
        <div className="border-t border-border py-5">
          <WordBreakdown word={word} />
        </div>
      )}

      {classifierFor(word) && (
        <DetailSection title="Classifier">
          <ClassifierNote word={word} align="left" />
        </DetailSection>
      )}

      <ToneSiblingsSection word={word} className="border-t border-border py-5" />

      {word.exampleSentence && (
        <DetailSection title="Examples">
          <ExampleLines word={word} />
        </DetailSection>
      )}
    </div>
  );
}

/** The word's details behind one row, under a result that already shows the word itself. */
export function WordDetailsRow({ word }: { word: Word }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-lg border border-transparent light:border-border bg-app-card">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-full min-h-14 px-4 rounded-[inherit] flex items-center justify-between text-left font-semibold"
      >
        Word details
        <ChevronDownIcon className={`w-5 h-5 text-txt-secondary transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="px-4 border-t border-border">
          <WordDetails word={word} />
        </div>
      )}
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-border py-5 first:border-t-0">
      <div className="text-lg font-semibold mb-3">{title}</div>
      {children}
    </div>
  );
}

/** How many examples show before the rest are asked for. */
const EXAMPLES_SHOWN = 2;

/** The word's example sentences, one under the other. */
export function ExampleLines({ word }: { word: Word }) {
  const [all, setAll] = useState(false);
  const examples = examplesOf(word);
  const hidden = all ? 0 : Math.max(0, examples.length - EXAMPLES_SHOWN);
  return (
    <div className="flex flex-col gap-5">
      {examples.slice(0, examples.length - hidden).map((example) => (
        <ExampleLine key={example.thai} word={word} example={example} />
      ))}
      {hidden > 0 && (
        <button
          type="button"
          onClick={(e) => {
            // A flashcard flips when it's tapped.
            e.stopPropagation();
            setAll(true);
          }}
          className="min-h-11 -my-2 self-start flex items-center gap-1 text-[15px] font-medium text-txt-secondary"
        >
          {hidden} more
          <ChevronDownIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

/** An example sentence, with the word itself standing out from the rest. */
function ExampleLine({ word, example }: { word: Word; example: ExampleSentence }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const pieces = example.thai.split(word.thai);

  return (
    <div className="flex items-start gap-3">
      <div className="flex-1 min-w-0">
        <div className={`${singleThaiFontClass(fontStyle)} text-2xl leading-normal text-txt-secondary`}>
          {pieces.map((piece, i) => (
            <span key={i}>
              {i > 0 && <span className="text-txt-primary font-semibold">{word.thai}</span>}
              {piece}
            </span>
          ))}
        </div>
        <div className="text-txt-secondary text-[15px] leading-5 mt-1">{example.romanization}</div>
        <div className="text-base mt-1">{example.english}</div>
      </div>
      <AudioButton text={example.thai} className="shrink-0" />
    </div>
  );
}
