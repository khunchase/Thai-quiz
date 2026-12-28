import { Fragment, useContext, useMemo, type ReactNode } from 'react';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { explainTones } from '../../lib/tone';
import { examplePieces, sentenceSounds, tappablePieces } from '../../lib/word-lookup';
import type { ToneSentencePiece } from '../../lib/tone-sentences';
import type { ExampleSentence, Word } from '../../types/word';
import { TONE_LABEL, TONE_STYLE } from './tone-style';
import { TonedRomanization } from './TonedRomanization';
import { TonesHidden } from './tones-hidden';
import { useSentenceTones } from './use-sentence-tones';
import { useWordLookup } from './use-word-lookup';
import { canBreak, THAI_BREAK } from '../../lib/thai-break';
import { splitSentences } from '../../lib/sentence-ends';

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
          {breaks && i > 0 && THAI_BREAK}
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

/** Whether a space goes between two pieces of a sentence: two words, not a word and its ๆ, a space or a comma. */
const isWordGap = (left: string, right: string) => /[\p{L}\p{M}\p{N}]$/u.test(left) && /^[\p{L}\p{N}]/u.test(right) && right !== 'ๆ';

/** What goes before a piece of a sentence. */
function Gap({ left, right }: { left?: string; right: string }) {
  const spaces = useSettingsStore((s) => s.settings.wordSpaces);
  if (left === undefined || right === 'ๆ') return null;
  if (spaces && isWordGap(left, right)) return ' ';
  // Safari doesn't always wrap Thai between two elements by itself.
  return canBreak(left, right) ? THAI_BREAK : null;
}

/** With spaces between the words, a word stays on one line, unless it could be wider than a small screen. */
function useWholeWord(): (thai: string) => string {
  const spaces = useSettingsStore((s) => s.settings.wordSpaces);
  return (thai) => (spaces && thai.length <= 14 ? 'whitespace-nowrap' : '');
}

/** Text between words. With spaces between the words, the sentence's own spaces are wider, so they still stand out. */
function PlainPiece({ thai }: { thai: string }) {
  const spaces = useSettingsStore((s) => s.settings.wordSpaces);
  return <span className={spaces && !thai.trim() ? '[word-spacing:0.6em]' : ''}>{thai}</span>;
}

/** Between two sentences. With spaces between the words, a space no longer shows where a sentence ends, so a slash does. */
export function SentenceEnd() {
  const spaces = useSettingsStore((s) => s.settings.wordSpaces);
  if (!spaces) return <span className="[word-spacing:0.4em]"> </span>;
  // The first space doesn't break, so the slash never starts a line.
  return (
    <>
      <span aria-hidden="true" className="select-none font-bold text-accent-edge">
        {'\u00A0/'}
      </span>{' '}
    </>
  );
}

/** Sentences one after the other, with their ends marked. */
export function Sentences({ sentences, children }: { sentences: string[]; children: (sentence: string) => ReactNode }) {
  return (
    <>
      {sentences.map((sentence, i) => (
        <Fragment key={i}>
          {i > 0 && <SentenceEnd />}
          {children(sentence)}
        </Fragment>
      ))}
    </>
  );
}

/** Thai with every word we know tone colored; the rest stays plain. Its `english` shows where its sentences end. */
export function ToneColoredSentence({ text, english = '' }: { text: string; english?: string }) {
  return <Sentences sentences={splitSentences(text, english)}>{(sentence) => <ColoredPieces text={sentence} />}</Sentences>;
}

export function ColoredPieces({ text }: { text: string }) {
  const enabled = useSettingsStore((s) => s.settings.toneColors || s.settings.wordSpaces);
  const split = useSentenceTones();
  const whole = useWholeWord();
  const pieces = useMemo(() => (enabled ? split(text) : null), [enabled, split, text]);
  if (!pieces) return <>{text}</>;
  return (
    <>
      {pieces.map((p, i) => (
        <Fragment key={i}>
          <Gap left={pieces[i - 1]?.thai} right={p.thai} />
          {p.pronunciation ? (
            <span className={whole(p.thai)}>
              <ToneColoredThai text={p.thai} pronunciation={p.pronunciation} />
            </span>
          ) : (
            <PlainPiece thai={p.thai} />
          )}
        </Fragment>
      ))}
    </>
  );
}

/** The Tones quiz's sentence before it's answered, all in one color: the syllables to name are underlined, the current one filled. */
export function AskedSentence({ pieces, current, english, onOpen }: { pieces: ToneSentencePiece[]; current: number; english: string; onOpen: (word: Word) => void }) {
  const whole = useWholeWord();
  const lookup = useWordLookup();
  return (
    <>
      {pieces.map(({ thai, syllables }, i) => (
        <Fragment key={i}>
          <Gap left={pieces[i - 1]?.thai} right={thai} />
          {syllables ? (
            <SentenceWord onOpen={() => onOpen(lookup(thai, english))} className={whole(thai)}>
              {syllables.map((s, j) => (
                <span
                  key={j}
                  className={
                    s.asked === undefined
                      ? ''
                      : `underline decoration-2 underline-offset-[7px] [text-decoration-skip-ink:none] ${s.asked === current ? 'rounded-md bg-picked text-on-picked' : ''}`
                  }
                >
                  {s.thai}
                </span>
              ))}
            </SentenceWord>
          ) : lookup(thai, english).english ? (
            <SentenceWord onOpen={() => onOpen(lookup(thai, english))} className={whole(thai)}>
              {thai}
            </SentenceWord>
          ) : (
            <PlainPiece thai={thai} />
          )}
        </Fragment>
      ))}
    </>
  );
}

function useTappablePieces(text: string, english: string, headword?: Word) {
  const split = useSentenceTones();
  const lookup = useWordLookup();
  return useMemo(
    () => (headword ? examplePieces({ thai: text, english }, headword, split, lookup) : tappablePieces(split(text), lookup, english)),
    [split, lookup, text, english, headword]
  );
}

/** How a sentence is said, with tone marks and colors; plain while the tones are the question, or when one of its words isn't known. */
export function SentenceRomanization({ sentence, headword }: { sentence: ExampleSentence; headword?: Word }) {
  const hidden = useContext(TonesHidden);
  const pieces = useTappablePieces(sentence.thai, sentence.english, headword);
  const sounds = useMemo(() => (hidden ? null : sentenceSounds(pieces)), [hidden, pieces]);
  if (!sounds) return <>{sentence.romanization}</>;
  return (
    <>
      {sounds.map(({ thai, pronunciation }, i) => (
        <Fragment key={i}>
          {i > 0 && ' '}
          <TonedRomanization text={thai} pronunciation={pronunciation} size="inherit" />
        </Fragment>
      ))}
    </>
  );
}

interface TappableSentenceProps {
  text: string;
  /** The whole sentence in English, which tells apart words with the same spelling. */
  english: string;
  /** The word the sentence is an example of: it stands out from the rest. */
  headword?: Word;
  onOpen: (word: Word) => void;
}

/** Thai whose words open their cards. */
export function TappableSentence(props: TappableSentenceProps) {
  return (
    <Sentences sentences={splitSentences(props.text, props.english)}>
      {(sentence) => <TappablePieces {...props} text={sentence} />}
    </Sentences>
  );
}

export function TappablePieces({ text, english, headword, onOpen }: TappableSentenceProps) {
  const whole = useWholeWord();
  const pieces = useTappablePieces(text, english, headword);
  return (
    <>
      {pieces.map(({ thai, pronunciation, word, repeated }, i) => (
        <Fragment key={i}>
          <Gap left={pieces[i - 1]?.thai} right={thai} />
          {word ? (
            <SentenceWord onOpen={() => onOpen(word)} className={`${whole(thai)} ${word === headword ? 'text-txt-primary font-semibold' : ''}`}>
              <ToneColoredThai text={thai} pronunciation={pronunciation} />
              {repeated && 'ๆ'}
            </SentenceWord>
          ) : (
            <PlainPiece thai={thai} />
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
export function SentenceWord({ onOpen, className = '', children }: { onOpen: () => void; className?: string; children: ReactNode }) {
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

interface WithThaiProps {
  text: string;
  thaiFont: string;
  onOpen: (word: Word) => void;
  /** The card for a run of Thai that isn't the one its spelling opens, like the classifier ลูก and not the child. */
  cardFor?: (thai: string) => Word | undefined;
}

/** Thai runs (with the spaces between them) in the Thai font, a shade stronger, their words opening their cards; the rest as plain text. */
export function WithThai({ text, thaiFont, onOpen, cardFor }: WithThaiProps) {
  return (
    <>
      {text.split(/([\u0E00-\u0E7F]+(?:\s+[\u0E00-\u0E7F]+)*)/).map((part, i) =>
        i % 2 ? (
          <span key={i} className={`${thaiFont} text-txt-primary font-medium`}>
            <ThaiRun text={part} onOpen={onOpen} card={cardFor?.(part)} />
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}

/** Thai with no English to go with it: opens `card`, or else each of its words opens its own. */
export function ThaiRun({ text, onOpen, card }: { text: string; onOpen: (word: Word) => void; card?: Word }) {
  if (!card) return <TappablePieces text={text} english="" onOpen={onOpen} />;
  return (
    <SentenceWord onOpen={() => onOpen(card)}>
      <ToneColoredThai text={text} pronunciation={card.pronunciation} />
    </SentenceWord>
  );
}
