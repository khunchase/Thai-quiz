import type { GrammarTag } from './word-order';

/** Each grammar point's name, and one of its Order sentences to show what it's about. */
export const GRAMMAR_POINTS: Record<GrammarTag, { name: string; thai: string; english: string }> = {
  basic: { name: 'Basic word order', thai: 'แฟนผมเป็นคนใจเย็นมาก', english: 'My partner is a very calm person.' },
  negation: { name: "Not and don't (ไม่, อย่า)", thai: 'อย่าลืมเอาร่มไปด้วยนะ', english: "Don't forget to take an umbrella with you." },
  question: { name: 'Questions (ไหม, อะไร, กี่)', thai: 'ต้องรออีกกี่นาทีคะ', english: 'How many more minutes do we have to wait?' },
  request: { name: 'Requests (ขอ, ช่วย…หน่อย)', thai: 'ขอลองกางเกงตัวนี้หน่อยได้ไหมคะ', english: 'Could I try on these pants?' },
  classifier: { name: 'Counting (ตัว, คน, ใบ)', thai: 'ลุงเลี้ยงหมาตัวใหญ่สามตัว', english: 'My uncle keeps three big dogs.' },
  tense: { name: 'Done, doing, will (แล้ว, กำลัง, จะ)', thai: 'รถไฟกำลังจะออกจากสถานีแล้วครับ', english: 'The train is about to leave the station.' },
  modal: { name: 'Can, must, should (ได้, ต้อง, ควร)', thai: 'ผมไม่ต้องใส่เนคไทไปทำงาน', english: "I don't have to wear a tie to work." },
  comparison: { name: 'Comparing (กว่า, ที่สุด, เท่า)', thai: 'ปีนี้ไม่หนาวเท่าปีที่แล้ว', english: "This year isn't as cold as last year." },
  serial: { name: 'Verbs in a row (ไป, มา, เจอ)', thai: 'ผมหาทางออกไม่เจอครับ', english: "I can't find the exit." },
  hai: { name: 'For, let, make (ให้, ทำให้)', thai: 'แม่คั้นน้ำส้มให้ลูกทุกเช้า', english: 'Mom squeezes orange juice for the kids every morning.' },
  relative: { name: 'Who, which, that (ที่)', thai: 'ครูที่สอนลูกฉันใจดีมาก', english: 'The teacher who teaches my kid is really kind.' },
  reported: { name: 'Say that, think that (ว่า)', thai: 'แม่บอกว่าพ่อจะซ่อมหลังคาเอง', english: 'Mom said Dad would fix the roof himself.' },
  'place-time': { name: 'Where and when (ใน, บน, ตั้งแต่)', thai: 'แมวนอนหลับอยู่บนหลังคารถ', english: 'The cat is asleep on the roof of the car.' },
  linking: { name: 'Joining sentences (เพราะ, ถ้า, พอ)', thai: 'ฉันมาสายเพราะรถติดมาก', english: "I'm late because the traffic was terrible." },
};
