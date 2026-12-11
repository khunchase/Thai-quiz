import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { Word, WordPart } from '../../types/word';
import { useAllWords, useAllCategories } from '../../stores/deck-store';
import { AudioButton } from './AudioButton';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { explainTones, type SyllableTone } from '../../lib/tone';
import { TONE_STYLE } from './tone-style';
import { ToneColoredThai } from './ThaiWord';
import { ToneExplanation } from './ToneExplanation';

function partsSpellWord(word: Word): boolean {
  const strip = (s: string) => s.replace(/\s+/g, '').normalize('NFC');
  return !!word.breakdown && strip(word.breakdown.map((p) => p.thai).join('')) === strip(word.thai);
}

/**
 * The word's syllables (with their tones) grouped by breakdown part, or null
 * when the tones can't be worked out or the syllables don't line up with the parts.
 */
function partSyllables(word: Word): SyllableTone[][] | null {
  if (!word.breakdown || word.breakdown.length < 2 || !partsSpellWord(word)) return null;
  const sylls = explainTones(word.thai, word.pronunciation);
  if (!sylls) return null;
  const groups: SyllableTone[][] = [];
  let k = 0;
  for (const part of word.breakdown) {
    const target = part.thai.replace(/\s+/g, '').normalize('NFC');
    const group: SyllableTone[] = [];
    let got = '';
    while (k < sylls.length && got.length < target.length) {
      got += sylls[k].thai;
      group.push(sylls[k++]);
    }
    if (got !== target) return null;
    groups.push(group);
  }
  return k === sylls.length ? groups : null;
}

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
    <div className={`${singleThaiFontClass(fontStyle)} font-bold text-center leading-tight ${className}`}>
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
    <div className="w-full flex flex-col gap-2">
      <div className="text-txt-primary text-lg font-bold">Made of</div>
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
    <ul className="w-full flex flex-col gap-2">
      {parts.map((part, i) => (
        <li key={i}>
          <button
            type="button"
            onClick={(e) => {
              // Keep the tap from also flipping or closing whatever card this list sits in.
              e.stopPropagation();
              onOpen(part, i);
            }}
            className="w-full flex items-center gap-4 rounded-xl border border-border bg-app-surface/60 px-4 py-3 text-left active:scale-[0.98] active:bg-app-surface transition"
          >
            <span
              className={`${singleThaiFontClass(fontStyle)} shrink-0 min-w-16 text-3xl font-semibold leading-snug`}
            >
              {toneColors && groups ? <ToneSyllables syllables={groups[i]} /> : part.thai}
            </span>
            <span className="flex-1 min-w-0">
              <span className="block text-txt-primary text-base font-semibold leading-snug">{part.english}</span>
              <span className="block text-txt-secondary text-sm">
                {groups ? groups[i].map((s) => s.pronunciation).join(' ') : part.romanization}
              </span>
            </span>
            <span aria-hidden className="shrink-0 text-txt-tertiary text-2xl leading-none">
              ›
            </span>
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
  const category = useAllCategories().find((c) => c.id === word.categoryId);
  const parts = word.breakdown && word.breakdown.length >= 2 ? word.breakdown : null;
  const groups = useMemo(() => partSyllables(word), [word]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-label={word.english}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm max-h-[85vh] overflow-y-auto rounded-2xl border border-border bg-app-card-light px-5 pt-12 pb-6 flex flex-col items-center gap-2"
      >
        {canGoBack && (
          <button
            type="button"
            onClick={onBack}
            className="absolute top-3 left-3 h-8 px-3 rounded-full bg-app-surface text-txt-secondary text-sm font-semibold"
          >
            ‹ Back
          </button>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full bg-app-surface text-txt-secondary"
        >
          ✕
        </button>

        <BreakdownHeadword word={word} className="text-5xl" />
        {(word.pronunciation ?? word.romanization) && (
          <div className="text-txt-secondary text-lg">{word.pronunciation ?? word.romanization}</div>
        )}
        {word.english ? (
          <div className="text-txt-primary text-2xl font-bold text-center">{word.english}</div>
        ) : (
          <div className="text-txt-tertiary text-sm text-center">Not in your word list yet. Tap play to hear it.</div>
        )}
        <AudioButton text={word.thai} />
        {category && (
          <span className="mt-1 px-3 py-1 rounded-lg bg-accent/15 text-accent text-sm font-semibold">
            {category.icon} {category.name}
          </span>
        )}

        {parts && (
          <div className="w-full flex flex-col gap-2 mt-4 pt-4 border-t border-border">
            <div className="text-txt-primary text-lg font-bold">Made of</div>
            <PartList parts={parts} groups={groups} onOpen={(part, i) => onOpen(part, i, groups)} />
          </div>
        )}
        {word.pronunciation && <ToneExplanation word={word} className="mt-3" />}
      </div>
    </div>
  );
}
