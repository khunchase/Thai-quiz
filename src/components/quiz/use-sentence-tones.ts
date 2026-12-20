import { useCallback, useMemo } from 'react';
import { useAllWords } from '../../stores/deck-store';
import { BLOCK_GLOSSARY } from '../../data/word-order';
import { TONE_SET_EXTRAS } from '../../data/tone-sets';

/** A run of a sentence: a word we know the pronunciation of, or plain text. */
export interface SentencePiece {
  thai: string;
  pronunciation?: string;
}

/** Longest dictionary entry we try to match, in characters. */
const MAX_WORD = 14;

/**
 * Splits a Thai sentence (written without spaces) into the words it knows,
 * each with its tone-marked pronunciation, so they can be tone colored.
 * Uses the browser's Thai word breaker where there is one, then the longest
 * known word at each point; anything unknown stays plain.
 */
export function useSentenceTones(): (text: string) => SentencePiece[] {
  const words = useAllWords();
  const dict = useMemo(() => {
    const map = new Map<string, string>();
    const add = (thai: string, pronunciation?: string) => {
      const key = thai.replace(/\s+/g, '').normalize('NFC');
      if (pronunciation && key && !map.has(key)) map.set(key, pronunciation);
    };
    words.forEach((w) => add(w.thai, w.pronunciation));
    Object.entries(BLOCK_GLOSSARY).forEach(([thai, g]) => add(thai, g.pronunciation));
    TONE_SET_EXTRAS.forEach((w) => add(w.thai, w.pronunciation));
    return map;
  }, [words]);

  const segmenter = useMemo(() => {
    try {
      return typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('th', { granularity: 'word' }) : null;
    } catch {
      return null;
    }
  }, []);

  /** Longest known words from left to right; unknown characters gather into plain runs. */
  const greedy = useCallback(
    (text: string): SentencePiece[] => {
      const out: SentencePiece[] = [];
      let i = 0;
      while (i < text.length) {
        let hit: SentencePiece | null = null;
        for (let len = Math.min(MAX_WORD, text.length - i); len >= 1; len--) {
          const sub = text.slice(i, i + len);
          const p = dict.get(sub);
          if (p) {
            hit = { thai: sub, pronunciation: p };
            break;
          }
        }
        if (hit) {
          out.push(hit);
          i += hit.thai.length;
        } else {
          const last = out[out.length - 1];
          if (last && !last.pronunciation) last.thai += text[i];
          else out.push({ thai: text[i] });
          i += 1;
        }
      }
      return out;
    },
    [dict]
  );

  return useCallback(
    (text: string) => {
      const clean = text.normalize('NFC');
      const chunks = segmenter ? [...segmenter.segment(clean)].map((s) => s.segment) : [clean];
      return chunks.flatMap((chunk) => {
        const p = dict.get(chunk.replace(/\s+/g, ''));
        return p ? [{ thai: chunk, pronunciation: p }] : greedy(chunk);
      });
    },
    [dict, greedy, segmenter]
  );
}
