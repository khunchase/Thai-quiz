// Word-order sentences: a Thai sentence cut into word blocks that the Order
// quiz shuffles for you to put back together. Thai is written without spaces,
// so the blocks are split by hand here rather than by code.
//
// The Order quiz uses the everyday DAILY sentences at the bottom; the earlier
// ones are kept as CLASSIC_ORDER_SENTENCES.
//
// Each sentence practises one starter word (`wordId`) and is graded through
// that word's spaced-repetition progress. `alsoOk` lists other orders that are
// just as natural (time words can usually go first or last), so they're marked
// right too.

export interface OrderSentence {
  wordId: string;
  /** The blocks in the right order. */
  chunks: string[];
  english: string;
  /** Other orders of the same blocks that are also correct. */
  alsoOk?: string[][];
  /** How the sentence is built: its pattern, and a short note on the grammar. */
  grammar?: { pattern: string; note: string };
}

const SENTENCES: OrderSentence[] = [
  // Greetings
  { wordId: 'greet-thanks', chunks: ['ขอบคุณ', 'มาก', 'นะ', 'ครับ'], english: 'Thank you very much.' },
  { wordId: 'greet-sorry', chunks: ['ขอโทษ', 'ที่', 'มา', 'สาย'], english: 'Sorry for being late.' },
  { wordId: 'greet-howareyou', chunks: ['ช่วงนี้', 'คุณ', 'สบายดี', 'ไหม'], english: 'Have you been well lately?' },
  { wordId: 'greet-nicemeet', chunks: ['ยินดี', 'ที่', 'ได้', 'รู้จัก', 'ครับ'], english: 'Nice to meet you.' },

  // Numbers and classifiers
  { wordId: 'num-2', chunks: ['ฉัน', 'มี', 'หมา', 'สอง', 'ตัว'], english: 'I have two dogs.' },
  { wordId: 'num-3', chunks: ['ขอ', 'กาแฟ', 'สาม', 'แก้ว', 'ค่ะ'], english: 'Three cups of coffee, please.' },
  { wordId: 'num-5', chunks: ['เขา', 'มี', 'ลูก', 'ห้า', 'คน'], english: 'She has five children.' },
  { wordId: 'num-10', chunks: ['ฉัน', 'รอ', 'คุณ', 'สิบ', 'นาที'], english: 'I waited for you for ten minutes.' },

  // Family
  { wordId: 'fam-mother', chunks: ['แม่', 'ของ', 'ฉัน', 'ทำ', 'อาหาร', 'อร่อย'], english: 'My mother cooks delicious food.' },
  {
    wordId: 'fam-father',
    chunks: ['พ่อ', 'ไป', 'ทำงาน', 'ทุก', 'วัน'],
    english: 'Dad goes to work every day.',
    alsoOk: [['ทุก', 'วัน', 'พ่อ', 'ไป', 'ทำงาน']],
  },
  { wordId: 'fam-youngersis', chunks: ['น้องสาว', 'ของ', 'ฉัน', 'ชอบ', 'แมว'], english: 'My younger sister likes cats.' },
  { wordId: 'fam-family', chunks: ['ครอบครัว', 'ของ', 'ฉัน', 'อยู่', 'ที่', 'เชียงใหม่'], english: 'My family lives in Chiang Mai.' },

  // Food
  { wordId: 'food-rice', chunks: ['คุณ', 'กิน', 'ข้าว', 'หรือ', 'ยัง'], english: 'Have you eaten yet?' },
  {
    wordId: 'food-water',
    chunks: ['ขอ', 'น้ำ', 'เย็น', 'หนึ่ง', 'แก้ว'],
    english: 'A glass of cold water, please.',
    alsoOk: [['ขอ', 'น้ำ', 'เย็น', 'แก้ว', 'หนึ่ง']],
  },
  {
    wordId: 'food-coffee',
    chunks: ['ฉัน', 'ดื่ม', 'กาแฟ', 'ทุก', 'เช้า'],
    english: 'I drink coffee every morning.',
    alsoOk: [['ทุก', 'เช้า', 'ฉัน', 'ดื่ม', 'กาแฟ']],
  },
  { wordId: 'food-spicy', chunks: ['อาหาร', 'ไทย', 'เผ็ด', 'มาก'], english: 'Thai food is very spicy.' },
  { wordId: 'food-chicken', chunks: ['ฉัน', 'อยาก', 'กิน', 'ไก่', 'ทอด'], english: 'I want to eat fried chicken.' },
  { wordId: 'food-fruit', chunks: ['ตลาด', 'นี้', 'มี', 'ผลไม้', 'เยอะ'], english: 'This market has lots of fruit.' },

  // Colors
  { wordId: 'color-red', chunks: ['ฉัน', 'ชอบ', 'เสื้อ', 'สีแดง', 'ตัว', 'นี้'], english: 'I like this red shirt.' },
  { wordId: 'color-white', chunks: ['รถ', 'ของ', 'เขา', 'สีขาว'], english: 'His car is white.' },

  // Time
  {
    wordId: 'time-today',
    chunks: ['วันนี้', 'อากาศ', 'ร้อน', 'มาก'],
    english: 'The weather is very hot today.',
    alsoOk: [['อากาศ', 'วันนี้', 'ร้อน', 'มาก']],
  },
  {
    wordId: 'time-tomorrow',
    chunks: ['พรุ่งนี้', 'ฉัน', 'จะ', 'ไป', 'ทะเล'],
    english: "Tomorrow I'm going to the beach.",
    alsoOk: [['ฉัน', 'จะ', 'ไป', 'ทะเล', 'พรุ่งนี้']],
  },
  {
    wordId: 'time-yesterday',
    chunks: ['เมื่อวาน', 'ฝน', 'ตก', 'หนัก'],
    english: 'It rained heavily yesterday.',
    alsoOk: [['ฝน', 'ตก', 'หนัก', 'เมื่อวาน']],
  },
  { wordId: 'time-now', chunks: ['ตอนนี้', 'กี่', 'โมง', 'แล้ว'], english: 'What time is it now?' },
  { wordId: 'time-morning', chunks: ['ฉัน', 'ตื่น', 'ตอน', 'หก', 'โมง', 'เช้า'], english: 'I wake up at six in the morning.' },

  // Verbs
  { wordId: 'verb-eat', chunks: ['คุณ', 'ชอบ', 'กิน', 'อะไร'], english: 'What do you like to eat?' },
  { wordId: 'verb-go', chunks: ['คุณ', 'จะ', 'ไป', 'ไหน'], english: 'Where are you going?' },
  {
    wordId: 'verb-sleep',
    chunks: ['เมื่อคืน', 'ฉัน', 'นอน', 'ไม่', 'หลับ'],
    english: "I couldn't sleep last night.",
    alsoOk: [['ฉัน', 'นอน', 'ไม่', 'หลับ', 'เมื่อคืน']],
  },
  { wordId: 'verb-speak', chunks: ['เขา', 'พูด', 'ภาษาอังกฤษ', 'เก่ง'], english: 'He speaks English well.' },
  { wordId: 'verb-understand', chunks: ['ขอโทษ', 'ฉัน', 'ไม่', 'เข้าใจ'], english: "Sorry, I don't understand." },
  { wordId: 'verb-work', chunks: ['เขา', 'ทำงาน', 'ที่', 'โรงพยาบาล'], english: 'She works at a hospital.' },
  { wordId: 'verb-watch', chunks: ['เรา', 'ไป', 'ดู', 'หนัง', 'กัน', 'ไหม'], english: 'Shall we go see a movie?' },
  { wordId: 'verb-love', chunks: ['ฉัน', 'รัก', 'ครอบครัว', 'ของ', 'ฉัน'], english: 'I love my family.' },
  { wordId: 'verbs-buy', chunks: ['ฉัน', 'อยาก', 'ซื้อ', 'เสื้อ', 'ตัว', 'นี้'], english: 'I want to buy this shirt.' },

  // Places
  { wordId: 'place-market', chunks: ['ตลาด', 'อยู่', 'ใกล้', 'บ้าน', 'ฉัน'], english: 'The market is near my house.' },
  { wordId: 'place-bathroom', chunks: ['ห้องน้ำ', 'อยู่', 'ที่ไหน', 'ครับ'], english: 'Where is the bathroom?' },
  {
    wordId: 'place-airport',
    chunks: ['ฉัน', 'จะ', 'ไป', 'สนามบิน', 'พรุ่งนี้', 'เช้า'],
    english: "I'm going to the airport tomorrow morning.",
    alsoOk: [['พรุ่งนี้', 'เช้า', 'ฉัน', 'จะ', 'ไป', 'สนามบิน']],
  },
  { wordId: 'place-school', chunks: ['โรงเรียน', 'ของ', 'เรา', 'ใหญ่', 'มาก'], english: 'Our school is very big.' },
  { wordId: 'place-restaurant', chunks: ['ร้านอาหาร', 'นี้', 'อร่อย', 'มาก'], english: 'This restaurant is really good.' },

  // Animals
  { wordId: 'animal-dog', chunks: ['หมา', 'ตัว', 'นั้น', 'ใหญ่', 'มาก'], english: 'That dog is very big.' },
  { wordId: 'animal-cat', chunks: ['แมว', 'ของ', 'ฉัน', 'ชอบ', 'นอน'], english: 'My cat likes to sleep.' },
  { wordId: 'animal-elephant', chunks: ['ช้าง', 'ใหญ่', 'กว่า', 'ม้า'], english: 'An elephant is bigger than a horse.' },

  // Adjectives
  { wordId: 'adj-big', chunks: ['บ้าน', 'หลัง', 'นี้', 'ใหญ่', 'มาก'], english: 'This house is very big.' },
  { wordId: 'adj-small', chunks: ['ห้อง', 'ของ', 'ฉัน', 'เล็ก', 'มาก'], english: 'My room is very small.' },
  { wordId: 'adj-beautiful', chunks: ['ทะเล', 'ที่', 'ภูเก็ต', 'สวย', 'มาก'], english: 'The sea in Phuket is very beautiful.' },
  { wordId: 'adj-fast', chunks: ['เขา', 'พูด', 'เร็ว', 'มาก'], english: 'He talks very fast.' },
  { wordId: 'adj-slow', chunks: ['ช่วย', 'พูด', 'ช้าๆ', 'หน่อย', 'ได้ไหม'], english: 'Could you speak a little slower?' },
  { wordId: 'adjectives-expensive', chunks: ['อัน', 'นี้', 'แพง', 'เกินไป'], english: 'This one is too expensive.' },

  // People
  { wordId: 'pron-we', chunks: ['เรา', 'ไป', 'กิน', 'ข้าว', 'กัน'], english: "Let's go eat." },
  { wordId: 'pron-friend', chunks: ['เพื่อน', 'ของ', 'ฉัน', 'เป็น', 'คน', 'ญี่ปุ่น'], english: 'My friend is Japanese.' },

  // Question words and little words
  { wordId: 'dir-where', chunks: ['บ้าน', 'คุณ', 'อยู่', 'ที่ไหน'], english: 'Where do you live?' },
  { wordId: 'dir-how-much', chunks: ['อัน', 'นี้', 'ราคา', 'เท่าไหร่'], english: 'How much is this one?' },
  { wordId: 'dir-why', chunks: ['ทำไม', 'คุณ', 'มา', 'สาย'], english: 'Why are you late?' },
  { wordId: 'dir-who', chunks: ['คน', 'นั้น', 'เป็น', 'ใคร'], english: 'Who is that person?' },
  { wordId: 'dir-already', chunks: ['ฉัน', 'กิน', 'ข้าว', 'แล้ว'], english: "I've already eaten." },
  { wordId: 'dir-still', chunks: ['เขา', 'ยัง', 'ไม่', 'มา'], english: "He still hasn't come." },
  {
    wordId: 'dir-must',
    chunks: ['พรุ่งนี้', 'ฉัน', 'ต้อง', 'ตื่น', 'เช้า'],
    english: 'I have to get up early tomorrow.',
    alsoOk: [['ฉัน', 'ต้อง', 'ตื่น', 'เช้า', 'พรุ่งนี้']],
  },
  { wordId: 'dir-can', chunks: ['ฉัน', 'พูด', 'ภาษาไทย', 'ได้', 'นิดหน่อย'], english: 'I can speak a little Thai.' },
  { wordId: 'dir-left', chunks: ['เลี้ยว', 'ซ้าย', 'ที่', 'ไฟแดง'], english: 'Turn left at the traffic light.' },
  { wordId: 'dir-near', chunks: ['โรงแรม', 'อยู่', 'ใกล้', 'ทะเล'], english: 'The hotel is near the sea.' },
  {
    wordId: 'dir-with',
    chunks: ['ฉัน', 'ไป', 'ตลาด', 'กับ', 'แม่'],
    english: 'I go to the market with my mom.',
    alsoOk: [['ฉัน', 'กับ', 'แม่', 'ไป', 'ตลาด']],
  },

  // Feelings and body
  {
    wordId: 'emotions-happy',
    chunks: ['วันนี้', 'ฉัน', 'มีความสุข', 'มาก'],
    english: "I'm very happy today.",
    alsoOk: [['ฉัน', 'มีความสุข', 'มาก', 'วันนี้']],
  },
  { wordId: 'emotions-miss', chunks: ['ฉัน', 'คิดถึง', 'คุณ', 'มาก'], english: 'I miss you a lot.' },
  { wordId: 'body-headache', chunks: ['ฉัน', 'ปวดหัว', 'มาก'], english: 'I have a bad headache.' },
];

// More sentences in a shorter form: [wordId, blocks separated by spaces, English, ...other right orders].
const MORE: [string, string, string, ...string[]][] = [
  // Greetings & people
  ['greet-hello', 'สวัสดี ครับ ผม ชื่อ ต้น', 'Hello, my name is Ton.'],
  ['greet-yes', 'ใช่ ฉัน เป็น คน ไทย', "Yes, I'm Thai."],
  ['greet-no', 'ฉัน ไม่ ชอบ อาหาร เผ็ด', "I don't like spicy food."],
  ['greet-bye', 'ลาก่อน แล้ว เจอ กัน ใหม่', 'Goodbye, see you again.'],
  ['greet-please', 'กรุณา รอ สักครู่ ค่ะ', 'Please wait a moment.'],
  ['pron-you', 'คุณ ชื่อ อะไร ครับ', "What's your name?"],
  ['pron-they', 'พวกเขา มา จาก ญี่ปุ่น', 'They come from Japan.'],
  ['pron-he-she', 'เขา กำลัง นอน อยู่', 'He is sleeping.'],
  ['fam-olderbro', 'พี่ชาย ของ ฉัน ทำงาน ที่ ธนาคาร', 'My older brother works at a bank.'],
  ['fam-child', 'ลูก ของ เขา อายุ ห้า ขวบ', 'Her child is five years old.'],
  ['fam-husband', 'สามี ของ ฉัน ทำ อาหาร เก่ง', 'My husband is a good cook.'],
  ['fam-wife', 'ภรรยา ของ ผม เป็น ครู', 'My wife is a teacher.'],
  ['fam-grandma', 'ย่า ชอบ ปลูก ดอกไม้', 'Grandma loves growing flowers.'],
  ['fam-partner', 'แฟน ของ ฉัน เป็น คน ไทย', 'My partner is Thai.'],
  ['fam-kid', 'เด็ก คน นั้น ร้องไห้ ทำไม', 'Why is that kid crying?'],
  ['family-younger-brother', 'น้องชาย ของ ฉัน เรียน ที่ มหาวิทยาลัย', 'My younger brother studies at university.'],
  ['family-older-sister', 'พี่สาว ฉัน อยู่ ที่ กรุงเทพฯ', 'My older sister lives in Bangkok.'],

  // Numbers
  ['num-1', 'ขอ ข้าวผัด หนึ่ง จาน', 'One plate of fried rice, please.', 'ขอ ข้าวผัด จาน หนึ่ง'],
  ['num-4', 'บ้าน นี้ มี สี่ ห้อง', 'This house has four rooms.'],
  ['num-7', 'หนึ่ง สัปดาห์ มี เจ็ด วัน', 'A week has seven days.'],
  ['numbers-hundred', 'อัน นี้ ราคา หนึ่ง ร้อย บาท', 'This one costs 100 baht.'],
  ['time-year', 'ฉัน เรียน ภาษาไทย มา สอง ปี แล้ว', "I've been studying Thai for two years."],
  ['time-hour', 'ไป เชียงใหม่ ใช้ เวลา หนึ่ง ชั่วโมง', 'Getting to Chiang Mai takes one hour.'],

  // Food
  ['food-pork', 'ผม ไม่ กิน หมู', "I don't eat pork."],
  ['food-fish', 'ปลา ตัว นี้ ราคา เท่าไหร่', 'How much is this fish?'],
  ['food-tea', 'คุณ อยาก ดื่ม ชา หรือ กาแฟ', 'Do you want tea or coffee?', 'คุณ อยาก ดื่ม กาแฟ หรือ ชา'],
  ['food-egg', 'ขอ ไข่ดาว หนึ่ง ฟอง', 'One fried egg, please.', 'ขอ ไข่ดาว ฟอง หนึ่ง'],
  ['food-milk', 'ลูก ดื่ม นม ทุก เช้า', 'My kid drinks milk every morning.', 'ทุก เช้า ลูก ดื่ม นม'],
  ['food-shrimp', 'ฉัน แพ้ กุ้ง ค่ะ', "I'm allergic to shrimp."],
  ['food-hungry', 'ฉัน หิว มาก แล้ว', "I'm really hungry now."],
  ['food-full', 'ฉัน อิ่ม แล้ว ขอบคุณ', "I'm full, thank you.", 'ขอบคุณ ฉัน อิ่ม แล้ว'],
  ['food-sweet', 'ขอ ไม่ หวาน นะ คะ', 'Not sweet, please.'],
  ['food-to-order', 'คุณ จะ สั่ง อะไร', 'What will you order?'],
  ['food-vegetable', 'ฉัน ไม่ กิน ผัก', "I don't eat vegetables."],
  ['adj-good', 'อาหาร ร้าน นี้ ดี มาก', 'The food at this restaurant is very good.'],
  ['household-glass', 'ขอ น้ำ อีก หนึ่ง แก้ว', 'One more glass of water, please.', 'ขอ น้ำ อีก แก้ว หนึ่ง'],
  ['household-spoon', 'คน ไทย กิน ข้าว ด้วย ช้อน', 'Thai people eat rice with a spoon.'],
  ['maimuan-chai-use', 'คุณ ใช้ ตะเกียบ เป็น ไหม', 'Can you use chopsticks?'],

  // Colors & clothes
  ['color-green', 'ฉัน ชอบ สีเขียว ที่สุด', 'I like green the most.'],
  ['color-black', 'แมว สีดำ ตัว นั้น น่ารัก มาก', 'That black cat is very cute.'],
  ['color-yellow', 'เขา ใส่ เสื้อ สีเหลือง', "He's wearing a yellow shirt."],
  ['clothing-shoes', 'รองเท้า คู่ นี้ ใหญ่ เกินไป', 'These shoes are too big.'],
  ['clothing-hat', 'อย่า ลืม ใส่ หมวก นะ', "Don't forget to wear a hat."],
  ['clothing-glasses', 'ฉัน หา แว่นตา ไม่ เจอ', "I can't find my glasses."],
  ['clothing-umbrella', 'เอา ร่ม ไป ด้วย นะ', 'Take an umbrella with you.'],
  ['clothing-to-take-off', 'กรุณา ถอด รองเท้า ตรงนี้', 'Please take your shoes off here.'],
  ['clothing-clothes', 'เสื้อผ้า ร้าน นี้ ถูก มาก', 'The clothes at this shop are very cheap.'],
  ['shopping-on-sale', 'เสื้อ ตัว นี้ ลดราคา ไหม', 'Is this shirt on sale?'],

  // Time
  ['time-monday', 'วันจันทร์ ฉัน ต้อง ไป ทำงาน', 'On Monday I have to go to work.', 'ฉัน ต้อง ไป ทำงาน วันจันทร์'],
  ['time-friday', 'วันศุกร์ นี้ เรา จะ ไป ดู หนัง', "This Friday we're going to see a movie.", 'เรา จะ ไป ดู หนัง วันศุกร์ นี้'],
  ['time-evening', 'ตอน เย็น ฉัน ไป วิ่ง', 'In the evening I go running.', 'ฉัน ไป วิ่ง ตอน เย็น'],
  ['time-sunday', 'วันอาทิตย์ ร้าน นี้ ปิด', 'This shop is closed on Sundays.', 'ร้าน นี้ ปิด วันอาทิตย์'],
  ['time-month', 'เดือน หน้า ฉัน จะ ไป ญี่ปุ่น', "Next month I'm going to Japan.", 'ฉัน จะ ไป ญี่ปุ่น เดือน หน้า'],
  ['time-oclock', 'เจอ กัน ตอน เก้า โมง', 'See you at nine.'],
  ['time-often', 'ฉัน ไป ตลาด บ่อย มาก', 'I go to the market very often.'],
  ['time-ever', 'คุณ เคย ไป ภูเก็ต ไหม', 'Have you ever been to Phuket?'],
  ['work-busy', 'วันนี้ ฉัน ยุ่ง มาก', "I'm very busy today.", 'ฉัน ยุ่ง มาก วันนี้'],
  ['work-day-off', 'พรุ่งนี้ เป็น วันหยุด', 'Tomorrow is a day off.'],
  ['work-finish-work', 'คุณ เลิกงาน กี่ โมง', 'What time do you finish work?'],
  ['work-meeting', 'บ่าย นี้ ผม มี ประชุม', 'I have a meeting this afternoon.', 'ผม มี ประชุม บ่าย นี้'],

  // Verbs
  ['verb-drink', 'อย่า ดื่ม น้ำ จาก ก๊อก', "Don't drink the tap water."],
  ['verb-come', 'พรุ่งนี้ เพื่อน ฉัน จะ มา หา', 'Tomorrow my friend is coming to visit.', 'เพื่อน ฉัน จะ มา หา พรุ่งนี้'],
  ['verb-want', 'ฉัน อยาก ไป เที่ยว ญี่ปุ่น', 'I want to travel to Japan.'],
  ['verb-wait', 'รอ ฉัน ที่ หน้า ร้าน นะ', 'Wait for me in front of the shop.'],
  ['verb-forget', 'ฉัน ลืม ชื่อ เขา แล้ว', "I've forgotten his name."],
  ['verb-help', 'ช่วย ฉัน หน่อย ได้ไหม', 'Can you help me?'],
  ['verb-tell', 'อย่า บอก ใคร นะ', "Don't tell anyone."],
  ['verb-wake-up', 'พรุ่งนี้ ฉัน ต้อง ตื่น ตี ห้า', 'Tomorrow I have to get up at 5 a.m.', 'ฉัน ต้อง ตื่น ตี ห้า พรุ่งนี้'],
  ['verb-borrow', 'ขอ ยืม ปากกา หน่อย', 'Can I borrow a pen?'],
  ['verb-massage', 'เรา ไป นวด กัน ไหม', 'Shall we go get a massage?'],
  ['verbs-sell', 'ร้าน นี้ ขาย อะไร', 'What does this shop sell?'],
  ['verbs-play', 'เด็กๆ เล่น อยู่ ใน สวน', 'The kids are playing in the garden.'],
  ['maimuan-hai', 'แม่ ให้ เงิน ฉัน', 'Mom gave me money.'],
  ['shopping-gift', 'ฉัน ซื้อ ของขวัญ ให้ แม่', 'I bought a gift for my mom.'],

  // Places & directions
  ['place-house', 'บ้าน ของ ฉัน อยู่ ใกล้ ทะเล', 'My house is near the sea.'],
  ['place-hospital', 'ฉัน ต้อง ไป โรงพยาบาล ตอนนี้', 'I have to go to the hospital now.', 'ตอนนี้ ฉัน ต้อง ไป โรงพยาบาล'],
  ['place-temple', 'วัด นี้ สวย มาก', 'This temple is very beautiful.'],
  ['place-room', 'ห้อง ของ คุณ อยู่ ชั้น สาม', 'Your room is on the third floor.'],
  ['place-mall', 'เรา ไป เดิน ห้าง กัน', "Let's go to the mall."],
  ['places-bank', 'ธนาคาร เปิด กี่ โมง', 'What time does the bank open?'],
  ['places-road', 'ถนน เส้น นี้ รถ ติด มาก', 'Traffic is bad on this road.'],
  ['dir-right', 'เลี้ยว ขวา ที่ ซอย หน้า', 'Turn right at the next soi.'],
  ['dir-straight', 'ตรง ไป อีก สอง ร้อย เมตร', 'Go straight another 200 meters.'],
  ['dir-far', 'สนามบิน ไกล จาก ที่นี่ ไหม', 'Is the airport far from here?'],
  ['dir-on', 'กุญแจ อยู่ บน โต๊ะ', 'The keys are on the table.'],
  ['dir-under', 'แมว นอน อยู่ ใต้ เตียง', 'The cat is sleeping under the bed.'],
  ['dir-in', 'โทรศัพท์ อยู่ ใน กระเป๋า', 'The phone is in the bag.'],
  ['dir-here', 'ที่นี่ มี ไวไฟ ไหม', 'Is there wifi here?'],

  // Question words & connectors
  ['dir-what', 'คุณ กำลัง ทำ อะไร อยู่', 'What are you doing?'],
  ['dir-when', 'คุณ จะ กลับ บ้าน เมื่อไหร่', 'When are you going home?'],
  ['dir-which', 'คุณ ชอบ อัน ไหน', 'Which one do you like?'],
  ['dir-how-many', 'คุณ มี พี่น้อง กี่ คน', 'How many siblings do you have?'],
  ['dir-most', 'อัน ไหน อร่อย ที่สุด', 'Which one is the most delicious?'],
  ['dir-but', 'ฉัน อยาก ไป แต่ ไม่ มี เวลา', "I want to go, but I don't have time."],
  ['dir-because', 'ฉัน ไม่ ไป เพราะ ฝน ตก', "I'm not going because it's raining."],
  ['dir-from', 'ผม มา จาก อังกฤษ', "I'm from England."],
  ['dir-if', 'ถ้า ฝน ตก เรา จะ อยู่ บ้าน', "If it rains, we'll stay home."],
  ['dir-before', 'ล้าง มือ ก่อน กิน ข้าว', 'Wash your hands before eating.'],
  ['dir-again', 'พูด อีก ที ได้ไหม', 'Can you say that again?'],
  ['dir-like', 'ลูก หน้า เหมือน พ่อ', 'The child looks like the dad.'],
  ['dir-together', 'เรา ไป ด้วยกัน ไหม', 'Shall we go together?'],
  ['dir-alone', 'เขา ชอบ เที่ยว คนเดียว', 'He likes to travel alone.'],

  // Animals & nature
  ['animal-bird', 'นก บิน อยู่ บน ท้องฟ้า', 'A bird is flying in the sky.'],
  ['animal-snake', 'ระวัง มี งู อยู่ ใน สวน', "Careful, there's a snake in the garden."],
  ['animal-tiger', 'เสือ เป็น สัตว์ ที่ อันตราย', 'Tigers are dangerous animals.'],
  ['animal-monkey', 'ลิง ชอบ กิน กล้วย', 'Monkeys like to eat bananas.'],
  ['animals-mosquito', 'ที่นี่ ยุง เยอะ มาก', 'There are lots of mosquitoes here.'],
  ['weather-rain', 'ฝน ตก ทุก วัน เลย', 'It rains every single day.'],
  ['weather-wind', 'วันนี้ ลม แรง มาก', 'The wind is very strong today.', 'ลม แรง มาก วันนี้'],
  ['weather-mountain', 'เรา จะ ไป เดิน ขึ้น ภูเขา', "We're going to hike up a mountain."],
  ['weather-flower', 'ดอกไม้ ใน สวน สวย มาก', 'The flowers in the garden are beautiful.'],
  ['weather-moon', 'คืนนี้ ดวงจันทร์ สวย มาก', 'The moon is beautiful tonight.', 'ดวงจันทร์ สวย มาก คืนนี้'],
  ['adj-cold', 'เดือน นี้ อากาศ หนาว มาก', 'The weather is very cold this month.', 'อากาศ เดือน นี้ หนาว มาก'],
  ['adj-hot', 'ระวัง กาแฟ ยัง ร้อน อยู่', 'Careful, the coffee is still hot.'],

  // Feelings
  ['emotions-glad', 'ดีใจ ที่ ได้ เจอ คุณ', "I'm glad to see you."],
  ['emotions-sad', 'ทำไม คุณ ดู เศร้า', 'Why do you look sad?'],
  ['emotions-angry', 'อย่า โกรธ ฉัน นะ', "Don't be angry at me."],
  ['emotions-scared', 'ฉัน กลัว งู มาก', "I'm very scared of snakes."],
  ['emotions-bored', 'ฉัน เบื่อ งาน นี้ แล้ว', "I'm tired of this job."],
  ['emotions-sleepy', 'ฉัน ง่วง นอน มาก', "I'm very sleepy."],
  ['emotions-fun', 'เที่ยว ทะเล สนุก มาก', 'The beach trip was a lot of fun.'],

  // Describing
  ['adjectives-cheap', 'ที่ ตลาด ของ ถูก กว่า', 'Things are cheaper at the market.'],
  ['adjectives-new', 'ฉัน ซื้อ โทรศัพท์ เครื่อง ใหม่', 'I bought a new phone.'],
  ['adjectives-old', 'รถ คัน นี้ เก่า มาก', 'This car is very old.'],
  ['adj-difficult', 'ภาษาไทย ไม่ ยาก อย่าง ที่ คิด', "Thai isn't as hard as you think."],
  ['adj-easy', 'ข้อสอบ วันนี้ ง่าย มาก', "Today's exam was very easy."],
  ['adj-tall', 'พี่ชาย ฉัน สูง กว่า ฉัน', 'My older brother is taller than me.'],
  ['adj-enough', 'ฉัน นอน ไม่ พอ', "I didn't get enough sleep."],
  ['adj-broken', 'แอร์ ใน ห้อง เสีย', 'The air conditioner in the room is broken.'],

  // Health
  ['health-fever', 'ลูก มี ไข้ ตั้งแต่ เมื่อวาน', 'My child has had a fever since yesterday.'],
  ['health-medicine', 'กิน ยา หลัง อาหาร', 'Take the medicine after meals.'],
  ['health-doctor', 'คุณ ควร ไป หา หมอ', 'You should go see a doctor.'],
  ['health-pharmacy', 'ร้านขายยา อยู่ ที่ไหน ครับ', 'Where is the pharmacy?'],
  ['health-stomachache', 'ฉัน ปวดท้อง ตั้งแต่ เช้า', "I've had a stomachache since this morning."],
  ['health-rest', 'คุณ ต้อง พักผ่อน เยอะๆ', 'You need to get lots of rest.'],

  // Home
  ['household-table', 'วาง จาน ไว้ บน โต๊ะ', 'Put the plates on the table.'],
  ['household-bed', 'เตียง นี้ นุ่ม มาก', 'This bed is very soft.'],
  ['household-fridge', 'นม อยู่ ใน ตู้เย็น', 'The milk is in the fridge.'],
  ['household-fan', 'ช่วย เปิด พัดลม หน่อย', 'Please turn on the fan.'],
  ['household-kitchen', 'แม่ ทำ อาหาร อยู่ ใน ห้องครัว', 'Mom is cooking in the kitchen.'],
  ['household-door', 'ช่วย ปิด ประตู ด้วย', 'Please close the door.'],
  ['household-wash-dishes', 'ใคร จะ ล้างจาน คืนนี้', "Who's washing the dishes tonight?", 'คืนนี้ ใคร จะ ล้างจาน'],
  ['household-phone', 'ฉัน ลืม โทรศัพท์ ไว้ ที่ บ้าน', 'I left my phone at home.'],
  ['household-key', 'ฉัน หา กุญแจ ไม่ เจอ', "I can't find the key."],
  ['clothing-to-wash', 'ฉัน ซัก ผ้า ทุก วันอาทิตย์', 'I do the laundry every Sunday.', 'ทุก วันอาทิตย์ ฉัน ซัก ผ้า'],

  // School
  ['school-book', 'หนังสือ เล่ม นี้ น่าสนใจ มาก', 'This book is very interesting.'],
  ['school-teacher', 'ครู ของ ฉัน ใจดี มาก', 'My teacher is very kind.'],
  ['school-student', 'นักเรียน ทุก คน ต้อง ใส่ ชุด นักเรียน', 'All students have to wear a uniform.'],
  ['school-homework', 'ฉัน ยัง ทำ การบ้าน ไม่ เสร็จ', "I haven't finished my homework yet."],
  ['school-to-read', 'ฉัน อ่าน ภาษาไทย ได้ นิดหน่อย', 'I can read a little Thai.'],
  ['school-to-write', 'ช่วย เขียน ชื่อ ของ คุณ ตรงนี้', 'Please write your name here.'],
  ['school-to-ask', 'ขอ ถาม อะไร หน่อย ได้ไหม', 'Can I ask you something?'],
  ['school-to-teach', 'แม่ ของ ฉัน สอน ภาษาอังกฤษ', 'My mother teaches English.'],
  ['school-library', 'ห้องสมุด ปิด กี่ โมง', 'What time does the library close?'],

  // Shopping & tech
  ['shopping-money', 'ฉัน ลืม เอา เงิน มา', 'I forgot to bring money.'],
  ['shopping-cash', 'ที่นี่ รับ เงินสด เท่านั้น', 'They only take cash here.'],
  ['shopping-to-pay', 'จ่ายเงิน ด้วย บัตรเครดิต ได้ไหม', 'Can I pay by credit card?'],
  ['tech-to-call', 'เดี๋ยว ฉัน โทร กลับ นะ', "I'll call you back."],
  ['tech-take-photo', 'ช่วย ถ่ายรูป ให้ หน่อย ได้ไหม', 'Could you take a photo for me?'],
  ['tech-to-charge', 'ฉัน ต้อง ชาร์จ โทรศัพท์', 'I need to charge my phone.'],
  ['tech-send-message', 'ส่ง ข้อความ มา หา ฉัน นะ', 'Send me a message.'],
  ['tech-to-turn-off', 'ช่วย ปิด ไฟ ด้วย', 'Please turn off the light.'],

  // Getting around
  ['transport-bus', 'รถเมล์ สาย นี้ ไป สยาม ไหม', 'Does this bus go to Siam?'],
  ['transport-skytrain', 'ไป รถไฟฟ้า เร็ว กว่า', 'Taking the skytrain is faster.'],
  ['transport-taxi', 'เรียก แท็กซี่ ให้ หน่อย ได้ไหม', 'Could you call me a taxi?'],
  ['transport-to-drive', 'คุณ ขับรถ เป็น ไหม', 'Can you drive?'],
  ['transport-traffic-jam', 'ตอน เย็น รถ ติด มาก', 'Traffic is bad in the evening.', 'รถ ติด มาก ตอน เย็น'],
  ['transport-get-off', 'ผม จะ ลง ป้าย หน้า', "I'll get off at the next stop."],
  ['transport-ticket', 'ขอ ตั๋ว ไป เชียงใหม่ สอง ใบ', 'Two tickets to Chiang Mai, please.'],
  ['transport-airplane', 'เครื่องบิน ออก กี่ โมง', 'What time does the plane leave?'],
  ['transport-hotel', 'โรงแรม นี้ มี สระว่ายน้ำ', 'This hotel has a swimming pool.'],
  ['transport-boat', 'เรา นั่ง เรือ ไป เกาะ', 'We took a boat to the island.'],
];

// Everyday conversation in longer sentences: parents talking about their
// kids, and friends sharing their lives. Each joins two clauses with a
// connector (because, so, that/which, due to, if, when, although…), and most
// practise that connector. These are what the Order quiz asks.
const DAILY: [string, string, string, [string, string], ...string[]][] = [
  // Parents talking about their kids
  ['conj-because', 'วันนี้ ลูก ไม่ ได้ ไป โรงเรียน เพราะ มี ไข้ สูง', "My kid didn't go to school today because they have a high fever.", ['[result] + เพราะ + [reason]', "เพราะ (because) goes right before the reason, just like English. ไม่ได้ before a verb means it didn't happen: ไม่ได้ไป = didn't go. Time words like วันนี้ usually come first."], 'ลูก ไม่ ได้ ไป โรงเรียน วันนี้ เพราะ มี ไข้ สูง'],
  ['conj-because', 'ฉัน ง่วง มาก เพราะ เมื่อคืน ลูก ร้องไห้ ทั้ง คืน', "I'm so sleepy because the baby cried all night.", ['[result] + เพราะ + [reason]', 'The reason after เพราะ is a full clause with its own time word and subject: เมื่อคืน ลูก ร้องไห้. ทั้ง + คืน = the whole night.']],
  ['conj-because', 'ฉัน ไม่ ให้ ลูก เล่น มือถือ เพราะ กลัว เสีย สายตา', "I don't let my kid use the phone because I worry it'll hurt their eyes.", ['ไม่ให้ + [person] + [verb] + เพราะ + [reason]', "ให้ here means 'let': ไม่ให้ลูกเล่น = don't let the kid play. After เพราะ the subject (ฉัน) is dropped because it's obvious: กลัว = (I'm) afraid."]],
  ['conj-so', 'ลูก ไม่ ยอม กิน ผัก ฉัน ก็เลย ซ่อน ไว้ ใน ข้าวผัด', "My kid won't eat vegetables, so I hide them in the fried rice.", ['[situation], [subject] + ก็เลย + [what happened]', "ก็เลย (so) goes after the subject of the second clause, not at the start: ฉัน ก็เลย ซ่อน. ไม่ยอม + verb = refuses to. ไว้ after a verb means 'put away and leave it there'."]],
  ['conj-so', 'เมื่อวาน ฝน ตก หนัก เรา ก็เลย อยู่ บ้าน ทั้ง วัน', 'It rained hard yesterday, so we stayed home all day.', ['[time] + [situation], [subject] + ก็เลย + [result]', 'Time word first (เมื่อวาน), then the cause. Adverbs follow the verb: ตก หนัก = rain heavily. ทั้ง วัน = all day.']],
  ['conj-therefore', 'ค่าเทอม แพง ขึ้น ทุก ปี ดังนั้น เรา ต้อง เก็บ เงิน ตั้งแต่ ตอนนี้', 'School fees go up every year, so we have to start saving now.', ['[fact], ดังนั้น + [conclusion]', "ดังนั้น (therefore) starts the second clause, a little more formal than ก็เลย. แพง ขึ้น: ขึ้น after an adjective means 'more and more / going up'. ต้อง = have to."]],
  ['conj-due-to', 'เนื่องจาก โรงเรียน ปิด สัปดาห์ นี้ ยาย จะ มา ช่วย ดู ลูก', "Because school is closed this week, Grandma is coming to help with the kids.", ['เนื่องจาก + [cause], [result]', 'เนื่องจาก (due to / since) opens the sentence with the cause, then the result follows with no extra word. จะ before a verb marks the future: ยาย จะ มา.']],
  ['conj-thus', 'ลูก ตั้งใจ เรียน มาก จึง ได้ คะแนน ดี', 'My kid studied really hard, so they got good grades.', ['[subject + action], จึง + [result]', "จึง (so, therefore) sits right before the verb of the result, with the subject unchanged. ได้ + noun here means 'got': ได้ คะแนน ดี = got good grades."]],
  ['dir-that-rel', 'ครู ที่ สอน ลูก ฉัน ใจดี มาก', 'The teacher who teaches my kid is really kind.', ['[noun] + ที่ + [describing clause] + [rest]', "ที่ works like 'who / which / that': ครู ที่ สอน ลูก ฉัน = the teacher who teaches my kid. The whole phrase is the subject, then ใจดี มาก describes it."]],
  ['dir-that-rel', 'ลูก ชอบ ของเล่น ที่ คุณ ซื้อ ให้ มาก', 'My kid really loves the toy that you bought them.', ['[verb] + [noun] + ที่ + [clause] + มาก', 'ที่ คุณ ซื้อ ให้ (that you bought for them) describes ของเล่น. Note มาก goes at the very end, after the whole object: ชอบ … มาก = like … a lot.']],
  ['verb-say', 'หมอ บอก ว่า ลูก ต้อง พักผ่อน อีก สอง วัน', 'The doctor said my kid needs to rest for two more days.', ['[person] + บอก ว่า + [what was said]', 'ว่า (that) introduces what someone says or thinks, after verbs like บอก (say), คิด (think), รู้ (know). อีก + number + classifier = (for) … more: อีก สอง วัน.']],
  ['verb-say', 'ลูก บอก ว่า ไม่ อยาก ไป โรงเรียน เพราะ โดน เพื่อน แกล้ง', "My kid says they don't want to go to school because other kids tease them.", ['[person] + บอก ว่า + [clause] + เพราะ + [reason]', "Two links in one: ว่า brings in what was said, เพราะ gives the reason. โดน + verb is the 'suffer' passive: โดน เพื่อน แกล้ง = gets teased by friends."]],
  ['emotions-worried', 'ฉัน กังวล ว่า ลูก จะ ปรับตัว ที่ โรงเรียน ใหม่ ไม่ ได้', "I'm worried that my kid won't settle in at the new school.", ['[feeling] + ว่า + [worry]', "Feeling verbs like กังวล (worry) take ว่า + clause. Verb + ไม่ได้ at the end means 'can't': ปรับตัว … ไม่ได้ = can't adjust."]],
  ['conj-if', 'ถ้า ลูก ทำ การบ้าน เสร็จ แล้ว ก็ ดู ทีวี ได้', 'If the kids have finished their homework, they can watch TV.', ['ถ้า + [condition] + ก็ + [result]', 'ถ้า (if) opens the condition; ก็ (then) links to the result. เสร็จ แล้ว = done already. Verb + ได้ at the end = allowed to / can: ดู ทีวี ได้.']],
  ['conj-if', 'ถ้า พรุ่งนี้ อากาศ ดี เรา จะ พา ลูก ไป ทะเล', "If the weather's nice tomorrow, we'll take the kids to the beach.", ['ถ้า + [condition], [subject] + จะ + [plan]', 'Conditions use ถ้า; the result uses จะ for the future. พา + person + ไป + place = take someone to a place. This one can also go the other way round: plan first, ถ้า after.'], 'เรา จะ พา ลูก ไป ทะเล ถ้า พรุ่งนี้ อากาศ ดี'],
  ['conj-when', 'เมื่อ ลูก โต ขึ้น เขา จะ เข้าใจ', "When the kids grow up, they'll understand.", ['เมื่อ + [time/event], [result]', 'เมื่อ (when) is a bit formal; in speech ตอนที่ or พอ are common. โต ขึ้น = grow up (ขึ้น = up, more). จะ marks the future.']],
  ['conj-when-time', 'ตอนที่ ลูก ยัง เล็ก ฉัน ไม่ ค่อย ได้ นอน เลย', 'When my kid was little, I hardly got any sleep.', ['ตอนที่ + [past situation], [what it was like]', "ตอนที่ (when, at the time that) sets the scene. ยัง = still. ไม่ค่อย + verb = hardly / not really; เลย at the end adds emphasis ('at all')."]],
  ['conj-before', 'ก่อนที่ จะ นอน ลูก ต้อง แปรงฟัน ทุก คืน', 'Before bed, the kids have to brush their teeth every night.', ['ก่อนที่จะ + [action], [rule]', 'ก่อนที่ จะ (before …-ing) takes a verb. ต้อง = have to. Time and frequency words like ทุก คืน go at the end. The clauses can also swap.'], 'ลูก ต้อง แปรงฟัน ทุก คืน ก่อนที่ จะ นอน'],
  ['conj-after', 'หลังจากที่ ลูก หลับ แล้ว เรา ก็ ได้ ดู หนัง ด้วยกัน', 'After the kids fall asleep, we finally get to watch a movie together.', ['หลังจากที่ + [event] + แล้ว, [subject] + ก็ + [result]', "หลังจากที่ (after) often pairs with แล้ว (already done) and ก็ in the next clause. ได้ + verb here means 'get to / manage to': ได้ ดู หนัง."]],
  ['conj-while', 'ขณะที่ ฉัน ทำอาหาร สามี ก็ อาบน้ำ ให้ ลูก', 'While I cook, my husband gives the kids their bath.', ['ขณะที่ + [action A], [subject] + ก็ + [action B]', 'ขณะที่ (while) shows two things happening at once; ก็ links the second. อาบน้ำ ให้ ลูก: ให้ + person = for someone.']],
  ['conj-while-during', 'ระหว่างที่ เรา ไป ทำงาน ยาย จะ ดู ลูก ให้', "While we're at work, Grandma looks after the kids.", ['ระหว่างที่ + [period], [subject] + จะ + [action]', 'ระหว่างที่ (during the time that) is like ขณะที่ but for a longer stretch. ดู … ให้ = watch over for (us).']],
  ['conj-until', 'ลูก ไม่ ยอม นอน จนกว่า แม่ จะ อ่าน นิทาน ให้ ฟัง', "My kid won't go to sleep until Mommy reads them a story.", ['[action] + จนกว่า + [subject] + จะ + [event]', "จนกว่า (until) is followed by จะ, because the event hasn't happened yet. อ่าน นิทาน ให้ ฟัง = read a story for (them) to listen."]],
  ['conj-until-past', 'เมื่อคืน ลูก ไอ จนกระทั่ง เช้า ฉัน ก็เลย ไม่ ได้ นอน', "Last night my kid coughed until morning, so I didn't get any sleep.", ['[event] + จนกระทั่ง + [time], [subject] + ก็เลย + [result]', "จนกระทั่ง is 'until' for something that already happened (compare จนกว่า for the future). ไม่ได้ + verb = didn't get to: ไม่ ได้ นอน."]],
  ['conj-since', 'ลูก ไอ ตั้งแต่ วันจันทร์ แล้ว ยัง ไม่ หาย เลย', "My kid has been coughing since Monday and still isn't better.", ['[action] + ตั้งแต่ + [start time] + แล้ว + ยัง + [still not]', "ตั้งแต่ (since) + a time. แล้ว marks that it's been going on, and ยัง ไม่ … เลย = still not … at all."]],
  ['conj-once', 'พอ ลูก เห็น ยาย ก็ วิ่ง ไป กอด ทันที', 'As soon as the kids saw Grandma, they ran over to hug her.', ['พอ + [trigger], ก็ + [immediate reaction]', 'พอ (once / as soon as) is everyday spoken Thai. ก็ links the reaction. Verb chains are normal: วิ่ง ไป กอด = run over and hug.']],
  ['conj-as-soon-as', 'ทันทีที่ ถึง บ้าน ลูก ก็ วิ่ง ไป หา หมา', 'The moment they get home, the kids run to find the dog.', ['ทันทีที่ + [event], [subject] + ก็ + [action]', "ทันทีที่ (the moment that) stresses 'right away'. ไป หา = go to see/find someone or something."]],
  ['conj-every-time', 'ทุกครั้งที่ ไป ห้าง ลูก จะ ขอ ซื้อ ของเล่น', 'Every time we go to the mall, my kid asks for a toy.', ['ทุกครั้งที่ + [situation], [subject] + จะ + [habit]', 'ทุกครั้งที่ (every time that). Here จะ shows a habit you can count on, not just the future. ขอ ซื้อ = ask to buy.']],
  ['conj-but', 'ลูก ฉัน ชอบ อ่าน หนังสือ แต่ ไม่ ชอบ เขียน', "My kid loves reading but doesn't like writing.", ['[clause A] + แต่ + [contrasting clause B]', "แต่ (but) joins the two. The subject isn't repeated after แต่ since it's the same: แต่ ไม่ ชอบ เขียน. Negation ไม่ goes right before the verb."]],
  ['conj-although', 'แม้ว่า เลี้ยง ลูก จะ เหนื่อย แต่ ก็ มีความสุข มาก', 'Although raising kids is tiring, it makes me very happy.', ['แม้ว่า + [subject] + จะ + [hard part], แต่ ก็ + [positive]', 'แม้ว่า (although) usually pairs with จะ before the adjective and แต่ ก็ in the second half. The whole phrase เลี้ยง ลูก (raising kids) is the subject.']],
  ['conj-even-though', 'ถึงแม้ว่า ลูก จะ ป่วย เขา ก็ ยัง อยาก ไป โรงเรียน', 'Even though my kid is sick, they still want to go to school.', ['ถึงแม้ว่า + [subject] + จะ + [situation], [subject] + ก็ ยัง + [still]', 'ถึงแม้ว่า (even though) is the same as แม้ว่า, a little stronger. ก็ ยัง = still (despite that).']],
  ['conj-despite', 'ลูก กิน ขนม อีก แล้ว ทั้งที่ เพิ่ง กิน ข้าว ไป', 'The kids are eating snacks again even though they just had a meal.', ['[action] + ทั้งที่ + [fact that should stop it]', 'ทั้งที่ (even though, despite) puts the surprising fact after the main clause. อีก แล้ว = again. เพิ่ง + verb + ไป = just did.']],
  ['conj-in-order-to', 'เรา ย้าย บ้าน มา ใกล้ โรงเรียน เพื่อ ให้ ลูก เดินทาง สะดวก', 'We moved closer to the school to make the trip easier for the kids.', ['[action] + เพื่อ ให้ + [person] + [benefit]', 'เพื่อ (in order to); เพื่อ ให้ + person = so that someone can. มา ใกล้ = come closer (the direction words มา/ไป follow verbs).']],
  ['conj-so-that', 'ฉัน ตื่น เช้า เพื่อที่จะ ทำ อาหารเช้า ให้ ลูก', 'I get up early so that I can make the kids breakfast.', ['[action] + เพื่อที่จะ + [goal]', 'เพื่อที่จะ (so that / in order to) is a longer form of เพื่อ, always followed by a verb. ทำ … ให้ ลูก = make … for the kids.']],
  ['conj-instead', 'แทนที่จะ เล่น เกม ลูก ควร ออก ไป เล่น ข้างนอก บ้าง', 'Instead of playing games, the kids should go play outside sometimes.', ["แทนที่จะ + [what you shouldn't], [subject] + ควร + [what you should]", "แทนที่จะ (instead of) takes a verb. ควร = should. บ้าง at the end softens it: 'sometimes, a bit'."]],
  ['conj-as-long-as', 'ตราบใดที่ ลูก มีความสุข ฉัน ก็ พอใจ แล้ว', "As long as my kids are happy, I'm content.", ['ตราบใดที่ + [condition], [subject] + ก็ + [result]', "ตราบใดที่ (as long as) sets the condition; ก็ links the result. แล้ว at the end of พอใจ แล้ว = 'already, that's enough'."]],
  ['conj-in-case', 'ฉัน พก ยา ไว้ ในกรณีที่ ลูก ไม่ สบาย', 'I carry medicine in case the kids get sick.', ['[precaution] + ในกรณีที่ + [possible event]', "ในกรณีที่ (in case) follows the main clause. ไว้ after a verb means 'keep for later': พก ยา ไว้ = carry medicine (just in case)."]],
  ['conj-no-matter', 'ไม่ว่า จะ เหนื่อย แค่ไหน แม่ ก็ รัก ลูก เสมอ', 'No matter how tired I am, Mommy always loves you.', ['ไม่ว่า จะ + [adjective] + แค่ไหน, [subject] + ก็ + [still true]', 'ไม่ว่า … แค่ไหน = no matter how …. ก็ shows the result holds anyway. เสมอ (always) goes at the end.']],
  ['conj-whereas', 'ลูกชาย ชอบ เล่น ฟุตบอล ส่วน ลูกสาว ชอบ วาดรูป', 'My son loves football, whereas my daughter loves drawing.', ['[A + like X] + ส่วน + [B + like Y]', 'ส่วน (as for / whereas) switches to a new topic to compare. Both halves use the same pattern: subject + ชอบ + activity.']],
  ['conj-or', 'เสาร์อาทิตย์ นี้ จะ พา ลูก ไป สวนสัตว์ หรือ ไป ทะเล ดี', 'This weekend, should we take the kids to the zoo or to the beach?', ['[plan] + หรือ + [other plan] + ดี', "หรือ (or) offers a choice. ดี at the end turns it into 'which is better?', asking for advice. The subject (we) is understood."]],
  ['conj-moreover', 'โรงเรียน นี้ ใกล้ บ้าน นอกจากนี้ ครู ก็ ใจดี ด้วย', "This school is close to home, and on top of that the teachers are kind.", ['[fact 1] + นอกจากนี้ + [subject] + ก็ + [fact 2] + ด้วย', 'นอกจากนี้ (besides, on top of that) adds another point. ก็ … ด้วย = also / too.']],
  ['conj-and', 'ลูก ทำ การบ้าน เสร็จ แล้ว และ ช่วย ล้าง จาน ด้วย', 'The kids finished their homework and helped wash the dishes too.', ['[action 1] + และ + [action 2] + ด้วย', 'และ (and) joins two actions with the same subject. เสร็จ แล้ว = finished. ด้วย at the end = too, as well.']],

  // Sharing personal life
  ['conj-because', 'ฉัน มา สาย เพราะ รถ ติด มาก', "I'm late because the traffic was terrible.", ['[situation] + เพราะ + [reason]', 'Simple cause: the reason comes after เพราะ. รถ ติด = traffic jam (lit. cars stuck). มา สาย = come late.']],
  ['conj-because', 'ฉัน อยาก เปลี่ยน งาน เพราะ ไม่ ค่อย มี เวลา ให้ ครอบครัว', "I want to change jobs because I barely have time for my family.", ['[want] + เพราะ + [reason]', 'อยาก + verb = want to. ไม่ค่อย มี = hardly have. เวลา ให้ ครอบครัว = time for the family (ให้ = for).']],
  ['conj-because', 'ปีนี้ เรา ไม่ ได้ ไปเที่ยว เพราะ ต้อง เก็บ เงิน ซื้อ บ้าน', "We didn't travel this year because we're saving to buy a house.", ["[time] + [didn't do] + เพราะ + [reason]", "ไม่ ได้ + verb = didn't. ต้อง = have to. เก็บ เงิน ซื้อ บ้าน: two verbs in a row mean 'save money to buy a house'."]],
  ['conj-so', 'ช่วงนี้ งาน ยุ่ง มาก ฉัน ก็เลย ไม่ ได้ ออกกำลังกาย เลย', "Work has been so busy lately that I haven't exercised at all.", ['[situation], [subject] + ก็เลย + ไม่ได้ + [verb] + เลย', "ช่วงนี้ (lately) sets the time. ก็เลย follows the subject. ไม่ ได้ … เลย = haven't … at all."]],
  ['conj-so', 'ฉัน ลืม กุญแจ ไว้ ใน บ้าน ก็เลย เข้า บ้าน ไม่ ได้', "I left my keys inside, so I couldn't get into the house.", ['[mistake], ก็เลย + [verb phrase] + ไม่ได้', "The subject of the result is the same, so it's dropped before ก็เลย. Verb + ไม่ได้ at the end = can't: เข้า บ้าน ไม่ ได้ = couldn't get in."]],
  ['conj-therefore', 'ค่าเช่า ขึ้น อีก แล้ว ดังนั้น เรา อาจจะ ต้อง ย้าย บ้าน', 'The rent went up again, so we might have to move.', ['[fact], ดังนั้น + [subject] + อาจจะ ต้อง + [verb]', 'ดังนั้น (therefore) leads to the conclusion. อาจจะ (maybe) comes before other helping verbs: อาจจะ ต้อง = might have to.']],
  ['conj-due-to', 'เนื่องจาก ช่วงนี้ เครียด เรื่อง งาน ฉัน ก็เลย นอน ไม่ หลับ', "Because I've been stressed about work lately, I can't sleep.", ['เนื่องจาก + [cause], [subject] + ก็เลย + [result]', "เนื่องจาก starts with the cause; ก็เลย adds the result. นอน ไม่ หลับ = can't fall asleep: verb + ไม่ + result."]],
  ['conj-thus', 'เขา ทำงาน หนัก มาก จึง ได้ เลื่อน ตำแหน่ง', 'They worked really hard, so they got promoted.', ['[subject + action], จึง + [result]', 'จึง (so, thus) goes before the result verb. ได้ + verb = got to: ได้ เลื่อน ตำแหน่ง = got promoted.']],
  ['dir-that-rel', 'ร้าน กาแฟ ที่ เพิ่ง เปิด ใหม่ อร่อย มาก', 'The coffee shop that just opened is really good.', ['[noun] + ที่ + [describing clause] + [comment]', 'ร้าน กาแฟ ที่ เพิ่ง เปิด ใหม่ = the coffee shop that just opened. That whole chunk is the subject; อร่อย มาก comments on it.']],
  ['dir-that-rel', 'เพื่อน ที่ ฉัน รู้จัก ตั้งแต่ เด็ก กำลัง จะ แต่งงาน', "A friend I've known since childhood is getting married.", ['[noun] + ที่ + [clause] + กำลัง จะ + [verb]', 'ที่ ฉัน รู้จัก ตั้งแต่ เด็ก describes เพื่อน. กำลัง จะ = is about to / is going to soon.']],
  ['verb-say', 'แฟน ฉัน บอก ว่า อยาก ไปเที่ยว ญี่ปุ่น ปีหน้า', 'My partner says they want to go to Japan next year.', ['[person] + บอก ว่า + [what they want]', "ว่า introduces the reported words. The subject inside isn't repeated: อยาก ไปเที่ยว = (they) want to travel. Time (ปีหน้า) at the end."]],
  ['verb-say', 'ฉัน คิด ว่า เรา ควร ใช้ เวลา กับ ครอบครัว มาก ขึ้น', 'I think we should spend more time with family.', ['ฉัน คิด ว่า + [opinion]', 'คิด ว่า = think that. ควร = should. มาก ขึ้น = more (than now).']],
  ['emotions-regret', 'ฉัน เสียดาย ที่ ไม่ ได้ ไป งานแต่ง ของ เพื่อน', "I'm sorry I missed my friend's wedding.", ['[feeling] + ที่ + [what caused it]', "After feelings, ที่ means 'that / about': เสียดาย ที่ ไม่ ได้ ไป = sorry that (I) didn't go. ของ = of (possession)."]],
  ['emotions-sorry-sad', 'ฉัน เสียใจ ที่ ได้ ยิน ว่า คุณ ป่วย', "I'm sorry to hear that you've been sick.", ['ฉัน เสียใจ ที่ + ได้ยิน ว่า + [news]', 'Two links: ที่ (that) after the feeling, then ว่า (that) after ได้ ยิน (hear).']],
  ['adj-sure', 'ฉัน ไม่ แน่ใจ ว่า จะ กลับ บ้าน ทัน กิน ข้าวเย็น หรือเปล่า', "I'm not sure I'll be home in time for dinner.", ['ไม่ แน่ใจ ว่า + [clause] + หรือเปล่า', 'ไม่ แน่ใจ ว่า = not sure whether. หรือเปล่า at the end makes it a yes/no question inside the sentence. ทัน = in time.']],
  ['conj-if', 'ถ้า คุณ ว่าง เสาร์อาทิตย์ นี้ มา กิน ข้าว ที่ บ้าน สิ', "If you're free this weekend, come have dinner at our place.", ['ถ้า + [condition], [invitation] + สิ', "ถ้า (if) + condition, then an invitation. สิ at the end makes it a friendly 'go on, do'."]],
  ['conj-if', 'ถ้า ฉัน มี เวลา มาก กว่า นี้ ฉัน อยาก เรียน ทำอาหาร', "If I had more time, I'd like to learn to cook.", ['ถ้า + [unreal condition], [subject] + อยาก + [wish]', "Thai uses the same ถ้า for 'if I had'. มาก กว่า นี้ = more than this (now)."]],
  ['conj-when', 'เมื่อ อายุ มาก ขึ้น ฉัน อยาก ย้าย ไป อยู่ ต่างจังหวัด', "When I'm older, I want to move to the countryside.", ['เมื่อ + [time/change], [subject] + อยาก + [plan]', 'เมื่อ (when) sets the future point. อายุ มาก ขึ้น = get older. ย้าย ไป อยู่ = move to live (in).']],
  ['conj-when-time', 'ตอนที่ ฉัน ยัง เป็น นักศึกษา ฉัน ทำงานพิเศษ ทุก คืน', 'When I was a student, I worked a part-time job every night.', ['ตอนที่ + [past role], [subject] + [habit]', 'ตอนที่ (back when). ยัง เป็น = was still (a). Habits use ทุก + time at the end.']],
  ['conj-before', 'ก่อนที่ จะ แต่งงาน เรา คบ กัน ห้า ปี', 'Before we got married, we dated for five years.', ['ก่อนที่ จะ + [event], [subject] + [what happened]', 'ก่อนที่ จะ + verb (before). คบ กัน = date each other; กัน = each other.']],
  ['conj-after', 'หลังจากที่ เลิก งาน ฉัน ชอบ ไป วิ่ง ที่ สวน', 'After work, I like going for a run in the park.', ['หลังจากที่ + [event], [subject] + [habit]', 'หลังจากที่ (after). เลิก งาน = finish work. ไป + verb = go do something: ไป วิ่ง = go running.']],
  ['conj-while', 'ขณะที่ ฉัน ขับรถ กลับ บ้าน ฝน ก็ ตก หนัก มาก', 'While I was driving home, it started pouring.', ['ขณะที่ + [action], [event] + ก็ + [verb]', 'ขณะที่ (while). The second clause has a new subject (ฝน, rain), linked with ก็.']],
  ['conj-while-during', 'ระหว่างที่ รอ รถไฟฟ้า ฉัน ชอบ ฟัง พอดแคสต์', 'While waiting for the skytrain, I like listening to podcasts.', ['ระหว่างที่ + [waiting], [subject] + ชอบ + [activity]', "ระหว่างที่ (while, during). The subject of the first part is left out because it's the same (ฉัน)."]],
  ['conj-until', 'ฉัน จะ ไม่ ซื้อ รถ ใหม่ จนกว่า จะ เก็บ เงิน ได้ พอ', "I won't buy a new car until I've saved enough.", ['[subject] + จะ ไม่ + [verb] + จนกว่า จะ + [condition]', "จะ ไม่ = won't. จนกว่า จะ = until. Verb + ได้ + พอ = manage to … enough."]],
  ['conj-since', 'เรา รู้จัก กัน ตั้งแต่ เรียน มหาวิทยาลัย', "We've known each other since university.", ['[subject] + รู้จัก กัน + ตั้งแต่ + [starting point]', 'ตั้งแต่ (since) + an event or time. รู้จัก กัน = know each other.']],
  ['conj-once', 'พอ ถึง วันศุกร์ ฉัน ก็ รู้สึก ผ่อนคลาย ขึ้น', 'Once Friday comes around, I feel more relaxed.', ['พอ + [time arrives], [subject] + ก็ + [feeling]', 'พอ (once, when). รู้สึก + adjective + ขึ้น = feel more ….']],
  ['conj-as-soon-as', 'ทันทีที่ ถึง บ้าน ฉัน ก็ อาบน้ำ แล้ว นอน เลย', 'As soon as I got home, I showered and went straight to bed.', ['ทันทีที่ + [arrival], [subject] + ก็ + [action] + แล้ว + [action]', 'ทันทีที่ (as soon as). แล้ว between verbs = and then. เลย at the end = right away.']],
  ['conj-every-time', 'ทุกครั้งที่ กลับ บ้าน แม่ จะ ทำ อาหาร ที่ ฉัน ชอบ', 'Every time I go home, Mom cooks my favorite food.', ['ทุกครั้งที่ + [situation], [person] + จะ + [habit]', "ทุกครั้งที่ (every time). อาหาร ที่ ฉัน ชอบ: ที่ makes a describing clause, 'the food that I like'."]],
  ['conj-but', 'ฉัน อยาก ไปเที่ยว แต่ ไม่ มี วันหยุด เลย', "I want to travel, but I don't have any days off.", ['[wish] + แต่ + [problem]', "แต่ (but). ไม่ มี … เลย = don't have any … at all."]],
  ['conj-but', 'งาน ใหม่ เงินเดือน ดี กว่า แต่ ไกล บ้าน มาก', 'The new job pays better, but it is really far from home.', ['[topic] + [good point] + แต่ + [bad point]', 'Topic first: งาน ใหม่ (the new job), then เงินเดือน ดี กว่า (the salary is better). กว่า = more than (comparison).']],
  ['conj-although', 'แม้ว่า จะ เหนื่อย จาก งาน ฉัน ก็ ยัง ไป ยิม', "Although I'm tired from work, I still go to the gym.", ['แม้ว่า จะ + [hardship], [subject] + ก็ ยัง + [action]', 'แม้ว่า … จะ (although). ก็ ยัง = still. เหนื่อย จาก งาน = tired from work.']],
  ['conj-even-though', 'ถึงแม้ว่า เรา จะ อยู่ ไกล กัน เรา ก็ ยัง คุย กัน ทุก วัน', 'Even though we live far apart, we still talk every day.', ['ถึงแม้ว่า + [subject] + จะ + [situation], [subject] + ก็ ยัง + [action]', 'ถึงแม้ว่า (even though). อยู่ ไกล กัน = live far apart; กัน = each other.']],
  ['conj-despite', 'เขา ยัง ไป ทำงาน ทั้งที่ ไม่ สบาย', "They still went to work even though they weren't well.", ['[subject] + ยัง + [action] + ทั้งที่ + [problem]', 'ทั้งที่ (even though) puts the surprising fact last. ยัง = still. ไม่ สบาย = unwell.']],
  ['conj-in-order-to', 'ฉัน เรียน ภาษาไทย เพื่อ คุย กับ ครอบครัว ของ แฟน', "I'm learning Thai to talk with my partner's family.", ['[action] + เพื่อ + [purpose]', "เพื่อ (to, in order to) + verb. คุย กับ = talk with. ของ = 's (possession)."]],
  ['conj-so-that', 'ฉัน เก็บ เงิน ทุก เดือน เพื่อที่จะ ซื้อ บ้าน', 'I save money every month so that I can buy a house.', ['[action] + เพื่อที่จะ + [goal]', 'เพื่อที่จะ (so that) + verb. ทุก เดือน = every month, after the action.']],
  ['conj-instead', 'แทนที่จะ สั่ง อาหาร เรา ลอง ทำ กิน เอง ดีกว่า', "Instead of ordering food, let's try cooking ourselves.", ['แทนที่จะ + [usual choice], [subject] + ลอง + [alternative] + ดีกว่า', "แทนที่จะ (instead of). ลอง + verb = try doing. ดีกว่า at the end = 'it would be better to', a soft suggestion."]],
  ['conj-as-long-as', 'ตราบใดที่ เรา มี สุขภาพ ดี ทุกอย่าง ก็ โอเค', "As long as we're healthy, everything is okay.", ['ตราบใดที่ + [condition], [result] + ก็ + [okay]', 'ตราบใดที่ (as long as). สุขภาพ ดี = good health. ก็ links the result.']],
  ['conj-in-case', 'ฉัน ซื้อ ประกัน ไว้ ในกรณีที่ เกิด อุบัติเหตุ', 'I took out insurance in case there is an accident.', ['[precaution] + ในกรณีที่ + [possible event]', 'ในกรณีที่ (in case). ไว้ after a verb = for the future, just in case. เกิด = happen.']],
  ['conj-no-matter', 'ไม่ว่า จะ ยุ่ง แค่ไหน ฉัน ก็ โทร หา แม่ ทุก วัน', 'No matter how busy I am, I call my mom every day.', ['ไม่ว่า จะ + [adjective] + แค่ไหน, [subject] + ก็ + [still]', 'ไม่ว่า … แค่ไหน = no matter how …. โทร หา = call (someone).']],
  ['conj-whereas', 'ฉัน ชอบ ทะเล ส่วน แฟน ชอบ ภูเขา', 'I like the beach, whereas my partner likes the mountains.', ['[A] + ชอบ + [X] + ส่วน + [B] + ชอบ + [Y]', 'ส่วน (whereas, as for) switches to a contrast. Keep the two halves parallel.']],
  ['conj-or', 'คืนนี้ จะ ดู หนัง ที่ บ้าน หรือ ออก ไป กิน ข้าว ข้างนอก', 'Tonight, shall we watch a movie at home or go out to eat?', ['[time] + [option 1] + หรือ + [option 2]', 'หรือ (or) offers a choice, which makes it a question with no question word. จะ = will / shall.']],
  ['conj-moreover', 'ที่ทำงาน ใหม่ ใกล้ บ้าน นอกจากนี้ หัวหน้า ก็ ใจดี', 'My new workplace is close to home, and on top of that my boss is nice.', ['[fact 1] + นอกจากนี้ + [fact 2]', "นอกจากนี้ (in addition). ก็ before the adjective adds 'also': หัวหน้า ก็ ใจดี."]],
  ['conj-and', 'ฉัน ตื่น ตีหก และ ไป ถึง ที่ทำงาน แปดโมง', 'I wake up at six and get to work at eight.', ['[action 1] + และ + [action 2]', 'และ (and) joins two actions with the same subject. Clock times go after the verb phrase: ถึง ที่ทำงาน แปดโมง.']],
];

const split = (blocks: string) => blocks.split(' ');
const fromRows = (rows: [string, string, string, ...string[]][]): OrderSentence[] =>
  rows.map(([wordId, blocks, english, ...alsoOk]) => ({
    wordId,
    chunks: split(blocks),
    english,
    ...(alsoOk.length ? { alsoOk: alsoOk.map(split) } : {}),
  }));
SENTENCES.push(...fromRows(MORE));

const byWord = (sentences: OrderSentence[]) =>
  sentences.reduce<Record<string, OrderSentence[]>>((acc, s) => {
    (acc[s.wordId] ??= []).push(s);
    return acc;
  }, {});

/** Daily-life word-order sentences for each word id that has any: what the Order quiz uses. */
export const ORDER_SENTENCES: Record<string, OrderSentence[]> = byWord(
  DAILY.map(([wordId, blocks, english, [pattern, note], ...alsoOk]) => ({
    wordId,
    chunks: split(blocks),
    english,
    grammar: { pattern, note },
    ...(alsoOk.length ? { alsoOk: alsoOk.map(split) } : {}),
  }))
);

/** The earlier textbook-style sentences (travel, shopping, single words), kept out of the quiz for now. */
export const CLASSIC_ORDER_SENTENCES: Record<string, OrderSentence[]> = byWord(SENTENCES);

/**
 * Pronunciation and meaning of the sentence blocks that aren't words in the
 * deck, so tapping any block can show what it means.
 */
const GLOSSARY: [string, string, string][] = [
  ['กัน', 'kan', 'each other; together'],
  ['กำลัง', 'kam laŋ', 'in the middle of (doing)'],
  ['ก็', 'kɔ̂ɔ', 'then; also (links clauses)'],
  ['ขอ', 'khɔ̌ɔ', 'to ask for'],
  ['ของเล่น', 'khɔ̌ɔŋ lêen', 'toy'],
  ['ข้างนอก', 'khâaŋ nɔ̂ɔk', 'outside'],
  ['ข้าวเย็น', 'khâau yen', 'dinner'],
  ['คบ', 'khóp', 'to date; to be friends with'],
  ['คืน', 'khɯɯn', 'night'],
  ['คุย', 'khui', 'to chat'],
  ['ค่อย', 'khɔ̂i', 'really (ไม่ค่อย = hardly, not very)'],
  ['ค่าเทอม', 'khâa thəəm', 'school fees'],
  ['งานแต่ง', 'ŋaan tɛ̀ŋ', 'wedding'],
  ['ช่วงนี้', 'chûuaŋ níi', 'lately; these days'],
  ['ซ่อน', 'sɔ̂ɔn', 'to hide'],
  ['ญี่ปุ่น', 'yîi pùn', 'Japan'],
  ['ดีกว่า', 'dii kwàa', "better (let's … instead)"],
  ['ตั้งใจ', 'tâŋ cai', 'to try hard; to pay attention'],
  ['ติด', 'tìt', 'to be stuck; to be hooked on'],
  ['ตีหก', 'tii hòk', '6 a.m.'],
  ['ต่างจังหวัด', 'tàaŋ caŋ wàt', 'the provinces (outside Bangkok)'],
  ['ทัน', 'than', 'in time'],
  ['ทันที', 'than thii', 'immediately'],
  ['ทั้ง', 'tháŋ', 'whole; all (ทั้งคืน = all night)'],
  ['ทำงานพิเศษ', 'tham ŋaan phí sèet', 'to work a part-time job'],
  ['ทีวี', 'thii wii', 'TV'],
  ['ที่ทำงาน', 'thîi tham ŋaan', 'workplace'],
  ['ทุกอย่าง', 'thúk yàaŋ', 'everything'],
  ['นิทาน', 'ní thaan', 'story; tale'],
  ['บ้าง', 'bâaŋ', 'some; sometimes; a bit'],
  ['ปรับตัว', 'pràp tuua', 'to adjust; to settle in'],
  ['ปีนี้', 'pii níi', 'this year'],
  ['ปีหน้า', 'pii nâa', 'next year'],
  ['พก', 'phók', 'to carry (with you)'],
  ['พอดแคสต์', 'phɔ́ɔt khâat', 'podcast'],
  ['พา', 'phaa', 'to take (someone) along'],
  ['ฟุตบอล', 'fút bɔn', 'football'],
  ['มือถือ', 'mɯɯ thɯ̌ɯ', 'mobile phone'],
  ['ยอม', 'yɔɔm', 'to be willing; to give in'],
  ['ยิน', 'yin', 'to hear (ได้ยิน)'],
  ['ยิม', 'yim', 'gym'],
  ['ล้าง', 'láaŋ', 'to wash'],
  ['วาดรูป', 'wâat rûup', 'to draw'],
  ['สายตา', 'sǎai taa', 'eyesight'],
  ['สิ', 'sì', '(particle) go on, do'],
  ['สุขภาพ', 'sùk khà phâap', 'health'],
  ['หลับ', 'làp', 'to fall asleep'],
  ['เกิด', 'kə̀ət', 'to happen; to be born'],
  ['เก็บ', 'kèp', 'to keep; to save (money)'],
  ['เมื่อคืน', 'mɯ̂ɯa khɯɯn', 'last night'],
  ['เรื่อง', 'rɯ̂ɯaŋ', 'about; matter; story'],
  ['เลย', 'ləəi', 'at all; really (emphasis)'],
  ['เลิก', 'lə̂ək', 'to finish (work); to quit'],
  ['เลื่อน', 'lɯ̂ɯan', 'to move (เลื่อนตำแหน่ง = get promoted)'],
  ['เอง', 'eeŋ', 'oneself'],
  ['แกล้ง', 'klɛ̂ɛŋ', 'to tease; to pick on'],
  ['แค่ไหน', 'khɛ̂ɛ nǎi', 'how much; however (much)'],
  ['แปดโมง', 'pɛ̀ɛt mooŋ', "8 o'clock"],
  ['แปรงฟัน', 'prɛɛŋ fan', 'to brush your teeth'],
  ['โดน', 'doon', 'to get (something done to you)'],
  ['โต', 'too', 'to grow up'],
  ['โอเค', 'oo khee', 'okay'],
  ['ไว้', 'wái', 'to keep; to leave (somewhere)'],
];

export const BLOCK_GLOSSARY: Record<string, { pronunciation: string; english: string }> = Object.fromEntries(
  GLOSSARY.map(([thai, pronunciation, english]) => [thai, { pronunciation, english }])
);

/** Every order of the blocks that counts as right, the main one first. */
export function acceptedOrders(sentence: OrderSentence): string[][] {
  return [sentence.chunks, ...(sentence.alsoOk ?? [])];
}

/** Whether these blocks, in this order, make a correct sentence. Compares the text, so two identical blocks can swap. */
export function isCorrectOrder(sentence: OrderSentence, blocks: string[]): boolean {
  const built = blocks.join('');
  return acceptedOrders(sentence).some((order) => order.join('') === built);
}

/** The accepted order that best matches what was built, for marking each block right or wrong. */
export function closestOrder(sentence: OrderSentence, blocks: string[]): string[] {
  let best = sentence.chunks;
  let bestScore = -1;
  for (const order of acceptedOrders(sentence)) {
    const score = order.filter((chunk, i) => blocks[i] === chunk).length;
    if (score > bestScore) {
      best = order;
      bestScore = score;
    }
  }
  return best;
}
