import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion';
import type { ExampleSentence, Word } from '../../types/word';
import { useProgressStore } from '../../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { useCardFocus } from '../../lib/use-card-focus';
import { learnedPercent } from '../../lib/srs';
import { GhostButton, NextButton } from '../ui/Button';
import { ProgressBar } from '../ui/ProgressBar';
import { CheckIcon, ChevronDownIcon, CloseIcon } from '../ui/icons';
import { WordByWord } from './SentenceExplained';
import { AudioButton } from './AudioButton';
import { ReadingButtons } from './ReadingButtons';
import { BreakdownHeadword, WordPopup, WordSections } from './WordBreakdown';
import { SentenceRomanization, TappableSentence } from './ThaiWord';
import { ClassifierNote } from './ClassifierNote';
import { examplesOf } from '../../data/example-sentences';
import { PosTag } from './PosTag';
import { WordSection } from './WordSection';
import { Romanization } from './Romanization';
import { TonesHidden, useHiddenToneClasses } from './tones-hidden';
import { Unanswered } from './unanswered';
import { RESULT_PILL, type AnswerResult } from './answer-style';

interface Props {
  word: Word;
  /** What the progress bar is about, when that's not the word itself. */
  progressId?: string;
  /** Pulled up to show the word's details; it can be opened before answering too, to peek. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The question has been answered, so Next is live. */
  answered: boolean;
  /** How it went, shown in place of the progress bar's title. */
  result?: AnswerResult[0];
  /** Leave out tone colors, chips and pitch lines, while the tones are the question. */
  hideTones?: boolean;
  /** Omitted where something else moves on (e.g. swiping a flashcard). */
  onNext?: () => void;
  /** Leave out the "progress on this item" bar (e.g. Order's, while its two buttons need the room). */
  hideProgress?: boolean;
  /** Shown in the opened sheet in place of the word's details (e.g. Order's hints). */
  details?: ReactNode;
  /** Replaces Next with another bottom button, e.g. Order's Check → Next. */
  action?: { label: string; onClick: () => void; disabled?: boolean };
  /** A quieter button beside `action`, e.g. "I don't know". */
  secondaryAction?: { label: string; onClick: () => void };
  /** Nothing shows while closed: an answer box is along the bottom instead. */
  hideBar?: boolean;
}

const SPRING = { type: 'spring', stiffness: 420, damping: 42 } as const;

/** Right or wrong at a glance, wherever the question is scrolled to. */
function Verdict({ result }: { result: 'right' | 'wrong' }) {
  const right = result === 'right';
  const Icon = right ? CheckIcon : CloseIcon;
  return (
    <span
      // The result is already read out.
      aria-hidden
      className={`h-6 pl-1.5 pr-2 gap-1 ${RESULT_PILL[result]}`}
    >
      <Icon className="w-4 h-4 [stroke-width:2.8]" />
      {right ? 'Correct' : 'Not quite'}
    </span>
  );
}

/** Bottom sheet: "progress on this item" while collapsed, the word's details when opened with Hint. Not draggable. */
export function ItemSheet({ word, progressId = word.id, open, onOpenChange, answered, result, hideTones = false, onNext, hideProgress, details, action, secondaryAction, hideBar }: Props) {
  const reviewState = useProgressStore((s) => s.reviewStates[progressId]);
  const peekRef = useRef<HTMLDivElement>(null);
  const safeAreaRef = useRef<HTMLDivElement>(null);
  const isOpen = useRef(open);
  const sheetRef = useCardFocus(word.id, () => onOpenChange(false), open);
  /** When this screen appeared or one of its buttons was last pressed. */
  const pressedAt = useRef(-Infinity);
  const [travel, setTravel] = useState(0);
  // animate() below is told by hand: only motion components follow MotionConfig.
  const reducedMotion = useReducedMotion();
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, Math.max(travel, 1)], [1, 0]);
  // The details stay hidden while collapsed: the home-indicator strip below the peek row would show their top edge.
  const detailsOpacity = useTransform(y, [travel * 0.5, Math.max(travel, 1)], [1, 0]);

  const percent = learnedPercent(reviewState);
  const main = action ?? (onNext && { label: 'Next', onClick: onNext, disabled: !answered });

  const peeking = open && !answered;

  useEffect(() => {
    pressedAt.current = performance.now();
  }, []);

  /** Buttons change under the finger (Check into Next, a card into a question), so the second of a double tap is ignored. */
  function press(e: MouseEvent, onClick: () => void) {
    e.stopPropagation();
    const now = performance.now();
    if (now - pressedAt.current < 400) return;
    pressedAt.current = now;
    onClick();
  }

  // Collapsed, only the peek row (plus the room under it) stays on screen.
  useLayoutEffect(() => {
    const sheet = sheetRef.current;
    const peek = peekRef.current;
    const safeArea = safeAreaRef.current;
    if (!sheet || !peek || !safeArea) return;
    const measure = () => {
      const next = Math.max(0, sheet.offsetHeight - peek.offsetHeight - safeArea.offsetHeight);
      setTravel(next);
      // Collapsed, it goes straight there: at the start, and when the keyboard changes how tall it is.
      if (!isOpen.current) y.jump(next);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(sheet);
    return () => observer.disconnect();
  }, [y, sheetRef]);

  useEffect(() => {
    isOpen.current = open;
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
        // Closed, it's just the bottom of the screen; open, a sheet over it. Fixed, so it stays put if the page moves.
        className={`outline-none! fixed inset-x-0 mx-auto max-w-[480px] bottom-0 z-30 h-[85%] flex flex-col border-t transition-colors ${
          open
            ? 'rounded-t-3xl border-border bg-app-card'
            : // Out of the way of what's typed in, which has a Check of its own.
              `${hideBar ? 'invisible' : 'in-data-keyboard:invisible'} border-transparent pointer-events-none`
        }`}
      >
        {!open && (
          // What scrolls under the footer fades out instead of being cut off.
          <div className="bottom-fade absolute inset-x-0 -top-6 h-[calc(6.5rem+env(safe-area-inset-bottom))]" />
        )}
        {/* With the row's own padding, this puts the bar exactly where the main menu is. */}
        <div ref={safeAreaRef} className="absolute w-0 h-[calc(var(--menu-bottom)-0.5rem)] invisible" />
        <div
          ref={peekRef}
          // Only Hint opens the sheet; tapping the peek row just closes it.
          onClick={open ? () => onOpenChange(false) : undefined}
          className={`shrink-0 h-20 flex items-center ${open ? 'px-5 pt-4 pb-2' : 'relative px-4 pt-1 pb-2'}`}
        >
          {/* Closed, the row floats on glass; what's behind it stays out of a finger's way. */}
          <div className={`flex-1 min-w-0 flex items-center gap-4 ${open ? '' : `glass pointer-events-auto h-17 pl-5 rounded-full ${main || secondaryAction ? 'pr-1.5' : 'pr-5'}`}`}>
            {!hideProgress && (
              <div className="flex-1 min-w-0">
                {result === 'right' || result === 'wrong' ? (
                  <div className="flex items-center justify-between gap-2 text-sm whitespace-nowrap">
                    <Verdict result={result} />
                    <span className="font-semibold">
                      {percent}%<span className="hidden min-[360px]:inline font-normal text-txt-secondary"> learned</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex items-baseline justify-between gap-2 text-sm">
                    <span className="text-txt-secondary truncate">Progress on this item</span>
                    <span className="font-semibold">{percent}%</span>
                  </div>
                )}
                <ProgressBar value={percent} className={result ? 'mt-1.5' : 'mt-2'} />
              </div>
            )}
            {/* Peeking before answering, there's nothing to go on to, so the way out is here instead. */}
            {peeking && <ReadingButtons className="ml-auto -mr-2" />}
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
                onClick={(e) => press(e, secondaryAction.onClick)}
                outline
                className={`flex-1 h-14 ${open ? '' : 'rounded-full! -ml-3.5'}`}
              >
                {secondaryAction.label}
              </GhostButton>
            )}
            {main && !peeking && (
              <NextButton
                onClick={(e) => press(e, main.onClick)}
                disabled={main.disabled}
                wide={hideProgress}
                className={open ? '' : `rounded-full! ${hideProgress && !secondaryAction ? '-ml-3.5' : ''}`}
              >
                {main.label}
              </NextButton>
            )}
          </div>
        </div>
        <motion.div
          style={{ opacity: detailsOpacity }}
          // Closed, it's out of sight, so keep it out of reach of the keyboard and screen readers too.
          inert={!open}
          className="flex-1 min-h-0 overflow-y-auto px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        >
          <Unanswered value={!answered}>
            <TonesHidden value={hideTones}>{details ?? <WordDetails word={word} />}</TonesHidden>
          </Unanswered>
        </motion.div>
      </motion.div>
    </>
  );
}

/** The word itself, how it's said and what it means. */
export function WordHead({ word }: { word: Word }) {
  return (
    <div className="flex flex-col items-center gap-3 pt-4 pb-6">
      <BreakdownHeadword word={word} className="text-5xl font-medium! leading-snug!" />
      <Romanization word={word} />
      <div className="text-2xl leading-snug font-semibold text-center text-balance">
        <PosTag thai={word.thai} english={word.english} />
        {word.english}
      </div>
    </div>
  );
}

/** Everything about a word: headword, pronunciation, meaning, then a section each for its parts, tones, classifier and more. */
export function WordDetails({ word }: { word: Word }) {
  return (
    <div className={`flex flex-col pb-5 ${useHiddenToneClasses()}`}>
      <WordHead word={word} />

      <WordSections word={word}>
        <ClassifierNote word={word} />
        <ExamplesSection word={word} />
      </WordSections>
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

/** How many examples show before the rest are asked for. */
const EXAMPLES_SHOWN = 2;

/** The word's example sentences, one under the other. */
export function ExamplesSection({ word }: { word: Word }) {
  const [all, setAll] = useState(false);
  const [opened, setOpened] = useState<Word | null>(null);
  if (!word.exampleSentence) return null;
  const examples = examplesOf(word);
  const hidden = all ? 0 : Math.max(0, examples.length - EXAMPLES_SHOWN);
  return (
    <WordSection title="Examples">
      {examples.slice(0, examples.length - hidden).map((example) => (
        <ExampleLine key={example.thai} word={word} example={example} onOpen={setOpened} />
      ))}
      {hidden > 0 && (
        <li>
          <button
            type="button"
            onClick={(e) => {
              // A flashcard flips when it's tapped.
              e.stopPropagation();
              setAll(true);
            }}
            className="w-full min-h-11 px-3 flex items-center gap-1 -outline-offset-2! text-[15px] font-medium text-txt-secondary"
          >
            {hidden} more
            <ChevronDownIcon className="w-5 h-5" />
          </button>
        </li>
      )}
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </WordSection>
  );
}

/** An example sentence, with the word itself standing out from the rest. Tapping a word opens its card. */
export function ExampleLine({ word, example, onOpen }: { word: Word; example: ExampleSentence; onOpen: (word: Word) => void }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);

  return (
    <li className="flex items-start gap-2 pl-3 pr-2 py-3">
      <div className="flex-1 min-w-0">
        <div className={`${singleThaiFontClass(fontStyle)} text-2xl leading-normal text-txt-secondary`}>
          <TappableSentence text={example.thai} english={example.english} headword={word} onOpen={onOpen} />
        </div>
        <div className="text-txt-secondary text-[15px] leading-5 mt-1">
          <SentenceRomanization sentence={example} headword={word} />
        </div>
        <div className="text-base mt-1">{example.english}</div>
        <WordByWord text={example.thai} english={example.english} headword={word} onOpen={onOpen} />
      </div>
      <AudioButton text={example.thai} />
    </li>
  );
}
