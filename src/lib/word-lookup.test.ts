import { describe, expect, it } from 'vitest';
import { OTHER_MEANINGS, SENTENCE_WORDS } from '../data/sentence-words';
import { examplesOf, withExampleSentence } from '../data/example-sentences';
import { REPLIES } from '../data/replies';
import { STARTER_WORDS } from '../data/starter-words';
import { buildToneDictionary, sentencePieces } from './sentence-tones';
import { buildWordLookup, examplePieces, sentenceSounds, tappablePieces } from './word-lookup';

const dict = buildToneDictionary(STARTER_WORDS);
const lookup = buildWordLookup(STARTER_WORDS);
const breaker = new Intl.Segmenter('th', { granularity: 'word' });
const split = (text: string) => sentencePieces([...breaker.segment(text)].map((s) => s.segment), dict);
const tap = (text: string, english?: string) => tappablePieces(split(text), lookup, english);
/** The meaning a tap on `thai` opens in a sentence. */
const meaningOf = (thai: string, text: string, english: string) => tap(text, english).find((p) => p.thai === thai)?.word?.english;

describe('tappablePieces', () => {
  it('opens the card of the deck word, or one with the meaning of a word outside the deck', () => {
    const [go, walk, together, q] = tap('ไปเดินกันไหม');
    expect([go, walk, together, q].map((p) => p.thai)).toEqual(['ไป', 'เดิน', 'กัน', 'ไหม']);
    expect(go.word).toBe(STARTER_WORDS.find((w) => w.thai === 'ไป'));
    expect(tap('เกิน')[0].word).toMatchObject({ id: 'block:เกิน', pronunciation: 'kəən', english: 'over, more than' });
  });

  it('opens the first of several cards with the same spelling', () => {
    expect(STARTER_WORDS.filter((w) => w.thai === 'ลูก').length).toBeGreaterThan(1);
    expect(tap('ลูก')[0].word).toBe(STARTER_WORDS.find((w) => w.thai === 'ลูก'));
  });

  it('opens the meaning a word has in the sentence', () => {
    expect(meaningOf('หนัง', 'เราไปดูหนังกัน', "Let's go and see a movie.")).toBe('movie');
    expect(meaningOf('หนัง', 'กระเป๋าหนังแพง', 'Leather bags are expensive.')).toBe('leather');
    expect(meaningOf('หนู', 'หนูหิวแล้ว', "I'm hungry.")).toMatch(/^I \/ you/);
    expect(meaningOf('ก่อน', 'รอก่อนนะ', 'Stay here for now, until I call you.')).toBe('first, for now');
    expect(meaningOf('ก่อน', 'กลับก่อนมืด', 'Come home before dark.')).toBe('before');
    expect(meaningOf('คืน', 'คืนก่อนฝนตก', 'It rained the other night.')).toBe('night');
    // The deck has a card of its own for this one.
    expect(tap('รถคันนี้แพง', 'This car is expensive.')[1].word?.id).toBe('clf-khan');
  });

  it('has a pronunciation and a meaning that differs from the first card for each of them', () => {
    for (const [thai, [, pronunciation, english]] of Object.entries(OTHER_MEANINGS)) {
      const first = lookup(thai);
      expect(first.english, thai).not.toBe(english);
      // สระ is said differently when it's a pool.
      if (thai !== 'สระ') expect(pronunciation, thai).toBe(first.pronunciation);
    }
  });

  it('takes ๆ as part of the word before it, unless the two have a card of their own', () => {
    expect(tap('เด็กๆ')).toMatchObject([{ thai: 'เด็ก', repeated: true, word: { thai: 'เด็ก' } }]);
    expect(tap('จริงๆ')).toMatchObject([{ thai: 'จริงๆ', word: { id: 'dir-really' } }]);
  });

  it('leaves spaces and words nobody knows plain', () => {
    const few = tappablePieces([{ thai: 'ตระหนก' }, { thai: ' ' }, { thai: 'ๆ' }], lookup);
    expect(few).toEqual([{ thai: 'ตระหนก' }, { thai: ' ' }, { thai: 'ๆ' }]);
  });

  it('has a meaning for every word whose tones it colors', () => {
    expect([...dict.keys()].filter((thai) => !lookup(thai).english)).toEqual([]);
    expect(SENTENCE_WORDS.filter(([, , english]) => !english.trim())).toEqual([]);
  });
});

describe('examplePieces', () => {
  const example = (thai: string, headword: string, english = '') => {
    const word = STARTER_WORDS.find((w) => w.thai === headword)!;
    return examplePieces({ thai, english }, word, split, lookup).map((p) => (p.word === word ? `[${p.thai}${p.repeated ? 'ๆ' : ''}]` : p.thai));
  };

  it('marks the word where it stands alone, not where its letters turn up in another', () => {
    expect(example('เธอมีตาสีน้ำตาล', 'ตา')).toEqual(['เธอ', 'มี', '[ตา]', 'สี', 'น้ำตาล']);
    expect(example('เด็กๆเล่น', 'เด็ก')).toEqual(['[เด็กๆ]', 'เล่น']);
  });

  it('marks it inside a longer word when it never stands alone', () => {
    expect(example('ใบไม้ร่วง', 'ใบ')).toEqual(['[ใบ]', 'ไม้', 'ร่วง']);
  });
});

describe('sentenceSounds', () => {
  const said = (text: string) => sentenceSounds(tap(text))?.map((s) => s.pronunciation).join(' ');

  it('gives the tone marks, says a ๆ word twice and skips spaces', () => {
    expect(said('เด็กอาเจียนหลังกินข้าว')).toBe('dèk aa ciian lǎŋ kin khâau');
    expect(said('ตอนเด็กๆ ไปบ่อยๆ')).toBe('tɔɔn dèk dèk pai bɔ̀ɔy bɔ̀ɔy');
    expect(sentenceSounds([{ thai: 'ไป', pronunciation: 'pai' }, { thai: 'ตระหนก' }])).toBeNull();
  });

  it('knows every example and reply, and repeats as much for a ๆ as they do', () => {
    const letters = (text: string) => text.normalize('NFD').replace(/\p{M}|[^\p{L}]/gu, '').replace(/y/g, 'i').replace(/w/g, 'u').replace(/(.)\1+/g, '$1');
    const sentences = [
      ...STARTER_WORDS.flatMap((w) => examplesOf(withExampleSentence(w)).map((e) => ({ ...e, pieces: examplePieces(e, w, split, lookup) }))),
      ...REPLIES.flatMap((r) => [r.line, r.answer]).map((e) => ({ ...e, pieces: tap(e.thai, e.english) })),
    ];
    const wrong = sentences.filter(({ thai, romanization, pieces }) => {
      const sounds = sentenceSounds(pieces);
      return !sounds || (thai.includes('ๆ') && letters(sounds.map((s) => s.pronunciation).join('')) !== letters(romanization));
    });
    expect(wrong.map((s) => s.thai)).toEqual([]);
  });
});
