import { expect, it } from 'vitest';
import { canBreak } from './thai-break';

it('keeps quote marks and brackets with the words inside them', () => {
  expect(canBreak('"', 'พวกเรา')).toBe(false);
  expect(canBreak(' "', 'พวกเรา')).toBe(false);
  expect(canBreak('(', 'ห้าม')).toBe(false);
  expect(canBreak('เลย', '"')).toBe(false);
  expect(canBreak('น้ำ', ') ')).toBe(false);
});

it('lets a line end between words, and before an opening quote', () => {
  expect(canBreak('พวก', 'เรา')).toBe(true);
  expect(canBreak('ว่า', ' "')).toBe(true);
  expect(canBreak(' ', '"')).toBe(true);
  expect(canBreak('" ', 'พ่อค้า')).toBe(true);
});
