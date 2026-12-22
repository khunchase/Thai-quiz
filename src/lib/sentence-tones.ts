import { TONE_SET_EXTRAS } from '../data/tone-sets';
import { SENTENCE_WORDS } from '../data/sentence-words';
import { BLOCK_GLOSSARY } from '../data/word-order';
import type { Word } from '../types/word';

/** A run of a sentence: a word we know the pronunciation of, or plain text. */
export interface SentencePiece {
  thai: string;
  pronunciation?: string;
}

/** Every word whose tones we know, without spaces, with its tone-marked pronunciation. */
export function buildToneDictionary(words: Pick<Word, 'thai' | 'pronunciation'>[]): Map<string, string> {
  const map = new Map<string, string>();
  const add = (thai: string, pronunciation?: string) => {
    const key = thai.replace(/\s+/g, '').normalize('NFC');
    if (pronunciation && key && !map.has(key)) map.set(key, pronunciation);
  };
  words.forEach((w) => add(w.thai, w.pronunciation));
  Object.entries(BLOCK_GLOSSARY).forEach(([thai, g]) => add(thai, g.pronunciation));
  TONE_SET_EXTRAS.forEach((w) => add(w.thai, w.pronunciation));
  SENTENCE_WORDS.forEach(([thai, pronunciation]) => add(thai, pronunciation));
  return map;
}

/** How many of the word breaker's chunks one known word may run over: ภู + เก็ต is 2, การกลับมาเฟื่องฟู 5. */
const MAX_CHUNKS = 6;

/** The fewest known words that spell the text exactly, or null. ๆ (say it again) may follow any of them. */
function spellOut(text: string, dict: Map<string, string>): SentencePiece[] | null {
  const best: (SentencePiece[] | null)[] = [[]];
  for (let end = 1; end <= text.length; end++) {
    best[end] = null;
    for (let start = 0; start < end; start++) {
      const before = best[start];
      if (!before || (best[end] && before.length + 1 >= best[end]!.length)) continue;
      const thai = text.slice(start, end);
      const pronunciation = dict.get(thai);
      if (pronunciation) best[end] = [...before, { thai, pronunciation }];
      else if (thai === 'ๆ' && start > 0) best[end] = [...before, { thai }];
    }
  }
  return best[text.length];
}

/**
 * Splits a sentence, already cut into words by the browser, into the words whose tones we know and plain text.
 * A chunk is only taken apart when known words spell all of it. Short words turn up by chance inside longer ones
 * (ก็ in เก็ต, ทา in ทาง), so a part with letters left over is no reason to color it.
 */
export function sentencePieces(chunks: string[], dict: Map<string, string>): SentencePiece[] {
  const out: SentencePiece[] = [];
  for (let i = 0; i < chunks.length; ) {
    let count = Math.min(MAX_CHUNKS, chunks.length - i);
    while (count > 0 && !dict.has(chunks.slice(i, i + count).join(''))) count--;
    if (count > 0) {
      const thai = chunks.slice(i, i + count).join('');
      out.push({ thai, pronunciation: dict.get(thai) });
      i += count;
    } else {
      out.push(...(spellOut(chunks[i], dict) ?? [{ thai: chunks[i] }]));
      i += 1;
    }
  }
  return out;
}
