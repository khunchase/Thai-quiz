import type { ClozeSentence, Word } from '../types/word';

// Conjunctions & connectors (คำเชื่อม): the words that tie two clauses
// together. Each one comes with fill-in-the-blank sentences for the
// connectors quiz. Same id rules as starter-words.ts: never rename an id,
// spaced-repetition progress is keyed by it.

/** The relationship a connector expresses. Two connectors in the same group are never offered against each other. */
export type ConnectorGroup =
  | 'when'
  | 'before'
  | 'after'
  | 'while'
  | 'until'
  | 'since'
  | 'as-soon-as'
  | 'every-time'
  | 'if'
  | 'as-long-as'
  | 'unless'
  | 'in-case'
  | 'otherwise'
  | 'because'
  | 'so'
  | 'purpose'
  | 'but'
  | 'although'
  | 'whereas'
  | 'instead'
  | 'as-much-as'
  | 'as-if'
  | 'and'
  | 'or'
  | 'moreover'
  | 'no-matter';

export const CONNECTOR_GROUP_LABELS: Record<ConnectorGroup, string> = {
  when: 'Time · when',
  before: 'Time · before',
  after: 'Time · after',
  while: 'Time · at the same time',
  until: 'Time · up to a point',
  since: 'Time · starting from',
  'as-soon-as': 'Time · right after',
  'every-time': 'Time · every time',
  if: 'Condition · if',
  'as-long-as': 'Condition · as long as',
  unless: 'Condition · unless / except',
  'in-case': 'Condition · in case',
  otherwise: 'Condition · or else',
  because: 'Cause · the reason',
  so: 'Result · what follows',
  purpose: 'Purpose · in order to',
  but: 'Contrast · but',
  although: 'Contrast · despite this',
  whereas: 'Contrast · as for the other',
  instead: 'Alternative · instead',
  'as-much-as': 'Extent · as much / as far as',
  'as-if': 'Comparison · as if',
  and: 'Addition · and',
  or: 'Choice · or',
  moreover: 'Addition · on top of that',
  'no-matter': 'Concession · no matter',
};

interface Entry {
  word: Omit<Word, 'categoryId'>;
  group: ConnectorGroup;
  sentences: ClozeSentence[];
}

const ENTRIES: Entry[] = [
  // Time
  {
    word: { id: 'conj-when', thai: 'เมื่อ', romanization: 'mɯɯa', pronunciation: 'mɯ̂ɯa', english: 'when (general / formal)' },
    group: 'when',
    sentences: [
      { thai: '___ฉันเหนื่อย ฉันไปนอน', english: '[When] I am tired, I go to sleep.' },
      { thai: '___ฝนตก ฉันอยู่บ้าน', english: '[When] it rains, I stay home.' },
      { thai: '___ฉันป่วย ฉันไปโรงพยาบาล', english: '[When] I am sick, I go to the hospital.' },
      { thai: 'ฉันดีใจมาก___รู้ว่าสอบผ่าน', english: "I was so happy [when] I found out I'd passed the exam." },
      { thai: 'เด็กไทยต้องทำบัตรประชาชน___อายุครบเจ็ดปี', english: 'Thai children have to get an ID card [when] they turn seven.' },
      { thai: 'ราคาที่ดินสูงขึ้นมาก___รัฐบาลประกาศสร้างรถไฟฟ้าสายใหม่', english: 'Land prices rose sharply [when] the government announced a new skytrain line.' },
    ],
  },
  {
    word: { id: 'conj-when-time', thai: 'ตอนที่', romanization: 'tɔɔn thii', pronunciation: 'tɔɔn thîi', english: 'when (at the time that)' },
    group: 'when',
    sentences: [
      { thai: '___ฉันมาถึง เขากินข้าวอยู่', english: '[When] I arrived, he was eating.' },
      { thai: '___ฉันอยู่โรงเรียน แม่โทรมา', english: '[When] I was at school, Mom called.' },
      { thai: '___เราไปทะเล ฝนตก', english: '[When] we went to the sea, it rained.' },
      { thai: '___ไฟดับ ฉันกำลังอาบน้ำอยู่พอดี', english: '[When] the power went out, I was right in the middle of a shower.', alsoOk: ['conj-while'] },
      { thai: 'คุณยายชอบเล่าเรื่อง___ท่านยังสาวให้หลานๆฟัง', english: 'Grandma likes telling her grandchildren stories from [when] she was young.' },
      { thai: '___บริษัทเปิดใหม่ๆ มีพนักงานแค่ห้าคน', english: '[When] the company first opened, it had only five employees.' },
    ],
  },
  {
    word: { id: 'conj-before', thai: 'ก่อนที่', romanization: 'kɔɔn thii', pronunciation: 'kɔ̀ɔn thîi', english: 'before (+ clause)' },
    group: 'before',
    sentences: [
      { thai: 'ฉันดื่มกาแฟ___จะไปทำงาน', english: 'I drink coffee [before] I go to work.' },
      { thai: 'ฉันอ่านหนังสือ___จะนอน', english: 'I read [before] I go to sleep.' },
      { thai: 'ซื้อตั๋ว___จะขึ้นรถไฟ', english: 'Buy a ticket [before] you get on the train.' },
      { thai: 'อย่าลืมปิดแอร์___จะออกจากห้องนะคะ', english: "Don't forget to turn off the air conditioner [before] you leave the room." },
      { thai: 'ควรอ่านสัญญาให้ละเอียด___จะเซ็นชื่อ', english: 'You should read the contract carefully [before] you sign it.' },
      { thai: 'ชาวบ้านช่วยกันขนของขึ้นที่สูง___น้ำจะท่วมหมู่บ้าน', english: 'The villagers helped each other move their belongings to higher ground [before] the village flooded.' },
    ],
  },
  {
    word: { id: 'conj-after', thai: 'หลังจากที่', romanization: 'laŋ caak thii', pronunciation: 'lǎŋ càak thîi', english: 'after (+ clause)' },
    group: 'after',
    sentences: [
      { thai: '___กินข้าว ฉันดื่มกาแฟ', english: '[After] I eat, I drink coffee.' },
      { thai: '___เลิกงาน ฉันไปตลาด', english: '[After] I finish work, I go to the market.' },
      { thai: '___สอบ เราไปเที่ยวทะเล', english: '[After] the exam, we went on a trip to the sea.' },
      { thai: 'หมอให้ลุงกลับบ้านได้___นอนดูอาการที่โรงพยาบาลสองคืน', english: 'The doctor let my uncle go home [after] he had spent two nights in the hospital under observation.' },
      { thai: 'เขาเพิ่งเข้าใจพ่อแม่___มีลูกเป็นของตัวเอง', english: 'He only came to understand his parents [after] he had children of his own.' },
      { thai: '___เจรจากันนานสามชั่วโมง ทั้งสองฝ่ายก็ตกลงกันได้', english: '[After] they had negotiated for three hours, the two sides reached an agreement.' },
    ],
  },
  {
    word: { id: 'conj-while', thai: 'ขณะที่', romanization: 'kha na thii', pronunciation: 'khà nà thîi', english: 'while (at the same moment)' },
    group: 'while',
    sentences: [
      { thai: 'อย่าโทร___ขับรถ', english: "Don't make calls [while] driving." },
      { thai: 'เขาฟังเพลง___ทำการบ้าน', english: 'He listens to music [while] doing homework.' },
      { thai: '___แม่ทำอาหาร พ่อดูโทรทัศน์', english: '[While] Mom cooks, Dad watches TV.' },
      { thai: 'เขาลื่นล้ม___กำลังวิ่งลงบันได', english: 'He slipped and fell [while] he was running down the stairs.', alsoOk: ['conj-when-time'] },
      { thai: 'ขโมยเข้าบ้าน___ทุกคนกำลังนอนหลับอยู่', english: 'A thief got into the house [while] everyone was asleep.', alsoOk: ['conj-when-time'] },
      { thai: '___เครื่องบินกำลังขึ้น ผู้โดยสารทุกคนต้องรัดเข็มขัดนิรภัย', english: '[While] the plane is taking off, all passengers must keep their seat belts fastened.', alsoOk: ['conj-when-time'] },
    ],
  },
  {
    word: { id: 'conj-while-during', thai: 'ระหว่างที่', romanization: 'ra waaŋ thii', pronunciation: 'rá wàaŋ thîi', english: 'while / during the time that' },
    group: 'while',
    sentences: [
      { thai: '___คุณไม่อยู่ เพื่อนโทรมา', english: '[While] you were out, a friend called.' },
      { thai: '___ฉันไปเที่ยว พี่สาวดูแมวให้', english: '[While] I travel, my older sister looks after the cat.' },
      { thai: '___นั่งรถเมล์ ฉันฟังเพลง', english: '[While] riding the bus, I listen to music.' },
      { thai: '___รอคิว เราไปเดินเล่นข้างนอกกันดีกว่า', english: "[While] we wait for our turn, let's go for a walk outside.", alsoOk: ['conj-when-time'] },
      { thai: 'ฝากดูกระเป๋าให้หน่อยนะคะ ___ฉันไปเข้าห้องน้ำ', english: 'Could you keep an eye on my bag [while] I go to the restroom?', alsoOk: ['conj-when-time'] },
      { thai: '___ซ่อมลิฟต์ ขอให้ผู้เช่าใช้บันไดแทนชั่วคราว', english: '[While] the elevator is being repaired, tenants are asked to use the stairs for the time being.', alsoOk: ['conj-when-time'] },
    ],
  },
  {
    word: { id: 'conj-until', thai: 'จนกว่า', romanization: 'con kwaa', pronunciation: 'con kwàa', english: 'until (something has happened yet)' },
    group: 'until',
    sentences: [
      { thai: 'อยู่ที่นี่___ฉันจะมา', english: 'Stay here [until] I come.' },
      { thai: 'เขาจะไม่กิน___แม่จะมา', english: "He won't eat [until] Mom comes." },
      { thai: 'อย่าเล่นเกม___จะทำการบ้านเสร็จ', english: "Don't play games [until] you finish your homework." },
      { thai: 'นั่งรอตรงนี้นะคะ ___พยาบาลจะเรียกชื่อ', english: 'Please sit and wait here [until] the nurse calls your name.' },
      { thai: 'คุณหมอให้กินยาต่อไปทุกวัน___ยาจะหมด', english: 'The doctor said to keep taking the medicine every day [until] it is all gone.' },
      { thai: 'ศาลสั่งให้หยุดก่อสร้าง___การตรวจสอบจะเสร็จสิ้น', english: 'The court ordered construction to stop [until] the inspection is complete.' },
    ],
  },
  {
    word: { id: 'conj-until-past', thai: 'จนกระทั่ง', romanization: 'con kra thaŋ', pronunciation: 'con krà thâŋ', english: 'until (it reached the point that)' },
    group: 'until',
    sentences: [
      { thai: 'เขาวิ่ง___เหนื่อย', english: 'He ran [until] he was tired.' },
      { thai: 'ฉันกินขนม___ปวดท้อง', english: 'I ate snacks [until] I got a stomachache.' },
      { thai: 'เราเล่นเกม___เช้า', english: 'We played games [until] morning.' },
      { thai: 'เมื่อคืนเรานั่งคุยกัน___ร้านปิด', english: 'Last night we sat talking [until] the restaurant closed.' },
      { thai: 'เขาเก็บเรื่องนี้เป็นความลับ___แม่ถามตรงๆ', english: 'He kept it a secret [until] his mother asked him straight out.' },
      { thai: 'ยอดขายของบริษัทลดลงทุกปี___ต้องปิดโรงงานไปสองแห่ง', english: "The company's sales fell every year [until] it had to close two factories." },
    ],
  },
  {
    word: { id: 'conj-since', thai: 'ตั้งแต่', romanization: 'taŋ tɛɛ', pronunciation: 'tâŋ tɛ̀ɛ', english: 'since (starting from)' },
    group: 'since',
    sentences: [
      { thai: 'เขาป่วย___เมื่อวาน', english: 'He has been sick [since] yesterday.' },
      { thai: 'ร้านเปิด___เช้า', english: 'The shop has been open [since] the morning.' },
      { thai: 'ฉันเรียนภาษาไทย___ปีที่แล้ว', english: "I've been studying Thai [since] last year." },
      { thai: 'น้องไม่ยอมกินอะไรเลย___เมื่อเช้า', english: 'My little brother has refused to eat anything [since] this morning.' },
      { thai: '___ลูกเข้ามหาวิทยาลัย บ้านก็เงียบลงมาก', english: '[Ever since] our child started university, the house has been much quieter.' },
      { thai: 'วัดนี้อยู่คู่หมู่บ้านมา___สมัยอยุธยา', english: 'This temple has been part of the village [since] the Ayutthaya period.' },
    ],
  },
  {
    word: { id: 'conj-as-soon-as', thai: 'ทันทีที่', romanization: 'than thii thii', pronunciation: 'than thii thîi', english: 'as soon as' },
    group: 'as-soon-as',
    sentences: [
      { thai: '___ถึงบ้าน ฉันจะโทรหาคุณ', english: "[As soon as] I get home, I'll call you." },
      { thai: '___ประตูเปิด หมาก็วิ่งออกไป', english: '[As soon as] the door opened, the dog ran out.' },
      { thai: '___เห็นแม่ ลูกก็ยิ้ม', english: 'The child smiled [as soon as] they saw Mom.' },
      { thai: 'ช่วยโทรหาผม___ของมาถึงนะครับ', english: 'Please call me [as soon as] the package arrives.' },
      { thai: 'ผู้โดยสารลุกขึ้นหยิบกระเป๋า___เครื่องบินจอดสนิท', english: 'The passengers got up to grab their bags [as soon as] the plane came to a complete stop.' },
      { thai: 'บริษัทจะโทรแจ้งผล___กรรมการพิจารณาเสร็จ', english: 'The company will call to tell you the result [as soon as] the committee has finished its review.' },
    ],
  },
  {
    word: { id: 'conj-once', thai: 'พอ', romanization: 'phɔɔ', pronunciation: 'phɔɔ', english: 'once / as soon as (casual)' },
    group: 'as-soon-as',
    sentences: [
      { thai: '___แดดออก เราก็ไปเล่นในสวน', english: '[Once] the sun came out, we went to play in the park.' },
      { thai: '___กินข้าวเสร็จ ฉันก็ง่วง', english: '[Once] I finished eating, I got sleepy.' },
      { thai: '___ถึงบ้าน ฉันก็นอนเลย', english: '[Once] I got home, I went straight to sleep.' },
      { thai: '___ฝนหยุด คนก็ออกมาเดินตลาดกันเต็มเลย', english: '[Once] the rain stopped, the market filled up with people.', alsoOk: ['conj-when', 'conj-after'] },
      { thai: '___อายุมากขึ้น สายตาก็เริ่มไม่ดี', english: '[Once] you get older, your eyesight starts to go.', alsoOk: ['conj-when'] },
      { thai: '___เศรษฐกิจดีขึ้น ร้านเล็กๆแถวนี้ก็กลับมาคึกคักอีกครั้ง', english: '[Once] the economy improved, the small shops around here became lively again.', alsoOk: ['conj-when', 'conj-after'] },
    ],
  },
  {
    word: { id: 'conj-every-time', thai: 'ทุกครั้งที่', romanization: 'thuk khraŋ thii', pronunciation: 'thúk khráŋ thîi', english: 'every time / whenever' },
    group: 'every-time',
    sentences: [
      { thai: '___ไปทะเล ฉันกินกุ้ง', english: '[Every time] I go to the sea, I eat shrimp.' },
      { thai: 'เขายิ้ม___เห็นลูก', english: 'He smiles [every time] he sees his child.' },
      { thai: '___กินอาหารเผ็ด ฉันปวดท้อง', english: '[Every time] I eat spicy food, I get a stomachache.', alsoOk: ['conj-when', 'conj-when-time'] },
      { thai: 'ยายจะทำแกงให้กิน___ผมกลับไปเยี่ยม', english: 'My grandmother makes me curry [every time] I go back to visit.' },
      { thai: '___ได้ยินเพลงนี้ ฉันจะคิดถึงเพื่อนสมัยมัธยม', english: '[Every time] I hear this song, I miss my friends from high school.' },
      { thai: 'พนักงานต้องแตะบัตร___เข้าหรือออกจากอาคาร', english: 'Employees must tap their card [every time] they enter or leave the building.' },
    ],
  },

  // Condition
  {
    word: { id: 'conj-if', thai: 'ถ้า', romanization: 'thaa', pronunciation: 'thâa', english: 'if' },
    group: 'if',
    sentences: [
      { thai: '___ฝนตก เราจะไม่ไปทะเล', english: "[If] it rains, we won't go to the sea." },
      { thai: '___มีเงิน ฉันจะซื้อรถใหม่', english: "[If] I have money, I'll buy a new car." },
      { thai: '___คุณเหนื่อย ไปนอนได้นะ', english: "[If] you're tired, you can go to sleep." },
      { thai: '___เป็นคุณ คุณจะทำยังไง', english: '[If] it were you, what would you do?' },
      { thai: '___รู้ว่ารถจะติดขนาดนี้ ผมคงนั่งรถไฟฟ้ามาแล้ว', english: "[If] I'd known the traffic would be this bad, I would have taken the skytrain." },
      { thai: 'ร้านเราคงอยู่ไม่ได้___ไม่มีลูกค้าประจำคอยสนับสนุน', english: "Our shop probably couldn't survive [if] we didn't have regular customers supporting us." },
    ],
  },
  {
    word: { id: 'conj-if-formal', thai: 'หาก', romanization: 'haak', pronunciation: 'hàak', english: 'if (formal)' },
    group: 'if',
    sentences: [
      { thai: '___มีคำถาม กรุณาถามครู', english: '[If] you have questions, please ask the teacher.' },
      { thai: '___ป่วย กรุณาไปโรงพยาบาล', english: "[If] you're sick, please go to the hospital." },
      { thai: '___รถติด เราจะนั่งรถไฟฟ้า', english: "[If] there's traffic, we'll take the skytrain." },
      { thai: 'เราคงไปไม่ทัน___ไม่รีบออกจากบ้านตอนนี้', english: "We probably won't make it [if] we don't hurry and leave home now." },
      { thai: 'ข้าวในนาอาจเสียหายทั้งหมด___ฝนยังไม่ตกภายในเดือนนี้', english: "All the rice in the fields may be ruined [if] it still hasn't rained by the end of this month." },
      { thai: '___ไม่มีผู้ใดคัดค้าน ที่ประชุมจะถือว่าทุกคนเห็นด้วย', english: '[If] no one objects, the meeting will take it that everyone agrees.', alsoOk: ['conj-in-case'] },
    ],
  },
  {
    word: { id: 'conj-as-long-as', thai: 'ตราบใดที่', romanization: 'traap dai thii', pronunciation: 'tràap dai thîi', english: 'as long as' },
    group: 'as-long-as',
    sentences: [
      { thai: '___ฝนไม่ตก เราจะเล่นในสวน', english: "[As long as] it doesn't rain, we'll play in the park." },
      { thai: 'คุณเล่นเกมได้ ___ทำการบ้านเสร็จแล้ว', english: 'You can play games [as long as] your homework is done.' },
      { thai: 'ฉันจะไปด้วย ___คุณขับรถช้า ๆ', english: "I'll come along [as long as] you drive slowly." },
      { thai: '___ฝนยังตกหนักแบบนี้ เราก็ออกไปไหนไม่ได้', english: "[As long as] it keeps raining this hard, we can't go anywhere." },
      { thai: '___ผมยังเป็นหัวหน้าอยู่ จะไม่มีใครโดนไล่ออก', english: "[As long as] I'm still the boss, no one will get fired." },
      { thai: 'ความขัดแย้งจะไม่สิ้นสุด___ทั้งสองฝ่ายยังไม่ยอมฟังกัน', english: 'The conflict will not end [as long as] the two sides still refuse to listen to each other.' },
    ],
  },
  {
    word: { id: 'conj-unless', thai: 'เว้นแต่', romanization: 'ween tɛɛ', pronunciation: 'wén tɛ̀ɛ', english: 'unless / except' },
    group: 'unless',
    sentences: [
      { thai: 'ฉันจะไป ___ฝนตก', english: "I'll go [unless] it rains." },
      { thai: 'ร้านเปิดทุกวัน ___วันจันทร์', english: 'The shop is open every day [except] Monday.' },
      { thai: 'เขาไม่ดื่มกาแฟ ___เหนื่อยมาก', english: "He doesn't drink coffee [unless] he's very tired." },
      { thai: 'ปกติฉันเดินไปทำงาน ___ฝนจะตก', english: 'I normally walk to work [unless] it rains.' },
      { thai: 'ร้านไม่รับคืนสินค้า ___สินค้าจะมีตำหนิ', english: 'The shop does not accept returns [unless] the item is defective.' },
      { thai: 'ห้ามเปิดเผยข้อมูลของคนไข้ ___เป็นคำสั่งของศาล', english: 'Patient information must not be disclosed [unless] it is by order of the court.' },
    ],
  },
  {
    word: { id: 'conj-in-case', thai: 'ในกรณีที่', romanization: 'nai kɔɔ ra nii thii', pronunciation: 'nai kɔɔ rá nii thîi', english: 'in case / in the event that' },
    group: 'in-case',
    sentences: [
      { thai: '___ไฟไหม้ ให้ใช้บันได', english: '[In case of] fire, use the stairs.' },
      { thai: '___ไม่มีเงินสด จ่ายด้วยบัตรเครดิตได้', english: "[In case] you don't have cash, you can pay by credit card." },
      { thai: '___ฉุกเฉิน โทรหาตำรวจ', english: '[In case of] an emergency, call the police.' },
      { thai: '___เด็กมีไข้สูง ให้รีบพาไปหาหมอทันที', english: '[In the event that] the child has a high fever, take them to a doctor immediately.', alsoOk: ['conj-if', 'conj-if-formal'] },
      { thai: '___ลูกค้ายกเลิกการจอง โรงแรมจะไม่คืนเงินมัดจำ', english: '[In the event that] a guest cancels the booking, the hotel will not refund the deposit.', alsoOk: ['conj-if', 'conj-if-formal'] },
      { thai: '___ผู้สมัครส่งเอกสารไม่ครบ มหาวิทยาลัยจะไม่พิจารณาใบสมัคร', english: '[In the event that] an applicant submits incomplete documents, the university will not consider the application.', alsoOk: ['conj-if', 'conj-if-formal'] },
    ],
  },
  {
    word: { id: 'conj-otherwise', thai: 'มิฉะนั้น', romanization: 'mi cha nan', pronunciation: 'mí chà nán', english: 'otherwise / or else' },
    group: 'otherwise',
    sentences: [
      { thai: 'ใส่เสื้อกันหนาว ___จะป่วย', english: "Wear a sweater, [otherwise] you'll get sick." },
      { thai: 'กินข้าวก่อน ___จะปวดท้อง', english: "Eat first, [otherwise] you'll get a stomachache." },
      { thai: 'จองตั๋วก่อน ___จะไม่มีตั๋ว', english: "Book first, [otherwise] there won't be any tickets." },
      { thai: 'ต้องรีบต่ออายุหนังสือเดินทาง ___จะเดินทางไม่ได้', english: "You need to renew your passport soon; [otherwise], you won't be able to travel." },
      { thai: 'กรุณามาก่อนเวลานัดสิบนาที ___จะต้องรับคิวใหม่', english: 'Please arrive ten minutes before your appointment; [otherwise], you will have to take a new queue number.' },
      { thai: 'ผู้ขับขี่ต้องชำระค่าปรับภายในสามสิบวัน ___อาจถูกยึดใบขับขี่', english: 'Drivers must pay the fine within thirty days; [otherwise], their license may be taken away.' },
    ],
  },

  // Cause, result, purpose
  {
    word: { id: 'conj-because', thai: 'เพราะ', romanization: 'phrɔ', pronunciation: 'phrɔ́', english: 'because' },
    group: 'because',
    sentences: [
      { thai: 'วันนี้ฉันไม่ไปทำงาน ___ป่วย', english: "I'm not going to work today [because] I'm sick." },
      { thai: 'ถนนมีน้ำ ___ฝนตก', english: 'There is water on the road [because] it rained.' },
      { thai: 'ฉันไปนอน ___ง่วงมาก', english: "I'm going to bed [because] I'm very sleepy." },
      { thai: 'เปลี่ยนร้านกันเถอะ ___ร้านนี้คิวยาวมาก', english: "Let's go to a different place [because] the line here is really long." },
      { thai: 'ที่ฉันไม่ได้รับสาย ก็___กำลังประชุมอยู่', english: "The reason I didn't pick up was [because] I was in a meeting." },
      { thai: 'นักท่องเที่ยวนิยมมาที่นี่ในฤดูหนาว___อากาศเย็นสบายและมีหมอกสวย', english: 'Tourists like to come here in the cool season [because] the weather is pleasantly cool and the mist is beautiful.' },
    ],
  },
  {
    word: { id: 'conj-due-to', thai: 'เนื่องจาก', romanization: 'nɯɯaŋ caak', pronunciation: 'nɯ̂ɯaŋ càak', english: 'due to / since (formal)' },
    group: 'because',
    sentences: [
      { thai: '___ฝนตก เที่ยวบินจึงล่าช้า', english: '[Due to] the rain, the flight was delayed.' },
      { thai: 'ร้านปิด ___เป็นวันหยุด', english: 'The shop is closed [since] it is a holiday.' },
      { thai: '___รถติด เขาจึงมาช้า', english: '[Due to] the traffic, he arrived late.' },
      { thai: 'วันนี้สระว่ายน้ำปิด___กำลังซ่อมแซม', english: 'The swimming pool is closed today [due to] repairs.' },
      { thai: '___มีผู้สมัครเป็นจำนวนมาก บริษัทจึงขอเลื่อนวันประกาศผล', english: '[Due to] the large number of applicants, the company is postponing the date of the results.' },
      { thai: '___น้ำในแม่น้ำสูงขึ้นอย่างรวดเร็ว ทางการจึงสั่งอพยพประชาชน', english: '[Due to] the rapid rise of the river, the authorities ordered people to evacuate.' },
    ],
  },
  {
    word: { id: 'conj-so', thai: 'ก็เลย', romanization: 'kɔɔ ləəy', pronunciation: 'kɔ̂ɔ ləəy', english: "so / that's why (casual)" },
    group: 'so',
    sentences: [
      { thai: 'ฉันไม่ได้กินข้าว ___ปวดท้อง', english: "I didn't eat, [so] I have a stomachache." },
      { thai: 'ฝนตก เรา___ไม่ได้ไปทะเล', english: "It rained, [so] we didn't go to the sea." },
      { thai: 'รถติดมาก ฉัน___ไปทำงานช้า', english: 'The traffic was bad, [so] I was late for work.' },
      { thai: 'ในตู้เย็นไม่มีอะไรกิน เรา___สั่งอาหารมากินที่บ้าน', english: 'There was nothing to eat in the fridge, [so] we ordered food in.' },
      { thai: 'มือถือแบตหมด ผม___ไม่ได้ตอบไลน์คุณ', english: "My phone died, [so] I didn't reply to your LINE message." },
      { thai: 'ปีที่แล้วฉันทำงานหนักจนป่วย ตอนนี้___หันมาดูแลสุขภาพมากขึ้น', english: "Last year I worked so hard that I got sick, [so] now I've started taking better care of my health." },
    ],
  },
  {
    word: { id: 'conj-therefore', thai: 'ดังนั้น', romanization: 'daŋ nan', pronunciation: 'daŋ nán', english: 'therefore (starts the clause)' },
    group: 'so',
    sentences: [
      { thai: 'เขาไม่อ่านหนังสือ ___เขาจึงสอบตก', english: "He didn't study; [therefore] he failed the exam." },
      { thai: 'พรุ่งนี้เป็นวันหยุด ___ธนาคารจะปิด', english: 'Tomorrow is a holiday; [therefore] the banks will be closed.' },
      { thai: 'ร้านนี้แพงมาก ___เราไม่ซื้อ', english: "This shop is very expensive; [therefore] we don't buy here." },
      { thai: 'พรุ่งนี้ต้องออกเดินทางตีสี่ ___คืนนี้ทุกคนควรเข้านอนเร็วหน่อย', english: 'We have to set off at four tomorrow morning; [therefore], everyone should go to bed a bit early tonight.' },
      { thai: 'บ้านหลังนี้อยู่ไกลจากสถานีรถไฟฟ้า ___ค่าเช่าจึงถูกกว่าที่อื่น', english: 'This house is far from the skytrain station; [therefore], the rent is lower than elsewhere.' },
      { thai: 'น้ำมันแพงขึ้นทุกเดือน ___ราคาสินค้าจึงสูงขึ้นตามไปด้วย', english: 'Fuel gets more expensive every month; [therefore], the price of goods goes up along with it.' },
    ],
  },
  {
    word: { id: 'conj-thus', thai: 'จึง', romanization: 'cɯŋ', pronunciation: 'cɯŋ', english: 'so / thus (right before the verb)' },
    group: 'so',
    sentences: [
      { thai: 'เขาป่วย ___ไม่ไปโรงเรียน', english: "He is sick, [so] he isn't going to school." },
      { thai: 'ฉันเหนื่อยมาก ___ไปนอนเร็ว', english: 'I was very tired, [so] I went to bed early.' },
      { thai: 'อากาศหนาว ฉัน___ใส่เสื้อกันหนาว', english: "It's cold, [so] I'm wearing a sweater." },
      { thai: 'เราหลงทางอยู่นาน ___มาถึงช้ากว่าคนอื่น', english: 'We were lost for a long time, [so] we arrived later than everyone else.' },
      { thai: 'เดือนนี้มีวันหยุดยาว ตั๋วเครื่องบิน___แพงกว่าปกติ', english: 'There is a long weekend this month, [so] plane tickets are more expensive than usual.' },
      { thai: 'สถานการณ์ยังไม่ปลอดภัย ทางการ___ขอให้นักท่องเที่ยวหลีกเลี่ยงพื้นที่ดังกล่าว', english: 'The situation is still not safe, [so] the authorities are asking tourists to avoid the area.' },
    ],
  },
  {
    word: { id: 'conj-in-order-to', thai: 'เพื่อ', romanization: 'phɯɯa', pronunciation: 'phɯ̂ɯa', english: 'in order to / for' },
    group: 'purpose',
    sentences: [
      { thai: 'เราไปตลาด___ซื้อผลไม้', english: 'We went to the market [to] buy fruit.' },
      { thai: 'เขาทำงานทุกวัน___เก็บเงิน', english: 'He works every day [to] save money.' },
      { thai: 'ฉันไปธนาคาร___แลกเงิน', english: 'I went to the bank [to] exchange money.' },
      { thai: 'แม่ตื่นตีห้าทุกวัน___ทำกับข้าวใส่บาตร', english: 'Mom gets up at five every day [to] cook food to offer to the monks.' },
      { thai: 'ฉันจดคำศัพท์ใหม่ไว้ในสมุด___ทบทวนก่อนสอบ', english: 'I write new vocabulary in a notebook [to] review before the exam.' },
      { thai: 'โรงเรียนจัดงานวิ่ง___หาเงินช่วยเด็กยากจน', english: 'The school organized a charity run [to] raise money for poor children.' },
    ],
  },
  {
    word: { id: 'conj-so-that', thai: 'เพื่อที่จะ', romanization: 'phɯɯa thii ca', pronunciation: 'phɯ̂ɯa thîi cà', english: 'so that / in order to' },
    group: 'purpose',
    sentences: [
      { thai: 'ฉันเรียนภาษาไทย___พูดกับเพื่อนได้', english: "I'm learning Thai [so that] I can talk with my friends." },
      { thai: 'เธอเก็บเงิน___ซื้อบ้าน', english: "She's saving money [in order to] buy a house." },
      { thai: 'เขาวิ่งทุกเช้า___แข็งแรง', english: 'He runs every morning [so that] he stays strong.' },
      { thai: 'เราออกจากบ้านเร็วขึ้น___หลีกเลี่ยงรถติด', english: 'We leave home earlier [in order to] avoid the traffic.' },
      { thai: 'เขาตัดสินใจลาออกจากงาน___กลับไปดูแลแม่ที่ป่วย', english: 'He decided to quit his job [so that] he could go back and look after his sick mother.' },
      { thai: 'นักวิจัยเก็บตัวอย่างน้ำจากหลายจุด___เปรียบเทียบคุณภาพ', english: 'The researchers collected water samples from several spots [in order to] compare the quality.' },
    ],
  },

  // Contrast
  {
    word: { id: 'conj-but', thai: 'แต่', romanization: 'tɛɛ', pronunciation: 'tɛ̀ɛ', english: 'but' },
    group: 'but',
    sentences: [
      { thai: 'ฉันออกจากบ้านเร็ว ___ก็ยังไปสาย', english: 'I left early, [but] I was still late.' },
      { thai: 'อาหารร้านนี้ดี ___แพงมาก', english: 'The food here is good, [but] very expensive.' },
      { thai: 'เขาพูดภาษาไทยได้ ___อ่านไม่ได้', english: "He can speak Thai, [but] he can't read it." },
      { thai: 'เสื้อตัวนี้สวยดี ___ไม่มีไซส์ของหนูเลยค่ะ', english: "This shirt is nice, [but] they don't have my size." },
      { thai: 'อยากไปด้วยมากเลยค่ะ ___พรุ่งนี้ติดธุระพอดี', english: "I'd really love to go along, [but] I happen to have something on tomorrow." },
      { thai: 'โครงการนี้ใช้งบประมาณสูงมาก ___กลับไม่ประสบความสำเร็จอย่างที่คาดไว้', english: 'The project used a very large budget, [but] it was not as successful as expected.' },
    ],
  },
  {
    word: { id: 'conj-although', thai: 'แม้ว่า', romanization: 'mɛɛ waa', pronunciation: 'mɛ́ɛ wâa', english: 'although' },
    group: 'although',
    sentences: [
      { thai: '___ฝนจะตก เขาก็ยังไปวิ่ง', english: '[Although] it was raining, he still went running.' },
      { thai: '___จะเหนื่อย ฉันก็มีความสุข', english: "[Although] I'm tired, I'm happy." },
      { thai: 'เขามาทำงาน ___จะป่วย', english: 'He came to work [although] he was sick.' },
      { thai: '___บ้านจะเล็ก แต่เราก็อยู่กันอย่างมีความสุข', english: '[Although] our house is small, we live together happily.' },
      { thai: 'เธอยังยิ้มให้ลูกค้าทุกคน___จะเหนื่อยมาทั้งวัน', english: "She still smiles at every customer [although] she's had a tiring day." },
      { thai: '___รายได้ของบริษัทจะลดลง ผู้บริหารก็ยืนยันว่าจะไม่ปลดพนักงาน', english: "[Although] the company's income has fallen, the management insists it will not lay off staff." },
    ],
  },
  {
    word: { id: 'conj-even-though', thai: 'ถึงแม้ว่า', romanization: 'thɯŋ mɛɛ waa', pronunciation: 'thɯ̌ŋ mɛ́ɛ wâa', english: 'even though' },
    group: 'although',
    sentences: [
      { thai: '___จะกินข้าวแล้ว ฉันก็ยังอยากกินขนม', english: 'I still want a snack [even though] I already ate.' },
      { thai: '___เขาจะรวย เขาก็ไม่มีความสุข', english: "[Even though] he's rich, he isn't happy." },
      { thai: '___จะนอนมาก เขาก็ยังง่วง', english: "[Even though] he slept a lot, he's still sleepy." },
      { thai: '___จะทะเลาะกันบ่อย พี่น้องคู่นี้ก็รักกันมาก', english: '[Even though] they often fight, these two siblings love each other very much.' },
      { thai: '___ข้อสอบจะยาก นักเรียนส่วนใหญ่ก็ทำคะแนนได้ดี', english: '[Even though] the exam was hard, most of the students scored well.' },
      { thai: '___กฎหมายจะห้ามแล้ว แต่ก็ยังมีคนทิ้งขยะลงแม่น้ำอยู่', english: '[Even though] the law now forbids it, there are still people who throw trash into the river.' },
    ],
  },
  {
    word: { id: 'conj-despite', thai: 'ทั้งที่', romanization: 'thaŋ thii', pronunciation: 'tháŋ thîi', english: 'even though (despite the fact that)' },
    group: 'although',
    sentences: [
      { thai: 'เขาใส่เสื้อกันหนาว ___อากาศร้อนมาก', english: "He's wearing a sweater [even though] it's very hot." },
      { thai: 'เขาไม่อ่านหนังสือ ___พรุ่งนี้มีสอบ', english: "He isn't studying [even though] there's an exam tomorrow." },
      { thai: 'เธอกินขนม ___ปวดฟัน', english: 'She eats sweets [even though] she has a toothache.' },
      { thai: 'ทำไมยังหิวอยู่อีก ___เพิ่งกินข้าวไปเมื่อกี้', english: 'Why are you still hungry [even though] you just ate a moment ago?' },
      { thai: 'เขาซื้อรถคันใหม่___ยังผ่อนคันเก่าไม่หมด', english: "He bought a new car [even though] he hasn't finished paying off the old one." },
      { thai: 'เทศบาลสั่งตัดต้นไม้ใหญ่___ชาวบ้านคัดค้านมาตลอด', english: 'The municipality ordered the big trees cut down [even though] the residents had objected all along.' },
    ],
  },
  {
    word: { id: 'conj-whereas', thai: 'ส่วน', romanization: 'suan', pronunciation: 'sùan', english: 'as for / whereas' },
    group: 'whereas',
    sentences: [
      { thai: 'พ่อชอบกาแฟ ___แม่ชอบชา', english: 'Dad likes coffee, [whereas] Mom likes tea.', alsoOk: ['conj-but'] },
      { thai: 'พี่ชายชอบหมา ___น้องสาวชอบแมว', english: 'My older brother likes dogs, [whereas] my younger sister likes cats.', alsoOk: ['conj-but'] },
      { thai: 'ฉันจะไปตลาด ___คุณอยู่บ้านนะ', english: "I'll go to the market; [as for] you, stay home." },
      { thai: 'พี่ล้างจานนะ ___หนูจะกวาดพื้นเอง', english: "You wash the dishes. [As for] me, I'll sweep the floor." },
      { thai: 'ห้องเล็กคืนละแปดร้อยบาท ___ห้องใหญ่คืนละหนึ่งพันบาทค่ะ', english: "The small room is eight hundred baht a night. [As for] the large room, it's one thousand baht a night." },
      { thai: 'วันนี้ภาคเหนืออากาศแจ่มใส ___ภาคใต้ยังมีฝนตกหนัก', english: 'The North has clear weather today. [As for] the South, it is still seeing heavy rain.', alsoOk: ['conj-while'] },
    ],
  },
  {
    word: { id: 'conj-instead', thai: 'แทนที่จะ', romanization: 'thɛɛn thii ca', pronunciation: 'thɛɛn thîi cà', english: 'instead of' },
    group: 'instead',
    sentences: [
      { thai: '___นั่งแท็กซี่ เรานั่งรถไฟฟ้า', english: '[Instead of] taking a taxi, we take the skytrain.' },
      { thai: 'เขาเล่นเกม ___ทำการบ้าน', english: 'He plays games [instead of] doing his homework.' },
      { thai: '___ดื่มกาแฟ ฉันดื่มน้ำ', english: '[Instead of] drinking coffee, I drink water.' },
      { thai: '___บ่น เรามาช่วยกันแก้ปัญหาดีกว่า', english: "[Instead of] complaining, let's work together to fix the problem." },
      { thai: 'พ่อเลือกซ่อมรถคันเก่า___ซื้อคันใหม่', english: 'Dad chose to repair the old car [instead of] buying a new one.' },
      { thai: '___ขึ้นภาษี รัฐบาลหันมาลดค่าใช้จ่ายของหน่วยงานต่างๆ', english: '[Instead of] raising taxes, the government turned to cutting the spending of its agencies.' },
    ],
  },

  // Extent & comparison
  {
    word: { id: 'conj-as-much-as', thai: 'เท่าที่', romanization: 'thau thii', pronunciation: 'thâu thîi', english: 'as much as / as far as' },
    group: 'as-much-as',
    sentences: [
      { thai: 'กิน___อยากกินเลย', english: 'Eat [as much as] you want.' },
      { thai: 'ฉันจะช่วย___ช่วยได้', english: "I'll help [as much as] I can." },
      { thai: '___ฉันรู้ เขายังไม่มา', english: "[As far as] I know, he hasn't come yet." },
      { thai: 'ตักข้าว___จะกินหมดนะลูก', english: 'Serve yourself [as much as] you can finish, dear.' },
      { thai: '___จำได้ ร้านนี้ไม่เคยขึ้นราคาเลย', english: '[As far as] I remember, this shop has never raised its prices.' },
      { thai: '___ตรวจสอบในเบื้องต้น ยังไม่พบความผิดปกติใดๆ', english: '[As far as] we have been able to check at this stage, no irregularities have been found.' },
    ],
  },
  {
    word: { id: 'conj-as-if', thai: 'ราวกับว่า', romanization: 'raaw kap waa', pronunciation: 'raaw kàp wâa', english: 'as if / as though' },
    group: 'as-if',
    sentences: [
      { thai: 'เขากินข้าว___ไม่ได้กินมาสามวัน', english: "He eats [as if] he hasn't eaten in three days." },
      { thai: 'ห้องนี้ร้อน___อยู่ในเตาอบ', english: "This room is hot, [as if] we're in an oven." },
      { thai: 'เขาวิ่ง___มีเสือมา', english: 'He runs [as if] a tiger were coming.' },
      { thai: 'ยายคุยกับแมว___แมวฟังภาษาไทยรู้เรื่อง', english: 'Grandma talks to the cat [as if] it understood Thai.' },
      { thai: 'เธอเดินผ่านฉันไป___เราไม่เคยรู้จักกันมาก่อน', english: 'She walked right past me [as if] we had never met before.' },
      { thai: 'ผู้เขียนบรรยายเหตุการณ์ได้ละเอียด___อยู่ในที่เกิดเหตุด้วยตัวเอง', english: 'The author describes the events in detail, [as if] they had been at the scene in person.' },
    ],
  },

  // Joining & choosing
  {
    word: { id: 'conj-and', thai: 'และ', romanization: 'lɛ', pronunciation: 'lɛ́', english: 'and' },
    group: 'and',
    sentences: [
      { thai: 'ฉันชอบไก่___หมู', english: 'I like chicken [and] pork.' },
      { thai: 'ห้องนี้ใหญ่___สะอาด', english: 'This room is big [and] clean.' },
      { thai: 'เขาเปิดประตู___เดินเข้ามา', english: 'He opened the door [and] walked in.' },
      { thai: 'ขอข้าวผัดกุ้งหนึ่งจาน___น้ำเปล่าสองขวดค่ะ', english: 'One shrimp fried rice [and] two bottles of water, please.' },
      { thai: 'หมอคนนี้ทั้งเก่ง___ใจดี คนไข้เลยรักมาก', english: 'This doctor is both skilled [and] kind, so the patients love her.' },
      { thai: 'ปีหน้าบริษัทจะขึ้นเงินเดือน___เพิ่มวันหยุดให้พนักงานทุกคน', english: 'Next year the company will raise salaries [and] add more days off for all employees.' },
    ],
  },
  {
    word: { id: 'conj-or', thai: 'หรือ', romanization: 'rɯɯ', pronunciation: 'rɯ̌ɯ', english: 'or' },
    group: 'or',
    sentences: [
      { thai: 'คุณจะดื่มชา___กาแฟ', english: 'Would you like tea [or] coffee?' },
      { thai: 'เราจะไปวันเสาร์___วันอาทิตย์', english: 'Shall we go on Saturday [or] Sunday?' },
      { thai: 'จ่ายเงินสด___บัตรเครดิตก็ได้', english: 'You can pay by cash [or] credit card.' },
      { thai: 'จะทานที่นี่___รับกลับบ้านคะ', english: 'Will you be eating here [or] taking it home?' },
      { thai: 'ลูกค้ามารับของเอง___จะให้เราส่งไปที่บ้านก็ได้ค่ะ', english: 'You can pick up the item yourself, [or] we can deliver it to your home.' },
      { thai: 'กรุณาแสดงบัตรประชาชน___หนังสือเดินทางอย่างใดอย่างหนึ่ง', english: 'Please show either an ID card [or] a passport.' },
    ],
  },
  {
    word: { id: 'conj-moreover', thai: 'นอกจากนี้', romanization: 'nɔɔk caak nii', pronunciation: 'nɔ̂ɔk càak níi', english: 'besides / moreover' },
    group: 'moreover',
    sentences: [
      { thai: 'โรงแรมนี้ใกล้ทะเล ___ยังถูกด้วย', english: 'This hotel is near the sea. [Besides that], it is cheap too.' },
      { thai: 'บ้านนี้ใหญ่ ___ยังมีสวนด้วย', english: 'This house is big. [On top of that], it has a garden.' },
      { thai: 'เขาพูดภาษาอังกฤษได้ ___ยังพูดภาษาไทยได้ด้วย', english: 'He speaks English. [Moreover], he can speak Thai too.' },
      { thai: 'ห้องนี้กว้างและมีระเบียง ___ยังอยู่ใกล้สถานีรถไฟฟ้าด้วย', english: 'This room is spacious and has a balcony. [Besides that], it is close to the skytrain station.', alsoOk: ['conj-and'] },
      { thai: 'การเดินทุกวันช่วยให้หลับสบาย ___ยังช่วยลดความเครียดได้ด้วย', english: 'Walking every day helps you sleep well. [On top of that], it helps reduce stress.', alsoOk: ['conj-and'] },
      { thai: 'ผู้สมัครต้องพูดภาษาอังกฤษได้ดี ___ต้องมีประสบการณ์อย่างน้อยสองปี', english: 'Applicants must speak English well. [In addition], they must have at least two years of experience.', alsoOk: ['conj-and'] },
    ],
  },
  {
    word: { id: 'conj-no-matter', thai: 'ไม่ว่า', romanization: 'mai waa', pronunciation: 'mâi wâa', english: 'no matter / whether' },
    group: 'no-matter',
    sentences: [
      { thai: '___ฝนจะตกหรือไม่ เราก็จะไป', english: "[No matter] whether it rains or not, we're going." },
      { thai: '___คุณไปที่ไหน โทรหาแม่นะ', english: '[No matter] where you go, call Mom.' },
      { thai: '___ราคาเท่าไหร่ ฉันก็จะซื้อ', english: "[No matter] how much it costs, I'll buy it." },
      { thai: '___จะถามกี่ครั้ง แม่ก็ตอบเหมือนเดิม', english: '[No matter] how many times I ask, Mom gives the same answer.' },
      { thai: 'เขาไม่เคยโกรธเลย ___ใครจะพูดอะไร', english: 'He never gets angry, [no matter] what anyone says.' },
      { thai: 'ทุกคนต้องทำตามกฎเดียวกัน ___จะอยู่ในตำแหน่งใดก็ตาม', english: 'Everyone must follow the same rules, [no matter] what position they hold.' },
    ],
  },
];

export const CONJUNCTIONS_CATEGORY_ID = 'conjunctions';

export const CONJUNCTION_WORDS: Word[] = ENTRIES.map((e) => ({ ...e.word, categoryId: CONJUNCTIONS_CATEGORY_ID }));

export const CONNECTOR_INFO: Record<string, { group: ConnectorGroup; sentences: ClozeSentence[] }> = Object.fromEntries(
  ENTRIES.map((e) => [e.word.id, { group: e.group, sentences: e.sentences }])
);

/** Fills a sentence's blank with the answer. */
export function fillBlank(sentence: ClozeSentence, word: Pick<Word, 'thai'>): string {
  return sentence.thai.replace('___', word.thai);
}
