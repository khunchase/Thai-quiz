import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Word, WordPart } from '../../types/word';
import { useAllWords } from '../../stores/deck-store';
import { AudioButton } from './AudioButton';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { useCardFocus } from '../../lib/use-card-focus';
import { BackIcon, ChevronDownIcon, CloseIcon } from '../ui/icons';
import { type SyllableTone } from '../../lib/tone';
import { TONE_STYLE } from './tone-style';
import { ToneColoredThai } from './ThaiWord';
import { TonedRomanization } from './TonedRomanization';
import { ToneExplanation } from './ToneExplanation';
import { partsSpellWord, partSyllables } from '../../lib/word-parts';
import { ToneSiblingsSection } from './ToneSiblings';
import { PosTag } from './PosTag';
import { SwipeToMark, SwipeHint } from './SwipeToMark';
import { useHiddenToneClasses } from './tones-hidden';

function useToneColors(): boolean {
  return useSettingsStore((s) => s.settings.toneColors);
}

/** Thai syllables, each in its tone's color. */
function ToneSyllables({ syllables }: { syllables: SyllableTone[] }) {
  return (
    <>
      {syllables.map((s, i) => (
        <span key={i} className={TONE_STYLE[s.tone].text}>
          {s.thai}
        </span>
      ))}
    </>
  );
}

/**
 * The headword in a single font, each syllable in its tone's color, with a
 * little space between the smaller words it's made of.
 */
export function BreakdownHeadword({ word, className = '' }: { word: Word; className?: string }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const toneColors = useToneColors();
  const groups = useMemo(() => partSyllables(word), [word]);
  const split = word.breakdown && word.breakdown.length > 1 && partsSpellWord(word);
  return (
    <div className={`${singleThaiFontClass(fontStyle)} font-medium text-center leading-[1.4] ${className}`}>
      {split ? (
        <span className="inline-flex flex-wrap justify-center gap-x-[0.3em]">
          {word.breakdown!.map((part, i) => (
            <span key={i}>{toneColors && groups ? <ToneSyllables syllables={groups[i]} /> : part.thai}</span>
          ))}
        </span>
      ) : (
        <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
      )}
    </div>
  );
}

/** The word's romanization under its headword, with a pitch line per syllable. */
export function Romanization({ word }: { word: Word }) {
  if (word.pronunciation) {
    const size = word.pronunciation.split(' ').length > 4 ? 'sm' : 'lg';
    return <TonedRomanization lines size={size} text={word.thai} pronunciation={word.pronunciation} />;
  }
  return <div className="text-[22px] leading-7 font-medium">{word.romanization}</div>;
}

/** The deck word a part refers to, or a stand-in built from the part when it isn't in the deck. */
function usePartWord(): (part: WordPart, pronunciation?: string) => Word {
  const words = useAllWords();
  const byThai = useMemo(() => {
    const map = new Map<string, Word>();
    for (const w of words) if (!map.has(w.thai)) map.set(w.thai, w);
    return map;
  }, [words]);
  return (part, pronunciation) =>
    byThai.get(part.thai) ?? {
      id: `part:${part.thai}`,
      thai: part.thai,
      romanization: part.romanization,
      pronunciation,
      english: part.english,
      categoryId: '',
    };
}

/**
 * The smaller words a compound is made of, one row each. Tapping a row opens
 * that word's card, and its own parts can be tapped in turn.
 */
export function WordBreakdown({ word }: { word: Word }) {
  const [opened, setOpened] = useState<Word | null>(null);
  const toWord = usePartWord();
  const groups = useMemo(() => partSyllables(word), [word]);
  if (!word.breakdown || word.breakdown.length < 2) return null;
  const pron = (i: number) => groups?.[i].map((s) => s.pronunciation).join(' ');

  return (
    <div className="w-full flex flex-col gap-3">
      <div className="text-txt-primary font-semibold">Made of</div>
      <PartList parts={word.breakdown} groups={groups} onOpen={(part, i) => setOpened(toWord(part, pron(i)))} />
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </div>
  );
}

/**
 * A word's card in a popup over everything. Its parts can be tapped to open
 * their own cards, with Back to return.
 */
export function WordPopup({ word, onClose }: { word: Word; onClose: () => void }) {
  const [trail, setTrail] = useState<Word[]>([]);
  const toWord = usePartWord();
  const shown = trail.length ? trail[trail.length - 1] : word;
  return createPortal(
    <WordPeek
      word={shown}
      canGoBack={trail.length > 0}
      onBack={() => setTrail((t) => t.slice(0, -1))}
      onClose={onClose}
      onOpen={(part, i, groups) =>
        setTrail((t) => [...t, toWord(part, groups?.[i].map((s) => s.pronunciation).join(' '))])
      }
    />,
    document.body
  );
}

interface PartListProps {
  parts: WordPart[];
  /** Each part's syllables with their tones, when known. */
  groups: SyllableTone[][] | null;
  onOpen: (part: WordPart, index: number) => void;
}

function PartList({ parts, groups, onOpen }: PartListProps) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const toneColors = useToneColors();
  return (
    <ul className="w-full rounded-lg border border-border light:border-edge divide-y divide-border overflow-hidden">
      {parts.map((part, i) => (
        <li key={i}>
          <button
            type="button"
            onClick={(e) => {
              // Keep the tap from also flipping or closing whatever card this list sits in.
              e.stopPropagation();
              // Safari doesn't focus a tapped button, and closing the card gives the focus back to it.
              e.currentTarget.focus();
              onOpen(part, i);
            }}
            className="w-full min-h-16 flex items-center gap-4 px-4 py-2 text-left -outline-offset-2! active:opacity-60 transition-opacity"
          >
            <span
              className={`${singleThaiFontClass(fontStyle)} shrink-0 min-w-16 max-w-[45%] text-[27px] leading-10 font-medium`}
            >
              {toneColors && groups ? <ToneSyllables syllables={groups[i]} /> : part.thai}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-txt-primary leading-5"><PosTag thai={part.thai} english={part.english} className="text-[0.75em]" />{part.english}</span>
              <span className="block mt-0.5 text-txt-secondary leading-5">
                {groups ? (
                  <TonedRomanization
                    size="sm"
                    text={part.thai}
                    pronunciation={groups[i].map((s) => s.pronunciation).join(' ')}
                  />
                ) : (
                  part.romanization
                )}
              </span>
            </span>
            <ChevronDownIcon className="w-5 h-5 shrink-0 -rotate-90 text-txt-secondary" />
          </button>
        </li>
      ))}
    </ul>
  );
}

interface PeekProps {
  word: Word;
  canGoBack: boolean;
  onBack: () => void;
  onClose: () => void;
  onOpen: (part: WordPart, index: number, groups: SyllableTone[][] | null) => void;
}

/** A word's card on top of everything: the word, how to say it, what it means, and what it's made of. */
function WordPeek({ word, canGoBack, onBack, onClose, onOpen }: PeekProps) {
  const parts = word.breakdown && word.breakdown.length >= 2 ? word.breakdown : null;
  const groups = useMemo(() => partSyllables(word), [word]);
  const cardRef = useCardFocus(word.id, onClose);

  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] ${useHiddenToneClasses()}`}
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <SwipeToMark
        key={word.id}
        ref={cardRef}
        tabIndex={-1}
        word={word}
        onMarked={() => (canGoBack ? onBack() : onClose())}
        role="dialog"
        aria-modal="true"
        aria-label={word.english}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm max-h-full flex flex-col rounded-3xl border border-border bg-app-card outline-none!"
      >
        <div className="shrink-0 h-14 px-2 flex items-center justify-between text-txt-secondary">
          {canGoBack ? (
            <button
              type="button"
              onClick={onBack}
              className="h-11 pl-1 pr-3 flex items-center gap-0.5 rounded-full font-medium active:scale-95 transition-transform"
            >
              <BackIcon />
              Back
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 flex items-center justify-center rounded-full active:scale-90 transition-transform"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto px-5 pb-5 flex flex-col items-center [&>*]:shrink-0">
          <BreakdownHeadword word={word} className="text-5xl" />
          <Romanization word={word} />
          {word.english ? (
            <div className="mt-4 text-2xl font-semibold text-center">
              <PosTag thai={word.thai} english={word.english} />
              {word.english}
            </div>
          ) : (
            <div className="mt-4 text-txt-secondary text-[15px] text-center">
              Not in your word list yet. Tap play to hear it.
            </div>
          )}
          <AudioButton text={word.thai} variant="tile" className="mt-4" />

          {parts && (
            <div className="w-full flex flex-col gap-3 mt-6">
              <div className="font-semibold">Made of</div>
              <PartList parts={parts} groups={groups} onOpen={(part, i) => onOpen(part, i, groups)} />
            </div>
          )}
          {word.pronunciation && <ToneExplanation word={word} className="mt-6" />}
          <ToneSiblingsSection word={word} className="mt-6" />
          <SwipeHint word={word} />
        </div>
      </SwipeToMark>
    </div>
  );
}
