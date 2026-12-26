import { TONE_SET_EXTRAS } from '../data/tone-sets';
import { SENTENCE_SPLITS, SENTENCE_WORDS } from '../data/sentence-words';
import { BLOCK_GLOSSARY } from '../data/word-order';
import type { Word } from '../types/word';

/** A run of a sentence: a word we know the pronunciation of, or plain text. */
export interface SentencePiece {
  thai: string;
  pronunciation?: string;
}

/** Every word whose tones we know, without spaces, with its tone-marked pronunciation. */
export function buildToneDictionary(words: Pick<Word, 'thai' | 'pronunciation' | 'custom'>[]): Map<string, string> {
  const map = new Map<string, string>();
  const add = (thai: string, pronunciation?: string) => {
    const key = thai.replace(/\s+/g, '').normalize('NFC');
    if (pronunciation && key && !map.has(key)) map.set(key, pronunciation);
  };
  // Not the learner's own words: they'd change where sentences are cut.
  words.forEach((w) => !w.custom && add(w.thai, w.pronunciation));
  Object.entries(BLOCK_GLOSSARY).forEach(([thai, g]) => add(thai, g.pronunciation));
  TONE_SET_EXTRAS.forEach((w) => add(w.thai, w.pronunciation));
  SENTENCE_WORDS.forEach(([thai, pronunciation]) => add(thai, pronunciation));
  return map;
}

/** How many of the word breaker's parts one known word may run over: ภู + เก็ต is 2, การกลับมาเฟื่องฟู 5. */
const MAX_PARTS = 8;

/** The fewest known words that spell the text exactly, or null. ๆ (say it again) may follow any of them. */
function spellOut(text: string, dict: Map<string, string>): string[] | null {
  const best: (string[] | null)[] = [[]];
  for (let end = 1; end <= text.length; end++) {
    best[end] = null;
    for (let start = 0; start < end; start++) {
      const before = best[start];
      if (!before || (best[end] && before.length + 1 >= best[end]!.length)) continue;
      const thai = text.slice(start, end);
      if (dict.has(thai) || (thai === 'ๆ' && start > 0)) best[end] = [...before, thai];
    }
  }
  return best[text.length];
}

/** Phrases the rule below would split wrongly, with the words in them. */
const SPLITS = new Map(SENTENCE_SPLITS.map((phrase) => [phrase.replaceAll(' ', ''), phrase.split(' ')]));

/**
 * Splits a sentence, already cut into words by the browser, into the words whose tones we know and plain text: as few as
 * possible and, when two ways have as few, the one whose last word is longer (ทุก + วันเกิด, not ทุกวัน + เกิด).
 * A chunk is only taken apart when known words spell all of it (its words may then join the next: นอนโรง + พยาบาล). Short
 * words turn up by chance inside longer ones (ก็ in เก็ต, ทา in ทาง), so a part with letters left over is no reason to
 * color it.
 */
export function sentencePieces(chunks: string[], dict: Map<string, string>): SentencePiece[] {
  const parts = chunks.flatMap((chunk) => (dict.has(chunk) ? [chunk] : (spellOut(chunk, dict) ?? [chunk])));
  const known = (thai: string): SentencePiece => ({ thai, pronunciation: dict.get(thai) });
  const best: { pieces: SentencePiece[]; cost: number }[] = [{ pieces: [], cost: 0 }];
  for (let end = 1; end <= parts.length; end++) {
    for (let start = Math.max(0, end - MAX_PARTS); start < end; start++) {
      const thai = parts.slice(start, end).join('');
      const phrase = SPLITS.get(thai);
      const last = phrase?.map(known) ?? (dict.has(thai) || end - start === 1 ? [known(thai)] : null);
      if (!last) continue;
      const cost = best[start].cost + (phrase ? 0 : last.length);
      if (!best[end] || cost < best[end].cost) best[end] = { pieces: [...best[start].pieces, ...last], cost };
    }
  }
  return best[parts.length].pieces;
}
