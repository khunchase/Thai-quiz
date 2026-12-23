import { expect, test } from 'vitest';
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
