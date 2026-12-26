import { expect, it } from 'vitest';
import { RELATED_WORDS } from '../data/related-words';
import { STARTER_WORDS } from '../data/starter-words';
import type { Word } from '../types/word';
import { relatedCard } from './related-words';
import { buildToneDictionary } from './sentence-tones';
import { isSwipeable, isTrackable } from './trackable-word';
import { buildWordLookup } from './word-lookup';
import { isOtherWord, OTHER_RELATED } from './word-senses';

const rows = Object.values(RELATED_WORDS).flatMap((r) => [...(r.similar ?? []), ...(r.opposite ?? [])]);

it('offers real words to swipe, but no names or pieces of words', () => {
  const lookup = buildWordLookup(STARTER_WORDS);
  const swipes = (thai: string) => isSwipeable(lookup(thai));
  expect(['นิยาย', 'เชย', 'เฉย', 'รุ้ง', 'แม่ครัว'].filter((w) => lookup(w).english && !swipes(w))).toEqual([]);
  expect(['สมชาย', 'มาลี', 'แนน', 'เดวิด', 'ความ', 'การ', 'ไร', 'พรุ่ง', 'ยิน', 'อาร์', 'องค์', 'ผู้', 'ชาว'].filter(swipes)).toEqual([]);
  const card = (thai: string) => relatedCard(rows.find((row) => row[0] === thai)!, STARTER_WORDS);
  expect(['ชื่อเล่น', 'ตั้งชื่อ', 'เอ็ด', 'ยี่'].filter((thai) => isSwipeable(card(thai)))).toEqual(['ชื่อเล่น', 'ตั้งชื่อ']);
});

it('never offers to add a related word the deck already has', () => {
  const deck = new Set(STARTER_WORDS.map((w) => w.thai));
  const twice = rows.filter((row) => deck.has(row[0]) && !isTrackable(relatedCard(row, STARTER_WORDS)) && !isOtherWord(row[0], row[2]));
  expect(twice).toEqual([]);
  const senses = new Set(rows.map(([thai, , english]) => `${thai}|${english}`));
  expect([...OTHER_RELATED].filter((sense) => !senses.has(sense))).toEqual([]);
});

it("an added word doesn't change other sentences", () => {
  const own = (thai: string, pronunciation: string, english: string): Word => ({ id: thai, custom: true, thai, romanization: '', pronunciation, english, categoryId: 'my-words' });
  const words = [...STARTER_WORDS, own('โท', 'thoo', 'two (in phone numbers)'), own('มานะ', 'maa ná', 'perseverance')];
  expect(buildWordLookup(words)('โท').english).toContain('second');
  const fasten = own('รัด', 'rát', 'to fasten');
  expect(relatedCard(['รัด', 'rát', 'to squeeze / be tight on'], [...words, fasten]).id).toBe('block:รัด');
  expect(relatedCard(['รัด', 'rát', 'to fasten / tie'], [...words, fasten])).toBe(fasten);
  expect(buildToneDictionary(words)).toEqual(buildToneDictionary(STARTER_WORDS));
});
