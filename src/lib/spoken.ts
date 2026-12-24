import type { Word } from '../types/word';
import { normalizeThai } from './answer';
import { sentenceSounds, type TappablePiece } from './word-lookup';

/** Numbers come out of dictation as digits: 10 for สิบ. Deck words from 11 up have the digits as their English. */
const NUMBER_NAMES: Record<string, string> = { ten: '10', hundred: '100', thousand: '1000' };

/** Without punctuation and a closing ครับ, ค่ะ or คะ. */
const bare = (text: string) => normalizeThai(text.replace(/[\p{P}\p{S}]/gu, '')).replace(/^(.+?)(?:ครับผม|ครับ|ค่ะ|คะ)$/, '$1');

/** Whether dictation understood any Thai (or a number). With another language's keyboard open it writes that language. */
export function heardThai(heard: string): boolean {
  return /[\u0E01-\u0E5B\d]/.test(heard);
}

/**
 * Whether what dictation wrote is the word: spelled the same, or said the same (หญ้า for ย่า), once or twice.
 * `split` cuts a text into words with their pronunciations.
 */
export function isSaidRight(heard: string, word: Word, split: (text: string) => TappablePiece[]): boolean {
  const said = bare(heard);
  const right = bare(word.thai);
  if (!said) return false;
  if (/^\d+$/.test(said)) return said === (NUMBER_NAMES[word.english] ?? word.english);
  if ([right, right + right, `${right}ๆ`].includes(said)) return true;
  const sound = (text: string) => sentenceSounds(split(text))?.map((s) => s.pronunciation.normalize('NFC')).join(' ');
  const sounds = sound(said);
  // Its own card's pronunciation, less the ครับ that `bare` took off.
  const own = right === normalizeThai(word.thai) ? word.pronunciation?.normalize('NFC') : sound(right);
  return !!own && (sounds === own || sounds === `${own} ${own}`);
}
