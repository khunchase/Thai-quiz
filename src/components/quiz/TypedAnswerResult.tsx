import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Word } from '../../types/word';
import { examplesOf } from '../../data/example-sentences';
import { TONE_SET_EXTRAS } from '../../data/tone-sets';
import { normalizeThai } from '../../lib/answer';
import { compareSpelling, meaningNote, showLetter, vowelNote, type LetterPair } from '../../lib/spelling';
import { explainTones } from '../../lib/tone';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { AnswerMark } from './AnswerRow';
import { ANSWER_STYLE } from './answer-style';
import { AudioButton } from './AudioButton';
import { ExampleLine, WordDetailsRow } from './ItemSheet';
import { SentenceWord, ThaiRun } from './ThaiWord';
import { SyllableRow } from './ToneExplanation';
import { useWordLookup } from './use-word-lookup';
import { WordPopup } from './WordBreakdown';

const NOTES_SHOWN = 4;

interface Props {
  word: Word;
  /** What was typed, or heard, when it was wrong. */
  typed?: string;
  /** Dictation wrote it, so its spelling isn't the learner's. */
  spoken?: boolean;
  correct: boolean;
}

/** What shows once a typed answer is checked: the word, how the typed spelling differs, and why it's spelled that way. */
export function TypedAnswerResult({ word, typed, spoken = false, correct }: Props) {
  const top = useRef<HTMLDivElement>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const lookup = useWordLookup();
  const comparison = useMemo(() => (typed && !spoken ? compareSpelling(typed, word) : null), [typed, spoken, word]);
  const syllables = useMemo(() => (correct ? null : explainTones(word.thai, word.pronunciation)), [correct, word]);
  const example = examplesOf(word)[0];
  /** A word tapped to see its card. */
  const [opened, setOpened] = useState<Word | null>(null);

  // Typing may have scrolled the question up, and an iPhone also moves the whole page to clear its keyboard.
  useLayoutEffect(() => {
    top.current?.parentElement?.scrollTo(0, 0);
    window.scrollTo(0, 0);
  }, []);

  const notes = [...(comparison?.notes ?? [])];
  const more = notes.splice(NOTES_SHOWN).length;
  if (more) notes.push(`and ${more} more`);
  const typedThai = normalizeThai(typed ?? '');
  const typedMeaning = typedThai && (lookup(typedThai).english || TONE_SET_EXTRAS.find((w) => w.thai === typedThai)?.english);
  if (typedMeaning) notes.push(meaningNote(typedThai, typedMeaning, typedMeaning === word.english));

  return (
    <>
      <div ref={top} className="flex flex-col gap-2">
        {typed && (
          <div className={`rounded-lg border px-4 py-2 ${ANSWER_STYLE.wrong}`}>
            <RowTitle mark="wrong">{spoken ? 'Heard' : 'You typed'}</RowTitle>
            {comparison ? (
              <Letters letters={comparison.letters} side="typed" thaiFont={thaiFont} />
            ) : (
              <div className={`${thaiFont} text-2xl leading-normal wrap-anywhere`}><ThaiRun text={typed.trim()} onOpen={setOpened} /></div>
            )}
          </div>
        )}
        <div className={`rounded-lg border px-4 py-2 ${ANSWER_STYLE.right}`}>
          <RowTitle mark="right">{correct || typed ? 'Correct' : 'Answer'}</RowTitle>
          {comparison && <Letters letters={comparison.letters} side="correct" thaiFont={thaiFont} />}
          {/* Room for a tone mark on top of a vowel (เสื้อ), which stands taller than the line. */}
          <div className="mt-2 flex items-center gap-3">
            <div className="flex-1 min-w-0">
              <div className={`${thaiFont} text-3xl font-medium leading-normal wrap-anywhere`}><SentenceWord onOpen={() => setOpened(word)}>{word.thai}</SentenceWord></div>
              <div className="text-lg leading-6 wrap-anywhere">{word.pronunciation ?? word.romanization}</div>
            </div>
            <AudioButton text={word.thai} variant="bare" className="-mr-2 text-on-correct!" />
          </div>
        </div>
      </div>

      {notes.length > 0 && (
        <section>
          <h2 className="font-semibold">What went wrong</h2>
          <ul className="mt-1 flex flex-col gap-0.5">
            {notes.map((note, n) => (
              <li key={n}>
                {note.split(/([◌\u0E00-\u0E7F]+)/).map((piece, i) => (i % 2 ? <span key={i} className={`${thaiFont} text-lg font-medium`}><ThaiRun text={piece} onOpen={setOpened} /></span> : piece))}
              </li>
            ))}
          </ul>
        </section>
      )}

      {syllables && (
        <Panel title="How it's spelled">
          <div>
            {syllables.map((s, i) => (
              <SyllableRow key={i} s={s} thaiFont={thaiFont} vowel={vowelNote(s)} />
            ))}
          </div>
        </Panel>
      )}

      {example && (
        <Panel title="Example">
          <div className="py-2">
            <ExampleLine word={word} example={example} onOpen={setOpened} />
          </div>
        </Panel>
      )}

      <div className="pb-3">
        <WordDetailsRow word={word} />
      </div>
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </>
  );
}

function RowTitle({ mark, children }: { mark: 'right' | 'wrong'; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between text-sm leading-5 font-medium">
      {children}
      <AnswerMark state={mark} className="w-5 h-5" />
    </div>
  );
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-transparent light:border-border bg-app-card px-4 pt-3 pb-1">
      <h2 className="font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/**
 * One spelling, a letter to a cell, so the typed one and the right one line up under each other. What differs is boxed,
 * and an empty dashed box is where the other one has a letter more.
 */
function Letters({ letters, side, thaiFont }: { letters: LetterPair[]; side: 'typed' | 'correct'; thaiFont: string }) {
  return (
    <div className="mt-1 -mx-1 flex flex-wrap gap-1">
      <span className="sr-only">{letters.map((l) => l[side] ?? '').join('')}</span>
      {letters.map((l, i) => (
        <span
          key={i}
          aria-hidden
          className={`${thaiFont} w-7 h-10 flex items-center justify-center rounded-md text-2xl font-medium ${
            l.ok ? '' : l[side] ? 'border-2 border-current' : 'border-2 border-dashed border-current opacity-60'
          }`}
        >
          {l[side] && showLetter(l[side])}
        </span>
      ))}
    </div>
  );
}
