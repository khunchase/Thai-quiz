import { describe, expect, it, test } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { compareSpelling, meaningNote, vowelNote } from './spelling';
import { explainTones } from './tone';

const inApp = (thai: string) => STARTER_WORDS.find((w) => w.thai === thai)!;
const notes = (typed: string, thai: string, pronunciation = inApp(thai).pronunciation) => compareSpelling(typed, { thai, pronunciation })?.notes;

describe('compareSpelling', () => {
  it('lines the two spellings up with the fewest changes', () => {
    expect(compareSpelling('ฟูง', inApp('ปู'))).toEqual({
      letters: [
        { typed: 'ฟ', correct: 'ป', ok: false },
        { typed: 'ู', correct: 'ู', ok: true },
        { typed: 'ง', correct: undefined, ok: false },
      ],
      notes: ['ป (p), not ฟ (f)', 'Extra ง (ŋ)'],
    });
    // A vowel is set against a vowel, so the extra letter is the ม.
    expect(notes('น้าม', 'น้ำ')).toEqual(['ำ, not า', 'Extra ม (m)']);
    // The จ is right, and so is an ending that sounds right; only the silent letter is missing.
    expect(notes('จัย', 'ใจ')).toEqual(['Missing ใ (ai)', 'Extra ◌ั', 'Extra ย']);
    expect(notes('วันอาทิด', 'วันอาทิตย์')).toEqual([
      'ต, not ด: same sound here (t), different letter',
      'Missing ย (silent)',
      'Missing ◌์ (silent mark)',
    ]);
  });

  it('names tone marks', () => {
    expect(notes('ขาว', 'ข้าว')).toEqual(['Missing ◌้ (mai tho)']);
    expect(notes('ข่าว', 'ข้าว')).toEqual(['◌้ (mai tho), not ◌่ (mai ek)']);
    expect(notes('เสือ', 'เสื้อ')).toEqual(['Missing ◌้ (mai tho)']);
  });

  it('says when two letters sound the same where they stand', () => {
    expect(notes('ไกล', 'ใกล้')).toEqual(['ใ, not ไ: same sound (ai), different letter', 'Missing ◌้ (mai tho)']);
    expect(notes('สวดดี', 'สวัสดี')).toEqual(['Missing ◌ั (a)', 'ส, not ด: same sound here (t), different letter']);
    expect(notes('อาหาน', 'อาหาร')).toEqual(['ร, not น: same sound here (n), different letter']);
    expect(notes('รถ', 'รด', 'rót')).toEqual(['ด, not ถ: same sound here (t), different letter']);
    expect(notes('พาสา', 'ภาษา')).toEqual(['ภ, not พ: same sound (ph), different letter', 'ษ, not ส: same sound (s), different letter']);
    // Without a pronunciation, only letters that match everywhere.
    expect(compareSpelling('ศาย', { thai: 'สาย' })?.notes).toEqual(['ส, not ศ: same sound, different letter']);
    expect(compareSpelling('คาว', { thai: 'ขาว', pronunciation: 'khǎau' })?.notes).toEqual(['ข, not ค: same sound (kh), different letter and class']);
  });

  it('gives an ending letter its ending sound, and silent letters none', () => {
    expect(notes('โทรศัท์', 'โทรศัพท์')).toEqual(['Missing พ (p here)']);
    expect(notes('มู', 'หมู')).toEqual(['Missing ห (silent)']);
    expect(notes('ยู่', 'อยู่')).toEqual(['Missing อ (silent)']);
    expect(notes('เบีย', 'เบียร์')).toEqual(['Missing ร (silent)', 'Missing ◌์ (silent mark)']);
  });

  it('gives a vowel its sound only on its own, not as part of a longer one', () => {
    expect(notes('ปุ', 'ปู')).toEqual(['◌ู (uu), not ◌ุ (u)']);
    expect(notes('เสิ้อ', 'เสื้อ')).toEqual(['◌ื, not ◌ิ']);
    expect(notes('เข้', 'เข้า')).toEqual(['Missing า']);
    expect(notes('เจ้ของ', 'เจ้าของ')).toEqual(['Missing า']);
    expect(notes('กรไกร', 'กรรไกร')).toEqual(['Missing ร']);
    expect(notes('แล้', 'และ')).toEqual(['ะ, not ◌้ (mai tho)']);
  });

  it('spots letters in the wrong order', () => {
    expect(notes('มแว', 'แมว')).toEqual(['Wrong order: แ goes before ม']);
    expect(compareSpelling('นา้', { thai: 'น้า' })).toEqual({
      letters: [
        { typed: 'น', correct: 'น', ok: true },
        { typed: 'า', correct: '้', ok: false },
        { typed: '้', correct: 'า', ok: false },
      ],
      notes: ['Wrong order: ◌้ (mai tho) goes before า'],
    });
  });

  it('finds nothing wrong where the answer counts as right', () => {
    const comparison = compareSpelling('เเม่', inApp('แม่'))!;
    expect(comparison.notes).toEqual([]);
    expect(comparison.letters.every((l) => l.ok)).toBe(true);
  });

  it('leaves out answers it can say nothing useful about', () => {
    for (const typed of ['', '  ', 'puu', 'ปูu', 'แมว', 'หมา']) expect(compareSpelling(typed, inApp('ปู'))).toBeNull();
  });
});

test('vowelNote', () => {
  const vowels = (thai: string, pronunciation = inApp(thai).pronunciation) => explainTones(thai, pronunciation)!.map(vowelNote);
  expect(vowels('ปู')).toEqual(['uu (long)']);
  expect(vowels('ข้าว')).toEqual(['aa (long)']);
  expect(vowels('เสื้อ')).toEqual(['ɯɯa']);
  expect(vowels('ตลาด')).toEqual(['a (short, not written)', 'aa (long)']);
  expect(vowels('ฝน')).toEqual(['o (short, not written)']);
});

test('vowelNote says nothing where the vowel is not said as written', () => {
  const vowels = (thai: string, pronunciation: string) => explainTones(thai, pronunciation)!.map(vowelNote);
  expect(vowels('แสดง', 'sà dɛɛŋ')).toEqual([undefined, undefined]);
  expect(vowels('ก็', 'kɔ̂ɔ')).toEqual([undefined]);
  expect(vowels('เจ้า', 'câau')).toEqual([undefined]);
  expect(vowels('ร้อย', 'rɔ́y')).toEqual([undefined]);
});

test('meaningNote', () => {
  expect(meaningNote('ขาว', 'white', false)).toBe('ขาว means white.');
  expect(meaningNote('ทาน', 'to eat', true)).toBe('ทาน also means to eat.');
  expect(meaningNote('นานเท่าไหร่', 'how long?', false)).toBe('นานเท่าไหร่ means how long?');
  expect(meaningNote('คน', 'classifier: people', false)).toBe('คน is a classifier for people.');
  expect(meaningNote('ครับ', 'polite particle (male speaker)', false)).toBe('ครับ is a polite particle (male speaker).');
});
