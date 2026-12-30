// What the Classifiers quiz asks, and what it takes as right. Which noun goes with which classifier is in classifiers.ts;
// many nouns take more than one, and those are listed here so a right answer is never marked wrong or offered as a wrong one.

/** Met first: the ones heard every day. */
export const FIRST_CLASSIFIERS = ['ตัว', 'คน', 'อัน', 'ใบ', 'ลูก', 'คัน', 'แก้ว', 'ขวด', 'จาน', 'ชิ้น', 'เครื่อง', 'เล่ม'];

/** Then these, in this order. Left out are the ones that only repeat the noun: ทางเข้า สอง ทาง. */
export const LATER_CLASSIFIERS = [
  ...['ชาม', 'คู่', 'หลัง', 'แห่ง', 'ห้อง', 'ฟอง', 'เส้น', 'แผ่น', 'ต้น', 'ดอก', 'ข้าง', 'เม็ด', 'ก้อน', 'ลำ', 'ขบวน', 'สาย'],
  ...['ผืน', 'ดวง', 'ชุด', 'เรื่อง', 'ข้อ', 'ฉบับ', 'วง', 'บาน', 'รูป', 'ซี่', 'ไม้', 'หัว', 'ด้าม', 'มวน', 'องค์'],
];

/** The ones each is easily mixed up with, the likeliest first: its wrong choices come from here. */
export const MIXED_UP: Record<string, string[]> = {
  ตัว: ['คน', 'อัน', 'ผืน', 'ชุด', 'ลูก', 'คู่'],
  คน: ['ตัว', 'รูป', 'องค์', 'คู่', 'อัน'],
  อัน: ['เล่ม', 'ใบ', 'แผ่น', 'คัน', 'ลูก', 'เส้น'],
  ใบ: ['แผ่น', 'ลูก', 'ผืน', 'เล่ม', 'คัน', 'หลัง'],
  ลูก: ['ใบ', 'ก้อน', 'เม็ด', 'ฟอง', 'ดวง', 'หัว'],
  คัน: ['ลำ', 'เครื่อง', 'ขบวน', 'ใบ', 'เล่ม', 'สาย'],
  แก้ว: ['ขวด', 'จาน', 'ชาม', 'ใบ'],
  ขวด: ['แก้ว', 'จาน', 'ชาม', 'ใบ'],
  จาน: ['ชาม', 'แก้ว', 'ขวด', 'ใบ'],
  ชาม: ['จาน', 'แก้ว', 'ขวด', 'ใบ'],
  ชิ้น: ['ใบ', 'แผ่น', 'ลูก', 'เล่ม', 'เม็ด'],
  เครื่อง: ['คัน', 'ใบ', 'เล่ม', 'หลัง', 'ลำ', 'แผ่น'],
  เล่ม: ['แผ่น', 'ใบ', 'ฉบับ', 'คัน', 'เรื่อง'],
  คู่: ['ตัว', 'ผืน', 'ชุด', 'ใบ', 'คัน'],
  หลัง: ['ห้อง', 'ตัว', 'เครื่อง', 'คัน', 'ผืน'],
  แห่ง: ['หลัง', 'ห้อง', 'สาย', 'ข้อ', 'เรื่อง'],
  ห้อง: ['หลัง', 'แห่ง', 'บาน', 'ใบ'],
  ฟอง: ['เม็ด', 'ตัว', 'ก้อน', 'ดวง'],
  เส้น: ['สาย', 'ผืน', 'แผ่น', 'วง', 'ต้น'],
  แผ่น: ['ผืน', 'เล่ม', 'ใบ', 'เส้น', 'บาน'],
  ต้น: ['ดอก', 'ลูก', 'เส้น', 'ใบ', 'หัว'],
  ดอก: ['ต้น', 'ใบ', 'ดวง', 'เม็ด', 'ลูก'],
  ข้าง: ['ตัว', 'เส้น', 'ลูก', 'ซี่', 'อัน'],
  เม็ด: ['ก้อน', 'ลูก', 'ฟอง', 'แผ่น', 'หัว'],
  ก้อน: ['ลูก', 'เม็ด', 'แผ่น', 'ใบ', 'ฟอง'],
  ลำ: ['คัน', 'ขบวน', 'ตัว', 'หลัง'],
  ขบวน: ['คัน', 'ลำ', 'เครื่อง', 'ตัว'],
  สาย: ['คัน', 'แห่ง', 'ขบวน', 'แผ่น', 'ลำ'],
  ผืน: ['แผ่น', 'ตัว', 'เส้น', 'ใบ', 'ชุด'],
  ดวง: ['ลูก', 'ดอก', 'ก้อน', 'ฟอง', 'วง'],
  ชุด: ['คู่', 'ผืน', 'ใบ', 'เส้น'],
  เรื่อง: ['ข้อ', 'เล่ม', 'แห่ง', 'แผ่น'],
  ข้อ: ['ใบ', 'คน', 'แห่ง', 'เล่ม', 'แผ่น'],
  ฉบับ: ['เล่ม', 'เรื่อง', 'ผืน', 'เส้น'],
  วง: ['เส้น', 'ดวง', 'ลูก', 'คู่'],
  บาน: ['แผ่น', 'หลัง', 'ผืน', 'ห้อง'],
  รูป: ['คน', 'ตัว', 'ใบ', 'หลัง'],
  ซี่: ['เม็ด', 'ข้าง', 'ก้อน', 'ลูก'],
  ไม้: ['จาน', 'ลูก', 'ต้น', 'ตัว'],
  หัว: ['ต้น', 'เม็ด', 'ฟอง', 'ดอก'],
  ด้าม: ['เล่ม', 'เส้น', 'คัน', 'แผ่น'],
  มวน: ['เม็ด', 'เล่ม', 'ดอก', 'เส้น'],
  องค์: ['คน', 'ตัว', 'หลัง', 'แห่ง'],
};

/** Said for all that a classifier counts, beside itself. */
const ALSO_FOR: Record<string, string[]> = {
  คน: ['ท่าน'],
  แก้ว: ['ถ้วย'],
  ชาม: ['ถ้วย'],
  เครื่อง: ['ตัว'],
  แห่ง: ['ที่'],
  ชุด: ['ตัว'],
  รูป: ['องค์'],
};

const also = (classifiers: string, ids: string) => ids.split(' ').map((id) => [id, classifiers.split(' ')] as const);

/** Said for one noun, which can be in more than one line. */
const ALSO_FOR_NOUN: Record<string, string[]> = {};
for (const [id, classifiers] of [
  // The question is only the noun and a number, so any container it comes in is right.
  ...also('แก้ว ขวด', 'food-coffee food-tea food-water food-juice food-milk food-beer food-liquor food-plain-water food-soft-drink food-beverage food-smoothie food-soy-milk'),
  ...also('กระป๋อง', 'food-coffee food-tea food-juice food-beer food-soft-drink food-beverage'),
  ...also('กล่อง ถุง', 'food-milk food-soy-milk food-juice'),
  ...also('จาน ชาม ถ้วย ที่ ถุง กล่อง', 'food-fried-rice food-papaya-salad food-pork-basil food-noodles food-pad-thai food-omelette food-steamed-rice food-larb food-spicy-salad food-tom-yum food-curry food-egg-noodles food-rice-porridge'),
  ...also('หลอด', 'health-sunscreen health-eye-drops'),
  ...also('ข้าง', 'clothing-shoes clothing-socks clothing-gloves clothing-sandals clothing-boots clothing-sneakers clothing-high-heels clothing-earrings clothing-stockings household-chopsticks'),
  ...also('ชุด', 'household-chopsticks'),
  ...also('ผล', 'food-fruit food-mango food-banana food-lime food-coconut food-pineapple food-watermelon food-orange-fruit food-durian food-tomato food-cucumber food-papaya'),
  ...also('ประการ อย่าง', 'school-problem school-issue school-reason school-advantage school-disadvantage school-condition school-fact work-mistake work-qualifications'),
  ...also('เรื่อง', 'school-problem school-issue school-agreement school-proposal school-fact work-mistake'),
  ...also('ใบ ชุด แผ่น', 'school-test-paper work-document work-contract work-resume house-lease office-marriage-registration work-document-copy'),
  ...also('เล่ม', 'tech-newspaper'),
  ...also('เส้น', 'places-road transport-highway transport-expressway'),
  ...also('เชือก', 'animal-elephant'),
  ...also('ตน', 'school-ghost'),
  ...also('ชุด', 'household-sofa'),
  ...also('เครื่อง', 'house-elevator place-escalator tech-cctv'),

  ...also('ใบ ลูก', 'food-egg'),
  ...also('อัน', 'food-snack shopping-gift'),
  ...also('ลูก', 'household-pillow household-pot household-bucket food-can'),
  ...also('แผ่น', 'clothing-mask'),
  ...also('ใบ', 'food-fried-egg household-rice-cooker household-cutting-board clothing-mask household-cabinet school-paper school-map'),
  ...also('ลูก', 'tech-battery house-dry-battery household-kettle'),
  ...also('แผ่น', 'health-prescription shopping-banknote shopping-receipt shopping-bill tech-picture transport-ticket transport-plane-ticket shop-label shop-tax-invoice shop-slip office-queue-ticket work-form money-invoice shop-small-notes shop-banknote-spoken'),
  ...also('ฉบับ แผ่น', 'office-work-permit office-medical-certificate office-birth-certificate work-permit transport-drivers-license'),
  ...also('รูป ภาพ แผ่น', 'tech-picture office-passport-photo'),
  ...also('ตัว ด้าม', 'house-screwdriver'),
  ...also('ด้าม', 'household-toothbrush house-broom school-scissors household-knife'),
  ...also('ตัว', 'tech-keyboard tech-plug house-extension-cord house-tap household-light-switch clothing-glasses clothing-brooch household-hanger house-shower-head'),
  ...also('ตัว เครื่อง', 'house-remote house-iron tech-power-bank health-thermometer'),
  ...also('ตัว คู่ ข้าง', 'tech-headphones'),
  ...also('เส้น', 'food-straw'),
  ...also('ตู้ หลัง', 'household-fridge'),
  ...also('ตู้', 'shopping-atm household-cabinet household-wardrobe'),
  ...also('ข้าง ดอก', 'tech-speaker'),
  ...also('เตา', 'household-oven'),
  ...also('หวี', 'food-banana'),
  ...also('ดวง ข้าง', 'body-eyeball'),
  ...also('ดวง', 'body-eye'),
  ...also('ใบ', 'body-ear'),
  ...also('เตียง ตัว', 'household-bed'),
  ...also('ผืน ใบ', 'house-mattress'),
  ...also('แห่ง', 'place-church'),
  ...also('ท่อน', 'body-bone'),
  ...also('ตัว', 'house-furniture'),
  ...also('กล่อง ใบ', 'shop-parcel'),
  ...also('โคม ตัว อัน', 'household-lamp'),
  ...also('หลอด ลูก', 'house-light-bulb'),
  ...also('ทาง', 'transport-shortcut'),
  ...also('วง ล้อ', 'transport-tire'),
  ...also('สาย', 'tech-charger transport-train transport-skytrain transport-subway'),
  ...also('เมล็ด', 'weather-seed'),
  ...also('กำ', 'food-cilantro food-morning-glory food-lemongrass'),
  ...also('ช่อ', 'weather-flower weather-rose'),
  ...also('ฉบับ', 'school-map transport-passport tech-newspaper work-house-registration'),
  ...also('แปลง', 'house-land'),
  ...also('ข่าว', 'tech-news'),
  ...also('แท่ง', 'school-pen'),
  ...also('มาตรา ข้อ', 'work-law'),
  ...also('ข้อ', 'school-test-paper'),
]) {
  ALSO_FOR_NOUN[id] = [...(ALSO_FOR_NOUN[id] ?? []), ...classifiers];
}

/** Not asked: hard to count, or counted another way more often. */
const NOT_ASKED = new Set(
  [
    'weather-monsoon transport-vehicle-formal food-ginger food-tofu food-bread shop-genuine shop-fake tech-advertisement',
    'work-policy work-right-entitlement work-achievement work-evidence hotel-vacancy school-pencil house-water-heater',
    'nature-wildlife animals-animal sign-outsider emergency-other-party work-the-people transport-route food-butter',
    'work-constitution weather-lake place-court health-repellent food-straw',
  ].flatMap((ids) => ids.split(' '))
);

/** Counted with their own name just as often: ถุง สอง ถุง. For places it's the first part: ร้านอาหาร สอง ร้าน. */
const COUNTS_ITSELF = new Set(
  'shopping-bag shopping-plastic-bag food-box food-can household-bucket household-trash-can shop-basket house-building house-building-formal place-spirit-house place-church'.split(' ')
);

/** Small things, which people often count with อัน or ชิ้น when they don't stop to think. */
const SMALL_THINGS = new Set('อัน ใบ ลูก ชิ้น เล่ม คู่ ฟอง เส้น แผ่น ดอก เม็ด ก้อน ผืน ชุด วง ด้าม บาน ดวง มวน ไม้ หัว ฉบับ องค์ เครื่อง'.split(' '));
const SMALL_KHAN = new Set(['clothing-umbrella', 'household-spoon', 'household-fork']);
const SMALL_TUA = /^(clothing|household|tech|house|transport-life|school-alphabet|work-desk)/;

export interface Counted {
  id: string;
  thai: string;
}

export function isAsked(noun: Counted): boolean {
  return !NOT_ASKED.has(noun.id);
}

/** The other classifiers a Thai speaker would use for this noun, the usual one left out. */
export function alsoCounts(noun: Counted, classifier: string): string[] {
  const own = [...(ALSO_FOR_NOUN[noun.id] ?? []), ...(ALSO_FOR[classifier] ?? [])];
  return [...new Set(own)].filter((c) => c !== classifier);
}

/** Whether this is the noun's own name, or the start of a place's, used to count it. */
export function countsItself(noun: Counted, classifier: string, answer: string): boolean {
  if (COUNTS_ITSELF.has(noun.id)) return answer === noun.thai;
  return classifier === 'แห่ง' && answer.length >= 3 && noun.thai.startsWith(answer);
}

/** Whether อัน or ชิ้น is heard for the noun, though it isn't the one to learn. */
export function isCasual(noun: Counted, classifier: string, answer: string): boolean {
  if (answer !== 'อัน' && answer !== 'ชิ้น') return false;
  if (answer === classifier) return false;
  return SMALL_THINGS.has(classifier) || SMALL_KHAN.has(noun.id) || (classifier === 'ตัว' && SMALL_TUA.test(noun.id));
}

/** What the number counts, where the noun alone doesn't say: a drink comes by the glass or by the bottle. Shown once it's answered. */
export const COUNTED_BY: Record<string, string> = {
  แก้ว: 'by the glass',
  ขวด: 'by the bottle',
  จาน: 'by the plate',
  ชาม: 'by the bowl',
  คู่: 'by the pair',
};

/** Every noun named above, for checking that they exist. */
export const NOUN_IDS = [...Object.keys(ALSO_FOR_NOUN), ...NOT_ASKED, ...COUNTS_ITSELF, ...SMALL_KHAN];
