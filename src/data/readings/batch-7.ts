import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['กิ้งก่า', 'kîŋ kàa', 'lizard (garden lizard)'],
  ['พระราชา', 'phrá raa chaa', 'king'],
  ['เสด็จ', 'sà dèt', 'to go, to come (for royalty)'],
  ['ตรัส', 'tràt', 'to say (for royalty)'],
  ['รับสั่ง', 'ráp sàŋ', 'to order, to say (for royalty)'],
  ['ก้มหัว', 'kôm hǔua', 'to bow one\'s head'],
  ['เชิดหน้า', 'chə̂ət nâa', 'to hold one\'s head high, nose in the air'],
  ['กาลครั้งหนึ่ง', 'kaan khráŋ nɯ̀ŋ', 'once upon a time'],
  ['มือเปล่า', 'mɯɯ plàau', 'bare hands / empty-handed'],
  ['วันต่อมา', 'wan tɔ̀ɔ maa', 'the next day'],
  ['สำนวน', 'sǎm nuuan', 'idiom'],
  ['ลืมตัว', 'lɯɯm tuua', 'to forget oneself, to forget one\'s place'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['พระองค์', /\bhe said, "Take the gold\b/i, 'phrá oŋ', 'he, she (for royalty)'],
  ['ได้', /\b(got (the )?gold|as a reward|wanted gold|getting meat|gotten (gold|meat)|become king)\b/i, 'dâi', 'to get / to get to (do something)'],
  ['ให้', /\b(bow(ed)? its head to|tied? (some )?gold)\b/i, 'hâi', 'to, for (someone)'],
  ['ให้', /\bordered\b/i, 'hâi', 'to have (someone do something) / for'],
  ['ผ่าน', /\bpassed by\b/i, 'phàan', 'to pass, to go by'],
  ['ไหน', /\bno shop\b/i, 'nǎi', 'any, which'],
  ['ขึ้น', /\bwhat (had|would probably have) happened\b/i, 'khɯ̂n', 'up (เกิดขึ้น: to happen)'],
  ['อะไร', /\bnothing left\b/i, 'à rai', 'anything / what'],
  ['แล้ว', /\b(turns arrogant|becomes so arrogant|is rich and)\b/i, 'lɛ́ɛu', 'and then, and'],
  ['อีก', /\banymore\b/i, 'ìik', 'again, anymore'],
  ['ประตู', /\bgate\b/i, 'prà tuu', 'gate / door'],
  ['ต้อง', /\bdo not give it meat\b/i, 'tɔ̂ɔŋ', "to have to (ไม่ต้อง = no need to, don't bother)"],
  ['เป็น', /\bas a reward\b/i, 'pen', 'as / to be'],
];

export const READINGS: Reading[] = [
  {
    id: 's023',
    level: 3,
    title: { thai: 'กิ้งก่าได้ทอง', english: 'The Lizard That Got Gold' },
    paragraphs: [
      [
        { thai: 'กาลครั้งหนึ่ง มีกิ้งก่าตัวหนึ่งอยู่บนประตูสวนของพระราชา', english: 'Once upon a time, a lizard lived on the gate of the king\'s garden.' },
        { thai: 'ทุกเช้า พอพระราชาเสด็จผ่าน มันก็ลงมาก้มหัวให้', english: 'Every morning, as soon as the king passed by, it came down to bow its head to him.' },
        { thai: 'พระราชาทรงชอบมารยาทของมัน จึงรับสั่งให้ทหารซื้อเนื้อให้มันทุกวัน', english: 'The king liked its manners, so he ordered a soldier to buy meat for it every day.' },
      ],
      [
        { thai: 'วันหนึ่ง ทหารกลับจากตลาดมือเปล่า', english: 'One day, the soldier came back from the market empty-handed.' },
        { thai: 'เนื่องจากวันนั้นเป็นวันพระ จึงไม่มีร้านไหนขายเนื้อ', english: 'Since it was a Buddhist holy day, no shop was selling meat.' },
        { thai: 'เขาสงสารกิ้งก่า จึงเอาทองมาผูกคอให้มันแทน', english: 'He felt sorry for the lizard, so he tied some gold around its neck instead.' },
      ],
      [
        { thai: 'กิ้งก่าดีใจและคิดว่า "ฉันรวยเหมือนพระราชาแล้ว"', english: 'The lizard was happy and thought, "Now I am as rich as the king."' },
        { thai: 'เช้าวันต่อมา มันเชิดหน้าอยู่บนประตู ไม่ยอมก้มหัวเหมือนเดิม', english: 'The next morning, it stayed on the gate with its nose in the air and refused to bow as before.' },
        { thai: 'พระราชาทรงแปลกใจ จึงตรัสถามทหารว่าเกิดอะไรขึ้น', english: 'The king was surprised, so he asked the soldier what had happened.' },
        { thai: 'พอฟังจบ พระองค์ก็ตรัสว่า "เอาทองคืนมา ไม่ต้องให้เนื้อมันอีก"', english: 'Once he had heard it all, he said, "Take the gold back. Do not give it meat anymore."' },
      ],
      [
        { thai: 'ในที่สุด กิ้งก่าไม่เหลืออะไรเลยนอกจากความหยิ่ง', english: 'In the end, the lizard had nothing left except its arrogance.' },
        { thai: 'คนไทยใช้สำนวน "กิ้งก่าได้ทอง" เรียกคนที่ได้ดีเพียงเล็กน้อยแล้วหยิ่งจนลืมตัว', english: 'Thai people use the idiom "a lizard that got gold" for someone who gains just a little success and becomes so arrogant that they forget their place.' },
      ],
    ],
    questions: [
      {
        thai: 'ตอนแรก กิ้งก่าได้อะไรเป็นรางวัลจากพระราชา',
        english: 'At first, what did the lizard get as a reward from the king?',
        answer: { thai: 'เนื้อทุกวัน', english: 'Meat every day' },
        wrong: [
          { thai: 'ทองทุกวัน', english: 'Gold every day' },
          { thai: 'เนื้อทุกวันพระ', english: 'Meat every Buddhist holy day' },
          { thai: 'เงินทุกเช้า', english: 'Money every morning' },
        ],
        why: 'The king told the soldier to ซื้อเนื้อให้มันทุกวัน, buy meat for it every day.',
      },
      {
        thai: 'ทำไมทหารจึงเอาทองมาผูกคอกิ้งก่า',
        english: 'Why did the soldier tie gold around the lizard\'s neck?',
        answer: { thai: 'เพราะวันนั้นไม่มีเนื้อขาย', english: 'Because there was no meat for sale that day' },
        wrong: [
          { thai: 'เพราะพระราชารับสั่งให้ทำ', english: 'Because the king ordered him to' },
          { thai: 'เพราะกิ้งก่าไม่ชอบกินเนื้อ', english: 'Because the lizard did not like eating meat' },
          { thai: 'เพราะกิ้งก่าอยากได้ทอง', english: 'Because the lizard wanted gold' },
        ],
        why: 'It was วันพระ, so ไม่มีร้านไหนขายเนื้อ, no shop was selling meat. He gave gold แทน, instead.',
      },
      {
        thai: 'หลังจากได้ทอง กิ้งก่าเปลี่ยนไปอย่างไร',
        english: 'How did the lizard change after it got the gold?',
        answer: { thai: 'มันไม่ยอมก้มหัวให้พระราชา', english: 'It refused to bow its head to the king' },
        wrong: [
          { thai: 'มันไม่ยอมกินเนื้อของทหาร', english: 'It refused to eat the soldier\'s meat' },
          { thai: 'มันก้มหัวให้ทหารทุกเช้า', english: 'It bowed its head to the soldier every morning' },
          { thai: 'มันไม่อยากอยู่บนประตูอีก', english: 'It did not want to stay on the gate anymore' },
        ],
        why: 'The next morning it ไม่ยอมก้มหัวเหมือนเดิม, refused to bow as before.',
      },
      {
        thai: 'ถ้ากิ้งก่ายังก้มหัวเหมือนเดิม น่าจะเกิดอะไรขึ้น',
        english: 'If the lizard had still bowed as before, what would probably have happened?',
        answer: { thai: 'มันคงได้กินเนื้อต่อไป', english: 'It would probably have kept getting meat to eat' },
        wrong: [
          { thai: 'มันคงได้ทองทุกวัน', english: 'It would probably have gotten gold every day' },
          { thai: 'มันคงไม่ได้กินเนื้ออีก', english: 'It would probably not have gotten meat again' },
          { thai: 'มันคงได้เป็นพระราชา', english: 'It would probably have become king' },
        ],
        why: 'The king gave the meat because he ชอบมารยาทของมัน, liked its manners. He stopped only after it no longer bowed.',
      },
      {
        thai: 'สำนวน "กิ้งก่าได้ทอง" ใช้เรียกคนแบบไหน',
        english: 'What kind of person is the idiom "a lizard that got gold" used for?',
        answer: { thai: 'คนที่ได้ดีนิดหน่อยแล้วหยิ่ง', english: 'Someone who gains a little success and turns arrogant' },
        wrong: [
          { thai: 'คนที่รวยแล้วชอบช่วยคนอื่น', english: 'Someone who is rich and likes to help others' },
          { thai: 'คนที่ขยันทำงานจนรวย', english: 'Someone who works hard until they are rich' },
          { thai: 'คนที่มีมารยาทกับทุกคน', english: 'Someone who has good manners with everyone' },
        ],
        why: 'The last sentence says it is for someone who ได้ดีเพียงเล็กน้อยแล้วหยิ่งจนลืมตัว, gains a little and gets so arrogant they forget their place.',
      },
    ],
  },
];
