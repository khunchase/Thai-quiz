// What the other lists say about the words of added-words.ts, each wired into the list it belongs to.

const ids = (list: string) => list.trim().split(/\s+/);

/** Heard or needed nearly every day (word-tiers.ts). The rest are common ones. */
export const ADDED_EVERYDAY_WORDS = ids(`
  health-ache health-sunscreen health-food-allergy health-repellent health-plaster health-health health-checkup
  health-before-meals health-after-meals health-food-poisoning health-bleed health-stiff health-disease
  health-stuffy-nose health-diagnose health-lose-weight transport-entrance transport-van transport-lost
  transport-one-way transport-platform transport-change-bus transport-connect-flight transport-miss-flight
  transport-miss-bus transport-board-plane transport-tour-bus transport-abroad transport-carsick transport-shortcut
  transport-expressway transport-lane transport-overtake transport-brake transport-tire transport-flat-tire
  transport-refuel transport-breakdown transport-crash-into transport-speed transport-checkpoint transport-reverse
  transport-on-the-way transport-stop-by transport-vehicle-formal transport-customs food-plain-water food-pad-thai
  food-orange-fruit food-curry food-seafood food-durian food-fried-egg food-omelette food-dessert food-beverage
  food-steamed-rice food-box food-wrap-takeaway food-side-dish food-dipping-sauce food-grilled-pork food-cilantro
  food-bean food-coconut-milk food-cook-rice food-mix food-burnt food-raw food-crispy food-bland food-spoiled-food
  food-expired food-meatless food-street-stall food-food-court food-split-bill food-tip food-drunk food-soft-drink
  food-straw food-can food-meal food-consume house-aircon house-wash house-lock house-elevator house-building
  house-tap house-blocked house-leak house-power-cut house-light-bulb house-repairman house-remote house-dry-battery
  house-furniture house-mattress house-bedsheet house-broom house-detergent house-hang-laundry house-iron-clothes
  house-owner-house house-water-bill house-electric-bill house-dormitory house-for-rent house-ground-floor house-guard
  house-keycard house-next-door house-torn house-fall-apart house-shatter house-labour-cost shop-haggle shop-refund
  shop-genuine shop-fake shop-second-hand shop-brand shop-model shop-basket shop-cart shop-queue-up shop-just-looking
  shop-kilo shop-order-things shop-get-cheated shop-ring-up shop-banknote-spoken shop-open-account shop-account-number
  shop-balance shop-fee shop-withdraw-atm shop-swipe-card shop-scan-pay shop-slip shop-credit-formal shop-parcel
  shop-envelope shop-wrap tech-mobile tech-phone-number tech-top-up tech-battery-dead tech-monthly tech-call-back
  tech-mute tech-power-bank office-address office-surname office-photocopy office-birth-date office-extend-visa
  office-district office-bangkok-district office-queue-ticket office-authorize office-certified-copy office-urgent
  office-renew weather-hot-season weather-rainy-season-spoken weather-cool-season weather-view weather-muggy
  weather-forecast weather-degree weather-strong-sun weather-seaside weather-monsoon weather-climate animal-dog-formal
  animal-insect hotel-check-in hotel-vacancy hotel-accommodation hotel-stay-overnight hotel-leave-bags
  hotel-wake-someone hotel-guest hotel-facilities place-national-park place-public-park place-fresh-market
  place-flea-market place-laundry-shop place-provinces place-escalator place-entrance-fee sign-no-entry sign-sign
  sign-no-parking sign-no-smoking sign-please-formal sign-toilet-sign sign-slippery sign-violate emergency-lose-thing
  emergency-police-report emergency-flee emergency-fire-exit emergency-tourist-police emergency-damaged
  emergency-evacuate emergency-fatality emergency-ask-help hobby-cycle hobby-hike hobby-dive hobby-compete hobby-cheer
  hobby-rehearse sport-sport sport-football sport-muay-thai sport-gym sport-hobby sport-concert sport-tour
  place-ancient-site place-real-estate health-fall-over food-smell food-smell-good food-smell-bad house-cigarette
  clothing-get-dressed body-get-haircut verb-fall-asleep shop-give-back shop-gold place-isan sport-singer
  sport-celebrity sport-party emotion-impatient emotion-mean emotion-kreng-jai emotion-misunderstand emotion-intend
  emotion-trust emotion-change-mind emotion-at-ease emotion-helpful emotion-neat emotion-overthink
  emotion-moral-support emotion-hope emotion-strange emotion-scary emotion-habit adj-good-at adj-suit adj-worth-it
  adj-clear adj-normal adj-ordinary adj-special adj-personal adj-sacred func-at-all func-just-only func-softener-na
  func-softener-noi func-really-roe func-what-about func-urging-si func-immediately func-tend-to func-rather
  func-not-very func-gradually func-at-least func-especially func-just-in-case func-just-right func-finally
  func-actually func-continually func-about-concerning func-for-example func-mostly func-dont func-in-progress
  func-several func-in-a-moment time-every-day time-last-night time-all-the-time time-used-to-before time-these-days
  time-right-now verb-ask-for verb-think-that verb-chat-talk verb-find-after-looking verb-recognize verb-couldnt-catch
  verb-in-time verb-cant-sleep verb-keep verb-increase verb-reduce verb-quit verb-forbid verb-be-careful
  verb-treat-illness verb-manage verb-carry-out verb-know-polite verb-specify verb-state-say verb-happen verb-consult
  verb-recommend verb-settle-deal verb-mean-that verb-refer-to verb-consider verb-ask-permission verb-disturb
  verb-contact verb-arrange-meet verb-treat-meal phrase-no-problem phrase-keep-fighting phrase-calm-down
  phrase-how-is-it-going phrase-forget-it phrase-up-to-you phrase-anything-fine family-close-friends family-adult
  family-take-care family-concerned family-grateful family-wedding school-matter school-problem school-opinion
  school-reason school-method school-detail school-factor school-process school-pronounce school-expert
  work-opportunity work-obstacle work-postpone work-cancel work-tied-up work-efficiency work-form work-benefits
  work-qualifications work-business work-negotiate work-industry work-service work-officer work-minister work-policy
  work-democracy work-legal-case work-crime work-freedom work-id-card work-government-service tech-news tech-tendency
  tech-ai tech-online tech-answer-call money-assets number-rate nature-resources adj-necessary adj-same-as-before
  func-should-be time-at-first verb-cause-to verb-talk-about school-usefulness verb-put-down verb-come-to-end
  verb-look-toward verb-take-break verb-be-left-over verb-stick-to verb-promote adj-complete adj-strong-force
  adj-tough time-first-time tech-newspaper school-truth work-research work-population
`);

/** Classifier → the words it counts (classifiers.ts). */
export const ADDED_WORD_CLASSIFIERS: Record<string, string[]> = {
  ขวด: ['health-sunscreen', 'health-repellent', 'health-eye-drops', 'food-plain-water', 'food-soft-drink'],
  แผ่น: ['health-plaster'],
  ทาง: ['transport-entrance'],
  คัน: ['transport-van', 'transport-tour-bus', 'transport-vehicle-formal', 'shop-cart'],
  ตัว: ['transport-life-jacket', 'house-elevator', 'animal-dog-formal', 'animal-insect', 'place-escalator'],
  เส้น: ['transport-shortcut', 'transport-tire'],
  สาย: ['transport-expressway'],
  แห่ง: [
    'transport-checkpoint', 'food-street-stall', 'food-food-court', 'house-dormitory', 'hotel-accommodation',
    'place-national-park', 'place-public-park', 'place-fresh-market', 'place-flea-market', 'place-laundry-shop',
    'sport-gym', 'place-ancient-site',
  ],
  จาน: ['food-pad-thai', 'food-omelette', 'food-steamed-rice', 'food-larb', 'food-spicy-salad'],
  ลูก: ['food-orange-fruit', 'food-durian', 'food-tomato', 'food-cucumber', 'weather-monsoon'],
  ชาม: ['food-tom-yum', 'food-curry', 'food-egg-noodles'],
  ฟอง: ['food-fried-egg'],
  แก้ว: ['food-beverage', 'food-smoothie'],
  ใบ: [
    'food-box', 'food-can', 'house-keycard', 'shop-basket', 'shop-banknote-spoken', 'shop-slip',
    'office-queue-ticket', 'work-form', 'work-id-card',
  ],
  ไม้: ['food-grilled-pork'],
  ต้น: ['food-cilantro', 'food-morning-glory'],
  ดอก: ['food-mushroom'],
  เม็ด: ['food-bean'],
  อัน: ['food-straw', 'house-tap', 'house-remote', 'house-broom', 'tech-power-bank'],
  เครื่อง: ['house-aircon', 'house-water-heater', 'tech-mobile'],
  หลัง: ['house-building', 'house-mattress'],
  ดวง: ['house-light-bulb'],
  คน: [
    'house-repairman', 'house-owner-house', 'house-guard', 'hotel-receptionist', 'hotel-guest',
    'emergency-tourist-police', 'emergency-fatality', 'sport-singer', 'sport-celebrity', 'family-adult',
    'family-teenager', 'work-officer', 'work-minister',
  ],
  ก้อน: ['house-dry-battery'],
  ชิ้น: ['house-furniture', 'shop-genuine', 'shop-fake', 'shop-parcel', 'house-tool', 'tech-advertisement'],
  ผืน: ['house-bedsheet'],
  ห้อง: ['hotel-vacancy'],
  มวน: ['house-cigarette'],
  งาน: ['sport-party'],
  ข้อ: [
    'school-problem', 'school-reason', 'school-advantage', 'school-disadvantage', 'work-qualifications',
    'work-policy',
  ],
  คำ: ['school-vocabulary'],
  เรื่อง: ['tech-news'],
  ฉบับ: ['tech-newspaper'],
};

/** Parts of speech of the words and their parts, in the style of POS_GROUPS (word-pos.ts). */
export const ADDED_POS_GROUPS: Record<string, string> = {
  'n.': 'ครีมกันแดด ยากันยุง พลาสเตอร์ ยาหยอดตา อาหารเป็นพิษ โรค ทางเข้า รถตู้ ไปกลับ มิเตอร์ เที่ยวเดียว ขาเข้า ขาออก ชานชาลา ประตูขึ้นเครื่อง รถทัวร์ ต่างประเทศ เสื้อชูชีพ ทางลัด ทางด่วน เบรก ยางแบน ความเร็ว ด่านตรวจ ยานพาหนะ ศุลกากร น้ำเปล่า ผัดไทย ต้มยำ แกง อาหารทะเล ทุเรียน มะเขือเทศ ไข่ดาว ไข่เจียว ของหวาน เครื่องดื่ม น้ำปั่น ข้าวสวย บะหมี่ กับข้าว เส้นใหญ่ เส้นเล็ก ลาบ ยำ น้ำจิ้ม หมูปิ้ง ผักชี เห็ด ผักบุ้ง แตงกวา ถั่ว กะทิ ร้านข้างทาง ศูนย์อาหาร ทิป น้ำอัดลม หลอด กระป๋อง แอร์ ลิฟต์ ตึก ก๊อกน้ำ หลอดไฟ รีโมท เฟอร์นิเจอร์ ที่นอน ผ้าปูที่นอน เครื่องทำน้ำอุ่น ไม้กวาด ผงซักฟอก เจ้าของบ้าน ค่าน้ำ ค่าไฟ หอพัก ชั้นล่าง ยาม คีย์การ์ด ข้างบ้าน ค่าแรง ของแท้ ของปลอม ยี่ห้อ รุ่น ตะกร้า รถเข็น กิโล เก็บเงินปลายทาง แบงก์ เลขบัญชี ยอดเงิน ค่าธรรมเนียม สลิป สินเชื่อ พัสดุ เบอร์โทร แบตสำรอง ที่อยู่ นามสกุล วันเดือนปีเกิด อำเภอ เขต บัตรคิว สำเนาถูกต้อง หน้าร้อน หน้าฝน หน้าหนาว วิว พยากรณ์อากาศ องศา แดดแรง ริมทะเล มรสุม ภูมิอากาศ สุนัข แมลง ห้องว่าง ที่พัก พนักงานต้อนรับ สิ่งอำนวยความสะดวก อุทยานแห่งชาติ สวนสาธารณะ ตลาดสด ตลาดนัด ร้านซักรีด บันไดเลื่อน ค่าเข้า สุขา ของหาย ทางหนีไฟ ตำรวจท่องเที่ยว ผู้เสียชีวิต มวยไทย งานอดิเรก คอนเสิร์ต ทัวร์ โบราณสถาน อสังหาริมทรัพย์ บุหรี่ เครื่องมือ ปลายทาง เมืองหลวง อีสาน นักร้อง ดารา งานเลี้ยง กำลังใจ นิสัย ปัจจุบัน เที่ยง เทศกาล ผู้ใหญ่ วัยรุ่น งานแต่งงาน ปัญหา ความคิดเห็น ข้อดี ข้อเสีย วิธี รายละเอียด ปัจจัย กระบวนการ คำศัพท์ ศาสนา โอกาส อุปสรรค หน้าที่ ประสิทธิภาพ แบบฟอร์ม สวัสดิการ คุณสมบัติ อุตสาหกรรม บริการ เจ้าหน้าที่ รัฐมนตรี นโยบาย ประชาธิปไตย คดี อาชญากรรม เสรีภาพ บัตรประชาชน ราชการ แนวโน้ม ปัญญาประดิษฐ์ รายการ โฆษณา ทรัพย์สิน จำนวน อัตรา ทรัพยากร ธรรมชาติ ประโยชน์ ครั้งแรก หนังสือพิมพ์ ความลับ ความจริง ประชากร ครีม วัคซีน ด่าน พาหนะ มะเขือ ชี บุ้ง แตง กวา ศูนย์ ก๊อก ผง หอ ปลาย ยอด ธรรมเนียม เบอร์ แบต ราย สกุล อำนาจ สำเนา ริม สิ่ง อุทยาน ชาติ มวย สถาน น้ำใจ สัตย์ ช่วง บุญ วัย เหตุ กระบวน ธุระ ประสิทธิ แบบ ฟอร์ม สวัสดิ สมบัติ รัฐ มนตรี อาชญา กรรม ประชาชน ปัญญา ทรัพย์ สิน',
  'v.': 'แพ้อาหาร ตรวจสุขภาพ เลือดออก ฉีดวัคซีน คัดจมูก วินิจฉัย ลดน้ำหนัก ลื่นล้ม หลงทาง ต่อรถ ต่อเครื่อง ตกเครื่อง ตกรถ ขึ้นเครื่อง เติมน้ำมัน ชน ถอยรถ เลยป้าย แวะ ห่อกลับบ้าน หุงข้าว ผสม หมดอายุ หารกัน บริโภค ล็อก รั่ว ไฟดับ ตากผ้า รีดผ้า ให้เช่า แตก ต่อราคา คืนเงิน ต่อคิว แซงคิว สั่งของ โดนโกง คิดเงิน เปิดบัญชี กดเงิน รูดบัตร สแกนจ่าย ห่อ เติมเงิน โทรกลับ ปิดเสียง ถ่ายเอกสาร ต่อวีซ่า มอบอำนาจ ต่ออายุ เช็คอิน เช็คเอาท์ ค้างคืน ฝากกระเป๋า ปลุก ฝ่าฝืน แจ้งความ อพยพ ขอความช่วยเหลือ ปั่นจักรยาน เดินป่า ดำน้ำ แข่งขัน เชียร์ หกล้ม หั่น ตัก แขวน แต่งตัว ตัดผม ฉลอง เกรงใจ เข้าใจผิด ไว้ใจ เปลี่ยนใจ อดทน คิดมาก ทนไม่ไหว เคารพ เหมาะกับ มักจะ อย่า คิดว่า คือ รีบ หาเจอ จำได้ ฟังไม่ทัน นอนไม่หลับ ทำหาย แบ่ง เพิ่ม เสียเวลา ห้าม ปล่อย กลายเป็น สังเกต ระวัง แก้ปัญหา สำเร็จ รักษา ขโมย พลาด ดำเนินการ ทราบ ระบุ กล่าว เกิดขึ้น ตาย ไหว้ ปรึกษา แนะนำ ตกลง ขึ้นอยู่กับ ชม หมายความว่า หมายถึง พิจารณา ขออนุญาต รบกวน โกหก ล้อเล่น ติดต่อ เลี้ยงข้าว ทำบุญ ประหยัด ดูแล เป็นห่วง ทะเลาะ เลิกกัน ออกเสียง ยกเลิก ติดธุระ เซ็นชื่อ กรอก เจรจา รับสาย น่าจะ พูดถึง มอง เหลือ แทน หยิบ ส่งเสริม วิจัย หยอด ผูก ลัด เติม ถอย เจียว ปั่น จิ้ม แช่ หาร อัด ดับ ฟอก ตาก เข็น โกง รูด มอบ พยากรณ์ อำนวย สูบ ช่วยเหลือ แข่ง ห่วง',
  'adv.': 'ก่อนอาหาร หลังอาหาร ระหว่างทาง โปรด แค่ ค่อนข้าง ไม่ค่อย ค่อยๆ อย่างน้อย โดยเฉพาะ พอดี ในที่สุด ที่จริง เรื่อยๆ ส่วนใหญ่ เดี๋ยว ทุกวัน ตลอดเวลา เมื่อก่อน เดี๋ยวนี้ ตอนแรก สุด มัก เฉพาะ',
  'adj.': 'ท้องผูก เมื่อย เมารถ แช่แข็ง ดิบ กรอบ จืด บูด มังสวิรัติ เมา ตัน พัง มือสอง รายเดือน ด่วน อบอ้าว ลื่น เสียหาย หอม เหม็น ใจร้อน ใจร้าย สบายใจ จริงใจ ดื้อ เห็นแก่ตัว มีน้ำใจ เรียบร้อย แปลก น่ากลัว เก่ง คุ้ม คล้าย ปกติ สุดยอด ส่วนตัว คล่อง ศักดิ์สิทธิ์ สนิท กตัญญู โสด เชี่ยวชาญ ออนไลน์ จำเป็น เหมือนเดิม ครบ ทันสมัย ลำบาก คัด เดียว ต่าง ชูชีพ แบน เปล่า เทศ ล่าง แท้ สำรอง สาธารณะ อดิเรก โบราณ ร้าย เหมาะ ละเอียด เสรี ราช เดิม แรก ลับ',
  'phr.': 'รถเสีย ดูเฉยๆ แบตหมด ห้ามเข้า ห้ามจอด ห้ามสูบบุหรี่ ไม่มีปัญหา สู้ๆ ใจเย็นๆ เป็นไงบ้าง ช่างมัน แล้วแต่ อะไรก็ได้',
  'part.': 'นะ เหรอ ล่ะ เนอะ หรอก',
  'prep.': 'เกี่ยวกับ โดย ตลอด',
  'conj.': 'เช่น',
  'q.': 'ไง',
};

/** The same for a spelling that POS_GROUPS files under another part of speech, in the style of POS_BY_MEANING. */
export const ADDED_POS_BY_MEANING: Record<string, string> = {
  'ปวด|to ache / sore': 'v.',
  'ส้ม|orange (fruit)': 'n.',
  'ไหม้|burnt': 'adj.',
  'ขาด|torn / to lack': 'adj.',
  'คืน|to give back / return': 'v.',
  'หน่อย|a little (softens a request)': 'part.',
  'เผื่อ|just in case': 'conj.',
  'เมื่อคืน|last night': 'adv.',
  'ทัน|in time (to catch, do)': 'v.',
  'เรื่อง|matter / story': 'n.',
  'แรง|strong (wind, force)': 'adj.',
};

/**
 * Parts of words and sentence blocks that are spelled like one of these words but are another one, as `thai|english`.
 * They open a card with their own meaning: the คืน in คืนนี้ is "night", not "to give back".
 */
export const OTHER_WORDS: ReadonlySet<string> = new Set([
  'คืน|night', 'ห่อ|packet (classifier)', 'กำลัง|strength', 'ช่าง|to let be', 'ส้ม|sour', 'เลย|go past',
]);
