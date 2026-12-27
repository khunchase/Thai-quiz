import { describe, expect, it } from 'vitest';
import { SENTENCE_SPLITS, SENTENCE_WORDS } from '../data/sentence-words';
import { STARTER_WORDS } from '../data/starter-words';
import { examplesOf, withExampleSentence } from '../data/example-sentences';
import { buildToneDictionary, sentencePieces } from './sentence-tones';
import { explainTones } from './tone';

const dict = buildToneDictionary(STARTER_WORDS);
const breaker = new Intl.Segmenter('th', { granularity: 'word' });
const split = (text: string) => sentencePieces([...breaker.segment(text.normalize('NFC'))].map((s) => s.segment), dict);
/** Letters only, so the sentences' toneless romanization can be compared with the words' own. */
const letters = (text: string) => text.normalize('NFD').replace(/\p{M}|[^\p{L}]/gu, '').replace(/y/g, 'i').replace(/w/g, 'u').replace(/(.)\1+/g, '$1');
/** Same word, but the sentence writes it another way (or, for สระ, means the pool rather than the vowel). */
const WRITTEN_DIFFERENTLY = new Set([
  ...['เนคไท', 'พลศึกษา', 'ถุงพลาสติก', 'เกษตรกร', 'เชฟ', 'สมมติฐาน', 'ดุลยภาพ', 'ความผิดปกติ', 'ผัดกะเพรา'],
  ...['สระ', 'เร็ว', 'พนักงานเสิร์ฟ', 'เสิร์ฟ'],
]);
/** Loanwords said with another tone than the spelling's, and Thai words the dictionary gives an irregular reading. */
const READ_IRREGULARLY = new Set([
  ...['ยุโรป', 'เมตร', 'เซนติเมตร', 'เต็นท์', 'แบงก์', 'เคาน์เตอร์', 'ออเดอร์', 'สลิป'],
  ...['สตาร์ต', 'เพจ', 'ยีราฟ', 'ทิชชู', 'การ์ด', 'ซิมการ์ด', 'กีตาร์', 'ทิป', 'ดอลลาร์', 'กราฟ', 'เทป', 'โซลาร์เซลล์'],
  ...['สมาชิก', 'สมาธิ', 'อยุธยา', 'แผนก', 'เสนอ', 'ข้อเสนอ', 'สำรวจ', 'ประสบความสำเร็จ', 'กระทรวง', 'รัฐมนตรี', 'โฆษณา'],
  ...['รถตำรวจ', 'ทราบ', 'เขย่า', 'บัณฑิต', 'สมาคม', 'สำเร็จ', 'ประโยชน์', 'ทรัพยากร', 'เสน่ห์', 'ก็ตาม', 'ต่างก็'], 'ซอส',
  ...['3เอ็ม', 'โคลด์ฮอท', 'คลาสสิค', 'พาสปอร์ต', 'บุฟเฟต์', 'ไซซ์', 'บรรพบุรุษ', 'ฟิตเนส', 'กิโลเมตร', 'เทคนิค'],
  ...['แบดมินตัน', 'โปสการ์ด', 'นายกเทศมนตรี', 'โฉนด', 'ชีส', 'คอร์ส', 'ทรง', 'ประมุข', 'รับทราบ', 'ก็แล้วกัน'],
]);

describe('sentencePieces', () => {
  it('reads Phuket as one word, not ก็ inside it', () => {
    expect(split('ทางหลวงสายนี้ไปถึงภูเก็ต').at(-1)).toEqual({ thai: 'ภูเก็ต', pronunciation: 'phuu kèt' });
    expect(sentencePieces(['ภู', 'เก็ต'], dict)).toEqual([{ thai: 'ภูเก็ต', pronunciation: 'phuu kèt' }]);
  });

  it('leaves a word it does not know plain, even with known words inside it', () => {
    const few = new Map([['ก็', 'kɔ̂ɔ'], ['นก', 'nók']]);
    expect(sentencePieces(['เก็ต', 'ตระหนก'], few)).toEqual([{ thai: 'เก็ต' }, { thai: 'ตระหนก' }]);
  });

  it('takes a chunk apart when known words spell all of it', () => {
    const few = new Map([['ไม่', 'mâi'], ['มี', 'mii'], ['เด็ก', 'dèk']]);
    expect(sentencePieces(['ไม่มี', 'เด็กๆ'], few).map((p) => p.pronunciation)).toEqual(['mâi', 'mii', 'dèk', undefined]);
  });

  it('joins the words that make the fewest, not the first that fit', () => {
    const words = (text: string) => split(text).map((p) => p.thai);
    expect(words('ทุกวันเกิด')).toEqual(['ทุก', 'วันเกิด']);
    expect(words('ซื้อของขวัญ')).toEqual(['ซื้อ', 'ของขวัญ']);
    // The word breaker puts นอนโรง in one piece.
    expect(words('ต้องนอนโรงพยาบาล')).toEqual(['ต้อง', 'นอน', 'โรงพยาบาล']);
  });

  it('splits the phrases that rule gets wrong into known words', () => {
    for (const phrase of SENTENCE_SPLITS) {
      const words = phrase.split(' ');
      expect(words.filter((w) => !dict.has(w)), phrase).toEqual([]);
      expect(sentencePieces(words, dict).map((p) => p.thai), phrase).toEqual(words);
    }
  });

  it('keeps every letter of every example sentence, and colors words the way the sentence is read', () => {
    const wrong: string[] = [];
    let known = 0;
    let all = 0;
    for (const word of STARTER_WORDS) {
      for (const example of examplesOf(withExampleSentence(word))) {
        const pieces = split(example.thai);
        expect(pieces.map((p) => p.thai).join('')).toBe(example.thai.normalize('NFC'));
        const read = letters(example.romanization);
        let from = 0;
        for (const piece of pieces) {
          all += piece.thai.length;
          if (!piece.pronunciation) continue;
          known += piece.thai.length;
          const at = read.indexOf(letters(piece.pronunciation), from);
          if (at < 0 && !WRITTEN_DIFFERENTLY.has(piece.thai)) wrong.push(`${piece.thai} ${piece.pronunciation} | ${example.romanization}`);
          if (at >= 0) from = at + 1;
        }
      }
    }
    expect(wrong).toEqual([]);
    expect(known / all).toBeGreaterThan(0.95);
  });
});

describe('SENTENCE_WORDS', () => {
  it('gives each word the tone its spelling does', () => {
    const odd = SENTENCE_WORDS.filter(([written, said]) => {
      // จู่ๆ is จู่ said twice.
      const [thai, p] = written.endsWith('ๆ') ? [written.slice(0, -1), said.slice(0, said.length / 2).trim()] : [written, said];
      if (READ_IRREGULARLY.has(thai)) return false;
      const syllables = explainTones(thai, p);
      return !syllables || syllables.some((s) => !s.regular) || syllables.map((s) => s.thai).join('') !== thai;
    });
    expect(odd).toEqual([]);
  });
});
