import { useMemo } from 'react';
import type { Word } from '../../types/word';
import { explainTones } from '../../lib/tone';
import { partSyllables } from '../../lib/word-parts';
import { useToneSiblingLookup, type ToneSibling } from '../../lib/tone-siblings';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { AudioButton } from './AudioButton';
import { ToneChip } from './ToneExplanation';
import { ToneColoredThai } from './ThaiWord';
import { PosTag } from './PosTag';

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
    if (own.length) return [{ piece: null, siblings: own }];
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
export function ToneSiblingsSection({ word, className = '' }: { word: Word; className?: string }) {
  const sets = useSiblingSets(word);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  if (!sets.length) return null;
  const thaiFont = singleThaiFontClass(fontStyle);
  return (
    <div className={`w-full flex flex-col gap-3 ${className}`}>
      <div className="text-txt-primary text-base font-semibold">Same sound, other tones</div>
      {sets.map((set) => (
        <div key={set.piece?.thai ?? 'word'} className="flex flex-col">
          {set.piece && (
            <div className="text-txt-secondary text-[15px]">
              <span className={`${thaiFont} text-lg font-medium text-txt-primary`}>{set.piece.thai}</span> · {set.piece.pronunciation}
            </div>
          )}
          {set.siblings.map((s) => (
            <SiblingRow key={s.thai} sibling={s} thaiFont={thaiFont} selfLabel={set.piece ? 'this part' : 'this word'} />
          ))}
        </div>
      ))}
    </div>
  );
}

function SiblingRow({ sibling, thaiFont, selfLabel }: { sibling: ToneSibling; thaiFont: string; selfLabel: string }) {
  const toneColors = useSettingsStore((s) => s.settings.toneColors);
  return (
    <div className="flex items-center gap-3 py-2.5 border-t border-border first:border-t-0">
      <div className={`${thaiFont} text-[27px] leading-10 font-medium w-20 shrink-0`}>
        <ToneColoredThai text={sibling.thai} pronunciation={sibling.pronunciation} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-x-2 gap-y-1 flex-wrap">
          <span>{sibling.pronunciation}</span>
          {sibling.tone && <ToneChip tone={sibling.tone} line={toneColors} />}
        </div>
        <div className="mt-0.5 flex gap-3 text-txt-secondary text-[15px] leading-5">
          {sibling.english && (
            <span className="min-w-0 truncate">
              <PosTag thai={sibling.thai} english={sibling.english} className="text-[0.85em] mr-1" />
              {sibling.english}
            </span>
          )}
          {sibling.isSelf && <span className="shrink-0 text-txt-primary text-sm font-medium">{selfLabel}</span>}
        </div>
      </div>
      <AudioButton text={sibling.thai} />
    </div>
  );
}
