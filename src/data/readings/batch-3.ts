import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['พลอย', 'phlɔɔi', 'Ploy (a nickname)'],
  ['นุ่น', 'nûn', 'Noon (a nickname)'],
  ['เจน', 'ceen', 'Jane (a nickname)'],
  ['นภา', 'ná phaa', "Napha (woman's name)"],
  ['ก้อง', 'kɔ̂ɔŋ', 'Kong (a nickname)'],
  ['ต่อมา', 'tɔ̀ɔ maa', 'later, afterwards'],
  ['แล้วค่อย', 'lɛ́ɛw khɔ̂i', 'and then (only after that)'],
  ['เดินเล่น', 'dəən lêen', 'to take a stroll'],
  ['กว่าจะ', 'kwàa cà', 'by the time (after a long while)'],
  ['ถึงแม้', 'thɯ̌ŋ mɛ́ɛ', 'even though'],
  ['หมดแรง', 'mòt rɛɛŋ', 'to be worn out, to have no strength left'],
  ['ยอดเขา', 'yɔ̂ɔt khǎu', 'mountaintop'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['หมด', /\ball gone home\b/i, 'mòt', 'all, every one'],
  ['เบา', /\bsaid softly\b/i, 'bau', 'softly, quietly'],
  ['ไว้', /\b(booked for next month|take a picture of the bus)\b/i, 'wái', '(after a verb) ahead of time, for later'],
  ['ป้า', /\b(kind older woman|the woman)\b/i, 'pâa', 'auntie (polite word for an older woman)'],
  ['กลับ', /\bran on ahead\b/i, 'klàp', 'instead, on the contrary'],
  ['สิ', /\bget to come again next month\b/i, 'sì', 'of course, sure (stresses the word before it)'],
  ['นุ่น', /\bNoon\b/, 'nûn', 'Noon (a nickname)'],
  ['ได้', /\b(had a chance to swim|got to (go home|eat)|get to come again|wanted a picture of her|got some water)\b/i, 'dâi', 'to get / to get to (do something)'],
  ['ที่', /\bsecond bottle\b/i, 'thîi', '(makes a number an order: ที่สอง = second)'],
  ['แล้ว', /\b(at the beach anymore|no longer free)\b/i, 'lɛ́ɛw', 'anymore (ไม่ … แล้ว = not … anymore)'],
  [
    'แล้ว',
    /\b(ran into the water and|and walked on|had come down|(smiled|laughed) and said|the view and said|this house instead|then (went|waited|sat|walked)|sat and waited|called the ranger and)\b/i,
    'lɛ́ɛw',
    'and then, and',
  ],
  ['เร็ว', /\bgo home early\b/i, 'rew', 'early / fast'],
  ['ให้', /\b(asked the driver to|told the driver to|advise them to do|told him to rest|waited for help|to arrive before the afternoon)\b/i, 'hâi', '(before a person or action) to have someone do (บอกให้ = to tell someone to)'],
  ['ให้', /\bprepare enough water\b/i, 'hâi', 'so that it is (before the result: ให้พอ = so it is enough)'],
  ['ให้', /\bfound them a free room\b/i, 'hâi', 'for, to (someone)'],
  ['จะ', /\beven though I was slower\b/i, 'cà', '(goes with ถึงแม้ "even though"; not future here)'],
  ['ขึ้น', /\bwhat happened after Kong\b/i, 'khɯ̂n', 'up (เกิดขึ้น: to happen)'],
];

export const READINGS: Reading[] = [
  {
    id: 's011',
    level: 1,
    title: { thai: 'วันฝนตกที่ทะเล', english: 'A rainy day at the beach' },
    paragraphs: [
      [
        { thai: 'พลอยไปเที่ยวทะเลกับพี่ชาย', english: 'Ploy went to the beach with her older brother.' },
        { thai: 'วันนั้นอากาศดี แต่คนเยอะมาก', english: 'The weather was nice that day, but it was very crowded.' },
        { thai: 'พลอยอยากว่ายน้ำ แต่พี่ชายหิว', english: 'Ploy wanted to swim, but her brother was hungry.' },
      ],
      [
        { thai: 'พี่ชายบอกว่า "กินข้าวก่อนนะ แล้วค่อยว่ายน้ำ"', english: 'Her brother said, "Let\'s eat first, and then swim."' },
        { thai: 'พลอยกินเร็วมาก เพราะอยากลงน้ำ', english: 'Ploy ate very fast because she wanted to get in the water.' },
      ],
      [
        { thai: 'พอกินเสร็จ ฝนก็ตกหนัก', english: 'As soon as they finished eating, it started to rain hard.' },
        { thai: 'ทุกคนวิ่งเข้ามาในร้านอาหาร', english: 'Everyone ran into the restaurant.' },
        { thai: 'พลอยเสียใจ เพราะยังไม่ได้ว่ายน้ำเลย', english: 'Ploy was sad because she had not had a chance to swim yet.' },
      ],
      [
        { thai: 'หนึ่งชั่วโมงต่อมา ฝนหยุดตก', english: 'One hour later, the rain stopped.' },
        { thai: 'คนอื่นกลับบ้านหมดแล้ว เหลือแค่พลอยกับพี่ชาย', english: 'The other people had all gone home, and only Ploy and her brother were left.' },
        { thai: 'พลอยวิ่งลงน้ำแล้วพูดว่า "ขอบคุณนะ ฝน"', english: 'Ploy ran into the water and said, "Thank you, rain."' },
      ],
    ],
    questions: [
      {
        thai: 'พี่ชายอยากทำอะไรก่อน',
        english: 'What did the brother want to do first?',
        answer: { thai: 'กินข้าว', english: 'Eat' },
        wrong: [
          { thai: 'ว่ายน้ำ', english: 'Swim' },
          { thai: 'กลับบ้าน', english: 'Go home' },
          { thai: 'ถ่ายรูป', english: 'Take photos' },
        ],
        why: 'He was hungry, so he said "กินข้าวก่อนนะ แล้วค่อยว่ายน้ำ". The pattern ก่อน ... แล้วค่อย ... means "first ..., and then ...".',
      },
      {
        thai: 'ทำไมพลอยกินข้าวเร็ว',
        english: 'Why did Ploy eat fast?',
        answer: { thai: 'เพราะอยากไปว่ายน้ำ', english: 'Because she wanted to go swimming' },
        wrong: [
          { thai: 'เพราะหิวมาก', english: 'Because she was very hungry' },
          { thai: 'เพราะฝนกำลังตก', english: 'Because it was raining' },
          { thai: 'เพราะอยากกลับบ้าน', english: 'Because she wanted to go home' },
        ],
        why: 'The story says "เพราะอยากลงน้ำ" (because she wanted to get in the water). It was her brother who was hungry, and the rain came after the meal.',
      },
      {
        thai: 'ตอนฝนตก ทุกคนทำอะไร',
        english: 'What did everyone do when it rained?',
        answer: { thai: 'เข้าไปในร้านอาหาร', english: 'Went into the restaurant' },
        wrong: [
          { thai: 'ว่ายน้ำในทะเล', english: 'Swam in the sea' },
          { thai: 'กลับบ้านทันที', english: 'Went home right away' },
          { thai: 'ไปซื้อร่ม', english: 'Went to buy umbrellas' },
        ],
        why: 'When the rain came, "ทุกคนวิ่งเข้ามาในร้านอาหาร" (everyone ran into the restaurant). The other people went home only after the rain stopped.',
      },
      {
        thai: 'ทำไมพลอยขอบคุณฝน',
        english: 'Why did Ploy thank the rain?',
        answer: { thai: 'เพราะที่ทะเลไม่มีคนอื่นแล้ว', english: 'Because there was no one else at the beach anymore' },
        wrong: [
          { thai: 'เพราะเธอไม่ชอบว่ายน้ำ', english: 'Because she did not like swimming' },
          { thai: 'เพราะเธอได้กลับบ้านเร็ว', english: 'Because she got to go home early' },
          { thai: 'เพราะพี่ชายได้กินข้าว', english: 'Because her brother got to eat' },
        ],
        why: 'After the rain, "คนอื่นกลับบ้านหมดแล้ว" (the other people had all gone home), so Ploy and her brother had the beach to themselves. A verb + หมดแล้ว can mean that everyone has done it.',
      },
    ],
  },
  {
    id: 's012',
    level: 1,
    title: { thai: 'กระเป๋าสีแดง', english: 'The red bag' },
    paragraphs: [
      [
        { thai: 'นุ่นไปเดินเล่นที่ตลาดกลางคืน', english: 'Noon went for a stroll at the night market.' },
        { thai: 'เธอเห็นกระเป๋าสีแดงสวยมาก', english: 'She saw a very pretty red bag.' },
        { thai: 'แม่ค้าบอกว่า "ใบนี้สี่ร้อยบาทค่ะ"', english: 'The seller said, "This one is four hundred baht."' },
      ],
      [
        { thai: 'นุ่นมีเงินแค่สามร้อยบาท', english: 'Noon only had three hundred baht.' },
        { thai: 'เธอถามว่า "ลดหน่อยได้ไหมคะ"', english: 'She asked, "Can you lower the price a little?"' },
        { thai: 'แม่ค้าตอบว่า "สามร้อยห้าสิบได้ค่ะ"', english: 'The seller answered, "Three hundred and fifty is OK."' },
      ],
      [
        { thai: 'นุ่นพูดว่า "ขอบคุณค่ะ" แล้วเดินต่อ', english: 'Noon said, "Thank you," and walked on.' },
        { thai: 'แม่ค้ารีบเรียก "น้องคะ สามร้อยก็ได้ค่ะ"', english: 'The seller quickly called out, "Miss, three hundred is fine too."' },
        { thai: 'นุ่นดีใจและซื้อทันที', english: 'Noon was happy and bought it right away.' },
      ],
      [
        { thai: 'คืนนั้นเธอเดินกลับบ้าน', english: 'That night she walked home.' },
        { thai: 'กระเป๋าสวย แต่ข้างในไม่มีเงินเลย', english: 'The bag was pretty, but there was no money inside at all.' },
      ],
    ],
    questions: [
      {
        thai: 'นุ่นจ่ายเงินกี่บาท',
        english: 'How many baht did Noon pay?',
        answer: { thai: 'สามร้อยบาท', english: 'Three hundred baht' },
        wrong: [
          { thai: 'สองร้อยบาท', english: 'Two hundred baht' },
          { thai: 'สามร้อยห้าสิบบาท', english: 'Three hundred and fifty baht' },
          { thai: 'สี่ร้อยบาท', english: 'Four hundred baht' },
        ],
        why: 'The price began at 400 and went down to 350, but the last offer was "สามร้อยก็ได้ค่ะ". Here ก็ได้ means "that is fine too".',
      },
      {
        thai: 'ทำไมนุ่นไม่ซื้อกระเป๋าตอนแรก',
        english: 'Why did Noon not buy the bag at first?',
        answer: { thai: 'เพราะเงินไม่พอ', english: 'Because she did not have enough money' },
        wrong: [
          { thai: 'เพราะกระเป๋าไม่สวย', english: 'Because the bag was not pretty' },
          { thai: 'เพราะไม่ชอบสีแดง', english: 'Because she did not like red' },
          { thai: 'เพราะกระเป๋าเล็กเกินไป', english: 'Because the bag was too small' },
        ],
        why: 'The bag was 400 baht, but "นุ่นมีเงินแค่สามร้อยบาท" (Noon only had 300 baht). แค่ before a number means "only".',
      },
      {
        thai: 'ทำไมแม่ค้าเรียกนุ่น',
        english: 'Why did the seller call to Noon?',
        answer: { thai: 'เพราะอยากขายกระเป๋า', english: 'Because she wanted to sell the bag' },
        wrong: [
          { thai: 'เพราะนุ่นลืมเงิน', english: 'Because Noon forgot her money' },
          { thai: 'เพราะอยากคืนเงินให้นุ่น', english: 'Because she wanted to give Noon her money back' },
          { thai: 'เพราะอยากซื้อกระเป๋าของนุ่น', english: "Because she wanted to buy Noon's bag" },
        ],
        why: 'Noon was walking away, so the seller offered a lower price, "สามร้อยก็ได้ค่ะ", to make the sale.',
      },
      {
        thai: 'ทำไมคืนนั้นนุ่นเดินกลับบ้าน',
        english: 'Why did Noon walk home that night?',
        answer: { thai: 'เพราะใช้เงินหมดแล้ว', english: 'Because she had spent all her money' },
        wrong: [
          { thai: 'เพราะบ้านอยู่ใกล้ตลาด', english: 'Because her home was near the market' },
          { thai: 'เพราะชอบเดินตอนกลางคืน', english: 'Because she liked walking at night' },
          { thai: 'เพราะกระเป๋าเงินหาย', english: 'Because her wallet was lost' },
        ],
        why: 'She had 300 baht and the bag cost 300, so "ข้างในไม่มีเงินเลย" (there was no money inside at all). ไม่ ... เลย means "not at all".',
      },
    ],
  },
  {
    id: 's013',
    level: 2,
    title: { thai: 'รถทัวร์ไปเชียงใหม่', english: 'The bus to Chiang Mai' },
    paragraphs: [
      [
        { thai: 'เจนนั่งรถทัวร์ไปหาเพื่อนที่เชียงใหม่', english: 'Jane took a bus to see a friend in Chiang Mai.' },
        { thai: 'เธอไม่เคยเดินทางไกลคนเดียวมาก่อน', english: 'She had never traveled far alone before.' },
        { thai: 'ข้างๆ เธอมีป้าใจดีคนหนึ่ง ป้าแบ่งขนมให้เธอกิน', english: 'Next to her was a kind older woman, who shared her snacks with her.' },
      ],
      [
        { thai: 'ตอนเที่ยงคืน รถจอดพักยี่สิบนาที', english: 'At midnight, the bus stopped for a twenty-minute break.' },
        { thai: 'เจนลงไปกินก๋วยเตี๋ยว', english: 'Jane got off and ate some noodles.' },
        { thai: 'ตอนกลับมา เธอเห็นรถทัวร์สีฟ้าสิบคัน', english: 'When she came back, she saw ten blue buses.' },
        { thai: 'เธอจำไม่ได้ว่ารถของตัวเองคือคันไหน โทรศัพท์ก็อยู่บนรถ', english: 'She could not remember which bus was hers, and her phone was on the bus.' },
      ],
      [
        { thai: 'ตอนที่เจนกำลังจะร้องไห้ ก็มีคนตะโกนว่า "หนู ทางนี้"', english: 'Just as Jane was about to cry, someone shouted, "Over here, dear!"' },
        { thai: 'ป้าขอให้คนขับรอ แล้วลงมาหาเธอเอง', english: 'The woman had asked the driver to wait and had come down to look for her herself.' },
      ],
      [
        { thai: 'ตอนเช้า รถถึงเชียงใหม่ เจนช่วยป้าถือกระเป๋า', english: 'In the morning, the bus reached Chiang Mai, and Jane helped the woman carry her bag.' },
        { thai: 'ป้ายิ้มแล้วบอกว่า "คราวหน้าอย่าลืมถ่ายรูปรถไว้นะ"', english: 'The woman smiled and said, "Next time, don\'t forget to take a picture of the bus."' },
      ],
    ],
    questions: [
      {
        thai: 'เจนไปเชียงใหม่ทำไม',
        english: 'Why did Jane go to Chiang Mai?',
        answer: { thai: 'ไปเยี่ยมเพื่อน', english: 'To visit a friend' },
        wrong: [
          { thai: 'ไปเยี่ยมป้า', english: 'To visit her aunt' },
          { thai: 'ไปทำงาน', english: 'To work' },
          { thai: 'ไปเรียนหนังสือ', english: 'To study' },
        ],
        why: 'She took the bus "ไปหาเพื่อนที่เชียงใหม่". ไปหา + a person means "to go to see someone". The ป้า was a stranger on the bus.',
      },
      {
        thai: 'ทำไมเจนหารถของตัวเองไม่เจอ',
        english: 'Why could Jane not find her bus?',
        answer: { thai: 'เพราะมีรถสีเดียวกันหลายคัน', english: 'Because there were many buses of the same color' },
        wrong: [
          { thai: 'เพราะรถออกไปก่อนแล้ว', english: 'Because the bus had already left' },
          { thai: 'เพราะรถย้ายไปจอดที่อื่น', english: 'Because the bus had moved to park somewhere else' },
          { thai: 'เพราะเธอเดินไปไกลเกินไป', english: 'Because she had walked too far' },
        ],
        why: 'When she came back there were "รถทัวร์สีฟ้าสิบคัน" (ten blue buses), and she could not remember which was hers. คัน is the counting word for vehicles.',
      },
      {
        thai: 'ป้าทำอะไรเมื่อเจนยังไม่กลับมาที่รถ',
        english: 'What did the woman do when Jane had not come back to the bus?',
        answer: { thai: 'บอกให้คนขับรอ แล้วไปหาเธอ', english: 'Told the driver to wait, then went to find her' },
        wrong: [
          { thai: 'โทรหาเธอ แล้วรออยู่บนรถ', english: 'Called her, then waited on the bus' },
          { thai: 'ขอให้คนขับลงไปหาเธอ', english: 'Asked the driver to get off and find her' },
          { thai: 'เอากระเป๋าของเธอลงจากรถ', english: 'Took her bag off the bus' },
        ],
        why: 'The story says "ขอให้คนขับรอ แล้วลงมาหาเธอเอง". ขอให้ + person + verb means "to ask someone to do something", and เอง shows the woman went herself.',
      },
      {
        thai: 'ทำไมคราวหน้าเจนควรถ่ายรูปรถ',
        english: 'Why should Jane take a picture of the bus next time?',
        answer: { thai: 'เพราะครั้งนี้เธอจำรถไม่ได้', english: 'Because this time she could not remember her bus' },
        wrong: [
          { thai: 'เพราะรถทัวร์คันนี้สวยมาก', english: 'Because this bus was very pretty' },
          { thai: 'เพราะเพื่อนของเธออยากเห็นรถ', english: 'Because her friend wanted to see the bus' },
          { thai: 'เพราะป้าอยากได้รูปของเธอ', english: 'Because the woman wanted a picture of her' },
        ],
        why: 'Jane\'s problem was "จำไม่ได้ว่ารถของตัวเองคือคันไหน", so a photo would help next time. Verb + ไม่ได้ means "could not".',
      },
    ],
  },
  {
    id: 's014',
    level: 2,
    title: { thai: 'จองผิดวัน', english: 'Booked for the wrong day' },
    paragraphs: [
      [
        { thai: 'นภากับวิชัยขับรถไปเที่ยวทะเล', english: 'Napha and Wichai drove to the sea for a trip.' },
        { thai: 'รถติดมาก กว่าจะถึงโรงแรมก็สองทุ่มแล้ว', english: 'Traffic was terrible, and it was already 8 p.m. by the time they reached the hotel.' },
      ],
      [
        { thai: 'พนักงานหาชื่อนภาในคอมพิวเตอร์ แต่ไม่เจอ', english: "The clerk looked for Napha's name on the computer but could not find it." },
        { thai: 'นภาแน่ใจว่าจองแล้ว เลยเปิดอีเมลให้ดู', english: 'Napha was sure she had booked, so she opened the email to show the clerk.' },
        { thai: 'พนักงานพูดเบาๆ ว่า "คุณจองไว้เดือนหน้าค่ะ"', english: 'The clerk said softly, "You booked for next month."' },
      ],
      [
        { thai: 'คืนนั้นโรงแรมไม่มีห้องว่างเลย', english: 'The hotel had no free rooms at all that night.' },
        { thai: 'นภาขอโทษ แต่วิชัยหัวเราะแล้วพูดว่า "ดีสิ เดือนหน้าเราจะได้มาอีก"', english: 'Napha apologized, but Wichai laughed and said, "Great, we\'ll get to come again next month."' },
        { thai: 'พนักงานเลยโทรหาป้า ซึ่งมีบ้านให้เช่าใกล้ๆ', english: 'So the clerk called her aunt, who had a house for rent nearby.' },
      ],
      [
        { thai: 'บ้านหลังนั้นเล็กแต่เงียบ ได้ยินเสียงทะเลทั้งคืน', english: 'That house was small but quiet, and they could hear the sea all night.' },
        { thai: 'เช้าวันต่อมา นภายกเลิกห้องที่โรงแรม แล้วจองบ้านหลังนี้แทน', english: 'The next morning, Napha canceled the hotel room and booked this house instead.' },
        { thai: 'ครั้งนี้เธอดูวันที่ซ้ำสามรอบก่อนจ่ายเงิน', english: 'This time she checked the date three times before paying.' },
      ],
    ],
    questions: [
      {
        thai: 'ทำไมพนักงานหาชื่อนภาไม่เจอ',
        english: "Why could the clerk not find Napha's name?",
        answer: { thai: 'เพราะนภาจองผิดเดือน', english: 'Because Napha booked the wrong month' },
        wrong: [
          { thai: 'เพราะนภาลืมจองห้อง', english: 'Because Napha forgot to book a room' },
          { thai: 'เพราะนภาไปผิดโรงแรม', english: 'Because Napha went to the wrong hotel' },
          { thai: 'เพราะคอมพิวเตอร์เสีย', english: 'Because the computer was broken' },
        ],
        why: 'The clerk saw the email and said "คุณจองไว้เดือนหน้าค่ะ" (you booked for next month). ผิด after a verb means doing it wrong: จองผิด, ไปผิด.',
      },
      {
        thai: 'วิชัยรู้สึกอย่างไรตอนที่นภาขอโทษ',
        english: 'How did Wichai feel when Napha apologized?',
        answer: { thai: 'ไม่โกรธ และคิดว่าเป็นเรื่องตลก', english: 'He was not angry and thought it was funny' },
        wrong: [
          { thai: 'โกรธ และอยากกลับบ้านทันที', english: 'He was angry and wanted to go home right away' },
          { thai: 'เสียใจ เพราะจะไม่ได้มาอีก', english: 'He was sad because he would not get to come again' },
          { thai: 'กลัว เพราะคืนนี้ไม่มีห้อง', english: 'He was scared because they had no room tonight' },
        ],
        why: 'Wichai "หัวเราะ" (laughed) and said "ดีสิ เดือนหน้าเราจะได้มาอีก". จะได้ here means "will get to".',
      },
      {
        thai: 'พนักงานช่วยนภากับวิชัยอย่างไร',
        english: 'How did the clerk help Napha and Wichai?',
        answer: { thai: 'ติดต่อป้าที่มีบ้านให้เช่า', english: 'She contacted her aunt, who had a house for rent' },
        wrong: [
          { thai: 'หาห้องว่างในโรงแรมให้', english: 'She found them a free room in the hotel' },
          { thai: 'คืนเงินค่าห้องให้ทั้งหมด', english: 'She gave back all the money for the room' },
          { thai: 'ให้ไปนอนที่บ้านของเธอเอง', english: 'She let them sleep at her own house' },
        ],
        why: 'The hotel was full, so she "โทรหาป้า ซึ่งมีบ้านให้เช่า". ซึ่ง adds more about the noun before it, like "who" or "which".',
      },
      {
        thai: 'ทำไมนภายกเลิกห้องที่โรงแรม',
        english: 'Why did Napha cancel the hotel room?',
        answer: { thai: 'เพราะชอบบ้านของป้ามากกว่า', english: "Because she liked the aunt's house more" },
        wrong: [
          { thai: 'เพราะโรงแรมแพงเกินไป', english: 'Because the hotel was too expensive' },
          { thai: 'เพราะเดือนหน้าไม่ว่างแล้ว', english: 'Because she was no longer free next month' },
          { thai: 'เพราะวิชัยไม่อยากมาอีก', english: 'Because Wichai did not want to come again' },
        ],
        why: 'After a quiet night by the sea she canceled the room "แล้วจองบ้านหลังนี้แทน". แทน at the end means "instead", so she still planned to come back.',
      },
    ],
  },
  {
    id: 's015',
    level: 3,
    title: { thai: 'น้ำขวดเดียวก็พอ', english: 'One bottle of water is enough' },
    paragraphs: [
      [
        { thai: 'เดือนที่แล้ว ผมกับก้องไปเดินขึ้นภูเขาที่เชียงใหม่', english: 'Last month, Kong and I went hiking up a mountain in Chiang Mai.' },
        { thai: 'เจ้าหน้าที่เตือนว่า "เอาน้ำไปคนละสองขวด และเดินเท่าที่ไหวนะครับ"', english: 'The ranger warned us, "Take two bottles of water each, and only walk as far as you can manage."' },
        { thai: 'ก้องหัวเราะแล้วบอกว่า "ภูเขาเล็กแค่นี้ น้ำขวดเดียวก็พอ"', english: 'Kong laughed and said, "It\'s such a small mountain. One bottle of water is enough."' },
      ],
      [
        { thai: 'แทนที่จะเดินช้าๆ ก้องกลับวิ่งนำหน้าไป', english: 'Instead of walking slowly, Kong ran on ahead.' },
        { thai: 'ส่วนผมเดินไปเรื่อยๆ และหยุดพักทุกชั่วโมง', english: 'As for me, I walked at a steady pace and stopped to rest every hour.' },
        { thai: 'ถึงแม้ผมจะช้ากว่า แต่ก็ไม่ค่อยเหนื่อย', english: 'Even though I was slower, I was not very tired.' },
      ],
      [
        { thai: 'พอถึงครึ่งทาง ก็เห็นก้องนั่งใต้ต้นไม้', english: 'When I reached the halfway point, I saw Kong sitting under a tree.' },
        { thai: 'น้ำหมดแล้ว และเขาเจ็บขาจนเดินแทบไม่ไหว', english: 'His water was all gone, and his legs hurt so much that he could hardly walk.' },
        { thai: 'ผมยื่นน้ำขวดที่สองให้ แล้วนั่งพักเป็นเพื่อน', english: 'I handed him my second bottle of water, then sat and rested to keep him company.' },
      ],
      [
        { thai: 'หลังจากนั้นเราค่อยๆ เดินไปด้วยกันจนถึงยอดเขา', english: 'After that, we slowly walked on together until we reached the top.' },
        { thai: 'ก้องมองวิวแล้วพูดเบาๆ ว่า "เจ้าหน้าที่พูดถูก คราวหน้าเอาน้ำมาสามขวดดีกว่า"', english: 'Kong looked at the view and said softly, "The ranger was right. Next time I\'d better bring three bottles of water."' },
        { thai: 'ผมยิ้ม เพราะเท่าที่จำได้ เขาไม่เคยยอมรับว่าตัวเองผิดเลย', english: 'I smiled, because as far as I could remember, he had never admitted he was wrong.' },
      ],
    ],
    questions: [
      {
        thai: 'เจ้าหน้าที่แนะนำให้ทำอะไร',
        english: 'What did the ranger advise them to do?',
        answer: { thai: 'เตรียมน้ำให้พอ และอย่าฝืนเดินถ้าไม่ไหว', english: 'Prepare enough water, and not force themselves to walk if they could not manage' },
        wrong: [
          { thai: 'รีบเดินขึ้นภูเขา เพื่อให้ถึงก่อนบ่าย', english: 'Hurry up the mountain to arrive before the afternoon' },
          { thai: 'หยุดพักทุกชั่วโมง และกินข้าวก่อน', english: 'Stop to rest every hour, and eat first' },
          { thai: 'เดินไปด้วยกัน และแบ่งน้ำกันดื่ม', english: 'Walk together and share their water' },
        ],
        why: 'The ranger said "เดินเท่าที่ไหวนะครับ" and told them to take two bottles each. เท่าที่ + verb means "as much as", so เท่าที่ไหว is "as much as you can manage".',
      },
      {
        thai: 'ทำไมก้องต้องหยุดนั่งใต้ต้นไม้',
        english: 'Why did Kong have to stop and sit under a tree?',
        answer: { thai: 'เพราะรีบขึ้นภูเขาจนหมดแรง และไม่มีน้ำเหลือ', english: 'Because he rushed up the mountain until he had no energy, and had no water left' },
        wrong: [
          { thai: 'เพราะอยากรอเพื่อน และดูวิวไปด้วย', english: 'Because he wanted to wait for his friend and enjoy the view' },
          { thai: 'เพราะฝนตกหนัก และทางเดินอันตราย', english: 'Because it was raining hard and the path was dangerous' },
          { thai: 'เพราะเจ้าหน้าที่บอกให้พัก และห้ามเดินต่อ', english: 'Because the ranger told him to rest and not to walk on' },
        ],
        why: 'He ran ahead "แทนที่จะเดินช้าๆ", then his water was gone and he "เดินแทบไม่ไหว" (could hardly walk). แทนที่จะ + verb means "instead of doing".',
      },
      {
        thai: 'หลังจากก้องได้น้ำแล้ว เกิดอะไรขึ้น',
        english: 'What happened after Kong got some water?',
        answer: { thai: 'ทั้งสองคนพัก แล้วเดินต่อจนถึงยอดเขา', english: 'The two of them rested, then walked on until they reached the top' },
        wrong: [
          { thai: 'ทั้งสองคนพัก แล้วเดินกลับลงมาทันที', english: 'The two of them rested, then walked back down right away' },
          { thai: 'ก้องนั่งรอ แล้วเพื่อนขึ้นไปคนเดียว', english: 'Kong sat and waited, and his friend went up alone' },
          { thai: 'ก้องโทรหาเจ้าหน้าที่ แล้วรอให้มาช่วย', english: 'Kong called the ranger and waited for help' },
        ],
        why: 'They sat and rested, and then "ค่อยๆ เดินไปด้วยกันจนถึงยอดเขา". ค่อยๆ + verb means doing something slowly, little by little.',
      },
      {
        thai: 'เรื่องนี้สอนอะไรเรา',
        english: 'What does this story teach us?',
        answer: { thai: 'ถ้ามั่นใจเกินไป อาจเกิดปัญหาได้', english: 'If we are too confident, problems can happen' },
        wrong: [
          { thai: 'คนที่เริ่มเร็วกว่ามักจะถึงก่อน', english: 'People who start faster usually arrive first' },
          { thai: 'เราไม่ควรไปเที่ยวกับเพื่อนสนิท', english: 'We should not travel with close friends' },
          { thai: 'การเดินคนเดียวดีกว่าเดินกับเพื่อน', english: 'Walking alone is better than walking with a friend' },
        ],
        why: 'Kong said "น้ำขวดเดียวก็พอ" and ignored the warning, but in the end he admitted "เจ้าหน้าที่พูดถูก" (the ranger was right).',
      },
    ],
  },
];
