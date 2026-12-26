import { OTHER_WORDS } from '../data/added-word-facts';
import { STORY_MEANINGS } from '../data/readings';
import { OTHER_MEANINGS } from '../data/sentence-words';

/** Similar words and opposites spelled like a deck or glossary word but meaning something else, as `thai|english`. */
export const OTHER_RELATED: ReadonlySet<string> = new Set([
  'คู่|pair', 'ชม|to view / watch (polite)', 'ตัว|body / self', 'สระ|to wash (hair)', 'ใหม่|anew / over again',
  'เป็น|to know how to', 'หนู|you / I (for a child)', 'หนู|I / me (girl or young woman)', 'เม็ด|pill / grain',
  'แผ่น|sheet / flat piece', 'แห่ง|of (formal)', 'บาง|thin (not thick)', 'หน้า|season (spoken)',
  'โท|two (in phone numbers)', 'ย่อ|shortened', 'มัว|dim / blurry', 'เปล่า|no / not at all',
]);

/** Whether this is another word than the usual one with its spelling, so it never stands in for that one. */
export function isOtherWord(thai: string, english: string): boolean {
  const key = `${thai}|${english}`;
  return OTHER_WORDS.has(key) || OTHER_RELATED.has(key) || STORY_MEANINGS.has(key) || OTHER_MEANINGS[thai]?.[2] === english;
}

const senses = (english: string) =>
  english
    .toLowerCase()
    .replace(/\([^)]*\)/g, '')
    .split(/[/,;]/)
    .map((sense) => sense.trim().replace(/^(to be|to|an?|the|be) /, ''))
    .filter(Boolean);

/** Whether two meanings share one of their senses: "to slice" and "to slice / chop". */
export function shareMeaning(a: string, b: string): boolean {
  const known = new Set(senses(a));
  return senses(b).some((sense) => known.has(sense));
}
