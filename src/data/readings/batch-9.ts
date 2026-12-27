import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['เอกสารกำกับ', 'èek kà sǎan kam kàp', 'leaflet, accompanying document'],
  ['เครื่องมือแพทย์', 'khrɯ̂ɯaŋ mɯɯ phɛ̂ɛt', 'medical device'],
  ['3เอ็ม', 'sǎam em', '3M (a brand)'],
  ['เน็กซ์แคร์', 'nék khɛɛ', 'Nexcare (a brand)'],
  ['โคลด์ฮอท', 'khool hɔ̀ɔt', 'ColdHot (a product name)'],
  ['คลาสสิค', 'khláat sìk', 'classic'],
  ['ถุงเจล', 'thǔŋ ceel', 'gel pack'],
  ['เจล', 'ceel', 'gel'],
  ['ถุงผ้า', 'thǔŋ phâa', 'cloth bag'],
  ['ผ้าขนหนู', 'phâa khǒn nǔu', 'towel'],
  ['กรณี', 'kà rá nii', 'case, instance'],
  ['การเตรียม', 'kaan triiam', 'preparation, preparing'],
  ['ฟกช้ำ', 'fók chám', 'bruised'],
  ['เกร็ง', 'kreŋ', 'tense, cramped (of muscles)'],
  ['เฉียบพลัน', 'chìiap phlan', 'acute, sudden'],
  ['ระมัดระวัง', 'rá mát rá waŋ', 'to be careful, cautious'],
  ['กระจาย', 'krà caai', 'to spread, to scatter'],
  ['ทั่วถึง', 'thûua thɯ̌ŋ', 'everywhere, thoroughly'],
  ['แนวราบ', 'nɛɛw râap', 'flat, horizontal'],
  ['วัตต์', 'wát', 'watt'],
  ['หัวเข่า', 'hǔua khàu', 'knee'],
  ['ภายนอก', 'phaai nɔ̂ɔk', 'outside, external'],
  ['บอบบาง', 'bɔ̀ɔp baaŋ', 'delicate, fragile'],
  ['เส้นประสาท', 'sên prà sàat', 'nerve'],
  ['ไหลเวียน', 'lǎi wiian', 'to circulate'],
  ['โลหิต', 'loo hìt', 'blood (formal)'],
  ['พิการ', 'phí kaan', 'disabled'],
  ['ปัญญา', 'pan yaa', 'intellect, wisdom'],
  ['สตรี', 'sàt trii', 'woman (formal)'],
  ['มีครรภ์', 'mii khan', 'pregnant (formal)'],
  ['รอยพับ', 'rɔɔi pháp', 'fold, crease'],
  ['ย่น', 'yôn', 'creased, wrinkled'],
  ['รอยรั่ว', 'rɔɔi rûua', 'leak (a hole)'],
  ['สมบูรณ์', 'sǒm buun', 'complete, in good condition'],
  ['เสื่อมสภาพ', 'sɯ̀ɯam sà phâap', 'to deteriorate, to wear out'],
  ['เหลว', 'lěew', 'liquid, runny'],
  ['รั่วซึม', 'rûua sɯm', 'to leak, to seep'],
  ['กำลังไฟ', 'kam laŋ fai', '(electric) power'],
  ['ขณะ', 'khà nà', 'while'],
  ['แรงดัน', 'rɛɛŋ dan', 'pressure'],
  ['กดทับ', 'kòt tháp', 'to press down on'],
  ['เนื้อเยื่อ', 'nɯ́ɯa yɯ̂ɯa', 'tissue (of the body)'],
  ['เฉพาะที่', 'chà phɔ́ thîi', 'local, in that spot'],
  ['พอง', 'phɔɔŋ', 'to blister, to swell up'],
  ['ตัวทำละลาย', 'tuua tham lá laai', 'solvent'],
  ['ข้อควรระวัง', 'khɔ̂ɔ khuuan rá waŋ', 'precaution'],
  ['คำเตือน', 'kham tɯɯan', 'warning'],
  ['ข้อสงสัย', 'khɔ̂ɔ sǒŋ sǎi', 'doubt, question'],
  ['ตู้แช่แข็ง', 'tûu chɛ̂ɛ khɛ̌ŋ', 'freezer'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['เย็น', /./i, 'yen', 'cold, cool'],
  ['ข้อ', /sprained joint/i, 'khɔ̂ɔ', 'joint (of the body)'],
  ['แบบ', /\b(Applying it|prepare it)/i, 'bɛ̀ɛp', 'way, type'],
  ['ด้วย', /\b(cloth bag|with care|with your hands|by hand|with alcohol|with hot water|with mild soap|in a clean cloth)\b/i, 'dûay', 'with, using'],
  ['แล้ว', /\b(then knead|then turn off)\b/i, 'lɛ́ɛw', 'and then'],
  ['ให้', /\b(spreads evenly|to a boil|equally hot|cools faster|fingers strong|ready to use right|get cold|cool down before|away from light|Make it hotter|is recommended|not destroyed|designed to be)\b/i, 'hâi', 'so that, to make (it …)'],
  ['ให้', /\b(throw it away|lowest wattage|stop using it at once|consult a doctor|unless a doctor)\b/i, 'hâi', '(in instructions) do this; to have (someone do)'],
  ['ให้', /\bbag provided\b/i, 'hâi', 'for (someone)'],
  ['ให้', /\bcause of leaks\b/i, 'hâi', '(making something happen)'],
  ['ถึง', /\bdown to normal\b/i, 'thɯ̌ŋ', 'to, reaching'],
  ['นาน', /\bfor (30 seconds|as long)\b/i, 'naan', 'for (a length of time)'],
  ['ทั้ง', /\bboth cold and hot\b/i, 'tháŋ', 'both (ทั้ง…และ… = both … and …)'],
  ['ทั้ง', /\bwhole family\b/i, 'tháŋ', 'whole, all of'],
  ['พร้อม', /\btogether with the water\b/i, 'phrɔ́ɔm', 'together with, at the same time'],
  ['ช่อง', /\bpart of the refrigerator\b/i, 'chɔ̂ŋ', 'compartment'],
  ['ส่วน', /\b(lower back|every part|nerves near)\b/i, 'sùuan', 'part'],
  ['ใช่', /\bnot acute\b/i, 'châi', 'to be so (ไม่ใช่ = is not)'],
  ['แตก', /\bcracked\b/i, 'tɛ̀ɛk', 'cracked, broken'],
  ['แตก', /\bburst\b/i, 'tɛ̀ɛk', 'to burst, to break'],
  ['แพ้', /\bsensitive\b/i, 'phɛ́ɛ', 'to react badly to (แพ้ง่าย = sensitive)'],
  ['สงสัย', /\bsuspect\b/i, 'sǒŋ sǎi', 'to suspect'],
  ['สั่ง', /\bunless a doctor\b/i, 'sàŋ', 'to order, to instruct'],
  ['ทาง', /\bintellectual\b/i, 'thaaŋ', 'in terms of, -wise'],
  ['เนื้อ', /\bthe gel has\b/i, 'nɯ́ɯa', 'substance, texture'],
  ['กำลัง', /\bwattage\b/i, 'kam laŋ', 'power'],
  ['อุ่น', /\b(warm the pack|warm it again)\b/i, 'ùn', 'to warm up, to heat'],
  ['ห่อ', /\b(wrapped|wrap it)\b/i, 'hɔ̀ɔ', 'to wrap'],
  ['ทับ', /\bsit on the pack\b/i, 'tháp', 'on top of (นั่งทับ = to sit on)'],
  ['ถูก', /\bdestroyed\b/i, 'thùuk', 'to be …ed (something done to you)'],
  ['จัด', /\bextreme cold\b/i, 'càt', 'extremely (after a describing word)'],
  ['พบ', /\bnotice any\b/i, 'phóp', 'to find, to notice'],
  ['รักษา', /\bTaking care of\b/i, 'rák sǎa', 'to maintain (ดูแลรักษา = to look after)'],
  ['อ่อน', /\bmild soap\b/i, 'ɔ̀ɔn', 'mild, gentle'],
  ['สุด', /\blowest\b/i, 'sùt', 'most, -est'],
  ['สวม', /\bCover the pack\b/i, 'sǔuam', 'to cover with, to put (a cover) on'],
  ['ลอก', /\bpeeling\b/i, 'lɔ̂ɔk', 'to peel'],
  ['ไฟ', /\bturn off the heat\b/i, 'fai', 'fire, heat (of a stove)'],
  ['ข้อ', /\bWhich of these\b/i, 'khɔ̂ɔ', 'item, choice'],
  ['อย่าง', /\b(spreads evenly|Close supervision|heated continuously)\b/i, 'yàaŋ', '(before a describing word) in a … way, -ly'],
];

/** The leaflet of a cold and hot pack, in three parts. */
export const READINGS: Reading[] = [
  {
    id: 's028',
    level: 4,
    title: { thai: 'วิธีการประคบเย็น', english: 'How to Use a Cold Pack' },
    paragraphs: [
      [
        { thai: 'เอกสารกำกับเครื่องมือแพทย์', english: 'Medical device leaflet' },
      ],
      [
        { thai: 'อุปกรณ์ประคบเย็นและร้อน 3เอ็ม เน็กซ์แคร์ โคลด์ฮอท คลาสสิค สามารถใช้ได้ทั้งเย็นและร้อน ซึ่งสะดวกกับผู้ที่ไม่ต้องการใช้ยาในการรักษา', english: 'The 3M Nexcare ColdHot Classic cold and hot pack can be used both cold and hot, which is convenient for those who do not want to use medicine for treatment.' },
        { thai: 'ใช้งานได้สะดวกด้วยถุงผ้าพร้อมใช้ เพื่อใส่ถุงเจลก่อนการประคบ', english: 'It is easy to use, with a ready-to-use cloth bag to put the gel pack in before applying it.' },
        { thai: 'สามารถใช้ได้ทั้งครอบครัว', english: 'The whole family can use it.' },
      ],
      [
        { thai: 'แบบประคบเย็นช่วยบรรเทาอาการบวม อักเสบ และปวด', english: 'Applying it cold helps relieve swelling, inflammation and pain.' },
      ],
      [
        { thai: 'ใช้ประคบเย็น กรณี', english: 'Use it cold in these cases:' },
      ],
      [
        { thai: 'ใช้เมื่อมีอาการปวดศีรษะจากกล้ามเนื้อตึงตัว', english: 'Use when you have a headache from tight muscles.' },
      ],
      [
        { thai: 'ใช้เมื่อมีไข้', english: 'Use when you have a fever.' },
      ],
      [
        { thai: 'ใช้เมื่อมีอาการปวด บวม จากการฟกช้ำหรือการบาดเจ็บ เช่น ข้อเคล็ด ขาแพลง', english: 'Use when you have pain or swelling from a bruise or an injury, such as a sprained joint or a sprained leg.' },
      ],
      [
        { thai: 'วิธีการเตรียม - แบบเย็น', english: 'How to prepare it: cold' },
      ],
      [
        { thai: 'แช่ตู้เย็นหรือตู้แช่แข็ง', english: 'Chill in the refrigerator or freezer' },
      ],
      [
        { thai: 'วางอุปกรณ์ประคบไว้ในตู้เย็นช่องธรรมดาหรือช่องแช่แข็งอย่างน้อย 2 ชั่วโมงก่อนการใช้งาน หรือเก็บอุปกรณ์ประคบไว้ในตู้เย็นเพื่อให้พร้อมใช้งานได้ทันที', english: 'Put the pack in the regular part of the refrigerator or in the freezer for at least 2 hours before use, or keep the pack in the refrigerator so that it is ready to use right away.' },
      ],
      [
        { thai: 'สวมอุปกรณ์ประคบด้วยถุงผ้า เน็กซ์แคร์ หรือผ้าขนหนูสะอาด ก่อนประคบบนผิวหนัง', english: 'Cover the pack with the Nexcare cloth bag or a clean towel before applying it to the skin.' },
        { thai: 'การประคบเย็นในแต่ละครั้งไม่ควรเกิน 20 นาที และพักอย่างน้อย 20 นาที ก่อนการประคบเย็นครั้งถัดไป', english: 'Each cold application should not go over 20 minutes, and rest for at least 20 minutes before the next one.' },
      ],
    ],
    questions: [
      {
        thai: 'ควรใช้ประคบเย็นเมื่อไหร่',
        english: 'When should you use it cold?',
        answer: { thai: 'เมื่อมีไข้', english: 'When you have a fever' },
        wrong: [
          { thai: 'เมื่อหนาวมาก', english: 'When you are very cold' },
          { thai: 'เมื่อท้องเสีย', english: 'When you have diarrhea' },
          { thai: 'เมื่อไอ', english: 'When you have a cough' },
        ],
        why: 'The list of cases says "ใช้เมื่อมีไข้". กรณี means "case": what follows is when to use it.',
      },
      {
        thai: 'ก่อนใช้ ต้องแช่เย็นนานเท่าไหร่',
        english: 'How long does it have to chill before use?',
        answer: { thai: 'อย่างน้อยสองชั่วโมง', english: 'At least two hours' },
        wrong: [
          { thai: 'ยี่สิบนาที', english: 'Twenty minutes' },
          { thai: 'ไม่เกินหนึ่งชั่วโมง', english: 'No more than an hour' },
          { thai: 'ทั้งคืนเท่านั้น', english: 'All night only' },
        ],
        why: 'It says "อย่างน้อย 2 ชั่วโมงก่อนการใช้งาน". อย่างน้อย means "at least".',
      },
      {
        thai: 'ก่อนวางบนผิว ต้องทำอะไรก่อน',
        english: 'What do you have to do before putting it on your skin?',
        answer: { thai: 'ใส่ถุงผ้าหรือห่อด้วยผ้าสะอาด', english: 'Put it in the cloth bag or wrap it in a clean cloth' },
        wrong: [
          { thai: 'ล้างด้วยน้ำร้อน', english: 'Wash it with hot water' },
          { thai: 'กินยาก่อน', english: 'Take medicine first' },
          { thai: 'ทาครีมบนผิว', english: 'Put cream on your skin' },
        ],
        why: 'The pack goes in "ถุงผ้า … หรือผ้าขนหนูสะอาด" first. สวม is usually "to wear"; here it means to put a cover on the pack.',
      },
      {
        thai: 'ประคบเย็นครั้งหนึ่งได้นานที่สุดเท่าไหร่',
        english: 'What is the longest you can apply it cold at one time?',
        answer: { thai: 'ยี่สิบนาที', english: 'Twenty minutes' },
        wrong: [
          { thai: 'สิบนาที', english: 'Ten minutes' },
          { thai: 'หนึ่งชั่วโมง', english: 'One hour' },
          { thai: 'สองชั่วโมง', english: 'Two hours' },
        ],
        why: 'It "ไม่ควรเกิน 20 นาที". ไม่ควรเกิน + an amount means "should not go over".',
      },
    ],
  },
  {
    id: 's029',
    level: 4,
    title: { thai: 'วิธีการประคบร้อน', english: 'How to Use a Hot Pack' },
    paragraphs: [
      [
        { thai: 'แบบประคบร้อน ช่วยลดการปวดเกร็งของกล้ามเนื้อ และลดอาการปวด บรรเทา และผ่อนคลาย', english: 'Applying it hot helps reduce muscle cramps, and reduces pain, soothes and relaxes.' },
      ],
      [
        { thai: 'ใช้ประคบร้อน กรณี', english: 'Use it hot in these cases:' },
      ],
      [
        { thai: 'บรรเทาอาการตึงบริเวณคอไหล่ กล้ามเนื้อหัวเข่าและขา', english: 'To relieve tightness around the neck and shoulders, and in the muscles of the knees and legs.' },
      ],
      [
        { thai: 'บรรเทาอาการปวดหลังส่วนล่าง ปวดประจำเดือน', english: 'To relieve lower back pain and period pain.' },
      ],
      [
        { thai: 'ข้อมืออักเสบ ที่ไม่ใช่การอักเสบเฉียบพลัน', english: 'For an inflamed wrist, when it is not acute inflammation.' },
      ],
      [
        { thai: 'วิธีการเตรียม - แบบร้อน', english: 'How to prepare it: hot' },
      ],
      [
        { thai: 'แช่ในน้ำเดือด', english: 'Soaking in boiling water' },
      ],
      [
        { thai: 'ต้มน้ำให้เดือดแล้วปิดไฟ ยกหม้อลงจากเตา', english: 'Bring water to a boil, then turn off the heat. Take the pot off the stove.' },
        { thai: 'แช่อุปกรณ์ประคบลงในน้ำเดือด (ห้ามต้มพร้อมน้ำ) เป็นเวลา 60 วินาที', english: 'Soak the pack in the boiled water (do not boil it together with the water) for 60 seconds.' },
        { thai: 'นำอุปกรณ์ประคบออกจากน้ำร้อนด้วยความระมัดระวัง แล้วนวดให้ความร้อนกระจายอย่างทั่วถึง', english: 'Take the pack out of the hot water with care, then knead it so that the heat spreads evenly.' },
      ],
      [
        { thai: 'ไมโครเวฟ', english: 'Microwave' },
      ],
      [
        { thai: 'วางอุปกรณ์ประคบแนวราบในไมโครเวฟ ตั้งค่า 640 วัตต์ นาน 30 วินาที จำนวน 2 ครั้ง', english: 'Lay the pack flat in the microwave, set to 640 watts, for 30 seconds, 2 times.' },
        { thai: 'นำอุปกรณ์ประคบออกจากไมโครเวฟด้วยความระมัดระวัง แล้วนวดให้ความร้อนกระจายอย่างทั่วถึง', english: 'Take the pack out of the microwave with care, then knead it so that the heat spreads evenly.' },
      ],
      [
        { thai: 'สวมอุปกรณ์ประคบด้วยถุงผ้า เน็กซ์แคร์ หรือผ้าขนหนูสะอาดก่อนประคบบนผิวหนัง', english: 'Cover the pack with the Nexcare cloth bag or a clean towel before putting it on the skin.' },
        { thai: 'ประคบร้อนบริเวณที่ปวดนานเท่าที่ต้องการ และสามารถอุ่นซ้ำเมื่ออุปกรณ์ประคบเย็นลงจนถึงอุณหภูมิปกติ', english: 'Apply it hot to the area that hurts for as long as you want, and you can warm it again once the pack has cooled down to normal temperature.' },
      ],
    ],
    questions: [
      {
        thai: 'ประคบร้อนช่วยเรื่องอะไร',
        english: 'What does applying it hot help with?',
        answer: { thai: 'ปวดหลังและปวดประจำเดือน', english: 'Back pain and period pain' },
        wrong: [
          { thai: 'ไข้สูง', english: 'A high fever' },
          { thai: 'แผลที่มีเลือดออก', english: 'A bleeding wound' },
          { thai: 'อาการไอ', english: 'A cough' },
        ],
        why: 'One of the cases is "บรรเทาอาการปวดหลังส่วนล่าง ปวดประจำเดือน". A fever is a case for using it cold.',
      },
      {
        thai: 'ถ้าใช้น้ำเดือด ต้องทำอะไรก่อนใส่อุปกรณ์ลงไป',
        english: 'With boiling water, what must you do before putting the pack in?',
        answer: { thai: 'ปิดไฟ', english: 'Turn off the heat' },
        wrong: [
          { thai: 'ใส่เกลือ', english: 'Add salt' },
          { thai: 'เปิดไมโครเวฟ', english: 'Turn on the microwave' },
          { thai: 'รอให้น้ำเย็น', english: 'Wait for the water to get cold' },
        ],
        why: 'The order is "ต้มน้ำให้เดือดแล้วปิดไฟ", then the pack goes in. ห้ามต้มพร้อมน้ำ warns you not to boil the pack itself.',
      },
      {
        thai: 'ใช้ไมโครเวฟอย่างไร',
        english: 'How do you use the microwave?',
        answer: { thai: 'ครั้งละสามสิบวินาที สองครั้ง', english: 'Thirty seconds at a time, twice' },
        wrong: [
          { thai: 'ครั้งเดียว สองนาที', english: 'Once, for two minutes' },
          { thai: 'ครั้งละหกสิบวินาที สามครั้ง', english: 'Sixty seconds at a time, three times' },
          { thai: 'ครั้งเดียว ยี่สิบนาที', english: 'Once, for twenty minutes' },
        ],
        why: 'It says "นาน 30 วินาที จำนวน 2 ครั้ง". นาน gives how long, and จำนวน how many.',
      },
      {
        thai: 'ทำไมต้องนวดอุปกรณ์',
        english: 'Why do you have to knead the pack?',
        answer: { thai: 'เพื่อให้ร้อนเท่ากันทุกส่วน', english: 'So that every part is equally hot' },
        wrong: [
          { thai: 'เพื่อให้เย็นเร็วขึ้น', english: 'So that it cools faster' },
          { thai: 'เพื่อทำความสะอาด', english: 'To clean it' },
          { thai: 'เพื่อให้นิ้วแข็งแรง', english: 'To make your fingers strong' },
        ],
        why: 'You knead it "ให้ความร้อนกระจายอย่างทั่วถึง". ให้ after an action gives the result you want, and ทั่วถึง means reaching everywhere.',
      },
    ],
  },
  {
    id: 's030',
    level: 5,
    title: { thai: 'คำเตือนและข้อควรระวัง', english: 'Cold and Hot Pack: Warnings and Precautions' },
    paragraphs: [
      [
        { thai: 'สำหรับใช้ภายนอกเท่านั้น', english: 'For external use only.' },
      ],
      [
        { thai: 'ห้ามใช้กับผิวที่แตกลอก หรือ บอบบาง แพ้ง่าย', english: 'Do not use on skin that is cracked and peeling, or is delicate and sensitive.' },
      ],
      [
        { thai: 'ผู้ที่ทราบหรือสงสัยว่ามีความผิดปกติของเส้นประสาทหรือความผิดปกติของระบบไหลเวียนโลหิต ไม่ควรใช้อุปกรณ์นี้ ยกเว้นว่าแพทย์เป็นผู้สั่งให้ใช้', english: 'Those who know or suspect that they have a nerve disorder or a disorder of the circulatory system should not use this device, unless a doctor has told them to.' },
      ],
      [
        { thai: 'แนะนำให้มีการดูแลอย่างใกล้ชิดเมื่อใช้กับเด็ก หรือผู้ที่มีความพิการทางปัญญา', english: 'Close supervision is recommended when using it on children, or on people with an intellectual disability.' },
      ],
      [
        { thai: 'สำหรับสตรีมีครรภ์ ควรปรึกษาแพทย์ก่อนใช้', english: 'Pregnant women should consult a doctor before use.' },
      ],
      [
        { thai: 'ไม่ควรทำร้อน ในขณะที่อุปกรณ์ประคบมีรอยพับ ย่น หรือแช่แข็ง เนื่องจากอาจทำให้อุปกรณ์เกิดความเสียหายได้', english: 'You should not heat the pack while it is folded, creased or frozen, because this may damage it.' },
      ],
      [
        { thai: 'อุปกรณ์ประคบอาจเกิดความเสียหาย หากใช้ความร้อนสูงเกินไป', english: 'The pack may be damaged if the heat is too high.' },
      ],
      [
        { thai: 'ห้ามนำไปเข้าเตาอบหรือย่าง', english: 'Do not put it in an oven or grill it.' },
      ],
      [
        { thai: 'อุปกรณ์ประคบไม่ได้ออกแบบมาให้ทำความร้อนอย่างต่อเนื่อง', english: 'The pack is not designed to be heated continuously.' },
      ],
      [
        { thai: 'ตรวจสอบรอยรั่วก่อนการใช้งาน', english: 'Check for leaks before use.' },
      ],
      [
        { thai: 'ตรวจสอบความสมบูรณ์ของอุปกรณ์ประคบก่อนใช้ หากเกิดการรั่วไหลให้ทิ้ง', english: 'Check that the pack is in good condition before use. If it leaks, throw it away.' },
      ],
      [
        { thai: 'ห้ามใช้เมื่ออุปกรณ์ประคบเสื่อมสภาพ เช่น เนื้อเจลเหลวเป็นน้ำ', english: 'Do not use the pack when it has deteriorated, for example when the gel has turned as runny as water.' },
        { thai: 'ถุงเจลเสื่อมสภาพเป็นสาเหตุให้เกิดการรั่วซึม', english: 'A deteriorated gel pack is a cause of leaks.' },
      ],
      [
        { thai: 'หากไม่ทราบกำลังไฟของไมโครเวฟ ให้ใช้กำลังวัตต์ต่ำสุด (โปรแกรมละลายน้ำแข็ง) และอุ่นอุปกรณ์ประคบ 30 วินาที', english: 'If you do not know the power of the microwave, use the lowest wattage (the defrost program) and warm the pack for 30 seconds.' },
      ],
      [
        { thai: 'ระวังการหยิบอุปกรณ์ประคบออกจากน้ำร้อนหรือไมโครเวฟด้วยมือ', english: 'Be careful when taking the pack out of hot water or the microwave with your hands.' },
      ],
      [
        { thai: 'หากอุปกรณ์ประคบมีความร้อนมากจนเกินไป โปรดรอให้เย็นลงก่อนนำไปวางบนร่างกาย', english: 'If the pack is far too hot, please wait for it to cool down before placing it on the body.' },
      ],
      [
        { thai: 'อย่าวางอุปกรณ์ประคบเย็นและร้อนโดยตรงบนผิวหนัง ก่อนใช้ต้องห่อด้วยถุงผ้าที่มีไว้ให้', english: 'Do not place the cold and hot pack directly on the skin. Before use, it must be wrapped in the cloth bag provided.' },
      ],
      [
        { thai: 'ห้ามนั่งทับหรือใช้แรงดันที่มากเกิน กดทับอุปกรณ์ประคบ เพราะจะทำให้อุปกรณ์ประคบแตกเสียหายและเกิดการรั่วไหล', english: 'Do not sit on the pack or press on it with too much pressure, because this will make it burst and leak.' },
        { thai: 'ห้ามใช้ขณะนอนหลับ', english: 'Do not use it while sleeping.' },
      ],
      [
        { thai: 'ควรดูแลเพื่อไม่ให้เนื้อเยื่อถูกทำลายเพราะความเย็นจัด (Frostbite) และการบาดเจ็บของเส้นประสาทส่วนปลาย (Superficial nerve injury)', english: 'Take care so that tissue is not destroyed by extreme cold (frostbite), and to avoid injury to the nerves near the skin (superficial nerve injury).' },
      ],
      [
        { thai: 'ควรระมัดระวังในการใช้เนื่องจากความร้อนอาจจะทำให้ผิวหนังไหม้พอง', english: 'You should use it with caution, because the heat may burn and blister the skin.' },
      ],
      [
        { thai: 'การใช้ความร้อนช่วยบรรเทาอาการปวด อาจทำให้เกิดการไหม้ผิวหนังเฉพาะที่', english: 'Using heat to help relieve pain may cause a skin burn in that spot.' },
      ],
      [
        { thai: 'หากพบอาการไม่สบายใดๆ ระหว่างการใช้อุปกรณ์ให้หยุดใช้ทันที', english: 'If you notice any discomfort while using the device, stop using it at once.' },
      ],
      [
        { thai: 'เมื่อใช้อุปกรณ์แล้ว อาการยังไม่ดีขึ้น ให้ปรึกษาแพทย์', english: 'If your symptoms are still not better after using the device, consult a doctor.' },
      ],
      [
        { thai: 'หากมีข้อสงสัย ให้ปรึกษาแพทย์', english: 'If you have any doubts, consult a doctor.' },
      ],
      [
        { thai: 'การดูแลรักษาอุปกรณ์', english: 'Taking care of the device' },
      ],
      [
        { thai: 'อุปกรณ์ประคบเย็นและร้อน เน็กซ์แคร์ โคลด์ฮอท คลาสสิค สามารถทำความสะอาดด้วยมือ ล้างด้วยสบู่อ่อน', english: 'The Nexcare ColdHot Classic cold and hot pack can be cleaned by hand, washed with mild soap.' },
        { thai: 'ห้ามใช้แอลกอฮอล์หรือตัวทำละลายเช็ดอุปกรณ์ประคบร้อนเย็น', english: 'Do not wipe the pack with alcohol or solvents.' },
        { thai: 'ควรเก็บให้พ้นจากแสง', english: 'It should be kept away from light.' },
      ],
      [
        { thai: 'การกำจัด/ทิ้ง', english: 'Disposal' },
      ],
      [
        { thai: 'สามารถทิ้งอุปกรณ์ประคบร้อนเย็น ในถังขยะทั่วไป', english: 'You can throw the pack away in an ordinary trash can.' },
      ],
    ],
    questions: [
      {
        thai: 'คนท้องควรทำอะไรก่อนใช้',
        english: 'What should a pregnant person do before using it?',
        answer: { thai: 'ถามหมอ', english: 'Ask a doctor' },
        wrong: [
          { thai: 'ออกกำลังกาย', english: 'Exercise' },
          { thai: 'อาบน้ำ', english: 'Take a shower' },
          { thai: 'กินข้าว', english: 'Have a meal' },
        ],
        why: 'It says "สำหรับสตรีมีครรภ์ ควรปรึกษาแพทย์ก่อนใช้". สตรีมีครรภ์ is the formal way to say คนท้อง, and แพทย์ is the formal word for หมอ.',
      },
      {
        thai: 'ถ้าอุปกรณ์รั่ว ควรทำอย่างไร',
        english: 'What should you do if the pack leaks?',
        answer: { thai: 'ทิ้งไปเลย', english: 'Just throw it away' },
        wrong: [
          { thai: 'ซ่อมแล้วใช้ต่อ', english: 'Repair it and keep using it' },
          { thai: 'แช่แข็งไว้', english: 'Keep it frozen' },
          { thai: 'ล้างด้วยแอลกอฮอล์', english: 'Wash it with alcohol' },
        ],
        why: 'It says "หากเกิดการรั่วไหลให้ทิ้ง". In instructions, หาก … ให้ + verb means "if …, do this".',
      },
      {
        thai: 'ข้อไหนที่ห้ามทำ',
        english: 'Which of these must you not do?',
        answer: { thai: 'ใช้ขณะนอนหลับ', english: 'Use it while asleep' },
        wrong: [
          { thai: 'ล้างด้วยสบู่อ่อน', english: 'Wash it with mild soap' },
          { thai: 'ใส่ถุงผ้าก่อนใช้', english: 'Put it in the cloth bag before use' },
          { thai: 'ทิ้งในถังขยะทั่วไป', english: 'Throw it away in an ordinary trash can' },
        ],
        why: 'The leaflet says "ห้ามใช้ขณะนอนหลับ". ห้าม + verb is a ban, stronger than ไม่ควร ("should not").',
      },
      {
        thai: 'ถ้าใช้แล้วรู้สึกไม่สบาย ต้องทำอะไร',
        english: 'What must you do if you feel unwell while using it?',
        answer: { thai: 'หยุดใช้ทันที', english: 'Stop using it at once' },
        wrong: [
          { thai: 'ใช้ต่ออีกยี่สิบนาที', english: 'Use it for another twenty minutes' },
          { thai: 'ทำให้ร้อนขึ้น', english: 'Make it hotter' },
          { thai: 'เปลี่ยนถุงผ้า', english: 'Change the cloth bag' },
        ],
        why: 'It says "ให้หยุดใช้ทันที". ใดๆ after a noun is a formal "any": อาการไม่สบายใดๆ is any discomfort at all.',
      },
    ],
  },
];
