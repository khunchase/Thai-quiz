import { Fragment, useContext, useMemo, useState } from 'react';
import { LEFT_OUT, LEFT_OUT_MEANINGS } from '../../data/left-out';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { SENTENCE_MEANINGS } from '../../data/sentence-meanings';
import { wordRows } from '../../lib/word-by-word';
import type { Word } from '../../types/word';
import { ChevronDownIcon } from '../ui/icons';
import { ToneColoredSentence, ToneColoredThai } from './ThaiWord';
import { TonedRomanization } from './TonedRomanization';
import { TonesHidden } from './tones-hidden';
import { useTappablePieces } from './use-tappable-pieces';

interface Props {
  text: string;
  english: string;
  /** The word the sentence is an example of, if any. */
  headword?: Word;
  onOpen: (word: Word) => void;
}

/** The small word a sentence leaves out, put back in its place. Nothing for a sentence that leaves none out. */
export function LeftOutNote({ text }: { text: string }) {
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const pieces = LEFT_OUT.get(text.normalize('NFC'));
  if (!pieces) return null;
  const words = pieces.filter((_, i) => i % 2);
  return (
    <div className="rounded-lg border border-dashed border-edge px-3 py-2 text-left">
      <div className="text-[15px] leading-6 text-txt-secondary">
        Left out:{' '}
        {words.map((thai, i) => (
          <span key={i}>
            {i > 0 && ', '}
            <span className={`${thaiFont} font-semibold text-txt-primary`}>{thai}</span> {LEFT_OUT_MEANINGS[thai]}
          </span>
        ))}
      </div>
      <div className={`${thaiFont} text-xl leading-normal`}>
        {pieces.map((piece, i) =>
          i % 2 ? (
            <span key={i} className="mx-0.5 font-semibold underline decoration-2 underline-offset-[6px] [text-decoration-skip-ink:none]">
              {piece}
            </span>
          ) : (
            <ToneColoredSentence key={i} text={piece} />
          )
        )}
      </div>
    </div>
  );
}

/** They only turn the next word into a noun, which its line already says. */
const NOUN_MAKERS = new Set(['การ', 'ความ']);

/** Every word of a sentence in order: how it's written, said, and what it means here. A tap opens its card. */
function WordList({ text, english, headword, onOpen }: Props) {
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const tonesHidden = useContext(TonesHidden);
  const pieces = useTappablePieces(text, english, headword);
  const meaning = SENTENCE_MEANINGS.get(text.normalize('NFC'));
  const rows = useMemo(() => wordRows(pieces, meaning?.fixes), [pieces, meaning]);
  return (
    <>
      {meaning?.literally && (
        <p className="text-left text-[15px] leading-6 text-txt-secondary">
          Literally: <span className="text-txt-primary">{meaning.literally}</span>
        </p>
      )}
      <ul className="divide-y divide-border text-left">
        {rows.map(({ thai, pronunciation, repeated, english: here, word, parts }, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={(e) => {
                // A flashcard flips when it's tapped.
                e.stopPropagation();
                onOpen(word);
              }}
              className="w-full min-h-11 py-1.5 flex items-baseline gap-3 text-left active:opacity-60 transition-opacity"
            >
              <span className={`${thaiFont} shrink-0 w-[34%] text-xl leading-normal font-medium wrap-anywhere`}>
                <ToneColoredThai text={thai} pronunciation={pronunciation} breaks={!!parts} />
                {repeated && 'ๆ'}
              </span>
              <span className="flex-1 min-w-0 text-base leading-5">
                {here}
                {!tonesHidden && word.pronunciation && (
                  <span className="block text-sm text-txt-secondary">
                    <TonedRomanization text={thai} pronunciation={word.pronunciation} size="inherit" />
                  </span>
                )}
                {parts && (
                  <span className="mt-0.5 block text-sm leading-5 text-txt-secondary">
                    {parts.map((part, n) => (
                      <Fragment key={n}>
                        {n > 0 && ' + '}
                        <span className={thaiFont}>{part.thai}</span>
                        {part.english && !NOUN_MAKERS.has(part.thai) && ` (${part.english})`}
                      </Fragment>
                    ))}
                  </span>
                )}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/** After answering: the sentence taken apart, all of it showing. */
export function SentenceExplained({ title = 'Word by word', ...sentence }: Props & { title?: string }) {
  return (
    <section className="rounded-lg border border-transparent light:border-border bg-app-card px-4 pt-3 pb-1 flex flex-col gap-2">
      <h3 className="text-base font-semibold text-left">{title}</h3>
      <LeftOutNote text={sentence.text} />
      <WordList {...sentence} />
    </section>
  );
}

/** Under an example: its words behind one button, as there can be many examples. What it leaves out always shows. */
export function WordByWord(sentence: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-1 flex flex-col gap-1">
      <LeftOutNote text={sentence.text} />
      <button
        type="button"
        aria-expanded={open}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="self-start min-h-11 flex items-center gap-1 text-[15px] font-medium text-txt-secondary"
      >
        Word by word
        <ChevronDownIcon className={`w-5 h-5 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <WordList {...sentence} />}
    </div>
  );
}
