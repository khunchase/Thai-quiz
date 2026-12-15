import { useMemo } from 'react';
import type { Word } from '../types/word';
import type { Tone } from './tone';
import { useAllWords } from '../stores/deck-store';
import { TONE_SET_EXTRAS } from '../data/tone-sets';

/** A word in the same tone set: same sounds, different tone. */
export interface ToneSibling {
  thai: string;
  pronunciation: string;
  english: string;
  /** The tone, for one-syllable words (longer words just show their pronunciation). */
  tone: Tone | null;
  /** The word the card is about. */
  isSelf: boolean;
}

const TONE_MARKS: Record<string, Tone> = { '̀': 'low', '̂': 'falling', '́': 'high', '̌': 'rising' };
const TONE_ORDER: Tone[] = ['mid', 'low', 'falling', 'high', 'rising'];

/** The pronunciation without its tone marks: words with the same sound key differ only in tone. */
export function soundKey(pronunciation: string): string {
  return pronunciation
    .normalize('NFD')
    .replace(/[̀́̂̌]/g, '')
    .normalize('NFC')
    .toLowerCase()
    .trim();
}

function toneOf(pronunciation: string): Tone | null {
  if (/[\s-]/.test(pronunciation.trim())) return null;
  const mark = pronunciation.normalize('NFD').match(/[̀́̂̌]/);
  return mark ? TONE_MARKS[mark[0]] : 'mid';
}

const isNumeral = (thai: string) => /[๐-๙0-9]/.test(thai);

/**
 * Words that sound like `word` apart from the tone (from the deck, plus a few
 * common words that complete well-known sets), the word itself included,
 * ordered mid, low, falling, high, rising. Empty when there are none.
 */
export function useToneSiblings(word: Word): ToneSibling[] {
  const words = useAllWords();
  const groups = useMemo(() => {
    const map = new Map<string, { thai: string; pronunciation: string; english: string }[]>();
    const add = (w: { thai: string; pronunciation?: string; english: string }) => {
      if (!w.pronunciation || !w.english || isNumeral(w.thai)) return;
      const key = soundKey(w.pronunciation);
      const list = map.get(key) ?? [];
      // One entry per spelling (the first meaning given).
      if (!list.some((x) => x.thai === w.thai)) list.push({ thai: w.thai, pronunciation: w.pronunciation, english: w.english });
      map.set(key, list);
    };
    words.forEach(add);
    TONE_SET_EXTRAS.forEach(add);
    return map;
  }, [words]);

  return useMemo(() => {
    if (!word.pronunciation) return [];
    const list = groups.get(soundKey(word.pronunciation)) ?? [];
    // Only worth showing when the set really has more than one tone.
    if (new Set(list.map((x) => x.pronunciation)).size < 2 || !list.some((x) => x.thai === word.thai)) return [];
    const rank = (p: string) => {
      const t = toneOf(p);
      return t ? TONE_ORDER.indexOf(t) : 5;
    };
    return list
      .map((x) => ({ ...x, tone: toneOf(x.pronunciation), isSelf: x.thai === word.thai }))
      .sort((a, b) => rank(a.pronunciation) - rank(b.pronunciation));
  }, [groups, word.pronunciation, word.thai]);
}
