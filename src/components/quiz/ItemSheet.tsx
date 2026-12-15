import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import type { Word } from '../../types/word';
import type { Grade } from '../../types/quiz';
import { useProgressStore } from '../../stores/progress-store';
import { useAllCategories } from '../../stores/deck-store';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { createInitialReviewState, learnedPercent, scheduleNextReview, type ScheduleOptions } from '../../lib/srs';
import { ProgressBar } from '../ui/ProgressBar';
import { ArrowRightIcon } from '../ui/icons';
import { AudioButton } from './AudioButton';
import { BreakdownHeadword, WordBreakdown } from './WordBreakdown';
import { ClassifierNote } from './ClassifierNote';
import { classifierFor } from '../../data/classifiers';
import { useToneSiblings, type ToneSibling } from '../../lib/tone-siblings';
import { ToneChip } from './ToneExplanation';
import { ToneColoredThai } from './ThaiWord';

interface Props {
  word: Word;
  /** Pulled up to show the word's details; it can be opened before answering too, to peek. */
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The question has been answered, so Next is live. */
  answered: boolean;
  /** The answer's grade before it's recorded, so the bar already shows where the word will land. */
  pendingGrade?: Grade | null;
  /** How the pending answer is scheduled, e.g. swiped "known". */
  pendingOptions?: ScheduleOptions;
  /** Omitted where something else moves on (e.g. swiping a flashcard). */
  onNext?: () => void;
}

const SPRING = { type: 'spring', stiffness: 420, damping: 42 } as const;

/** Bottom sheet: "progress on this item" while collapsed, the word's details when opened via the header's ?. Not draggable. */
export function ItemSheet({ word, open, onOpenChange, answered, pendingGrade, pendingOptions, onNext }: Props) {
  const reviewState = useProgressStore((s) => s.reviewStates[word.id]);
  const sheetRef = useRef<HTMLDivElement>(null);
  const peekRef = useRef<HTMLDivElement>(null);
  const safeAreaRef = useRef<HTMLDivElement>(null);
  const [travel, setTravel] = useState(0);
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
  }, [y]);

  useEffect(() => {
    const controls = animate(y, open ? 0 : travel, SPRING);
    return () => controls.stop();
  }, [open, travel, y]);

  return (
    <>
      <motion.div
        style={{ opacity: backdropOpacity }}
        onClick={() => onOpenChange(false)}
        className={`absolute inset-0 z-20 bg-black/50 ${open ? '' : 'pointer-events-none'}`}
      />
      <motion.div
        ref={sheetRef}
        style={{ y }}
        className="absolute inset-x-0 bottom-0 z-30 h-[85%] flex flex-col rounded-t-3xl border-t border-border bg-app-card shadow-[0_-8px_30px_rgba(0,0,0,0.45)]"
      >
        <div ref={safeAreaRef} className="absolute w-0 h-[env(safe-area-inset-bottom)] invisible" />
        <div
          ref={peekRef}
          // Only the header's ? opens the sheet; tapping the peek row just closes it.
          onClick={open ? () => onOpenChange(false) : undefined}
          className="shrink-0 px-5 pt-5 pb-4"
        >
          <div className="flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <div className="text-txt-primary text-[15px] font-medium">Progress on this item</div>
              <div className="flex items-center gap-3 mt-2">
                <ProgressBar value={percent} className="flex-1" />
                <span className="text-accent text-sm font-bold w-10 shrink-0">{percent}%</span>
              </div>
            </div>
            {onNext && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                }}
                disabled={!answered}
                className="shrink-0 h-12 px-5 rounded-xl flex items-center gap-2 font-bold text-base bg-gradient-to-b from-accent-light to-accent text-app-bg active:scale-[0.97] transition-transform disabled:bg-none disabled:bg-app-surface disabled:text-txt-tertiary"
              >
                Next
                <ArrowRightIcon />
              </button>
            )}
          </div>
        </div>
        <motion.div
          style={{ opacity: detailsOpacity }}
          className="flex-1 min-h-0 overflow-y-auto px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))]"
        >
          <WordDetails word={word} />
        </motion.div>
      </motion.div>
    </>
  );
}

/** Everything about a word: headword, pronunciation, meaning, category, parts, classifier and example. */
export function WordDetails({ word }: { word: Word }) {
  const categories = useAllCategories();
  const category = categories.find((c) => c.id === word.categoryId);
  const hasBreakdown = !!word.breakdown && word.breakdown.length >= 2;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col items-center pt-4 pb-6">
        <BreakdownHeadword word={word} className="text-5xl text-accent" />
        <div className="text-txt-secondary text-xl font-semibold mt-2">{word.pronunciation ?? word.romanization}</div>
        <div className="w-3/4 border-t border-border my-4" />
        <div className="text-txt-primary text-3xl font-bold text-center">{word.english}</div>
      </div>

      {category && (
        <DetailSection title="This is">
          <span className="inline-block px-3.5 py-1.5 rounded-lg bg-accent/15 text-accent font-semibold">
            {category.icon} {category.name}
          </span>
        </DetailSection>
      )}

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

      <ToneSiblings word={word} />

      {word.exampleSentence && (
        <DetailSection title="Examples">
          <ExampleLine word={word} />
        </DetailSection>
      )}
    </div>
  );
}

/** Words with the same sounds but other tones, to hear and learn side by side. */
function ToneSiblings({ word }: { word: Word }) {
  const siblings = useToneSiblings(word);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  if (!siblings.length) return null;
  const thaiFont = singleThaiFontClass(fontStyle);
  return (
    <DetailSection title="Same sound, other tones">
      <div className="flex flex-col gap-1.5">
        {siblings.map((s) => (
          <SiblingRow key={s.thai} sibling={s} thaiFont={thaiFont} />
        ))}
      </div>
    </DetailSection>
  );
}

function SiblingRow({ sibling, thaiFont }: { sibling: ToneSibling; thaiFont: string }) {
  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-3 py-2 ${
        sibling.isSelf ? 'bg-accent/10 border border-accent/40' : 'bg-app-surface/60 border border-border'
      }`}
    >
      <div className={`${thaiFont} text-2xl font-semibold w-20 shrink-0`}>
        <ToneColoredThai text={sibling.thai} pronunciation={sibling.pronunciation} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-txt-secondary text-sm">{sibling.pronunciation}</span>
          {sibling.tone && <ToneChip tone={sibling.tone} />}
          {sibling.isSelf && <span className="text-accent text-[11px] font-semibold">this word</span>}
        </div>
        <div className="text-txt-primary text-sm truncate">{sibling.english}</div>
      </div>
      <AudioButton text={sibling.thai} />
    </div>
  );
}

function DetailSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="border-t border-border py-5 first:border-t-0">
      <div className="text-txt-primary text-lg font-bold mb-3">{title}</div>
      {children}
    </div>
  );
}

/** The example sentence with the word itself picked out in the accent color. */
function ExampleLine({ word }: { word: Word }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const example = word.exampleSentence!;
  const pieces = example.thai.split(word.thai);

  return (
    <div className="flex items-start gap-3">
      <div className="flex-1 min-w-0">
        <div className="leading-relaxed">
          <span className={`${singleThaiFontClass(fontStyle)} text-2xl font-semibold`}>
            {pieces.map((piece, i) => (
              <span key={i}>
                {i > 0 && <span className="text-accent">{word.thai}</span>}
                {piece}
              </span>
            ))}
          </span>
          <span className="text-txt-secondary text-lg"> – {example.english}</span>
        </div>
        <div className="text-txt-tertiary text-base mt-1">{example.romanization}</div>
      </div>
      <AudioButton text={example.thai} className="shrink-0" />
    </div>
  );
}
