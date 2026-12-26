import { expect, it } from 'vitest';
import { splitSentences } from './sentence-ends';

it('cuts a Thai text where its English shows a sentence ends', () => {
  expect(splitSentences('ไม่เป็นไรครับ เดี๋ยวผมกลับไปเอาร่ม', "That's all right. I'll go back for the umbrella.")).toEqual(['ไม่เป็นไรครับ', 'เดี๋ยวผมกลับไปเอาร่ม']);
  expect(splitSentences('มันคิดว่า "นอนก่อนดีกว่า เต่ายังอยู่ไกล"', 'It thought, "I\'d better sleep first. The tortoise is still far away."')).toEqual([
    'มันคิดว่า "นอนก่อนดีกว่า',
    'เต่ายังอยู่ไกล"',
  ]);
  // Who said it belongs to the last sentence of the quote.
  expect(splitSentences('"โอ๊ย แย่แล้ว" พ่อค้าบ่น', '"Oh no! This is terrible!" the merchant grumbled.')).toEqual(['"โอ๊ย', 'แย่แล้ว" พ่อค้าบ่น']);
});

it('leaves it whole when a space may only be a pause', () => {
  const pause = 'วันหนึ่ง ลาลื่นล้มลงในลำธาร';
  expect(splitSentences(pause, 'One day the donkey slipped and fell in a stream.')).toEqual([pause]);
  const unclear = '"ครับ ตื่นเต้นมาก เพื่อนบอกว่าหัวหน้าดุ"';
  expect(splitSentences(unclear, '"Yes, I\'m very nervous. My friend says the boss is strict."')).toEqual([unclear]);
});
