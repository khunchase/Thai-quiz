import type { Word } from '../types/word';

/** Words made up on the spot for a sentence block or a part (not in any deck) have no progress to track. */
export function isTrackable(word: Word): boolean {
  return !/^(part|block):/.test(word.id);
}

/** Glossary entries that are no words to practise: names, and pieces that only live in longer words, like ยิน in ได้ยิน. */
const NOT_ON_ITS_OWN = /[ก-๙]|\([^)]*name\b[^)]*\)|^turns |^\([^)]*\)($| \/)|^David$/;
const NOT_ON_THEIR_OWN: ReadonlySet<string> = new Set(['เอ็ด', 'ยี่', 'ผู้', 'ชาว', 'สุนทรภู่']);

/** Whether a swipe can record the word: it's in the deck, or it's a word of its own that can be added. */
export function isSwipeable(word: Word): boolean {
  if (isTrackable(word)) return true;
  return word.id.startsWith('block:') && word.english !== '' && !NOT_ON_THEIR_OWN.has(word.thai) && !NOT_ON_ITS_OWN.test(word.english.replace(/\(often [^)]*\)/, ''));
}
