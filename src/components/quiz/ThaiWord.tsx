import { Fragment, useMemo, type ReactNode } from 'react';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { explainTones } from '../../lib/tone';
import { examplePieces, tappablePieces } from '../../lib/word-lookup';
import type { Word } from '../../types/word';
import { TONE_LABEL, TONE_STYLE } from './tone-style';
import { useSentenceTones } from './use-sentence-tones';
import { useWordLookup } from './use-word-lookup';

interface ThaiWordProps {
  text: string;
  /** Tone-marked romanization; when given, each syllable is colored by its tone. */
  pronunciation?: string;
  size?: 'lg' | 'md' | 'sm';
  align?: 'center' | 'left';
  className?: string;
}

const SIZE_CLASSES = {
  lg: 'text-5xl',
  md: 'text-4xl',
  sm: 'text-3xl',
};

/**
 * Thai text with each syllable in its tone's color, when tone colors are on
 * and the syllables can be worked out. Otherwise the plain text. With
 * `breaks`, what's too long for one line wraps between syllables.
 */
export function ToneColoredThai({ text, pronunciation, breaks = false }: { text: string; pronunciation?: string; breaks?: boolean }) {
  const enabled = useSettingsStore((s) => s.settings.toneColors);
  const syllables = useMemo(() => {
    if (!enabled || !pronunciation || /\s/.test(text)) return null;
    const sylls = explainTones(text, pronunciation);
    // Only color when the syllables spell the word exactly.
    if (!sylls || sylls.map((s) => s.thai).join('') !== text.normalize('NFC')) return null;
    return sylls;
  }, [enabled, text, pronunciation]);

  if (!syllables) return <>{text}</>;
  return (
    <>
      {syllables.map((s, i) => (
        <span key={i} className={TONE_STYLE[s.tone].text} title={`${TONE_LABEL[s.tone]} tone`}>
          {breaks && i > 0 && <wbr />}
          {s.thai}
        </span>
      ))}
    </>
  );
}

export function ThaiWord({ text, pronunciation, size = 'lg', align = 'center', className = '' }: ThaiWordProps) {
  const fontStyle = useSettingsStore((state) => state.settings.thaiFontStyle);
  return (
    <div
      className={`${singleThaiFontClass(fontStyle)} font-medium leading-normal ${SIZE_CLASSES[size]} ${
        align === 'center' ? 'text-center' : 'text-left'
      } ${className}`}
    >
      <ToneColoredThai text={text} pronunciation={pronunciation} />
    </div>
  );
}

/** A Thai sentence with every word we know tone colored; the rest stays plain. */
export function ToneColoredSentence({ text }: { text: string }) {
  const enabled = useSettingsStore((s) => s.settings.toneColors);
  const split = useSentenceTones();
  const pieces = useMemo(() => (enabled ? split(text) : null), [enabled, split, text]);
  if (!pieces) return <>{text}</>;
  return (
    <>
      {pieces.map((p, i) => (
        <Fragment key={i}>
          {/* Safari doesn't always wrap Thai between two elements by itself. A ๆ stays with its word. */}
          {i > 0 && p.thai !== 'ๆ' && <wbr />}
          {p.pronunciation ? <ToneColoredThai text={p.thai} pronunciation={p.pronunciation} /> : <span>{p.thai}</span>}
        </Fragment>
      ))}
    </>
  );
}

interface TappableSentenceProps {
  text: string;
  /** The whole sentence in English, which tells apart words with the same spelling. */
  english: string;
  /** For a sentence that shows tone colors, when they're on. */
  colored?: boolean;
  /** The word the sentence is an example of: it stands out from the rest. */
  headword?: Word;
  onOpen: (word: Word) => void;
}

/** A Thai sentence whose words open their cards. */
export function TappableSentence({ text, english, colored = false, headword, onOpen }: TappableSentenceProps) {
  const split = useSentenceTones();
  const lookup = useWordLookup();
  const pieces = useMemo(
    () => (headword ? examplePieces({ thai: text, english }, headword, split, lookup) : tappablePieces(split(text), lookup, english)),
    [split, lookup, text, english, headword]
  );
  return (
    <>
      {pieces.map(({ thai, pronunciation, word, repeated }, i) => (
        <Fragment key={i}>
          {i > 0 && thai !== 'ๆ' && <wbr />}
          {word ? (
            <SentenceWord onOpen={() => onOpen(word)} className={word === headword ? 'text-txt-primary font-semibold' : ''}>
              {colored ? <ToneColoredThai text={thai} pronunciation={pronunciation} /> : thai}
              {repeated && 'ๆ'}
            </SentenceWord>
          ) : (
            <span>{thai}</span>
          )}
        </Fragment>
      ))}
    </>
  );
}

/**
 * One word of a sentence, as a button. Not a <button>: that's a box, which would change where the Thai wraps.
 * It needs no padding: the Thai fonts already make it as tall as the line.
 */
function SentenceWord({ onOpen, className = '', children }: { onOpen: () => void; className?: string; children: ReactNode }) {
  return (
    <span
      role="button"
      tabIndex={0}
      onClick={(e) => {
        e.stopPropagation();
        onOpen();
      }}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        onOpen();
      }}
      className={`cursor-pointer rounded-md box-decoration-clone active:bg-txt-primary/15 ${className}`}
    >
      {children}
    </span>
  );
}
