import type { Word } from '../types/word';
import { explainTones, type SyllableTone } from './tone';

export function partsSpellWord(word: Word): boolean {
  const strip = (s: string) => s.replace(/\s+/g, '').normalize('NFC');
  return !!word.breakdown && strip(word.breakdown.map((p) => p.thai).join('')) === strip(word.thai);
}

/**
 * The word's syllables (with their tones) grouped by breakdown part, or null
 * when the tones can't be worked out or the syllables don't line up with the parts.
 */
export function partSyllables(word: Word): SyllableTone[][] | null {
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
