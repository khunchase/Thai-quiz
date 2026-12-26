import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['กา', 'kaa', 'crow'],
  ['หงส์', 'hǒŋ', 'swan'],
  ['นึกว่า', 'nɯ́k wâa', 'to think, to assume (wrongly)'],
  ['มัวแต่', 'muua tɛ̀ɛ', 'to be too busy doing (only one thing)'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['ขน', /\bfeathers?\b/i, 'khǒn', 'feather'],
  ['ตัว', /\bhelp us hide\b/i, 'tuua', 'body'],
  ['อด', /\bcouldn't help\b/i, 'òt', 'to hold back (in อด...ไม่ได้, "can\'t help")'],
  ['ไม่มี', /\bwill never\b/i, 'mâi mii', 'never (in ไม่มีวัน)'],
  ['กลับ', /\bbut instead\b/i, 'klàp', 'instead, contrary to what was expected'],
  ['ขึ้น', /\b(become more beautiful|more beautiful and stronger)\b/i, 'khɯ̂n', 'more, -er (after an adjective)'],
  ['ลง', /\bgot so thin\b/i, 'loŋ', 'getting less, -er (after a word like thin or small)'],
  ['ให้', /\bfor it to eat\b/i, 'hâi', 'for (someone to do something)'],
  ['ให้', /\bwash yourself clean\b/i, 'hâi', 'so that it is (before the result)'],
  ['ผ่าน', /\b(days passed|passed by)\b/i, 'phàan', 'to pass, to go by'],
];

export const READINGS: Reading[] = [
  {
    id: 's022',
    level: 3,
    title: { thai: 'กากับหงส์', english: 'The Crow and the Swan' },
    paragraphs: [
      [
        { thai: 'กาตัวหนึ่งอาศัยอยู่ในป่าใกล้บึง ขนของมันดำมาก', english: 'A crow lived in a forest near a pond, and its feathers were very black.' },
        { thai: 'ทุกเช้ามันเห็นหงส์ขาวว่ายน้ำในบึง แล้วก็อดอิจฉาไม่ได้', english: "Every morning it saw a white swan swimming in the pond, and it couldn't help feeling jealous." },
        { thai: 'มันนึกว่าขนของหงส์ขาวเพราะอยู่ในน้ำทั้งวัน', english: "It thought the swan's feathers were white because the swan was in the water all day." },
      ],
      [
        { thai: 'กาจึงย้ายไปอยู่ริมบึง และอาบน้ำตั้งแต่เช้าจนเย็น', english: 'So the crow moved to the edge of the pond, and bathed from morning until evening.' },
        { thai: 'หงส์บอกว่า "ถึงจะอาบน้ำทั้งปี ขนของคุณก็ไม่มีวันเป็นสีขาวหรอก"', english: 'The swan said, "Even if you bathe all year, your feathers will never be white."' },
        { thai: 'แต่กาไม่เชื่อ', english: "But the crow didn't believe it." },
      ],
      [
        { thai: 'มันมัวแต่ล้างขนจนลืมหาอาหาร', english: 'It was so busy washing its feathers that it forgot to look for food.' },
        { thai: 'หลายวันผ่านไป ขนก็ยังดำเหมือนเดิม', english: 'Many days passed, and its feathers were still as black as before.' },
        { thai: 'กานึกว่าจะสวยขึ้น แต่กลับผอมลงจนแทบบินไม่ไหว', english: 'The crow had thought it would become more beautiful, but instead it got so thin that it could hardly fly.' },
      ],
      [
        { thai: 'เย็นวันหนึ่ง เพื่อนผ่านมาเห็น จึงรีบหาผลไม้มาให้กิน', english: 'One evening, a friend passed by and saw it, and hurried to find some fruit for it to eat.' },
        { thai: 'เพื่อนพูดว่า "ขนสีดำช่วยให้เราซ่อนตัวตอนกลางคืนได้"', english: 'The friend said, "Black feathers help us hide at night."' },
        { thai: 'กาจึงเข้าใจว่าสีดำไม่เคยเป็นปัญหาเลย', english: 'Then the crow understood that being black had never been a problem at all.' },
      ],
    ],
    questions: [
      {
        thai: 'ใครบอกกาว่าขนของมันจะไม่เปลี่ยนสี',
        english: "Who told the crow that its feathers wouldn't change color?",
        answer: { thai: 'หงส์ในบึง', english: 'The swan in the pond' },
        wrong: [
          { thai: 'เพื่อนของกา', english: "The crow's friend" },
          { thai: 'ปลาในบึง', english: 'A fish in the pond' },
          { thai: 'นกบนต้นไม้', english: 'A bird in the tree' },
        ],
        why: 'It is the swan who says "ไม่มีวันเป็นสีขาวหรอก" (will never be white). The friend only comes later, with fruit.',
      },
      {
        thai: 'ทำไมกาอาบน้ำทั้งวัน',
        english: 'Why did the crow bathe all day?',
        answer: { thai: 'เพราะอยากมีขนสีขาว', english: 'Because it wanted white feathers' },
        wrong: [
          { thai: 'เพราะอยากหาปลากิน', english: 'Because it wanted to find fish to eat' },
          { thai: 'เพราะอยากว่ายน้ำเก่ง', english: 'Because it wanted to swim well' },
          { thai: 'เพราะอยากเป็นเพื่อนกับหงส์', english: 'Because it wanted to be friends with the swan' },
        ],
        why: 'The crow "นึกว่าขนของหงส์ขาวเพราะอยู่ในน้ำทั้งวัน" (thought being in the water all day made the swan white), so it copied the swan. นึกว่า means it thought so, but it was wrong.',
      },
      {
        thai: 'หลังจากอาบน้ำหลายวัน กาเป็นอย่างไร',
        english: 'What was the crow like after many days of bathing?',
        answer: { thai: 'ผอมจนเกือบบินไม่ได้', english: "So thin that it almost couldn't fly" },
        wrong: [
          { thai: 'สวยและแข็งแรงขึ้น', english: 'More beautiful and stronger' },
          { thai: 'ขนเริ่มเป็นสีขาว', english: 'Its feathers were starting to turn white' },
          { thai: 'ว่ายน้ำเก่งเหมือนหงส์', english: 'As good at swimming as the swan' },
        ],
        why: 'The story says "แต่กลับผอมลงจนแทบบินไม่ไหว" (but instead it got so thin it could hardly fly). แต่กลับ shows the result was the opposite of what it hoped.',
      },
      {
        thai: 'เรื่องนี้สอนอะไรเรา',
        english: 'What does this story teach us?',
        answer: { thai: 'ควรพอใจในสิ่งที่ตัวเองเป็น', english: 'Be happy with what you are' },
        wrong: [
          { thai: 'ควรอาบน้ำให้สะอาดทุกวัน', english: 'Wash yourself clean every day' },
          { thai: 'ไม่ควรเชื่อคำพูดของคนอื่น', english: "Don't believe what others say" },
          { thai: 'ควรพยายามต่อไปจนสำเร็จ', english: 'Keep trying until you succeed' },
        ],
        why: 'At the end the crow understands that "สีดำไม่เคยเป็นปัญหาเลย" (being black had never been a problem). Trying to be like the swan only hurt it.',
      },
    ],
  },
];
