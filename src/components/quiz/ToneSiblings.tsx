import { useMemo } from 'react';
import type { Word } from '../../types/word';
import { explainTones } from '../../lib/tone';
import { partSyllables } from '../../lib/word-parts';
import { useToneSiblingLookup, type ToneSibling } from '../../lib/tone-siblings';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { AudioButton } from './AudioButton';
import { ToneChip } from './ToneExplanation';
import { SentenceWord, ToneColoredThai } from './ThaiWord';
import { TonedRomanization } from './TonedRomanization';
import { relatedCard } from '../../lib/related-words';
import { useAllWords } from '../../stores/deck-store';
import { SectionRow, WordSection } from './WordSection';

interface SiblingSet {
  /** The part or syllable these are for; null when it's the whole word. */
  piece: { thai: string; pronunciation: string } | null;
  siblings: ToneSibling[];
}

/** The tone sets to show for a word: its own, or else one for each part (or syllable) that has one. */
function useSiblingSets(word: Word): SiblingSet[] {
  const lookup = useToneSiblingLookup();
  return useMemo(() => {
    const own = lookup(word.thai, word.pronunciation);
    // The spelling can have another meaning in the deck; the card's own row keeps the card's.
    if (own.length) return [{ piece: null, siblings: own.map((s) => (s.isSelf ? { ...s, english: word.english } : s)) }];
    if (!word.pronunciation) return [];
    // The word's parts, or else its syllables.
    const groups = partSyllables(word);
    const pieces = groups
      ? groups.map((g) => ({ thai: g.map((s) => s.thai).join(''), pronunciation: g.map((s) => s.pronunciation).join(' ') }))
      : (explainTones(word.thai, word.pronunciation) ?? []).map((s) => ({ thai: s.thai, pronunciation: s.pronunciation }));
    if (pieces.length < 2) return [];
    const seen = new Set<string>();
    return pieces.flatMap((piece) => {
      if (seen.has(piece.thai)) return [];
      seen.add(piece.thai);
      const siblings = lookup(piece.thai, piece.pronunciation);
      return siblings.length ? [{ piece, siblings }] : [];
    });
  }, [lookup, word]);
}

/**
 * "Same sound, other tones": words that sound like this one (or like its
 * parts) apart from the tone, to hear and learn side by side.
 */
export function ToneSiblingsSection({ word, onOpen }: { word: Word; onOpen: (word: Word) => void }) {
  const words = useAllWords();
  const sets = useSiblingSets(word);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  if (!sets.length) return null;
  return (
    <WordSection title="Same sound, other tones">
      {sets.flatMap(({ piece, siblings }) => [
        // Which part the rows under it are for.
        piece && (
          <li key={piece.thai} className="px-3 py-1.5 bg-app-bg text-txt-secondary">
            <span className={`${singleThaiFontClass(fontStyle)} text-lg font-medium text-txt-primary`}>{piece.thai}</span> · {piece.pronunciation}
          </li>
        ),
        ...siblings.map((s) => (
          <SiblingRow key={`${piece?.thai} ${s.thai}`} sibling={s} selfLabel={piece ? 'this part' : 'this word'}
            // The word itself is the card it's on, and a syllable with no meaning has no card.
            onOpen={(!piece && s.isSelf) || !s.english ? undefined : () => onOpen(relatedCard([s.thai, s.pronunciation, s.english], words))}
          />
        )),
      ])}
    </WordSection>
  );
}

function SiblingRow({ sibling, selfLabel, onOpen }: { sibling: ToneSibling; selfLabel: string; onOpen?: () => void }) {
  const toneColors = useSettingsStore((s) => s.settings.toneColors);
  const colored = <ToneColoredThai text={sibling.thai} pronunciation={sibling.pronunciation} />;
  return (
    <SectionRow
      thai={sibling.thai}
      colored={onOpen ? <SentenceWord onOpen={onOpen}>{colored}</SentenceWord> : colored}
      english={sibling.english}
      sound={
        <>
          <TonedRomanization size="sm" text={sibling.thai} pronunciation={sibling.pronunciation} />
          {sibling.tone && <ToneChip tone={sibling.tone} line={toneColors} />}
        </>
      }
      note={sibling.isSelf && <span className="font-medium text-txt-primary">{selfLabel}</span>}
      control={<AudioButton text={sibling.thai} />}
    />
  );
}
