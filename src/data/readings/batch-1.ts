import type { Reading } from '../../types/reading';

export const NEW_WORDS: [thai: string, pronunciation: string, english: string][] = [
  ['นุ่น', 'nûn', 'kapok (cotton-like tree fiber)'],
  ['หัวเราะเยาะ', 'hǔua rɔ́ yɔ́', 'to laugh at, to mock'],
  ['สิงโต', 'sǐŋ too', 'lion'],
  ['ตาข่าย', 'taa khàai', 'net'],
  ['นายพราน', 'naai phraan', 'hunter'],
  ['ตั๊กแตน', 'ták kà tɛɛn', 'grasshopper'],
  ['หมาจิ้งจอก', 'mǎa cîŋ cɔ̀ɔk', 'fox'],
  ['กา', 'kaa', 'crow / kettle'],
  ['ปีก', 'pìik', 'wing'],
];

export const NEW_MEANINGS: [thai: string, when: RegExp, pronunciation: string, english: string][] = [
  ['ลา', /\bdonkeys?\b/i, 'laa', 'donkey'],
  ['ขน', /\bcarr(y|ies|ied|ying)\b/i, 'khǒn', 'to carry, to transport'],
  ['ทั้ง', /\bboth\b/i, 'tháŋ', 'both (ทั้ง…ทั้ง… = both … and …)'],
  ['น่า', /\bshouldn't have\b/i, 'nâa', "should (ไม่น่า… = shouldn't have …)"],
  ['เป็น', /\b(know how to climb|you can't sing)\b/i, 'pen', 'to know how to (after a verb)'],
  ['ตัว', /\b(such a small mouse|someone (small|big)|ran up onto the lion$)/i, 'tuua', 'body'],
  ['เดิม', /\bthan before\b/i, 'dəəm', 'before, originally (กว่าเดิม = than before)'],
  ['วันต่อมา', /\bseveral days later\b/i, 'wan tɔ̀ɔ maa', 'days later (หลายวันต่อมา = several days later)'],
  ['แล้ว', /\b(then turned to look back|woke up and (hurried|caught)|sleep a lot and you|shared its rice and said|gave up singing and|ate up the fish, then)\b/i, 'lɛ́ɛw', 'and then, and'],
  ['แล้ว', /\bfriends with the ant anymore\b/i, 'lɛ́ɛw', 'anymore (ไม่ … แล้ว = not … anymore)'],
  ['ต้อง', /\bno need to hurry\b/i, 'tɔ̂ɔŋ', 'to have to (ไม่ต้อง = no need to)'],
  ['ใช่', /\bmay not be our friend\b/i, 'châi', 'to be so (ไม่ใช่: is not)'],
  ['ได้', /\b(didn't get to eat the fish|got to share the fish)\b/i, 'dâi', "to get to (do) (ไม่ได้ + verb: didn't, didn't get to)"],
  ['ผ่าน', /\bfox walking by\b/i, 'phàan', 'to pass, to go by'],
  ['ให้', /\b(had the donkey carry|having the donkey carry|teach the donkey to stop|make the work easier|wanted the crow to teach|waited for the ant to share)\b/i, 'hâi', '(before a person or animal) to have, to make (someone do something) / for'],
  ['อะไร', /\b(couldn't help with anything|find anything to eat|nothing to eat)\b/i, 'à rai', 'anything / what'],
  ['หมด', /\b(almost all the salt|kapok all dissolved|had all snapped)\b/i, 'mòt', 'all, completely (after a verb)'],
  ['ขึ้น', /\b(much heavier|make the work easier)\b/i, 'khɯ̂n', 'more, -er (after an adjective)'],
  ['ลง', /\bback get lighter\b/i, 'loŋ', 'getting less, -er (after a word like light or thin)'],
  ['ขึ้น', /\bwhat happened when the donkey\b/i, 'khɯ̂n', 'up (เกิดขึ้น: to happen)'],
  ['ให้', /\b(sing for the ant|told it a funny story)\b/i, 'hâi', 'for, to (someone)'],
  ['อยู่', /\b(caught in a net|in the crow's beak)\b/i, 'yùu', '(still going on: …ing)'],
  ['ยังไม่', /\bstill wouldn't open\b/i, 'yaŋ mâi', 'still not / not yet'],
];

export const READINGS: Reading[] = [
  {
    id: 's001',
    level: 2,
    title: { thai: 'พ่อค้าเกลือกับลา', english: 'The Salt Merchant and His Donkey' },
    paragraphs: [
      [
        { thai: 'พ่อค้าคนหนึ่งมีลาหนึ่งตัว', english: 'A merchant had a donkey.' },
        { thai: 'ทุกเช้าเขาให้ลาขนเกลือไปขายที่ตลาด', english: 'Every morning he had the donkey carry salt to sell at the market.' },
        { thai: 'ลาบ่นทุกวันว่า "หนักจัง"', english: 'Every day the donkey complained, "It\'s so heavy!"' },
      ],
      [
        { thai: 'วันหนึ่ง ลาลื่นล้มลงในลำธาร', english: 'One day, the donkey slipped and fell into a stream.' },
        { thai: 'เกลือละลายในน้ำเกือบหมด', english: 'Almost all the salt dissolved in the water.' },
        { thai: 'พอลุกขึ้น ลาก็รู้สึกว่าของบนหลังเบากว่าเดิม', english: 'Once it got up, the donkey felt that the load on its back was lighter than before.' },
        { thai: 'ตั้งแต่นั้นมา ลาก็แกล้งล้มในลำธารทุกวัน', english: 'From then on, the donkey fell in the stream on purpose every day.' },
      ],
      [
        { thai: 'ไม่นานพ่อค้าก็รู้ความจริง', english: 'Before long, the merchant found out the truth.' },
        { thai: 'เช้าวันต่อมา เขาจึงให้ลาขนนุ่นแทนเกลือ', english: 'So the next morning, he had the donkey carry kapok instead of salt.' },
        { thai: 'ลาก็ยังแกล้งล้มเหมือนเดิม', english: 'The donkey still fell on purpose, just as before.' },
      ],
      [
        { thai: 'แต่คราวนี้นุ่นดูดน้ำจนหนักขึ้นมาก', english: 'But this time the kapok soaked up water until it was much heavier.' },
        { thai: 'ลาต้องขนนุ่นเปียกๆ ไปจนถึงตลาด', english: 'The donkey had to carry the wet kapok all the way to the market.' },
        { thai: 'หลังจากวันนั้น มันไม่แกล้งล้มอีกเลย', english: 'After that day, it never fell on purpose again.' },
      ],
    ],
    questions: [
      {
        thai: 'ครั้งแรกที่ลาล้ม ทำไมของบนหลังจึงเบาลง',
        english: 'The first time the donkey fell, why did the load on its back get lighter?',
        answer: { thai: 'เพราะเกลือหายไปในน้ำ', english: 'Because the salt disappeared into the water' },
        wrong: [
          { thai: 'เพราะพ่อค้าช่วยขนเกลือ', english: 'Because the merchant helped carry the salt' },
          { thai: 'เพราะพ่อค้าขายเกลือหมดแล้ว', english: 'Because the merchant had sold all the salt' },
          { thai: 'เพราะลากินเกลือไปเยอะ', english: 'Because the donkey ate a lot of the salt' },
        ],
        why: 'The story says "เกลือละลายในน้ำเกือบหมด": almost all of the salt dissolved in the stream. That left the load "เบากว่าเดิม": adjective + กว่าเดิม means "more ... than before".',
      },
      {
        thai: 'ลาแกล้งล้มทุกวันเพราะอะไร',
        english: 'Why did the donkey fall on purpose every day?',
        answer: { thai: 'เพราะไม่อยากขนของหนัก', english: "Because it didn't want to carry a heavy load" },
        wrong: [
          { thai: 'เพราะอยากเล่นน้ำในลำธาร', english: 'Because it wanted to play in the stream' },
          { thai: 'เพราะไม่ชอบกลิ่นของเกลือ', english: "Because it didn't like the smell of the salt" },
          { thai: 'เพราะอยากกลับบ้านเร็วๆ', english: 'Because it wanted to go home quickly' },
        ],
        why: 'The donkey complained "หนักจัง", then learned that a fall made the load "เบากว่าเดิม". แกล้ง before a verb means doing it on purpose or pretending.',
      },
      {
        thai: 'พอลาล้มตอนที่ขนนุ่น เกิดอะไรขึ้น',
        english: 'What happened when the donkey fell while carrying the kapok?',
        answer: { thai: 'ของบนหลังหนักกว่าเดิม', english: 'The load on its back got heavier than before' },
        wrong: [
          { thai: 'ของบนหลังเบากว่าเดิม', english: 'The load on its back got lighter than before' },
          { thai: 'นุ่นละลายในน้ำหมด', english: 'The kapok all dissolved in the water' },
          { thai: 'พ่อค้าตกน้ำไปด้วย', english: 'The merchant fell in the water too' },
        ],
        why: 'The kapok "ดูดน้ำจนหนักขึ้นมาก". An adjective with ขึ้น, like หนักขึ้น, means it became more so.',
      },
      {
        thai: 'พ่อค้าให้ลาขนนุ่นเพราะอยากทำอะไร',
        english: 'What did the merchant want to do by having the donkey carry kapok?',
        answer: { thai: 'อยากสอนให้ลาเลิกแกล้งล้ม', english: 'Teach the donkey to stop falling on purpose' },
        wrong: [
          { thai: 'อยากให้ลาทำงานสบายขึ้น', english: 'Make the work easier for the donkey' },
          { thai: 'อยากขายของที่แพงกว่าเกลือ', english: 'Sell something more expensive than salt' },
          { thai: 'อยากเก็บเกลือไว้ใช้ที่บ้าน', english: 'Keep the salt to use at home' },
        ],
        why: 'He switched only after he "รู้ความจริง" about the falls. จึง ("so") in the next sentence links the kapok to what he had found out.',
      },
    ],
  },
  {
    id: 's002',
    level: 1,
    title: { thai: 'กระต่ายกับเต่า', english: 'The Hare and the Tortoise' },
    paragraphs: [
      [
        { thai: 'กระต่ายวิ่งเร็ว แต่เต่าเดินช้า', english: 'The hare ran fast, but the tortoise walked slowly.' },
        { thai: 'กระต่ายหัวเราะเยาะเต่าทุกวัน', english: 'The hare laughed at the tortoise every day.' },
        { thai: 'วันหนึ่ง เต่าพูดว่า "มาวิ่งแข่งไปที่แม่น้ำกันไหม"', english: 'One day, the tortoise said, "Shall we race to the river?"' },
      ],
      [
        { thai: 'กระต่ายวิ่งไปไกล แล้วหันกลับมามอง', english: 'The hare ran a long way, then turned to look back.' },
        { thai: 'มันไม่เห็นเต่าเลย จึงนอนใต้ต้นไม้', english: "It didn't see the tortoise at all, so it lay down under a tree." },
        { thai: 'มันคิดว่า "นอนก่อนดีกว่า เต่ายังอยู่ไกล"', english: 'It thought, "I\'d better sleep first. The tortoise is still far away."' },
      ],
      [
        { thai: 'เต่าเดินช้าๆ แต่ไม่หยุดเลย', english: 'The tortoise walked slowly, but it never stopped.' },
        { thai: 'ตอนเย็น กระต่ายตื่นแล้วรีบวิ่งต่อ', english: 'In the evening, the hare woke up and hurried on.' },
        { thai: 'แต่เต่านั่งรออยู่ที่แม่น้ำแล้ว', english: 'But the tortoise was already sitting by the river, waiting.' },
        { thai: 'กระต่ายพูดว่า "เธอเก่งมาก"', english: 'The hare said, "You\'re really good."' },
      ],
    ],
    questions: [
      {
        thai: 'ใครชวนวิ่งแข่ง',
        english: 'Who suggested the race?',
        answer: { thai: 'เต่า', english: 'The tortoise' },
        wrong: [
          { thai: 'กระต่าย', english: 'The hare' },
          { thai: 'เพื่อนของเต่า', english: "The tortoise's friend" },
          { thai: 'เพื่อนของกระต่าย', english: "The hare's friend" },
        ],
        why: 'It is the tortoise who says "มาวิ่งแข่งไปที่แม่น้ำกันไหม". มา + verb + กันไหม is a friendly way to suggest doing something together.',
      },
      {
        thai: 'ทำไมกระต่ายนอนใต้ต้นไม้',
        english: 'Why did the hare lie down under the tree?',
        answer: { thai: 'เพราะคิดว่ายังมีเวลา', english: 'Because it thought there was still time' },
        wrong: [
          { thai: 'เพราะไม่สบาย', english: 'Because it was sick' },
          { thai: 'เพราะเจ็บขา', english: 'Because its leg hurt' },
          { thai: 'เพราะฝนตกหนัก', english: 'Because it was raining hard' },
        ],
        why: 'The hare looked back, saw no tortoise and thought "เต่ายังอยู่ไกล". It thought it had plenty of time.',
      },
      {
        thai: 'ตอนที่กระต่ายนอน เต่าทำอะไร',
        english: 'What did the tortoise do while the hare slept?',
        answer: { thai: 'เดินต่อไป', english: 'Kept walking' },
        wrong: [
          { thai: 'นอนด้วย', english: 'Slept too' },
          { thai: 'กลับบ้าน', english: 'Went home' },
          { thai: 'กินข้าว', english: 'Had a meal' },
        ],
        why: 'The story says the tortoise "ไม่หยุดเลย". ไม่ + verb + เลย means "not at all".',
      },
      {
        thai: 'เรื่องนี้สอนว่าอะไร',
        english: 'What does this story teach?',
        answer: { thai: 'ช้าแต่ไม่หยุดก็ชนะได้', english: 'You can be slow and still win if you never stop' },
        wrong: [
          { thai: 'คนที่วิ่งเร็วต้องชนะ', english: 'The one who runs fast is sure to win' },
          { thai: 'นอนเยอะแล้วจะวิ่งเร็ว', english: 'Sleep a lot and you will run fast' },
          { thai: 'เราไม่ควรวิ่งกับเพื่อน', english: "We shouldn't run with friends" },
        ],
        why: 'The slow tortoise "ไม่หยุดเลย" and was "นั่งรออยู่ที่แม่น้ำแล้ว", while the fast hare lost because it slept.',
      },
    ],
  },
  {
    id: 's003',
    level: 2,
    title: { thai: 'สิงโตกับหนู', english: 'The Lion and the Mouse' },
    paragraphs: [
      [
        { thai: 'บ่ายวันหนึ่ง สิงโตนอนหลับอยู่ในป่า', english: 'One afternoon, a lion was asleep in the forest.' },
        { thai: 'หนูตัวหนึ่งวิ่งขึ้นไปบนหลังสิงโต', english: "A mouse ran up onto the lion's back." },
        { thai: 'สิงโตตื่นแล้วจับหนูไว้ทันที', english: 'The lion woke up and caught the mouse at once.' },
      ],
      [
        { thai: 'หนูขอร้องว่า "อย่ากินฉันเลย วันหนึ่งฉันจะช่วยเธอ"', english: 'The mouse begged, "Please don\'t eat me. One day I\'ll help you."' },
        { thai: 'สิงโตหัวเราะเยาะ เพราะไม่เชื่อว่าหนูตัวเล็กๆ จะช่วยมันได้', english: "The lion laughed, because it didn't believe such a small mouse could help it." },
        { thai: 'แต่วันนั้นมันไม่หิว จึงปล่อยหนูไป', english: "But it wasn't hungry that day, so it let the mouse go." },
      ],
      [
        { thai: 'หลายวันต่อมา สิงโตติดตาข่ายของนายพราน', english: "Several days later, the lion got caught in a hunter's net." },
        { thai: 'มันดึงเชือกเท่าไหร่ก็ไม่ขาด จึงร้องเสียงดัง', english: "However hard it pulled, the ropes wouldn't break, so it roared loudly." },
        { thai: 'หนูจำเสียงสิงโตได้ จึงรีบวิ่งมาช่วย', english: "The mouse recognized the lion's voice and rushed over to help." },
      ],
      [
        { thai: 'หนูกัดเชือกทีละเส้นจนขาดหมด', english: 'The mouse bit through the ropes one by one until they had all snapped.' },
        { thai: 'สิงโตพูดว่า "ขอบคุณนะ ฉันไม่น่าหัวเราะเยาะเธอเลย"', english: 'The lion said, "Thank you. I shouldn\'t have laughed at you."' },
      ],
    ],
    questions: [
      {
        thai: 'ตอนแรก สิงโตตื่นเพราะหนูทำอะไร',
        english: 'At the start, what did the mouse do that woke the lion?',
        answer: { thai: 'วิ่งขึ้นไปบนตัวสิงโต', english: 'It ran up onto the lion' },
        wrong: [
          { thai: 'กัดหูของสิงโต', english: "It bit the lion's ear" },
          { thai: 'ร้องเพลงเสียงดัง', english: 'It sang loudly' },
          { thai: 'ขโมยอาหารของสิงโต', english: "It stole the lion's food" },
        ],
        why: 'The mouse "วิ่งขึ้นไปบนหลังสิงโต", and in the next sentence the lion wakes up. ขึ้นไปบน means "up onto".',
      },
      {
        thai: 'ทำไมสิงโตหัวเราะเยาะหนู',
        english: 'Why did the lion laugh at the mouse?',
        answer: { thai: 'เพราะคิดว่าหนูช่วยอะไรไม่ได้', english: "Because it thought the mouse couldn't help with anything" },
        wrong: [
          { thai: 'เพราะหนูวิ่งช้ามาก', english: 'Because the mouse ran very slowly' },
          { thai: 'เพราะหนูเล่าเรื่องตลกให้ฟัง', english: 'Because the mouse told it a funny story' },
          { thai: 'เพราะหนูติดตาข่ายอยู่', english: 'Because the mouse was caught in a net' },
        ],
        why: 'The reason follows เพราะ: "ไม่เชื่อว่าหนูตัวเล็กๆ จะช่วยมันได้". It thought the mouse was too small to be of use.',
      },
      {
        thai: 'หนูช่วยสิงโตอย่างไร',
        english: 'How did the mouse help the lion?',
        answer: { thai: 'ใช้ฟันทำให้เชือกขาด', english: 'It used its teeth to break the ropes' },
        wrong: [
          { thai: 'ไปขอร้องนายพราน', english: 'It went and begged the hunter' },
          { thai: 'เรียกเพื่อนมาช่วยดึงเชือก', english: 'It called friends to help pull the ropes' },
          { thai: 'หาอาหารมาให้สิงโต', english: 'It found food for the lion' },
        ],
        why: 'The mouse "กัดเชือกทีละเส้นจนขาดหมด". ทีละ + classifier means "one at a time", and เส้น counts ropes.',
      },
      {
        thai: 'เรื่องนี้สอนอะไรเรา',
        english: 'What does this story teach us?',
        answer: { thai: 'คนตัวเล็กก็ช่วยคนอื่นได้', english: 'Even someone small can help others' },
        wrong: [
          { thai: 'คนตัวใหญ่ชนะทุกครั้ง', english: 'Someone big wins every time' },
          { thai: 'อย่าช่วยคนที่เราไม่รู้จัก', english: "Don't help people we don't know" },
          { thai: 'อย่านอนในป่าคนเดียว', english: "Don't sleep alone in the forest" },
        ],
        why: 'At the end the lion says "ฉันไม่น่าหัวเราะเยาะเธอเลย": it was wrong about the small mouse. ไม่น่า + verb means "shouldn\'t have".',
      },
    ],
  },
  {
    id: 's004',
    level: 2,
    title: { thai: 'มดกับตั๊กแตน', english: 'The Ant and the Grasshopper' },
    paragraphs: [
      [
        { thai: 'หน้าร้อนปีนั้น ตั๊กแตนร้องเพลงในทุ่งนาทั้งวัน', english: 'That hot season, the grasshopper sang in the rice field all day.' },
        { thai: 'ส่วนมดขนข้าวเข้าบ้าน ไม่หยุดพักเลย', english: 'The ant, meanwhile, carried rice home and never stopped to rest.' },
      ],
      [
        { thai: 'ตั๊กแตนถามว่า "ทำไมไม่มาร้องเพลงด้วยกันล่ะ"', english: 'The grasshopper asked, "Why don\'t you come and sing with me?"' },
        { thai: 'มดตอบว่า "ฉันต้องเก็บอาหารไว้กินตอนหน้าฝน เธอก็ควรเก็บนะ"', english: 'The ant answered, "I have to store food for the rainy season. You should too."' },
        { thai: 'ตั๊กแตนบอกว่า "อีกตั้งหลายเดือน ไม่ต้องรีบหรอก"', english: 'The grasshopper said, "That\'s months away. There\'s no need to hurry."' },
      ],
      [
        { thai: 'พอถึงหน้าฝน ฝนก็ตกหนักจนน้ำท่วมทุ่งนา', english: 'When the rainy season arrived, it rained so hard that the rice field flooded.' },
        { thai: 'ตั๊กแตนหาอะไรกินไม่ได้เลย', english: "The grasshopper couldn't find anything to eat." },
        { thai: 'มันทั้งหนาวทั้งหิว จึงไปเคาะประตูบ้านมด', english: "It was both cold and hungry, so it went and knocked on the ant's door." },
      ],
      [
        { thai: 'มดแบ่งข้าวให้ แล้วพูดว่า "ปีหน้าอย่ารอจนฝนตกนะ"', english: 'The ant shared its rice and said, "Next year, don\'t wait until it rains."' },
        { thai: 'ปีต่อมา ตั๊กแตนยังร้องเพลงทุกวัน แต่คราวนี้ขนข้าวไปด้วย', english: 'The next year, the grasshopper still sang every day, but this time it carried rice as it sang.' },
      ],
    ],
    questions: [
      {
        thai: 'ตอนหน้าร้อน มดทำอะไร',
        english: 'What did the ant do in the hot season?',
        answer: { thai: 'เก็บข้าวไว้ที่บ้าน', english: 'Stored rice at home' },
        wrong: [
          { thai: 'ร้องเพลงกับตั๊กแตน', english: 'Sang with the grasshopper' },
          { thai: 'นอนพักในบ้านทั้งวัน', english: 'Rested at home all day' },
          { thai: 'ขายข้าวให้ตั๊กแตน', english: 'Sold rice to the grasshopper' },
        ],
        why: 'The ant "ขนข้าวเข้าบ้าน" and "ไม่หยุดพักเลย". ไม่ + verb + เลย means "not at all".',
      },
      {
        thai: 'ทำไมตั๊กแตนไม่เก็บอาหารตั้งแต่หน้าร้อน',
        english: "Why didn't the grasshopper store food back in the hot season?",
        answer: { thai: 'เพราะคิดว่ายังมีเวลาอีกนาน', english: 'Because it thought there was still plenty of time' },
        wrong: [
          { thai: 'เพราะขาเจ็บจนขนของไม่ได้', english: "Because its leg hurt too much to carry things" },
          { thai: 'เพราะมดบอกว่าจะแบ่งข้าวให้', english: 'Because the ant said it would share its rice' },
          { thai: 'เพราะในทุ่งนาไม่มีข้าวเหลือ', english: 'Because there was no rice left in the field' },
        ],
        why: 'It said "อีกตั้งหลายเดือน ไม่ต้องรีบหรอก". ตั้ง before an amount shows that the speaker finds it a lot.',
      },
      {
        thai: 'ตั๊กแตนไปหามดที่บ้านเพราะอะไร',
        english: "Why did the grasshopper go to see the ant at home?",
        answer: { thai: 'เพราะไม่มีอะไรจะกิน', english: 'Because it had nothing to eat' },
        wrong: [
          { thai: 'เพราะอยากร้องเพลงให้มดฟัง', english: 'Because it wanted to sing for the ant' },
          { thai: 'เพราะอยากช่วยมดขนข้าว', english: 'Because it wanted to help the ant carry rice' },
          { thai: 'เพราะมดชวนไปกินข้าว', english: 'Because the ant invited it for a meal' },
        ],
        why: 'It "หาอะไรกินไม่ได้เลย" and was "ทั้งหนาวทั้งหิว". ทั้ง...ทั้ง... means "both ... and ...".',
      },
      {
        thai: 'ตอนจบ ตั๊กแตนเปลี่ยนไปอย่างไร',
        english: 'How had the grasshopper changed by the end?',
        answer: { thai: 'เตรียมอาหารไว้ก่อนถึงหน้าฝน', english: 'It got food ready before the rainy season' },
        wrong: [
          { thai: 'เลิกร้องเพลงแล้วทำงานอย่างเดียว', english: 'It gave up singing and only worked' },
          { thai: 'ไม่อยากเป็นเพื่อนกับมดแล้ว', english: "It didn't want to be friends with the ant anymore" },
          { thai: 'รอให้มดแบ่งข้าวให้ทุกปี', english: 'It waited for the ant to share rice every year' },
        ],
        why: 'The last sentence says it "ยังร้องเพลงทุกวัน" but "ขนข้าวไปด้วย". Verb + ไปด้วย means doing it at the same time as something else.',
      },
    ],
  },
  {
    id: 's005',
    level: 3,
    title: { thai: 'หมาจิ้งจอกกับกา', english: 'The Fox and the Crow' },
    paragraphs: [
      [
        { thai: 'เช้าวันหนึ่ง กาตัวหนึ่งขโมยปลาย่างมาจากร้านริมถนน', english: 'One morning, a crow stole a grilled fish from a roadside stall.' },
        { thai: 'มันคาบปลาบินไปเกาะบนต้นไม้สูง', english: 'It flew off with the fish in its beak and perched in a tall tree.' },
        { thai: 'หมาจิ้งจอกเดินผ่านมาได้กลิ่นปลาพอดี', english: 'Just then, a fox walking by smelled the fish.' },
        { thai: 'มันหิวมาก แต่ปีนต้นไม้ไม่เป็น', english: "It was very hungry, but it didn't know how to climb trees." },
      ],
      [
        { thai: 'หมาจิ้งจอกจึงพูดเสียงหวานว่า "คุณกาครับ ปีกของคุณสวยกว่านกทุกตัวในป่า"', english: 'So the fox said sweetly, "Crow, your wings are more beautiful than any other bird\'s in the forest."' },
        { thai: 'กาดีใจ แต่ยังไม่ยอมเปิดปาก', english: "The crow was pleased, but still wouldn't open its mouth." },
        { thai: 'หมาจิ้งจอกพูดต่อว่า "แต่นกตัวอื่นบอกว่าคุณร้องเพลงไม่เป็น จริงหรือเปล่าครับ"', english: 'The fox went on, "But the other birds say you can\'t sing. Is that true?"' },
      ],
      [
        { thai: 'พอได้ยินแบบนั้น กาก็โกรธมาก', english: 'When it heard that, the crow got very angry.' },
        { thai: 'มันจึงร้องเพลงเสียงดังที่สุด', english: 'So it sang as loudly as it could.' },
        { thai: 'ทันทีที่กาเปิดปาก ปลาย่างก็หล่นลงตรงหน้าหมาจิ้งจอก', english: 'The moment the crow opened its mouth, the grilled fish fell down right in front of the fox.' },
      ],
      [
        { thai: 'หมาจิ้งจอกกินปลาจนหมด แล้วพูดว่า "เสียงคุณก็ดีนะครับ แต่คราวหน้าอย่าเชื่อคำหวานง่ายๆ"', english: 'The fox ate up the fish, then said, "Your voice isn\'t bad, but next time don\'t be so quick to believe sweet words."' },
        { thai: 'กาทั้งหิวทั้งอาย จึงบินกลับบ้านเงียบๆ', english: 'Both hungry and embarrassed, the crow flew quietly home.' },
      ],
    ],
    questions: [
      {
        thai: 'กาเอาปลาย่างมาจากที่ไหน',
        english: 'Where did the crow get the grilled fish from?',
        answer: { thai: 'จากร้านขายอาหาร', english: 'From a food stall' },
        wrong: [
          { thai: 'จากแม่น้ำใกล้ป่า', english: 'From a river near the forest' },
          { thai: 'จากบ้านของชาวนา', english: "From a farmer's house" },
          { thai: 'จากต้นไม้สูงในป่า', english: 'From a tall tree in the forest' },
        ],
        why: 'The first sentence says the crow "ขโมยปลาย่างมาจากร้านริมถนน". Verb + มาจาก tells you where something was taken from.',
      },
      {
        thai: 'หมาจิ้งจอกชมกาเพราะอะไร',
        english: 'Why did the fox praise the crow?',
        answer: { thai: 'เพราะอยากกินปลาที่กาคาบอยู่', english: 'Because it wanted to eat the fish in the crow\'s beak' },
        wrong: [
          { thai: 'เพราะอยากเป็นเพื่อนกับกา', english: 'Because it wanted to be friends with the crow' },
          { thai: 'เพราะไม่เคยเห็นนกสีดำ', english: 'Because it had never seen a black bird' },
          { thai: 'เพราะอยากให้กาสอนร้องเพลง', english: 'Because it wanted the crow to teach it to sing' },
        ],
        why: 'The fox was hungry but "ปีนต้นไม้ไม่เป็น", so it "พูดเสียงหวาน" instead. Verb + ไม่เป็น means not knowing how to do something.',
      },
      {
        thai: 'ทำไมในที่สุดกาก็เปิดปากร้องเพลง',
        english: 'Why did the crow finally open its mouth and sing?',
        answer: { thai: 'เพราะโกรธที่นกอื่นดูถูกเสียงของมัน', english: 'Because it was angry that other birds looked down on its voice' },
        wrong: [
          { thai: 'เพราะดีใจที่หมาจิ้งจอกชมปีกของมัน', english: 'Because it was happy that the fox praised its wings' },
          { thai: 'เพราะตกใจที่หมาจิ้งจอกปีนต้นไม้', english: 'Because it was startled that the fox climbed the tree' },
          { thai: 'เพราะอยากเรียกเพื่อนมากินปลา', english: 'Because it wanted to call its friends to eat the fish' },
        ],
        why: 'After the praise it "ยังไม่ยอมเปิดปาก". It sang only after hearing "คุณร้องเพลงไม่เป็น", which made it "โกรธมาก".',
      },
      {
        thai: 'ตอนจบ กาเป็นอย่างไร',
        english: 'How did things end for the crow?',
        answer: { thai: 'ไม่ได้กินปลาและรู้สึกอาย', english: "It didn't get to eat the fish and felt embarrassed" },
        wrong: [
          { thai: 'กินปลาจนอิ่มและมีความสุข', english: 'It ate its fill of fish and was happy' },
          { thai: 'โกรธมากและไล่หมาจิ้งจอกไป', english: 'It was very angry and chased the fox away' },
          { thai: 'ได้แบ่งปลากับหมาจิ้งจอก', english: 'It got to share the fish with the fox' },
        ],
        why: 'The fox "กินปลาจนหมด", and the crow went home "ทั้งหิวทั้งอาย". ทั้ง...ทั้ง... means "both ... and ...".',
      },
      {
        thai: 'เรื่องนี้เตือนเราเรื่องอะไร',
        english: 'What does this story warn us about?',
        answer: { thai: 'คนที่พูดหวานอาจไม่ใช่เพื่อนเรา', english: 'Someone who talks sweetly may not be our friend' },
        wrong: [
          { thai: 'คนที่ร้องเพลงไม่เก่งไม่ควรร้องเพลง', english: "People who can't sing well shouldn't sing" },
          { thai: 'คนที่กินคนเดียวจะไม่มีเพื่อน', english: 'People who eat alone will have no friends' },
          { thai: 'คนที่หิวมากมักจะโกรธง่าย', english: 'People who are very hungry tend to get angry easily' },
        ],
        why: 'The fox gives the lesson itself: "อย่าเชื่อคำหวานง่ายๆ". อย่า + verb is "don\'t", and ง่ายๆ here means "too easily".',
      },
    ],
  },
];
