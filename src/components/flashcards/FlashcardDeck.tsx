import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import type { Word } from '../../types/word';
import { useProgressStore } from '../../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GRADE_KNOWN, GRADE_GIVE_UP } from '../../lib/srs';
import { usePracticeClock } from '../../lib/use-practice-clock';
import { ToneSiblingsSection } from '../quiz/ToneSiblings';
import { Romanization } from '../quiz/Romanization';
import { BreakdownHeadword, WordBreakdown } from '../quiz/WordBreakdown';
import { ToneExplanation } from '../quiz/ToneExplanation';
import { ClassifierNote } from '../quiz/ClassifierNote';
import { AccentButton } from '../ui/Button';
import { BookmarkIcon, CheckIcon } from '../ui/icons';
import { ExerciseLayout, ExerciseTools } from '../quiz/ExerciseLayout';
import { ToneColoredThai } from '../quiz/ThaiWord';
import { PosTag } from '../quiz/PosTag';
import { SwipeBadges, SwipeHint } from '../quiz/SwipeToMark';

interface Props {
  words: Word[];
  bookName: string;
  onExit: () => void;
}

type MarkStatus = 'known' | 'learning';

const SWIPE_THRESHOLD = 100;

export function FlashcardDeck({ words, bookName, onExit }: Props) {
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(0);
  const [learning, setLearning] = useState(0);
  const [finished, setFinished] = useState(false);
  const markAnswer = usePracticeClock(!finished);

  const word = words[index];

  function mark(status: MarkStatus) {
    if (!word) return;
    recordAnswer(word.id, status === 'known' ? GRADE_KNOWN : GRADE_GIVE_UP, status === 'known', {
      markedKnown: status === 'known',
    });
    markAnswer();
    if (status === 'known') setKnown((k) => k + 1);
    else setLearning((l) => l + 1);
    setFlipped(false);
    if (index + 1 >= words.length) setFinished(true);
    else setIndex((i) => i + 1);
  }

  if (finished || !word) {
    return (
      <div className="flex-1 min-h-0 flex flex-col px-5 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center text-center">
          <div className="text-5xl">🎉</div>
          <h1 className="mt-6 text-2xl font-semibold tracking-[-0.01em]">{bookName} complete</h1>
          <p className="mt-3 flex gap-5 text-txt-secondary">
            <span className="flex items-center gap-1.5">
              <CheckIcon className="w-5 h-5" />
              {known} known
            </span>
            <span className="flex items-center gap-1.5">
              <BookmarkIcon className="w-5 h-5" />
              {learning} to learn
            </span>
          </p>
        </div>
        <AccentButton onClick={onExit}>Done</AccentButton>
      </div>
    );
  }

  // The book goes in the subtitle: at the end of the title it would be cut off.
  const [group, book] = bookName.split(' — ');
  const position = `${index + 1} / ${words.length}`;

  return (
    <ExerciseLayout
      title={group}
      subtitle={book ? `${book} · ${position}` : position}
      onExit={onExit}
      word={word}
      playText={word.thai}
    >
      <div className="flex-1 flex flex-col pb-3">
        <FlashcardFace
          key={word.id}
          word={word}
          flipped={flipped}
          onFlip={() => setFlipped((f) => !f)}
          onSwipe={mark}
        />
        <SwipeHint word={word} />
      </div>
    </ExerciseLayout>
  );
}

/** Long phrases start smaller, so most fit on one line at 360 px. */
function frontSize(thai: string): number {
  if (thai.length > 12) return 40;
  return thai.length > 7 ? 52 : 68;
}

/** The word on the front. A phrase wraps, but Thai can't break inside a word, so one that's too wide shrinks to fit. */
function FrontWord({ word }: { word: Word }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => {
      let size = frontSize(word.thai);
      el.style.fontSize = `${size}px`;
      while (size > 24 && el.scrollWidth > el.clientWidth) {
        size -= 2;
        el.style.fontSize = `${size}px`;
      }
    };
    fit();
    // The width changes when the phone turns, and when the Thai font arrives after the first draw.
    window.addEventListener('resize', fit);
    document.fonts.addEventListener('loadingdone', fit);
    return () => {
      window.removeEventListener('resize', fit);
      document.fonts.removeEventListener('loadingdone', fit);
    };
  }, [word.thai, fontStyle]);

  return (
    <div ref={ref} className={`${singleThaiFontClass(fontStyle)} font-medium text-center leading-[1.4]`}>
      <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
    </div>
  );
}

interface FaceProps {
  word: Word;
  flipped: boolean;
  onFlip: () => void;
  onSwipe: (status: MarkStatus) => void;
}

function FlashcardFace({ word, flipped, onFlip, onSwipe }: FaceProps) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const wasDragging = useRef(false);
  const pressedButton = useRef(false);
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-220, 220], [-12, 12]);

  return (
    <>
      {/* Outside the card and sticky, so it stays in view when a tall card is scrolled. */}
      <div className="sticky top-0 z-20 h-0">
        <SwipeBadges x={x} />
      </div>
      <motion.div
        drag="x"
        style={{ x, rotate, touchAction: 'pan-y' }}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.85}
        onDragStart={() => {
          wasDragging.current = true;
        }}
        onDragEnd={(_, info) => {
          // Let the pending onTap (which fires right after onDragEnd for the
          // same pointer sequence in Framer Motion) see this and no-op.
          setTimeout(() => {
            wasDragging.current = false;
          }, 0);
          if (info.offset.x > SWIPE_THRESHOLD) onSwipe('known');
          else if (info.offset.x < -SWIPE_THRESHOLD) onSwipe('learning');
        }}
        onPointerDownCapture={(e) => {
          // Noted now: by onTap the button may have redrawn, and what was tapped is no longer inside it.
          pressedButton.current = e.target instanceof Element && e.target.closest('button') !== null;
        }}
        onTap={() => {
          if (wasDragging.current) return;
          // Taps on a button inside the card (like a word in the breakdown) are that button's.
          if (pressedButton.current) return;
          onFlip();
        }}
        className="relative flex-1 min-h-80 rounded-lg border border-transparent light:border-edge bg-app-card p-5 flex flex-col cursor-grab active:cursor-grabbing -outline-offset-2!"
      >
        {!flipped ? (
          <>
            <div className="my-auto">
              <FrontWord word={word} />
              <ExerciseTools className="mt-6" />
            </div>
            <div className="text-txt-secondary text-[15px] text-center">Tap to reveal</div>
          </>
        ) : (
          <div className="my-auto flex flex-col items-center">
            <BreakdownHeadword word={word} className={word.thai.length > 12 ? 'text-4xl' : 'text-5xl'} />
            <Romanization word={word} />
            <div className="mt-4 text-2xl font-semibold text-center">
              <PosTag thai={word.thai} english={word.english} />
              {word.english}
            </div>
            <ExerciseTools className="mt-4 mb-6" />

            <div className="w-full flex flex-col gap-6">
              <WordBreakdown word={word} />
              <ToneExplanation word={word} />
              <ToneSiblingsSection word={word} />
              <ClassifierNote word={word} className="border-t border-border pt-5" />
              {word.exampleSentence && (
                <div className="border-t border-border pt-5 text-center">
                  <div className="text-txt-secondary text-sm mb-1">Example</div>
                  <div className={`${singleThaiFontClass(fontStyle)} text-xl leading-8`}>{word.exampleSentence.thai}</div>
                  <div className="text-txt-secondary text-[15px] mt-1">{word.exampleSentence.romanization}</div>
                  <div className="text-[15px] mt-1">{word.exampleSentence.english}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </motion.div>
    </>
  );
}
