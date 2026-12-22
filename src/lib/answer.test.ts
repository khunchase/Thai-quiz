import { describe, expect, it } from 'vitest';
import { isThaiAnswerCorrect } from './answer';

describe('isThaiAnswerCorrect', () => {
  it('accepts the word in Thai', () => {
    expect(isThaiAnswerCorrect('แมว', 'แมว')).toBe(true);
    expect(isThaiAnswerCorrect(' สวัสดี ครับ\u200B', 'สวัสดีครับ')).toBe(true);
  });

  it('accepts other ways of typing the same letters', () => {
    expect(isThaiAnswerCorrect('เเมว', 'แมว')).toBe(true);
    // ำ as two characters, with the tone mark on either side of the first.
    expect(isThaiAnswerCorrect('น\u0E4D\u0E49\u0E32', 'น้ำ')).toBe(true);
    expect(isThaiAnswerCorrect('น\u0E49\u0E4D\u0E32', 'น้ำ')).toBe(true);
    expect(isThaiAnswerCorrect('ท\u0E48\u0E35', 'ที่')).toBe(true);
  });

  it('counts tone marks and vowels, and takes no romanization', () => {
    expect(isThaiAnswerCorrect('ไม', 'ไม่')).toBe(false);
    expect(isThaiAnswerCorrect('คน', 'ค้น')).toBe(false);
    expect(isThaiAnswerCorrect('mɛɛw', 'แมว')).toBe(false);
    expect(isThaiAnswerCorrect('  ', 'แมว')).toBe(false);
  });
});
