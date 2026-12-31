import { useContext, useMemo, useState, type ReactNode } from 'react';
import { CONNECTOR_NOTES } from '../../data/connector-usage';
import { createPortal } from 'react-dom';
import type { Word, WordPart } from '../../types/word';
import { OTHER_WORDS } from '../../data/added-word-facts';
import { useAllWords } from '../../stores/deck-store';
import { AudioButton } from './AudioButton';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { useCardFocus } from '../../lib/use-card-focus';
import { BackIcon, CloseIcon } from '../ui/icons';
import { withoutTones, type SyllableTone } from '../../lib/tone';
import { TONE_STYLE } from './tone-style';
import { ToneColoredThai, WithThai } from './ThaiWord';
import { ReadingButtons } from './ReadingButtons';
import { Romanization } from './Romanization';
import { TonedRomanization } from './TonedRomanization';
import { ToneExplanation } from './ToneExplanation';
import { partsSpellWord, partSyllables } from '../../lib/word-parts';
import { relatedCard } from '../../lib/related-words';
import { shareMeaning } from '../../lib/word-senses';
import { useWordLookup } from './use-word-lookup';
import { RELATED_WORDS, type RelatedWord } from '../../data/related-words';
import { ToneSiblingsSection } from './ToneSiblings';
import { PosTag } from './PosTag';
import { SectionRow, WordSection } from './WordSection';
import { SwipeToMark, SwipeHint } from './SwipeToMark';
import { TonesHidden, useHiddenToneClasses } from './tones-hidden';
import { Unanswered } from './unanswered';
import { THAI_BREAK } from '../../lib/thai-break';

function useToneColors(): boolean {
  return useSettingsStore((s) => s.settings.toneColors);
}

/** Thai syllables, each in its tone's color. A word too long for one line breaks between them, not inside one. */
function ToneSyllables({ syllables }: { syllables: SyllableTone[] }) {
  return (
    <>
      {syllables.map((s, i) => (
        <span key={i} className={TONE_STYLE[s.tone].text}>
          {i > 0 && THAI_BREAK}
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
    <div className={`${singleThaiFontClass(fontStyle)} max-w-full font-medium text-center leading-[1.4] wrap-anywhere ${className}`}>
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

/** The deck or glossary word a part refers to, or a stand-in built from the part when it's neither. */
function usePartWord(): (part: WordPart, pronunciation?: string) => Word {
  const words = useAllWords();
  const lookup = useWordLookup();
  const byThai = useMemo(() => {
    const map = new Map<string, Word>();
    for (const w of words) if (!w.custom && !map.has(w.thai)) map.set(w.thai, w);
    return map;
  }, [words]);
  return (part, pronunciation) => {
    const found = !OTHER_WORDS.has(`${part.thai}|${part.english}`) && byThai.get(part.thai);
    if (found) return found;
    // The learner's own word or the glossary's, if it means the same. Said as a word of its own: ผล is phǒn, though it's phǒn lá in ผลไม้.
    const own = lookup(part.thai);
    if (shareMeaning(own.english, part.english)) return own;
    return { id: `part:${part.thai}`, thai: part.thai, romanization: part.romanization, pronunciation, english: part.english, categoryId: '' };
  };
}

/** The smaller words a compound is made of, one row each. Tapping a row opens that word's card. */
function MadeOf({ word, onOpen }: { word: Word; onOpen: (part: Word) => void }) {
  const toWord = usePartWord();
  const groups = useMemo(() => partSyllables(word), [word]);
  if (!word.breakdown || word.breakdown.length < 2) return null;

  return (
    <WordSection title="Made of">
      {word.breakdown.map((part, i) => {
        const pronunciation = groups?.[i].map((s) => s.pronunciation).join(' ');
        return (
          <SectionRow
            key={i}
            thai={part.thai}
            colored={groups && <ToneSyllables syllables={groups[i]} />}
            english={part.english}
            sound={
              pronunciation ? <TonedRomanization size="sm" text={part.thai} pronunciation={pronunciation} /> : part.romanization
            }
            onClick={() => onOpen(toWord(part, pronunciation))}
          />
        );
      })}
    </WordSection>
  );
}

/** "Similar words" or "Opposites". Tapping a row opens that word's card. */
function RelatedSection({ title, rows, onOpen }: { title: string; rows?: RelatedWord[]; onOpen: (word: Word) => void }) {
  const words = useAllWords();
  // One of these can be the answer, or one of the choices.
  const unanswered = useContext(Unanswered);
  if (!rows || unanswered) return null;
  return (
    <WordSection title={title}>
      {rows.map((row) => {
        const [thai, pronunciation, english, note] = row;
        return (
          <SectionRow
            key={thai}
            thai={thai}
            colored={<ToneColoredThai text={thai} pronunciation={pronunciation} breaks />}
            english={english}
            sound={<TonedRomanization size="sm" text={thai} pronunciation={pronunciation} />}
            note={note}
            onClick={() => onOpen(relatedCard(row, words))}
          />
        );
      })}
    </WordSection>
  );
}

const STYLES = { neutral: 'Neutral: fine anywhere', formal: 'Formal: mostly writing, news and speeches', spoken: 'Spoken: everyday talk' };

/** A connector's style, place and closest matches. Hidden before answering, since it says which sentence it fits. */
function UsageSection({ word, onOpen }: { word: Word; onOpen: (word: Word) => void }) {
  const unanswered = useContext(Unanswered);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const note = CONNECTOR_NOTES[word.id];
  if (!note || unanswered) return null;
  return (
    <WordSection title="How to use it">
      {[STYLES[note.style], note.place, note.differs].map((text) => (
        <li key={text} className="px-3 py-2.5 text-[15px] leading-6">
          <WithThai text={text} thaiFont={thaiFont} onOpen={onOpen} />
        </li>
      ))}
    </WordSection>
  );
}

/**
 * Everything under a word's meaning, as equal sections: what it's made of, its tones, the words that differ only in
 * tone, similar words and opposites, how to use a connector, then any more passed as children. A tapped word opens in a popup, unless `onOpen`
 * takes it.
 */
export function WordSections({ word, onOpen, children }: { word: Word; onOpen?: (part: Word) => void; children?: ReactNode }) {
  const [opened, setOpened] = useState<Word | null>(null);
  const open = onOpen ?? setOpened;
  const related = RELATED_WORDS[word.id];
  return (
    <div className="w-full flex flex-col gap-6">
      <MadeOf word={word} onOpen={open} />
      <ToneExplanation key={word.id} word={word} />
      <ToneSiblingsSection word={word} onOpen={open} />
      <RelatedSection title="Similar words" rows={related?.similar} onOpen={open} />
      <RelatedSection title="Opposites" rows={related?.opposite} onOpen={open} />
      <UsageSection word={word} onOpen={open} />
      {children}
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
  const shown = trail.length ? trail[trail.length - 1] : word;
  return createPortal(
    <WordPeek
      word={shown}
      canGoBack={trail.length > 0}
      onBack={() => setTrail((t) => t.slice(0, -1))}
      onClose={onClose}
      onOpen={(part) => setTrail((t) => [...t, part])}
    />,
    document.body
  );
}

interface PeekProps {
  word: Word;
  canGoBack: boolean;
  onBack: () => void;
  onClose: () => void;
  onOpen: (part: Word) => void;
}

/** A word's card on top of everything: the word, how to say it, what it means, and what it's made of. */
function WordPeek({ word: opened, canGoBack, onBack, onClose, onOpen }: PeekProps) {
  const hidden = useContext(TonesHidden);
  // While the tones are the question, neither the marks nor the sound may give them away.
  const word = hidden ? { ...opened, pronunciation: undefined, romanization: withoutTones(opened.pronunciation ?? opened.romanization) } : opened;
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
          <ReadingButtons className="ml-auto" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 flex items-center justify-center rounded-full active:scale-90 transition-transform"
          >
            <CloseIcon />
          </button>
        </div>

        {/* touch-pan-y: a scrolling box doesn't take it from the card, and without it the browser takes sideways swipes. */}
        <div className="min-h-0 touch-pan-y overflow-x-hidden overflow-y-auto px-5 pt-3 pb-5 flex flex-col items-center [&>*]:shrink-0">
          <BreakdownHeadword word={word} className="text-5xl" />
          <Romanization word={word} />
          {word.english ? (
            <div className="mt-4 text-2xl font-semibold text-center">
              <PosTag thai={word.thai} english={word.english} />
              {word.english}
              {word.here && <div className="mt-1 text-base font-normal text-txt-secondary">In this sentence: {word.here}</div>}
            </div>
          ) : (
            <div className="mt-4 text-txt-secondary text-[15px] text-center">
              Not in your word list yet.{hidden ? '' : ' Tap play to hear it.'}
            </div>
          )}
          {hidden ? <div className="mb-6" /> : <AudioButton text={word.thai} variant="tile" className="mt-4 mb-6" />}

          <WordSections word={word} onOpen={onOpen} />
        </div>
        <SwipeHint word={word} className="min-h-12 px-5 border-t border-border" />
      </SwipeToMark>
    </div>
  );
}
