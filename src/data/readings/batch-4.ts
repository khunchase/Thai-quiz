import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['พูดเล่น', 'phûut lêen', 'to joke, to say (something) for fun'],
  ['ต่อมา', 'tɔ̀ɔ maa', 'later, afterwards'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['ตัว', /\bwet and hungry\b/i, 'tuua', 'body'],
  ['ตั้ง', /\bnames? the cat\b/i, 'tâŋ', 'to give (a name) / to set up'],
  ['ตื่นเต้น', /\bnervous\b/i, 'tɯ̀ɯn têen', 'nervous, excited'],
  ['อุ่น', /\bwarm\w* up the\b/i, 'ùn', 'to warm up (food)'],
  ['สัญญา', /\bpromis\w*\b/i, 'sǎn yaa', 'to promise'],
  ['ลูก', /\bcalf\b/i, 'lûuk', 'young (of an animal)'],
  [
    'แล้ว',
    /\b(take photos, and order coffee|brings me a coffee and asks|vegetables, then put|whole plate and says|hugs me and answers|Then Mom asks|temple, then poured|Grandma smiled and said|hugged Grandma and promised|boy laughed and said|climbed a tree and shouted|in tears and told|stopped working and hurried|laughed and went on working)\b/i,
    'lɛ́ɛw',
    'and then, and',
  ],
  ['แล้ว', /\bnot afraid anymore\b/i, 'lɛ́ɛw', 'anymore (ไม่ … แล้ว = not … anymore)'],
  ['เร็ว', /\bleave home early\b/i, 'rew', 'early / fast'],
  ['ลง', /\bthinner than last year\b/i, 'loŋ', 'less, -er (after an adjective like ผอม)'],
  ['ใส่', /\bspilled coffee on\b/i, 'sài', 'onto, at'],
  ['ต้อง', /\b(doesn't need to help|won't have to wait)\b/i, 'tɔ̂ɔŋ', 'to have to (ไม่ต้อง = no need to)'],
  ['ล่ะ', /\bwhy didn't you tell me it was salty\b/i, 'lâ', '(softens a question)'],
  ['ให้', /\b(make fried rice for her|buy coffee for a friend|brings me a coffee|told the village head the whole story)\b/i, 'hâi', 'for, to (someone)'],
  [
    'ให้',
    /\b(want to impress the boss|wanted (the boss to like|Grandma to be happy|Dad to taste)|told her to say)\b/i,
    'hâi',
    '(before a person or action) to have someone do (อยากให้ = to want someone to)',
  ],
  [
    'อยู่',
    /\b(still sitting in front of the house|was Grandma doing when|Waiting for everyone|Sleeping in her room|Eating mangoes behind|Making merit at the temple|saw a tiger walking)\b/i,
    'yùu',
    '(still going on: …ing)',
  ],
  ['วันต่อมา', /\ba few days later\b/i, 'wan tɔ̀ɔ maa', 'days later (สองสามวันต่อมา = a few days later)'],
  ['เล่น', /\bjust for fun, he shouted\b/i, 'lêen', 'for fun, not seriously (after a verb: เล่นๆ)'],
  ['ใคร', /\bnobody\b/i, 'khrai', 'anyone / who (ไม่มีใคร = nobody)'],
  ['อะไร', /\bsays nothing\b/i, 'à rai', 'anything / what'],
  ['สาย', /\bmeeting room late\b/i, 'sǎai', 'late (after the set time)'],
  ['ลุง', /\buncle\b/i, 'luŋ', "uncle / (polite, for a man about your parents' age or older)"],
  ['ขึ้น', /\bwhat happened when the tiger\b/i, 'khɯ̂n', 'up (เกิดขึ้น: to happen)'],
];

export const READINGS: Reading[] = [
  {
    id: 's016',
    level: 1,
    title: { thai: 'แมวที่ร้านกาแฟ', english: 'The Cat at the Coffee Shop' },
    paragraphs: [
      [
        { thai: 'ลุงสมชายมีร้านกาแฟเล็กๆ ใกล้ตลาด', english: 'Uncle Somchai has a small coffee shop near the market.' },
        { thai: 'แต่ไม่ค่อยมีลูกค้า ลุงเลยกลุ้มใจ', english: 'But there are hardly any customers, so he is worried.' },
      ],
      [
        { thai: 'วันหนึ่งฝนตกหนัก แมวตัวหนึ่งเดินเข้ามาในร้าน', english: 'One day, in heavy rain, a cat walks into the shop.' },
        { thai: 'มันตัวเปียกและหิว', english: 'It is wet and hungry.' },
        { thai: 'ลุงสงสารมัน เลยเอาปลาให้มันกิน', english: 'Uncle feels sorry for it, so he gives it some fish to eat.' },
      ],
      [
        { thai: 'ตั้งแต่วันนั้น แมวก็มาทุกเช้า', english: 'From that day on, the cat comes every morning.' },
        { thai: 'มันชอบนอนบนเก้าอี้หน้าร้าน', english: 'It likes to sleep on a chair in front of the shop.' },
        { thai: 'คนเห็นแมวน่ารัก ก็เข้ามาถ่ายรูปแล้วสั่งกาแฟ', english: 'People see the cute cat, come in to take photos, and order coffee.' },
      ],
      [
        { thai: 'ตอนนี้ร้านมีลูกค้าเยอะมาก', english: 'Now the shop has lots of customers.' },
        { thai: 'ลุงเลยตั้งชื่อแมวว่า "โชคดี"', english: 'So Uncle names the cat "Lucky".' },
      ],
    ],
    questions: [
      {
        thai: 'ตอนที่แมวเข้ามาในร้านครั้งแรก อากาศเป็นอย่างไร',
        english: 'What was the weather like when the cat first came into the shop?',
        answer: { thai: 'ฝนตกหนัก', english: 'It was raining hard.' },
        wrong: [
          { thai: 'แดดแรงมาก', english: 'The sun was very strong.' },
          { thai: 'อากาศเย็นสบาย', english: 'It was pleasantly cool.' },
          { thai: 'อากาศร้อนมาก', english: 'It was very hot.' },
        ],
        why: 'The second paragraph begins วันหนึ่งฝนตกหนัก, "one day it rained hard". That is why the cat was เปียก (wet).',
      },
      {
        thai: 'ตอนแรกทำไมลุงสมชายกลุ้มใจ',
        english: 'Why was Uncle Somchai worried at first?',
        answer: { thai: 'เพราะลูกค้าน้อย', english: 'Because he had few customers.' },
        wrong: [
          { thai: 'เพราะแมวหาย', english: 'Because his cat was missing.' },
          { thai: 'เพราะกาแฟไม่อร่อย', english: 'Because the coffee was not good.' },
          { thai: 'เพราะร้านอยู่ไกลตลาด', english: 'Because the shop was far from the market.' },
        ],
        why: 'The story says ไม่ค่อยมีลูกค้า, "there are hardly any customers". ไม่ค่อย + verb means "hardly" or "not very often".',
      },
      {
        thai: 'ลุงทำอะไรเมื่อเห็นแมว',
        english: 'What did Uncle do when he saw the cat?',
        answer: { thai: 'ให้อาหารมัน', english: 'He fed it.' },
        wrong: [
          { thai: 'ถ่ายรูปมัน', english: 'He took a photo of it.' },
          { thai: 'พามันไปหาหมอ', english: 'He took it to the vet.' },
          { thai: 'ไล่มันออกจากร้าน', english: 'He chased it out of the shop.' },
        ],
        why: 'He felt sorry for it and เอาปลาให้มันกิน, "gave it fish to eat". It was the customers who took photos.',
      },
      {
        thai: 'ทำไมลุงตั้งชื่อแมวว่า "โชคดี"',
        english: 'Why did Uncle name the cat "Lucky"?',
        answer: { thai: 'เพราะแมวทำให้ร้านขายดี', english: 'Because the cat made the shop sell well.' },
        wrong: [
          { thai: 'เพราะลูกค้าชอบชื่อนี้', english: 'Because the customers liked this name.' },
          { thai: 'เพราะลุงเจอแมวในวันเกิด', english: 'Because Uncle found the cat on his birthday.' },
          { thai: 'เพราะแมวตัวเก่าก็ชื่อนี้', english: 'Because his old cat had this name too.' },
        ],
        why: 'People came in because of the cat, and now the shop มีลูกค้าเยอะมาก, "has lots of customers". The word เลย (so) links that good luck to the name.',
      },
    ],
  },
  {
    id: 's017',
    level: 2,
    title: { thai: 'ทำงานวันแรก', english: 'First Day at Work' },
    paragraphs: [
      [
        { thai: 'วันนี้ผมทำงานที่บริษัทใหม่เป็นวันแรก', english: 'Today is my first day of work at a new company.' },
        { thai: 'ผมอยากให้หัวหน้าประทับใจ เลยออกจากบ้านเร็ว', english: 'I want to impress the boss, so I leave home early.' },
      ],
      [
        { thai: 'ในลิฟต์มีผู้ชายคนหนึ่งใส่เสื้อยืดเก่าๆ ถือกาแฟสองแก้ว', english: 'In the elevator there is a man wearing an old T-shirt and holding two cups of coffee.' },
        { thai: 'เขาถามว่า "มาทำงานวันแรกเหรอครับ"', english: 'He asks, "Is it your first day at work?"' },
        { thai: 'ผมตอบว่า "ครับ ตื่นเต้นมาก เพื่อนบอกว่าหัวหน้าดุ"', english: 'I answer, "Yes, I\'m very nervous. My friend says the boss is strict."' },
        { thai: 'เขายิ้ม แต่ไม่พูดอะไร', english: 'He smiles but says nothing.' },
      ],
      [
        { thai: 'ตอนเก้าโมง ทุกคนรอหัวหน้าในห้องประชุม', english: "At nine o'clock, everyone waits for the boss in the meeting room." },
        { thai: 'พอประตูเปิด ผมก็ตกใจ', english: 'When the door opens, I get a shock.' },
        { thai: 'คนที่เดินเข้ามาคือผู้ชายในลิฟต์!', english: 'The person who walks in is the man from the elevator!' },
      ],
      [
        { thai: 'ผมอายมาก ไม่รู้จะพูดอะไร', english: "I'm very embarrassed and don't know what to say." },
        { thai: 'แต่เขาเอากาแฟมาให้ผม แล้วถามว่า "ผมดุไหมครับ"', english: 'But he brings me a coffee and asks, "Am I strict?"' },
        { thai: 'ทุกคนหัวเราะ ผมก็ไม่กลัวแล้ว', english: "Everyone laughs, and I'm not afraid anymore." },
      ],
    ],
    questions: [
      {
        thai: 'ทำไมพนักงานใหม่ออกจากบ้านเร็ว',
        english: 'Why did the new employee leave home early?',
        answer: { thai: 'เพราะอยากให้หัวหน้าชอบเขา', english: 'Because he wanted the boss to like him.' },
        wrong: [
          { thai: 'เพราะต้องไปซื้อกาแฟให้เพื่อน', english: 'Because he had to buy coffee for a friend.' },
          { thai: 'เพราะกลัวว่ารถจะติด', english: 'Because he was afraid there would be a traffic jam.' },
          { thai: 'เพราะมีประชุมตอนเจ็ดโมง', english: 'Because there was a meeting at seven.' },
        ],
        why: 'He says อยากให้หัวหน้าประทับใจ, "I want the boss to be impressed". The pattern อยากให้ + person + verb means wanting someone else to do or feel something.',
      },
      {
        thai: 'ผู้ชายในลิฟต์ใส่เสื้อผ้าแบบไหน',
        english: 'What kind of clothes was the man in the elevator wearing?',
        answer: { thai: 'ใส่เสื้อธรรมดาตัวเก่า', english: 'He was wearing an ordinary old top.' },
        wrong: [
          { thai: 'ใส่เสื้อกันหนาวสีขาว', english: 'He was wearing a white sweater.' },
          { thai: 'ใส่สูทราคาแพง', english: 'He was wearing an expensive suit.' },
          { thai: 'ใส่ชุดกีฬาสีดำ', english: 'He was wearing black sports clothes.' },
        ],
        why: 'He was wearing เสื้อยืดเก่าๆ, "an old T-shirt", so the new employee did not guess who he was.',
      },
      {
        thai: 'ทำไมพนักงานใหม่อายในห้องประชุม',
        english: 'Why was the new employee embarrassed in the meeting room?',
        answer: { thai: 'เพราะพูดกับหัวหน้าว่าหัวหน้าดุ', english: 'Because he had told the boss that the boss was strict.' },
        wrong: [
          { thai: 'เพราะเข้าห้องประชุมสาย', english: 'Because he came into the meeting room late.' },
          { thai: 'เพราะทำกาแฟหกใส่หัวหน้า', english: 'Because he spilled coffee on the boss.' },
          { thai: 'เพราะจำชื่อหัวหน้าไม่ได้', english: 'Because he could not remember the name of the boss.' },
        ],
        why: 'In the elevator he said เพื่อนบอกว่าหัวหน้าดุ, "my friend says the boss is strict", without knowing he was talking to the boss.',
      },
      {
        thai: 'หัวหน้าคนนี้น่าจะเป็นคนอย่างไร',
        english: 'What is this boss probably like?',
        answer: { thai: 'ใจดีและชอบพูดเล่น', english: 'Kind, and likes to joke.' },
        wrong: [
          { thai: 'ดุและโกรธง่าย', english: 'Strict and easily angered.' },
          { thai: 'เงียบและขี้อาย', english: 'Quiet and shy.' },
          { thai: 'ขี้เกียจและมาสายบ่อย', english: 'Lazy and often late.' },
        ],
        why: 'He was not angry. He gave the new employee a coffee and joked ผมดุไหมครับ, "Am I strict?", and everyone laughed.',
      },
    ],
  },
  {
    id: 's018',
    level: 2,
    title: { thai: 'ข้าวผัดวันเกิดแม่', english: "Fried Rice for Mom's Birthday" },
    paragraphs: [
      [
        { thai: 'วันนี้เป็นวันเกิดแม่ ฉันอยากทำข้าวผัดให้แม่', english: "Today is Mom's birthday, and I want to make fried rice for her." },
        { thai: 'ฉันไม่เคยทำอาหารมาก่อน แต่บอกพ่อว่าไม่ต้องช่วย', english: "I have never cooked before, but I tell Dad he doesn't need to help." },
      ],
      [
        { thai: 'ฉันหั่นผัก แล้วใส่ข้าวและไข่ลงในกระทะ', english: 'I cut up the vegetables, then put rice and eggs in the pan.' },
        { thai: 'พอใส่น้ำปลาเสร็จ เพื่อนก็โทรมา', english: 'Just as I finish adding the fish sauce, a friend calls.' },
        { thai: 'หลังจากคุยกัน ฉันลืมว่าใส่น้ำปลาแล้ว เลยใส่อีกสามช้อน', english: 'After we talk, I forget that I have already added fish sauce, so I add another three spoonfuls.' },
      ],
      [
        { thai: 'ตอนเย็น แม่กลับมาเห็นข้าวผัดก็ดีใจมาก', english: 'In the evening, Mom comes home, sees the fried rice and is very happy.' },
        { thai: 'แม่กินจนหมดจาน แล้วบอกว่า "อร่อยที่สุดเลย"', english: 'Mom eats the whole plate and says, "It\'s the most delicious ever."' },
        { thai: 'ฉันเลยลองชิม เค็มมาก!', english: "So I try some. It's so salty!" },
      ],
      [
        { thai: 'ฉันถามว่า "ทำไมแม่ไม่บอกว่าเค็มล่ะ"', english: 'I ask, "Mom, why didn\'t you tell me it was salty?"' },
        { thai: 'แม่กอดฉันแล้วตอบว่า "เพราะลูกตั้งใจทำมาก"', english: 'Mom hugs me and answers, "Because you put so much care into it."' },
        { thai: 'แล้วแม่ก็ขอน้ำแก้วใหญ่', english: 'Then Mom asks for a big glass of water.' },
      ],
    ],
    questions: [
      {
        thai: 'ก่อนวันนี้ ลูกเคยทำอาหารไหม',
        english: 'Before today, had the child ever cooked?',
        answer: { thai: 'ไม่เคยเลย นี่เป็นครั้งแรก', english: 'Never. This was the first time.' },
        wrong: [
          { thai: 'เคย ทำกับพ่อบ่อยๆ', english: 'Yes, often with Dad.' },
          { thai: 'เคย เรียนมาจากแม่', english: 'Yes, she learned from Mom.' },
          { thai: 'เคย แต่ทำแค่ไข่ดาว', english: 'Yes, but only fried eggs.' },
        ],
        why: 'She says ไม่เคยทำอาหารมาก่อน, "I have never cooked before". ไม่เคย + verb + มาก่อน is the usual way to say you have never done something.',
      },
      {
        thai: 'ทำไมข้าวผัดเค็มมาก',
        english: 'Why was the fried rice so salty?',
        answer: { thai: 'เพราะใส่น้ำปลาสองครั้ง', english: 'Because fish sauce was added twice.' },
        wrong: [
          { thai: 'เพราะใส่เกลือแทนน้ำตาล', english: 'Because salt was added instead of sugar.' },
          { thai: 'เพราะพ่อใส่น้ำปลาเพิ่ม', english: 'Because Dad added more fish sauce.' },
          { thai: 'เพราะใส่ข้าวน้อยเกินไป', english: 'Because too little rice was added.' },
        ],
        why: 'After the phone call she ลืมว่าใส่น้ำปลาแล้ว, "forgot she had already added fish sauce", and put in three more spoonfuls.',
      },
      {
        thai: 'ลูกรู้ว่าข้าวผัดเค็มเมื่อไหร่',
        english: 'When did the child find out that the fried rice was salty?',
        answer: { thai: 'หลังจากแม่กินหมดแล้ว', english: 'After Mom had eaten it all.' },
        wrong: [
          { thai: 'ก่อนแม่กลับมาถึงบ้าน', english: 'Before Mom got home.' },
          { thai: 'ตอนที่คุยกับเพื่อน', english: 'While talking with her friend.' },
          { thai: 'ตอนที่พ่อลองชิม', english: 'When Dad tried it.' },
        ],
        why: 'First Mom กินจนหมดจาน (ate until the plate was empty). Only then did the child taste it: ฉันเลยลองชิม.',
      },
      {
        thai: 'ทำไมแม่บอกว่าข้าวผัดอร่อย',
        english: 'Why did Mom say the fried rice was delicious?',
        answer: { thai: 'เพราะแม่ดีใจที่ลูกพยายามทำ', english: 'Because she was happy that her child had made the effort.' },
        wrong: [
          { thai: 'เพราะแม่ชอบกินอาหารเค็ม', english: 'Because she likes eating salty food.' },
          { thai: 'เพราะแม่ไม่รู้ว่ามันเค็ม', english: 'Because she did not know it was salty.' },
          { thai: 'เพราะแม่อยากให้พ่อชิมด้วย', english: 'Because she wanted Dad to taste it too.' },
        ],
        why: 'Mom explains เพราะลูกตั้งใจทำมาก, "because you put so much care into it". She did notice the salt, since she then asked for a big glass of water.',
      },
    ],
  },
  {
    id: 's019',
    level: 3,
    title: { thai: 'สงกรานต์ที่บ้านยาย', english: "Songkran at Grandma's House" },
    paragraphs: [
      [
        { thai: 'ทุกสงกรานต์ ครอบครัวของฉันกลับไปหายายที่ต่างจังหวัด', english: 'Every Songkran, my family goes back to see Grandma in the provinces.' },
        { thai: 'แต่ปีนี้ฉันไม่อยากไป เพราะเพื่อนชวนไปเล่นน้ำในเมือง', english: "But this year I didn't want to go, because my friends had invited me to join the water fights in the city." },
        { thai: 'แม่บอกว่า "ยายรอมาทั้งปีแล้ว" ฉันจึงต้องไปด้วย', english: 'Mom said, "Grandma has been waiting all year," so I had to go too.' },
      ],
      [
        { thai: 'วันนั้นรถติดมาก เราถึงบ้านยายเกือบเที่ยงคืน', english: "Traffic was terrible that day, and it was almost midnight when we reached Grandma's house." },
        { thai: 'ฉันคิดว่ายายคงหลับแล้ว', english: 'I thought Grandma must already be asleep.' },
        { thai: 'แต่ยายยังนั่งรออยู่หน้าบ้าน และรีบอุ่นแกงที่ฉันชอบ', english: 'But Grandma was still sitting in front of the house waiting, and she hurried to warm up the curry I like.' },
      ],
      [
        { thai: 'เช้าวันต่อมา เราไปทำบุญที่วัด แล้วรดน้ำขอพรจากยาย', english: "The next morning we made merit at the temple, then poured water on Grandma's hands and asked for her blessing." },
        { thai: 'ฉันเห็นว่ายายผอมลงกว่าปีที่แล้ว', english: 'I saw that Grandma was thinner than last year.' },
        { thai: 'ยายยิ้มแล้วพูดว่า "แค่เห็นหน้าหลาน ยายก็มีความสุข"', english: 'Grandma smiled and said, "Just seeing your face makes me happy."' },
        { thai: 'ฉันรู้สึกผิดที่ไม่อยากมา', english: 'I felt guilty for not having wanted to come.' },
      ],
      [
        { thai: 'ก่อนกลับ ยายเอามะม่วงใส่รถจนเต็ม', english: 'Before we left, Grandma filled our car with mangoes.' },
        { thai: 'ฉันกอดยาย แล้วสัญญาว่า "เดือนหน้าหนูจะมาอีก ไม่ต้องรอถึงปีหน้านะคะ"', english: 'I hugged Grandma and promised, "I\'ll come again next month. You won\'t have to wait until next year."' },
      ],
    ],
    questions: [
      {
        thai: 'ตอนแรกทำไมหลานไม่อยากไปหายาย',
        english: "Why didn't the grandchild want to go and see Grandma at first?",
        answer: { thai: 'เพราะอยากไปเที่ยวกับเพื่อน', english: 'Because she wanted to go out with her friends.' },
        wrong: [
          { thai: 'เพราะไม่ชอบอาหารของยาย', english: 'Because she did not like the food Grandma makes.' },
          { thai: 'เพราะกลัวว่ารถจะติด', english: 'Because she was afraid there would be a traffic jam.' },
          { thai: 'เพราะต้องทำงานช่วงวันหยุด', english: 'Because she had to work over the holiday.' },
        ],
        why: 'Her friends ชวนไปเล่นน้ำในเมือง, "invited her to join the water fights in the city". The bad traffic only came later, on the way.',
      },
      {
        thai: 'เมื่อครอบครัวไปถึง ยายกำลังทำอะไรอยู่',
        english: 'What was Grandma doing when the family arrived?',
        answer: { thai: 'รอทุกคนอยู่ ยังไม่นอน', english: 'Waiting for everyone, not yet in bed.' },
        wrong: [
          { thai: 'นอนหลับอยู่ในห้อง', english: 'Sleeping in her room.' },
          { thai: 'กินมะม่วงอยู่หลังบ้าน', english: 'Eating mangoes behind the house.' },
          { thai: 'ทำบุญอยู่ที่วัด', english: 'Making merit at the temple.' },
        ],
        why: 'The child expected her to be asleep, แต่ยายยังนั่งรออยู่หน้าบ้าน, "but Grandma was still sitting waiting in front of the house". ยัง + verb + อยู่ means "still doing".',
      },
      {
        thai: 'หลังจากไปวัด ครอบครัวทำอะไรต่อ',
        english: 'What did the family do next, after going to the temple?',
        answer: { thai: 'รดน้ำและขอพรจากยาย', english: 'Poured water for Grandma and asked for her blessing.' },
        wrong: [
          { thai: 'ไปเล่นน้ำกับเพื่อนในเมือง', english: 'Went to join the water fights with friends in the city.' },
          { thai: 'ช่วยยายทำแกง', english: 'Helped Grandma make curry.' },
          { thai: 'ขับรถกลับบ้านทันที', english: 'Drove home right away.' },
        ],
        why: 'The order is ไปทำบุญที่วัด แล้วรดน้ำขอพรจากยาย. แล้ว between two actions means "and then".',
      },
      {
        thai: 'ทำไมหลานสัญญาว่าจะกลับมาเดือนหน้า',
        english: 'Why did the grandchild promise to come back next month?',
        answer: { thai: 'เพราะอยากให้ยายมีความสุข', english: 'Because she wanted Grandma to be happy.' },
        wrong: [
          { thai: 'เพราะอยากกินมะม่วงอีก', english: 'Because she wanted to eat more mangoes.' },
          { thai: 'เพราะแม่บอกให้พูดแบบนั้น', english: 'Because Mom told her to say that.' },
          { thai: 'เพราะปีหน้าไม่มีวันหยุด', english: 'Because there would be no holiday next year.' },
        ],
        why: 'Grandma said แค่เห็นหน้าหลาน ยายก็มีความสุข, "just seeing your face makes me happy". The pattern แค่ … ก็ … means "just … is enough to …".',
      },
    ],
  },
  {
    id: 's020',
    level: 3,
    title: { thai: 'เด็กเลี้ยงควายกับเสือ', english: 'The Buffalo Boy and the Tiger' },
    paragraphs: [
      [
        { thai: 'ในหมู่บ้านเล็กๆ ใกล้ป่า มีเด็กชายคนหนึ่งพาควายไปกินหญ้าทุกวัน', english: 'In a small village near the forest, there was a boy who took the buffaloes out to graze every day.' },
        { thai: 'เขาเบื่อมาก เพราะไม่มีเพื่อนเล่น', english: 'He was very bored, because he had no friends to play with.' },
      ],
      [
        { thai: 'วันหนึ่งเขาตะโกนเล่นๆ ว่า "ช่วยด้วย! เสือมาแล้ว!"', english: 'One day, just for fun, he shouted, "Help! A tiger is here!"' },
        { thai: 'ชาวบ้านทิ้งงาน รีบถือไม้วิ่งมาช่วย แต่ไม่เห็นเสือ', english: 'The villagers dropped their work and came running with sticks to help, but they did not see a tiger.' },
        { thai: 'เด็กชายหัวเราะแล้วพูดว่า "ผมล้อเล่นครับ"', english: 'The boy laughed and said, "I was only joking."' },
        { thai: 'สองสามวันต่อมา เขาก็หลอกทุกคนอีก', english: 'A few days later, he tricked everyone again.' },
        { thai: 'คราวนี้ชาวบ้านโกรธมาก', english: 'This time the villagers were very angry.' },
      ],
      [
        { thai: 'เย็นวันหนึ่ง เสือตัวใหญ่เดินออกมาจากป่าจริงๆ', english: 'One evening, a big tiger really did walk out of the forest.' },
        { thai: 'เด็กชายรีบปีนขึ้นต้นไม้ แล้วตะโกนขอความช่วยเหลือ', english: 'The boy quickly climbed a tree and shouted for help.' },
        { thai: 'ชาวบ้านได้ยิน แต่คิดว่าเขาโกหกอีก จึงไม่มีใครมา', english: 'The villagers heard him but thought he was lying again, so nobody came.' },
        { thai: 'ในที่สุดเสือก็ลากลูกควายเข้าป่าไป', english: 'In the end, the tiger dragged a buffalo calf off into the forest.' },
      ],
      [
        { thai: 'เด็กชายเดินร้องไห้กลับหมู่บ้าน แล้วเล่าเรื่องทั้งหมดให้ผู้ใหญ่บ้านฟัง', english: 'The boy walked back to the village in tears and told the village head the whole story.' },
        { thai: 'ผู้ใหญ่บ้านพูดว่า "ถ้าโกหกบ่อยๆ พอพูดความจริงก็จะไม่มีใครเชื่อ"', english: 'The village head said, "If you lie often, nobody will believe you when you tell the truth."' },
      ],
    ],
    questions: [
      {
        thai: 'ครั้งแรก ทำไมเด็กชายจึงตะโกนว่าเสือมา',
        english: 'Why did the boy shout that a tiger had come the first time?',
        answer: { thai: 'เพราะเหงาและอยากสนุก', english: 'Because he was lonely and wanted some fun.' },
        wrong: [
          { thai: 'เพราะเห็นเสือเดินอยู่ในป่า', english: 'Because he saw a tiger walking in the forest.' },
          { thai: 'เพราะโกรธที่ชาวบ้านไม่ช่วยงาน', english: 'Because he was angry that the villagers did not help with the work.' },
          { thai: 'เพราะอยากกลับบ้านไปกินข้าว', english: 'Because he wanted to go home and eat.' },
        ],
        why: 'He was เบื่อมาก (very bored) with no friends to play with, and he shouted เล่นๆ. Adding เล่นๆ after a verb means doing it just for fun, not seriously.',
      },
      {
        thai: 'ครั้งแรกที่ได้ยินเสียงตะโกน ชาวบ้านทำอะไร',
        english: 'What did the villagers do the first time they heard the shouting?',
        answer: { thai: 'หยุดทำงานแล้วรีบไปช่วย', english: 'They stopped working and hurried to help.' },
        wrong: [
          { thai: 'หัวเราะแล้วทำงานต่อ', english: 'They laughed and went on working.' },
          { thai: 'ปิดประตูบ้านเพราะกลัวเสือ', english: 'They closed their doors because they were afraid of the tiger.' },
          { thai: 'ไปบอกผู้ใหญ่บ้านก่อน', english: 'They went to tell the village head first.' },
        ],
        why: 'The story says ชาวบ้านทิ้งงาน รีบถือไม้วิ่งมาช่วย: they dropped their work and ran to help. Here ทิ้งงาน means leaving the work unfinished.',
      },
      {
        thai: 'เมื่อเสือมาจริงๆ เกิดอะไรขึ้น',
        english: 'What happened when the tiger really came?',
        answer: { thai: 'เสือเอาลูกควายไปได้', english: 'The tiger got away with a buffalo calf.' },
        wrong: [
          { thai: 'เสือกัดเด็กชายที่ขา', english: 'The tiger bit the boy on the leg.' },
          { thai: 'ชาวบ้านช่วยกันไล่เสือไป', english: 'The villagers chased the tiger away together.' },
          { thai: 'ควายทุกตัววิ่งหนีกลับหมู่บ้าน', english: 'All the buffaloes ran back to the village.' },
        ],
        why: 'Nobody came, and เสือก็ลากลูกควายเข้าป่าไป, "the tiger dragged a buffalo calf into the forest". The boy was safe up in the tree.',
      },
      {
        thai: 'เรื่องนี้สอนอะไร',
        english: 'What does this story teach?',
        answer: { thai: 'คนที่โกหกบ่อยๆ จะไม่มีใครไว้ใจ', english: 'Nobody trusts a person who often lies.' },
        wrong: [
          { thai: 'เด็กๆ ไม่ควรเข้าไปในป่าคนเดียว', english: 'Children should not go into the forest alone.' },
          { thai: 'เราไม่ควรเลี้ยงควายใกล้ป่า', english: 'We should not raise buffaloes near a forest.' },
          { thai: 'คนที่ขยันทำงานจะไม่รู้สึกเบื่อ', english: 'People who work hard do not feel bored.' },
        ],
        why: 'The village head gives the lesson: ถ้าโกหกบ่อยๆ พอพูดความจริงก็จะไม่มีใครเชื่อ. The pattern ถ้า … ก็จะ … means "if …, then …".',
      },
    ],
  },
];
