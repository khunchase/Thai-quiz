import { describe, expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { firstTryOf } from './grammar-points';
import { baseId } from './practice-round';
import { sayId, typingQuizWords, typingStates, wordsToType } from './quiz-generator';
import { buildToneDictionary, sentencePieces } from './sentence-tones';
import { heardThai, isSaidRight } from './spoken';
import { createInitialReviewState, isFullyLearned } from './srs';
import { typeableIds } from './word-questions';
import { buildWordLookup, tappablePieces } from './word-lookup';

const dict = buildToneDictionary(STARTER_WORDS);
const lookup = buildWordLookup(STARTER_WORDS);
const breaker = new Intl.Segmenter('th', { granularity: 'word' });
const split = (text: string) => tappablePieces(sentencePieces([...breaker.segment(text)].map((s) => s.segment), dict), lookup);
const wordOf = (thai: string) => STARTER_WORDS.find((w) => w.thai === thai)!;
const right = (heard: string, thai: string) => isSaidRight(heard, wordOf(thai), split);

describe('isSaidRight', () => {
  it('takes the word, however dictation writes it', () => {
    for (const heard of ['ปู', ' ปู ', 'ปู.', 'ปูปู', 'ปู ปู', 'ปูๆ', 'ปูครับ', 'ปูค่ะ']) expect(right(heard, 'ปู'), heard).toBe(true);
    expect(right('ไม่เป็นไรค่ะ', 'ไม่เป็นไรครับ')).toBe(true);
    expect(right('ช้า ช้า', 'ช้าๆ')).toBe(true);
  });

  it('takes a word that sounds the same, but not one with another tone, vowel or more to it', () => {
    expect(right('หญ้า', 'ย่า')).toBe(true);
    expect(right('ไหม้', 'ไม่')).toBe(true);
    for (const [heard, thai] of [['ปูน', 'ปู'], ['ม้า', 'หมา'], ['ข้าวผัด', 'ข้าว'], ['', 'ปู'], ['ครับ', 'ปู']]) expect(right(heard, thai), heard).toBe(false);
  });

  it('reads digits as number words', () => {
    expect([right('10', 'สิบ'), right('12', 'สิบสอง'), right('100', 'หนึ่งร้อย'), right('1,000', 'พัน')]).toEqual([true, true, true, true]);
    expect(right('11', 'สิบสอง')).toBe(false);
  });

  it('takes every word that can be asked, and tells letters of another language apart', () => {
    const typeable = typeableIds(STARTER_WORDS);
    expect(STARTER_WORDS.filter((w) => typeable.has(w.id) && !isSaidRight(w.thai, w, split)).map((w) => w.thai)).toEqual([]);
    expect(['handbag', '', '...', 'กระเป๋า', '10'].map(heardThai)).toEqual([false, false, false, true, true]);
  });
});

describe('scores of spoken answers', () => {
  const NOW = Date.UTC(2026, 11, 24);
  const DAY = 86_400_000;
  const id = STARTER_WORDS.find((w) => typeableIds(STARTER_WORDS).has(w.id))!.id;
  const typeId = `type:${id}`;
  const state = (key: string, days: number, daysAgo: number, repetitions = 3) => ({
    ...createInitialReviewState(key, NOW),
    intervalDays: days,
    repetitions,
    lastReviewedAt: NOW - daysAgo * DAY,
    dueAt: NOW + (days - daysAgo) * DAY,
  });

  it('are saved apart from typing, and belong to the same word', () => {
    expect(sayId(typeId)).toBe(`say:${id}`);
    expect(baseId(sayId(typeId))).toBe(id);
    const question = { id: 'q', type: 'typed' as const, direction: 'en-th' as const, word: typingQuizWords([wordOf('ปู')])[0] };
    expect(firstTryOf(question, 'ปูน', true)).toEqual({ type: 'said', answer: 'ปูน' });
    expect(firstTryOf(question, 'ปูน').type).toBe('typed');
  });

  it('decide when the word is asked again if they are the latest', () => {
    const typed = state(typeId, 3, 5);
    const said = state(sayId(typeId), 4, 1);
    expect(typingStates({ [typeId]: typed, [sayId(typeId)]: said }, NOW)[typeId]).toBe(said);
    expect(typingStates({ [typeId]: { ...typed, lastReviewedAt: NOW }, [sayId(typeId)]: said }, NOW)[typeId].lastReviewedAt).toBe(NOW);
    expect(typingStates({ [typeId]: typed }, NOW)).toEqual({ [typeId]: typed });
  });

  it('never take a word out of typing for good', () => {
    const known = state(id, 60, 1, 8);
    const said = state(sayId(typeId), 365, 0, 20);
    expect(isFullyLearned(said, NOW)).toBe(true);
    const states = { [id]: known, [sayId(typeId)]: said };
    expect(typingStates(states, NOW)[typeId]).toBeUndefined();
    expect(wordsToType(STARTER_WORDS, states, NOW).map((w) => w.id)).toEqual([typeId]);
  });
});
