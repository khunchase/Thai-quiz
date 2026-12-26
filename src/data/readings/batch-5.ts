import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['กระต่ายตื่นตูม', 'krà tàai tɯ̀ɯn tuum', 'someone who panics over nothing (idiom: a rabbit startled by a thud)'],
  ['ตูม', 'tuum', 'boom, thud (a loud, heavy sound)'],
  ['จู่ๆ', 'cùu cùu', 'suddenly, out of nowhere'],
  ['สิงโต', 'sǐŋ too', 'lion'],
  ['ต้นมะพร้าว', 'tôn má phráau', 'coconut tree'],
  ['แผ่นดิน', 'phɛ̀ɛn din', 'land, the earth'],
  ['โดยไม่', 'dooi mâi', 'without (doing)'],
  ['ต่างก็', 'tàaŋ kɔ̂ɔ', 'all, each of them'],
  ['เต็มไปหมด', 'tem pai mòt', 'all over the place, everywhere'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['พื้น', /\bon the ground\b/i, 'phɯ́ɯn', 'ground, floor'],
  ['ให้', /\b(checking carefully|deer told it to|make other people)\b/i, 'hâi', 'to have, to make (someone do) / so that it is (ดูให้ดี = to look carefully)'],
  ['อยู่', /^(What was the rabbit doing|It was (sleeping|eating a coconut|talking with the deer|running around))\b/, 'yùu', '(still going on: …ing)'],
  ['ถึง', /^Why did the rabbit\b/, 'thɯ̌ŋ', 'so, then (after ทำไม)'],
  ['แล้ว', /\b(hears news and panics|sees that others are afraid)\b/, 'lɛ́ɛw', 'and then'],
  ['ใส่', /\bfell on its head\b/, 'sài', 'onto, at'],
  ['กับ', /\bbut the deer and the rabbit\b/, 'kàp', 'and'],
  ['ไหน', /\bnone of them saw\b/i, 'nǎi', 'any, which (ไม่มีตัวไหน = none of them)'],
];

export const READINGS: Reading[] = [
  {
    id: 's021',
    level: 3,
    title: { thai: 'กระต่ายตื่นตูม', english: 'The Rabbit That Panicked at a Thud' },
    paragraphs: [
      [
        {
          thai: 'บ่ายวันหนึ่ง กระต่ายตัวหนึ่งนอนหลับอยู่ใต้ต้นมะพร้าว',
          english: 'One afternoon, a rabbit was asleep under a coconut tree.',
        },
        {
          thai: 'จู่ๆ ก็มีเสียงดังตูม',
          english: 'Suddenly there was a loud thud.',
        },
        {
          thai: 'กระต่ายคิดว่าแผ่นดินกำลังถล่ม จึงวิ่งหนีโดยไม่หันกลับไปดูเลย',
          english: 'The rabbit thought the earth was collapsing, so it ran away without looking back at all.',
        },
      ],
      [
        {
          thai: 'ระหว่างทางกระต่ายเจอกวาง จึงร้องว่า "หนีเร็ว แผ่นดินกำลังถล่ม"',
          english: 'On the way, the rabbit met a deer, so it cried out, "Run, quick! The earth is collapsing!"',
        },
        {
          thai: 'กวางตกใจ รีบไปบอกช้างต่อ',
          english: 'The deer was startled and hurried off to pass the news on to an elephant.',
        },
        {
          thai: 'ไม่นาน สัตว์ทั้งป่าต่างก็วิ่งหนีกันจนฝุ่นเต็มไปหมด',
          english: 'Before long, all the animals in the forest were running away, until there was dust everywhere.',
        },
      ],
      [
        {
          thai: 'แต่สิงโตยืนขวางทางและถามว่า "ใครเห็นกับตาบ้าง"',
          english: 'But a lion stood in their way and asked, "Who saw it with their own eyes?"',
        },
        {
          thai: 'ช้างได้ยินมาจากกวาง ส่วนกวางได้ยินมาจากกระต่าย',
          english: 'The elephant had heard it from the deer, and the deer had heard it from the rabbit.',
        },
        {
          thai: 'กระต่ายตอบว่า "ฉันไม่เห็นหรอก ได้ยินแต่เสียง"',
          english: 'The rabbit answered, "I didn\'t see it. I only heard the sound."',
        },
      ],
      [
        {
          thai: 'สิงโตจึงพาทุกตัวกลับไปดูที่ต้นมะพร้าว',
          english: 'So the lion took them all back to the coconut tree to look.',
        },
        {
          thai: 'แผ่นดินยังอยู่เหมือนเดิม มีแค่มะพร้าวลูกหนึ่งตกอยู่บนพื้น',
          english: 'The earth was still there, the same as before, and there was only a coconut lying on the ground.',
        },
        {
          thai: 'คนไทยจึงเรียกคนที่ตกใจง่ายโดยไม่ดูให้ดีก่อนว่า "กระต่ายตื่นตูม"',
          english: 'That is why Thai people call someone who is easily alarmed without checking carefully first "a rabbit panicking at a thud."',
        },
      ],
    ],
    questions: [
      {
        thai: 'ตอนที่มีเสียงดัง กระต่ายกำลังทำอะไรอยู่',
        english: 'What was the rabbit doing when there was a loud sound?',
        answer: { thai: 'กำลังนอนหลับอยู่', english: 'It was sleeping.' },
        wrong: [
          { thai: 'กำลังกินมะพร้าวอยู่', english: 'It was eating a coconut.' },
          { thai: 'กำลังคุยกับกวางอยู่', english: 'It was talking with the deer.' },
          { thai: 'กำลังวิ่งเล่นอยู่', english: 'It was running around playing.' },
        ],
        why: 'The story opens with the rabbit นอนหลับอยู่ใต้ต้นมะพร้าว, asleep under a coconut tree. The sound comes right after that.',
      },
      {
        thai: 'ทำไมกระต่ายถึงวิ่งหนี',
        english: 'Why did the rabbit run away?',
        answer: { thai: 'เพราะคิดว่าแผ่นดินกำลังถล่ม', english: 'Because it thought the earth was collapsing.' },
        wrong: [
          { thai: 'เพราะเห็นสิงโตกำลังเดินมา', english: 'Because it saw a lion walking toward it.' },
          { thai: 'เพราะกวางบอกให้รีบหนี', english: 'Because the deer told it to run away quickly.' },
          { thai: 'เพราะมะพร้าวตกใส่หัว', english: 'Because a coconut fell on its head.' },
        ],
        why: 'It heard the thud and คิดว่าแผ่นดินกำลังถล่ม, thought the earth was collapsing. The deer and the lion only come in later.',
      },
      {
        thai: 'เมื่อกลับไปที่ต้นมะพร้าว สัตว์ทุกตัวเจออะไร',
        english: 'When they went back to the coconut tree, what did all the animals find?',
        answer: { thai: 'มะพร้าวลูกหนึ่งบนพื้น', english: 'A coconut on the ground' },
        wrong: [
          { thai: 'ต้นมะพร้าวล้มอยู่บนพื้น', english: 'The coconut tree lying fallen on the ground' },
          { thai: 'แผ่นดินที่ถล่มลงไป', english: 'Ground that had caved in' },
          { thai: 'กระต่ายอีกตัวหนึ่ง', english: 'Another rabbit' },
        ],
        why: 'There was only มะพร้าวลูกหนึ่งตกอยู่บนพื้น, one coconut lying on the ground. The earth was เหมือนเดิม, the same as before.',
      },
      {
        thai: 'เรารู้อะไรเกี่ยวกับช้าง กวาง และกระต่าย',
        english: 'What do we learn about the elephant, the deer and the rabbit?',
        answer: { thai: 'ทุกตัวแค่ได้ยิน แต่ไม่มีตัวไหนเห็น', english: 'They all only heard something, but none of them saw it.' },
        wrong: [
          { thai: 'กระต่ายเห็น แต่ตัวอื่นแค่ได้ยิน', english: 'The rabbit saw it, but the others only heard about it.' },
          { thai: 'ทุกตัวเห็น แต่ไม่กล้าบอกสิงโต', english: "They all saw it, but they didn't dare tell the lion." },
          { thai: 'ช้างเห็น แต่กวางกับกระต่ายไม่เห็น', english: "The elephant saw it, but the deer and the rabbit didn't." },
        ],
        why: "The elephant and the deer both ได้ยินมาจาก, heard it from, another animal. Even the rabbit admits ฉันไม่เห็นหรอก, I didn't see it.",
      },
      {
        thai: 'คนแบบไหนที่เราเรียกว่า "กระต่ายตื่นตูม"',
        english: 'What kind of person do we call "a rabbit panicking at a thud"?',
        answer: { thai: 'คนที่ได้ยินข่าวแล้วตกใจทันทีโดยไม่ดูให้ดีก่อน', english: 'Someone who hears news and panics right away without checking carefully first' },
        wrong: [
          { thai: 'คนที่ชอบโกหกเพื่อให้คนอื่นตกใจและวิ่งหนี', english: 'Someone who likes to lie to make other people panic and run away' },
          { thai: 'คนที่ชอบนอนตอนบ่ายจนทำงานไม่เสร็จ', english: "Someone who likes to sleep in the afternoon so much that they don't finish their work" },
          { thai: 'คนที่เห็นคนอื่นกลัวแล้วรีบไปช่วยทันที', english: 'Someone who sees that others are afraid and hurries to help right away' },
        ],
        why: 'The last sentence explains it: คนที่ตกใจง่ายโดยไม่ดูให้ดีก่อน, someone easily alarmed who does not check carefully first. The rabbit was not lying, because it really believed the earth was collapsing.',
      },
    ],
  },
];
