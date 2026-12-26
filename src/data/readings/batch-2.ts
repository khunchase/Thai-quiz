import type { Reading } from '../../types/reading';

/** Words of these stories that the app has no card for. */
export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['พอๆ', 'phɔɔ phɔɔ', 'about the same (with กัน or กับ)'],
];

/** Words whose card has another meaning in these stories. */
export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['ลง', /\b(getting|gotten|get|got) off\b/i, 'loŋ', 'to get off (a train, a bus) / down'],
  ['ขึ้น', /\b(took|take) the train\b/i, 'khɯ̂n', 'to get on (a train, a bus) / up'],
  ['ขึ้น', /\bwhat happened after she opened\b/i, 'khɯ̂n', 'up (เกิดขึ้น: to happen)'],
  ['ที่', /\b(old|new) place\b/i, 'thîi', 'place'],
  ['ที่', /\bthe second room\b/i, 'thîi', '(makes a number an order: ที่สอง = second)'],
  ['หา', /\bfriend from work called him\b/i, 'hǎa', 'to go to see / to (a person)'],
  ['บ้าง', /\bsecond room too\b/i, 'bâaŋ', 'too, in turn / some'],
  ['ป้า', /\bthe lady\b/i, 'pâa', "aunt / (polite, for a woman about your parents' age)"],
  ['ลุง', /\bold man\b/i, 'luŋ', "uncle / (polite, for a man about your parents' age or older)"],
  ['ฝาก', /\b(oranges for my friend|bring a gift)\b/i, 'fàak', 'to give as a gift, to bring back for (someone)'],
  ['พร้อม', /\bcame (back|to see me) with\b/i, 'phrɔ́ɔm', 'along with / ready'],
  ['ทั้ง', /\bboth older and smaller\b/i, 'tháŋ', 'both (ทั้ง A และ B: both A and B)'],
  ['ใช่', /\bmay not be the nicest\b/i, 'châi', 'to be so (ไม่ใช่: is not)'],
  [
    'ได้',
    /\b(didn't (order this bowl|get to eat|eat anything)|got to know someone|made a new friend|she learn from)\b/i,
    'dâi',
    "to get, to get to (do) / did (ไม่ได้ + verb: didn't)",
  ],
  [
    'แล้ว',
    /\b(laughed and said|bowls back and ate|called it and they|sign and got a shock|old man and bought|bag and listened|smiled and answered|dessert and brought)\b/i,
    'lɛ́ɛw',
    'and then / already',
  ],
  ['แล้ว', /\b(no chicken left|eating mangoes anymore)\b/i, 'lɛ́ɛw', 'anymore (ไม่ … แล้ว = not … anymore)'],
  ['ต้อง', /\bdoesn't have to work\b/i, 'tɔ̂ɔŋ', 'to have to (ไม่ต้อง = no need to)'],
  ['ให้', /\b(tell him to go to bed|had her friend pick|wanted him to cut|want the mangoes to drop)\b/i, 'hâi', '(before a person or action) to have someone do (อยากให้ = to want someone to)'],
  ['ต้น', /\bmango tree\b/i, 'tôn', 'tree, plant (ต้นมะม่วง = mango tree)'],
  ['อะไร', /\b(didn't eat anything|bring a gift)\b/i, 'à rai', 'anything, something / what'],
  ['สาย', /\barrived late\b/i, 'sǎai', 'late (after the set time)'],
  ['ให้', /\bput it away for him\b/i, 'hâi', 'for, to (someone)'],
  ['ได้', /\beasier to choose\b/i, 'dâi', '(จะได้ + verb = so that … can)'],
  ['ฝั่ง', /\bonto her side\b/i, 'fàŋ', 'side'],
];

export const READINGS: Reading[] = [
  {
    id: 's006',
    level: 1,
    title: { thai: 'ก๋วยเตี๋ยวของใคร', english: 'Whose noodles?' },
    paragraphs: [
      [
        { thai: 'ตอนเที่ยงฉันหิวมาก ก็เลยไปร้านก๋วยเตี๋ยวใกล้บ้าน', english: 'At noon I was very hungry, so I went to the noodle shop near my house.' },
        { thai: 'ฉันสั่งก๋วยเตี๋ยวไก่ ไม่ใส่ผัก', english: 'I ordered chicken noodles without vegetables.' },
        { thai: 'แต่ป้าคนขายเอาก๋วยเตี๋ยวหมูใส่ผักมาให้', english: 'But the lady who runs the shop brought me pork noodles with vegetables.' },
      ],
      [
        { thai: 'ฉันบอกป้าว่า "หนูไม่ได้สั่งชามนี้ค่ะ"', english: 'I told the lady, "I didn\'t order this bowl."' },
        { thai: 'ผู้ชายโต๊ะข้างๆ พูดว่า "ชามนั้นของผมครับ"', english: 'The man at the table next to mine said, "That bowl is mine."' },
        { thai: 'ป้าหัวเราะแล้วพูดว่า "ขอโทษนะ วันนี้ป้ายุ่งมาก"', english: 'The lady laughed and said, "Sorry, I\'m so busy today."' },
      ],
      [
        { thai: 'เราเปลี่ยนชามกัน แล้วก็นั่งกินด้วยกัน', english: 'We swapped bowls and then sat and ate together.' },
        { thai: 'ก๋วยเตี๋ยวอร่อยมาก และฉันก็ได้เพื่อนใหม่ด้วย', english: 'The noodles were delicious, and I made a new friend too.' },
      ],
    ],
    questions: [
      {
        thai: 'ผู้หญิงคนนี้สั่งก๋วยเตี๋ยวแบบไหน',
        english: 'What kind of noodles did this woman order?',
        answer: { thai: 'ก๋วยเตี๋ยวไก่ที่ไม่มีผัก', english: 'Chicken noodles with no vegetables' },
        wrong: [
          { thai: 'ก๋วยเตี๋ยวหมูที่ไม่มีผัก', english: 'Pork noodles with no vegetables' },
          { thai: 'ก๋วยเตี๋ยวไก่ที่มีผัก', english: 'Chicken noodles with vegetables' },
          { thai: 'ก๋วยเตี๋ยวหมูที่มีผัก', english: 'Pork noodles with vegetables' },
        ],
        why: 'She ordered ก๋วยเตี๋ยวไก่ ไม่ใส่ผัก. When you order food, ไม่ใส่ + an ingredient means "without" it.',
      },
      {
        thai: 'ทำไมป้าเอาก๋วยเตี๋ยวมาให้ผิดชาม',
        english: 'Why did the lady bring the wrong bowl?',
        answer: { thai: 'เพราะวันนั้นป้ายุ่งมาก', english: 'Because the lady was very busy that day' },
        wrong: [
          { thai: 'เพราะผู้หญิงคนนี้สั่งผิด', english: 'Because this woman ordered the wrong thing' },
          { thai: 'เพราะที่ร้านไม่มีไก่แล้ว', english: 'Because the shop had no chicken left' },
          { thai: 'เพราะผู้ชายคนนั้นเปลี่ยนโต๊ะ', english: 'Because that man changed tables' },
        ],
        why: 'The lady says วันนี้ป้ายุ่งมาก, "I\'m so busy today". Older people often call themselves ป้า instead of "I".',
      },
      {
        thai: 'พอรู้ว่าผิดชาม ผู้หญิงกับผู้ชายทำอะไร',
        english: 'Once they knew the bowls were wrong, what did the woman and the man do?',
        answer: { thai: 'เอาชามของตัวเองคืนแล้วกินด้วยกัน', english: 'They got their own bowls back and ate together' },
        wrong: [
          { thai: 'สั่งก๋วยเตี๋ยวใหม่คนละชาม', english: 'They each ordered a new bowl of noodles' },
          { thai: 'กลับบ้านและไม่ได้กินอะไรเลย', english: 'They went home and didn\'t eat anything' },
          { thai: 'ไปกินข้าวที่ร้านอื่นด้วยกัน', english: 'They went to eat at another shop together' },
        ],
        why: 'เปลี่ยนชามกัน means they swapped bowls, so each got the right one. กัน after a verb shows that people do it to or with each other.',
      },
      {
        thai: 'ตอนกลับบ้าน ผู้หญิงคนนี้น่าจะรู้สึกอย่างไร',
        english: 'How did this woman probably feel when she went home?',
        answer: { thai: 'ดีใจที่ได้รู้จักคนใหม่', english: 'Happy that she got to know someone new' },
        wrong: [
          { thai: 'โกรธที่ป้าเอามาให้ผิด', english: 'Angry that the lady brought the wrong one' },
          { thai: 'เสียใจที่ไม่ได้กินไก่', english: 'Sad that she didn\'t get to eat chicken' },
          { thai: 'เบื่อที่ต้องกินคนเดียว', english: 'Bored that she had to eat alone' },
        ],
        why: 'The last line says the noodles were delicious and she ได้เพื่อนใหม่ด้วย, "made a new friend too". The mix-up ended well.',
      },
    ],
  },
  {
    id: 's007',
    level: 1,
    title: { thai: 'โทรศัพท์อยู่ที่ไหน', english: 'Where is my phone?' },
    paragraphs: [
      [
        { thai: 'เช้านี้ผมหาโทรศัพท์ไม่เจอ', english: 'This morning I couldn\'t find my phone.' },
        { thai: 'ผมหาบนโต๊ะ ใต้เตียง และในกระเป๋า', english: 'I looked on the table, under the bed and in my bag.' },
        { thai: 'ผมถามแม่ว่า "แม่เห็นโทรศัพท์ผมไหมครับ"', english: 'I asked my mom, "Mom, have you seen my phone?"' },
        { thai: 'แม่ตอบว่า "ไม่เห็นนะ แม่จะลองโทรหา"', english: 'Mom answered, "No, I haven\'t. I\'ll try calling it."' },
      ],
      [
        { thai: 'เราได้ยินเสียงโทรศัพท์จากครัว', english: 'We heard the phone ringing from the kitchen.' },
        { thai: 'แม่เปิดตู้เย็นแล้วก็หัวเราะ', english: 'Mom opened the fridge and laughed.' },
        { thai: 'โทรศัพท์อยู่ข้างๆ น้ำส้ม', english: 'The phone was next to the orange juice.' },
      ],
      [
        { thai: 'เมื่อคืนผมง่วงมาก แต่หิวน้ำ ก็เลยไปเปิดตู้เย็น', english: 'Last night I was very sleepy but thirsty, so I went and opened the fridge.' },
        { thai: 'ผมเอาน้ำออกมา แต่วางโทรศัพท์ไว้ในตู้เย็น', english: 'I took the water out, but I left my phone in the fridge.' },
        { thai: 'แม่พูดว่า "คืนนี้รีบนอนนะลูก"', english: 'Mom said, "Go to bed early tonight, son."' },
      ],
    ],
    questions: [
      {
        thai: 'โทรศัพท์อยู่ที่ไหน',
        english: 'Where was the phone?',
        answer: { thai: 'ในตู้เย็น', english: 'In the fridge' },
        wrong: [
          { thai: 'ใต้เตียง', english: 'Under the bed' },
          { thai: 'ในกระเป๋า', english: 'In the bag' },
          { thai: 'บนโต๊ะ', english: 'On the table' },
        ],
        why: 'It was ข้างๆ น้ำส้ม, "next to the orange juice", after Mom เปิดตู้เย็น. The other places are where he looked first.',
      },
      {
        thai: 'เขาหาโทรศัพท์เจอได้อย่างไร',
        english: 'How did he find the phone?',
        answer: { thai: 'แม่โทรหาแล้วได้ยินเสียง', english: 'Mom called it and they heard the sound' },
        wrong: [
          { thai: 'แม่เห็นตอนทำอาหารเช้า', english: 'Mom saw it while making breakfast' },
          { thai: 'เพื่อนที่ทำงานโทรมาหาเขา', english: 'A friend from work called him' },
          { thai: 'เขาจำได้ว่าวางไว้ที่ไหน', english: 'He remembered where he had put it' },
        ],
        why: 'Mom says แม่จะลองโทรหา, and then they hear it in the kitchen. He only explains how it got there after they find it.',
      },
      {
        thai: 'ทำไมโทรศัพท์ไปอยู่ที่นั่น',
        english: 'Why did the phone end up there?',
        answer: { thai: 'เพราะเขาวางไว้ตอนไปเอาน้ำ', english: 'Because he put it there when he went to get water' },
        wrong: [
          { thai: 'เพราะแม่เก็บไว้ให้เขา', english: 'Because Mom put it away for him' },
          { thai: 'เพราะโทรศัพท์ร้อนมาก', english: 'Because the phone was very hot' },
          { thai: 'เพราะเขาไม่อยากได้ยินเสียง', english: 'Because he didn\'t want to hear the sound' },
        ],
        why: 'He เอาน้ำออกมา แต่วางโทรศัพท์ไว้: the water came out and the phone stayed in. วาง...ไว้ means to put something down and leave it there.',
      },
      {
        thai: 'ทำไมแม่บอกให้เขารีบนอน',
        english: 'Why did Mom tell him to go to bed early?',
        answer: { thai: 'เพราะเขาลืมของตอนที่ง่วง', english: 'Because he forgets things when he is sleepy' },
        wrong: [
          { thai: 'เพราะพรุ่งนี้เขาไม่ต้องทำงาน', english: 'Because he doesn\'t have to work tomorrow' },
          { thai: 'เพราะเขาไม่สบายตั้งแต่เมื่อคืน', english: 'Because he has been sick since last night' },
          { thai: 'เพราะแม่อยากใช้โทรศัพท์ของเขา', english: 'Because Mom wants to use his phone' },
        ],
        why: 'He left the phone in the fridge when he was ง่วงมาก, "very sleepy". Mom is teasing him: with more sleep, it won\'t happen again.',
      },
    ],
  },
  {
    id: 's008',
    level: 2,
    title: { thai: 'ลงผิดสถานี', english: 'Getting off at the wrong station' },
    paragraphs: [
      [
        { thai: 'วันเสาร์ ฉันนัดเพื่อนไว้ที่ห้าง', english: 'On Saturday I arranged to meet a friend at the mall.' },
        { thai: 'ฉันกลัวรถติด ก็เลยขึ้นรถไฟฟ้า', english: 'I was afraid of traffic jams, so I took the train.' },
        { thai: 'ฉันดูแต่โทรศัพท์ พอเห็นคนลงเยอะก็ลงด้วย', english: 'I only looked at my phone, and when I saw a lot of people getting off, I got off too.' },
      ],
      [
        { thai: 'พอออกจากสถานี ฉันก็หาห้างไม่เจอ', english: 'When I came out of the station, I couldn\'t find the mall.' },
        { thai: 'ฉันโทรหาเพื่อน เพื่อนถามว่า "เธอลงสถานีไหน"', english: 'I called my friend, and my friend asked, "Which station did you get off at?"' },
        { thai: 'ฉันดูป้ายแล้วตกใจ เพราะลงก่อนหนึ่งสถานี', english: 'I looked at the sign and got a shock, because I had gotten off one station early.' },
      ],
      [
        { thai: 'ฉันถามลุงขายผลไม้ว่าห้างไกลไหม', english: 'I asked an old man selling fruit whether the mall was far.' },
        { thai: 'ลุงตอบว่า "ไม่ไกลหรอก เดินแค่สิบนาทีก็ถึง"', english: 'The old man answered, "It\'s not far. Walk just ten minutes and you\'ll be there."' },
        { thai: 'ฉันขอบคุณลุง แล้วซื้อส้มไปฝากเพื่อน', english: 'I thanked the old man and bought some oranges for my friend.' },
      ],
      [
        { thai: 'ฉันไปถึงสาย แต่เพื่อนไม่โกรธ เพราะส้มหวานมาก', english: 'I arrived late, but my friend wasn\'t angry, because the oranges were very sweet.' },
        { thai: 'ตอนกลับบ้าน ฉันเก็บโทรศัพท์ไว้ในกระเป๋า แล้วตั้งใจฟังชื่อสถานี', english: 'On the way home, I kept my phone in my bag and listened carefully to the station names.' },
      ],
    ],
    questions: [
      {
        thai: 'ทำไมเธอลงผิดสถานี',
        english: 'Why did she get off at the wrong station?',
        answer: { thai: 'เพราะดูแต่โทรศัพท์และลงตามคนอื่น', english: 'Because she only looked at her phone and got off after other people' },
        wrong: [
          { thai: 'เพราะลุงขายผลไม้บอกทางผิด', english: 'Because the old man selling fruit gave her the wrong directions' },
          { thai: 'เพราะง่วงจนหลับบนรถไฟฟ้า', english: 'Because she was so sleepy that she fell asleep on the train' },
          { thai: 'เพราะเพื่อนบอกชื่อสถานีผิด', english: 'Because her friend told her the wrong station name' },
        ],
        why: 'She ดูแต่โทรศัพท์, "only looked at her phone", and got off when she saw many people getting off (เห็นคนลงเยอะ). She never checked the station name.',
      },
      {
        thai: 'เธอรู้ได้อย่างไรว่าลงผิดสถานี',
        english: 'How did she find out she had gotten off at the wrong station?',
        answer: { thai: 'ดูป้ายหลังจากที่เพื่อนถาม', english: 'She looked at the sign after her friend asked' },
        wrong: [
          { thai: 'ฟังชื่อสถานีบนรถไฟฟ้า', english: 'She listened to the station name on the train' },
          { thai: 'ถามลุงว่าที่นี่คือสถานีอะไร', english: 'She asked the old man what station this was' },
          { thai: 'เห็นห้างอยู่อีกฝั่งของถนน', english: 'She saw the mall on the other side of the road' },
        ],
        why: 'Her friend asks เธอลงสถานีไหน, and then she ดูป้ายแล้วตกใจ. She talks to the fruit seller only after that.',
      },
      {
        thai: 'หลังจากคุยกับลุงแล้ว เธอไปที่ห้างอย่างไร',
        english: 'After talking to the old man, how did she get to the mall?',
        answer: { thai: 'เดินไป', english: 'She walked' },
        wrong: [
          { thai: 'ขึ้นรถไฟฟ้าไป', english: 'She took the train' },
          { thai: 'นั่งแท็กซี่ไป', english: 'She took a taxi' },
          { thai: 'ให้เพื่อนมารับ', english: 'She had her friend pick her up' },
        ],
        why: 'The old man told her ไม่ไกลหรอก เดินแค่สิบนาทีก็ถึง. หรอก softens a "not" and corrects what the other person was thinking.',
      },
      {
        thai: 'เธอได้เรียนรู้อะไรจากวันนั้น',
        english: 'What did she learn from that day?',
        answer: { thai: 'เวลาเดินทางไม่ควรดูแต่โทรศัพท์', english: 'When traveling, you shouldn\'t only look at your phone' },
        wrong: [
          { thai: 'เวลานัดเพื่อนไม่ควรซื้ออะไรไปฝาก', english: 'When meeting a friend, you shouldn\'t bring a gift' },
          { thai: 'เวลารีบไม่ควรขึ้นรถไฟฟ้า', english: 'When in a hurry, you shouldn\'t take the train' },
          { thai: 'เวลาหลงทางไม่ควรถามคนอื่น', english: 'When lost, you shouldn\'t ask other people' },
        ],
        why: 'On the way home she put her phone away and ตั้งใจฟังชื่อสถานี, "listened carefully to the station names". ตั้งใจ + a verb means to do it with care.',
      },
    ],
  },
  {
    id: 's009',
    level: 2,
    title: { thai: 'มะม่วงกับเพื่อนบ้านใหม่', english: 'The mangoes and the new neighbor' },
    paragraphs: [
      [
        { thai: 'บ้านผมมีต้นมะม่วงใหญ่', english: 'There is a big mango tree at my house.' },
        { thai: 'เดือนที่แล้ว มีผู้หญิงคนหนึ่งย้ายมาอยู่บ้านข้างๆ', english: 'Last month, a woman moved into the house next door.' },
        { thai: 'มะม่วงหล่นไปฝั่งบ้านเธอทุกวัน ผมกลัวว่าเธอจะโกรธ', english: 'Mangoes dropped onto her side every day, and I was afraid she would be angry.' },
      ],
      [
        { thai: 'เช้าวันเสาร์ เธอมาหาผมพร้อมถุงใบใหญ่', english: 'On Saturday morning, she came to see me with a big bag.' },
        { thai: 'ผมรีบพูดว่า "ขอโทษครับ มะม่วงหล่นอีกแล้วใช่ไหม"', english: 'I quickly said, "I\'m sorry. The mangoes dropped again, didn\'t they?"' },
        { thai: 'เธอยิ้มแล้วตอบว่า "ไม่เป็นไรค่ะ ฉันเอามะม่วงมาคืน"', english: 'She smiled and answered, "It\'s all right. I came to give the mangoes back."' },
        { thai: 'ผมบอกว่า "ผมกินคนเดียวไม่หมดหรอก เอาไปเถอะครับ"', english: 'I said, "I can\'t finish them all by myself. Please take them."' },
      ],
      [
        { thai: 'ตอนเย็นเธอกลับมาพร้อมข้าวเหนียวมะม่วงสองจาน', english: 'In the evening she came back with two plates of mango sticky rice.' },
        { thai: 'ผมเพิ่งรู้ว่าเธอทำขนมขายที่ตลาด', english: 'I only then found out that she makes desserts to sell at the market.' },
      ],
      [
        { thai: 'เรากินด้วยกันและคุยกันนานมาก', english: 'We ate together and talked for a very long time.' },
        { thai: 'ตอนนี้ผมอยากให้มะม่วงหล่นทุกวัน', english: 'Now I want the mangoes to drop every single day.' },
      ],
    ],
    questions: [
      {
        thai: 'ตอนแรกผู้ชายคนนี้กลัวอะไร',
        english: 'What was this man afraid of at first?',
        answer: { thai: 'กลัวเพื่อนบ้านไม่พอใจเรื่องมะม่วง', english: 'That the neighbor would be unhappy about the mangoes' },
        wrong: [
          { thai: 'กลัวเพื่อนบ้านเอามะม่วงไปขาย', english: 'That the neighbor would take the mangoes and sell them' },
          { thai: 'กลัวมะม่วงหล่นบนรถของเขา', english: 'That the mangoes would drop on his car' },
          { thai: 'กลัวต้นมะม่วงจะตาย', english: 'That the mango tree would die' },
        ],
        why: 'He was กลัวว่าเธอจะโกรธ, "afraid she would be angry". กลัวว่า + a sentence means "afraid that".',
      },
      {
        thai: 'ทำไมเธอมาหาเขาตอนเช้า',
        english: 'Why did she come to see him in the morning?',
        answer: { thai: 'เพราะอยากคืนมะม่วงให้เขา', english: 'Because she wanted to give him his mangoes back' },
        wrong: [
          { thai: 'เพราะอยากขอมะม่วงจากเขา', english: 'Because she wanted to ask him for mangoes' },
          { thai: 'เพราะอยากชวนเขาไปตลาด', english: 'Because she wanted to invite him to the market' },
          { thai: 'เพราะอยากให้เขาตัดต้นมะม่วง', english: 'Because she wanted him to cut down the mango tree' },
        ],
        why: 'She says ฉันเอามะม่วงมาคืน. เอา...มาคืน means to bring something back to its owner.',
      },
      {
        thai: 'เธอทำอะไรกับมะม่วงในถุง',
        english: 'What did she do with the mangoes in the bag?',
        answer: { thai: 'ทำขนมแล้วเอามากินกับเขา', english: 'She made a dessert and brought it to eat with him' },
        wrong: [
          { thai: 'เอาไปขายที่ตลาดทั้งหมด', english: 'She took them all to sell at the market' },
          { thai: 'เก็บไว้กินคนเดียวที่บ้าน', english: 'She kept them to eat alone at home' },
          { thai: 'วางไว้หน้าบ้านของเขา', english: 'She left them in front of his house' },
        ],
        why: 'He told her to take them, and that evening she came back with ข้าวเหนียวมะม่วงสองจาน: one plate for each of them. พร้อม before a noun means "along with".',
      },
      {
        thai: 'ทำไมตอนนี้เขาอยากให้มะม่วงหล่นทุกวัน',
        english: 'Why does he now want the mangoes to drop every day?',
        answer: { thai: 'เพราะเขากับเพื่อนบ้านเป็นเพื่อนกันแล้ว', english: 'Because he and the neighbor are now friends' },
        wrong: [
          { thai: 'เพราะเขาไม่ชอบกินมะม่วงแล้ว', english: 'Because he doesn\'t like eating mangoes anymore' },
          { thai: 'เพราะเพื่อนบ้านจ่ายเงินค่ามะม่วงให้เขา', english: 'Because the neighbor pays him for the mangoes' },
          { thai: 'เพราะเพื่อนบ้านจะย้ายบ้านเดือนหน้า', english: 'Because the neighbor is moving house next month' },
        ],
        why: 'They กินด้วยกันและคุยกันนานมาก. The mangoes he worried about are what brought them together.',
      },
    ],
  },
  {
    id: 's010',
    level: 3,
    title: { thai: 'ห้องไหนดีกว่ากัน', english: 'Which room is better?' },
    paragraphs: [
      [
        { thai: 'ฉันใช้เวลาไปทำงานวันละเกือบสองชั่วโมง ก็เลยอยากย้ายไปคอนโดใกล้ที่ทำงาน', english: 'I spent almost two hours a day getting to work, so I wanted to move to a condo near my office.' },
        { thai: 'วันอาทิตย์ ฉันชวนเพื่อนไปดูห้องสองห้อง', english: 'On Sunday, I asked a friend to come and look at two rooms with me.' },
      ],
      [
        { thai: 'ห้องแรกอยู่ริมถนนใหญ่ เป็นห้องที่สวยที่สุดเท่าที่เคยดูมา', english: 'The first room was on a main road, and it was the most beautiful room I had ever looked at.' },
        { thai: 'ห้องที่สองอยู่ในซอย ทั้งเก่ากว่าและเล็กกว่า', english: 'The second room was in a side street, and it was both older and smaller.' },
        { thai: 'แต่ค่าเช่าเท่ากับห้องแรก และอยู่ใกล้รถไฟฟ้าพอๆ กัน', english: 'But the rent was the same as the first room\'s, and it was about equally close to the train.' },
      ],
      [
        { thai: 'ฉันเกือบเลือกห้องแรกแล้ว แต่เพื่อนบอกว่า "ลองเปิดหน้าต่างก่อนสิ"', english: 'I had almost chosen the first room, but my friend said, "Try opening the window first."' },
        { thai: 'พอเปิดหน้าต่าง เสียงรถดังมากจนเราคุยกันไม่ได้ยิน', english: 'When I opened the window, the traffic was so loud that we couldn\'t hear each other talk.' },
        { thai: 'เราก็เลยกลับไปลองเปิดหน้าต่างห้องที่สองบ้าง', english: 'So we went back and tried opening the window in the second room too.' },
        { thai: 'ข้างนอกมีสวนเล็กๆ และได้ยินแค่เสียงนก', english: 'Outside there was a small garden, and all we could hear was birds.' },
      ],
      [
        { thai: 'ในที่สุดฉันก็เลือกห้องที่สอง', english: 'In the end, I chose the second room.' },
        { thai: 'คืนแรกฉันนอนหลับสบายมาก', english: 'The first night, I slept very comfortably.' },
        { thai: 'ห้องที่สวยที่สุดอาจจะไม่ใช่ห้องที่น่าอยู่ที่สุด', english: 'The most beautiful room may not be the nicest one to live in.' },
      ],
    ],
    questions: [
      {
        thai: 'ทำไมเธออยากย้ายไปอยู่ที่ใหม่',
        english: 'Why did she want to move to a new place?',
        answer: { thai: 'เพราะที่เก่าอยู่ไกลจากที่ทำงาน', english: 'Because the old place was far from her office' },
        wrong: [
          { thai: 'เพราะค่าเช่าที่เก่าแพงเกินไป', english: 'Because the rent at the old place was too high' },
          { thai: 'เพราะที่เก่าเสียงดังจนนอนไม่หลับ', english: 'Because the old place was so noisy she couldn\'t sleep' },
          { thai: 'เพราะอยากอยู่ห้องเดียวกับเพื่อน', english: 'Because she wanted to share a room with her friend' },
        ],
        why: 'The trip to work took เกือบสองชั่วโมง, "almost two hours", a day, so she wanted a condo ใกล้ที่ทำงาน.',
      },
      {
        thai: 'สองห้องนี้มีอะไรเหมือนกัน',
        english: 'What do the two rooms have in common?',
        answer: { thai: 'ค่าเช่า', english: 'The rent' },
        wrong: [
          { thai: 'ขนาดของห้อง', english: 'The size of the room' },
          { thai: 'อายุของตึก', english: 'The age of the building' },
          { thai: 'เสียงจากข้างนอก', english: 'The noise from outside' },
        ],
        why: 'The second room\'s ค่าเช่าเท่ากับห้องแรก. A เท่ากับ B means "A is equal to B", while พอๆ กัน means "about the same".',
      },
      {
        thai: 'เกิดอะไรขึ้นหลังจากที่เธอเปิดหน้าต่างห้องแรก',
        english: 'What happened after she opened the window in the first room?',
        answer: { thai: 'เธอเริ่มเปลี่ยนใจเพราะเสียงดังเกินไป', english: 'She began to change her mind because it was too noisy' },
        wrong: [
          { thai: 'เธอชอบห้องนั้นมากขึ้นเพราะเห็นสวน', english: 'She liked that room more because she saw a garden' },
          { thai: 'เธอเลือกห้องนั้นเพราะเพื่อนชอบ', english: 'She chose that room because her friend liked it' },
          { thai: 'เธอขอลดค่าเช่าเพราะหน้าต่างเสีย', english: 'She asked for lower rent because the window was broken' },
        ],
        why: 'She had เกือบเลือกห้องแรกแล้ว, but the traffic was so loud they couldn\'t hear each other. ดังมากจน... means "so loud that...".',
      },
      {
        thai: 'เรื่องนี้สอนอะไรเรา',
        english: 'What does this story teach us?',
        answer: { thai: 'อย่าเลือกห้องเพราะความสวยอย่างเดียว', english: 'Don\'t choose a room for its beauty alone' },
        wrong: [
          { thai: 'ห้องที่ใหญ่กว่าดีกว่าห้องเล็กเสมอ', english: 'A bigger room is always better than a small one' },
          { thai: 'ห้องที่ถูกที่สุดน่าอยู่ที่สุดเสมอ', english: 'The cheapest room is always the nicest to live in' },
          { thai: 'ควรไปดูห้องคนเดียวจะได้เลือกง่ายกว่า', english: 'You should look at rooms alone so it is easier to choose' },
        ],
        why: 'The last line says ห้องที่สวยที่สุดอาจจะไม่ใช่ห้องที่น่าอยู่ที่สุด. An adjective + ที่สุด makes "the most...", and น่าอยู่ means "nice to live in".',
      },
    ],
  },
];
