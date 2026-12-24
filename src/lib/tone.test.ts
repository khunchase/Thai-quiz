import { describe, expect, it, test } from 'vitest';
import { CONSONANTS } from '../data/consonants';
import { TONE_RULES } from './tone-rules';
import { explainTones, withoutTones } from './tone';

test('withoutTones takes the tone accents off and leaves the letters', () => {
  expect(withoutTones('khɔ̌ɔ khài')).toBe('khɔɔ khai');
  expect(withoutTones('sɯ́ɯ ŋâay')).toBe('sɯɯ ŋaay');
});

test('no accent is left in any rule example or letter name', () => {
  const texts = [...TONE_RULES.map((r) => r.example.pronunciation), ...CONSONANTS.map((c) => c.pronunciation)];
  for (const t of texts) expect(withoutTones(t).normalize('NFD')).not.toMatch(/\p{M}/u);
});

test('a silenced letter and the one it follows stay in their syllable', () => {
  const split = (thai: string, pronunciation: string) => explainTones(thai, pronunciation)?.map((s) => s.thai);
  expect(split('พระอาทิตย์ตก', 'phrá aa thít tòk')).toEqual(['พระ', 'อา', 'ทิตย์', 'ตก']);
  expect(split('รถเมล์', 'rót mee')).toEqual(['รถ', 'เมล์']);
});

describe('a letter in front that leads the next syllable', () => {
  const last = (thai: string, pronunciation: string, i: number) => explainTones(thai, pronunciation)![i];

  it.each([
    ['จักรยาน', 'càk krà yaan', 2, 'ย'],
    ['ประมาณ', 'prà maan', 1, 'ม'],
    ['สมาชิก', 'sà maa chík', 1, 'ม'],
    ['รัฐมนตรี', 'rát thà mon trii', 2, 'ม'],
  ])("isn't given as the reason when the letter's own class explains the tone: %s", (thai, pronunciation, i, initial) => {
    const s = last(thai, pronunciation, i);
    expect(s).toMatchObject({ initial, cls: 'low', regular: true });
    expect(s.ledBy).toBeUndefined();
  });

  it.each([
    ['ตลาด', 'tà làat', 'ต', 'mid'],
    ['สนาม', 'sà nǎam', 'ส', 'high'],
    ['เสมอ', 'sà mə̌ə', 'ส', 'high'],
    ['ประโยชน์', 'prà yòot', 'ป', 'mid'],
  ])('is given when only it explains the tone: %s', (thai, pronunciation, ledBy, cls) => {
    expect(last(thai, pronunciation, 1)).toMatchObject({ ledBy, cls, regular: true });
  });

  it("isn't blamed for a tone neither class explains", () => {
    expect(last('ตำรวจ', 'tam rùuat', 1)).toMatchObject({ regular: false });
  });
});
