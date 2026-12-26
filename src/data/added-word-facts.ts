// What the other lists say about the words of added-words.ts, each wired into the list it belongs to.

const ids = (list: string) => list.trim().split(/\s+/);

/** Heard or needed nearly every day (word-tiers.ts). The rest are common ones. */
export const ADDED_EVERYDAY_WORDS = ids(`
  health-ache health-sunscreen health-food-allergy health-repellent health-plaster health-health health-checkup
  health-before-meals health-after-meals health-antibiotic health-food-poisoning health-bleed health-stiff
  health-inflamed health-diabetes health-cancer health-disease health-pharmacist health-chronic health-stuffy-nose
  health-side-effect health-diagnose health-first-aid health-lose-weight transport-entrance transport-van
  transport-lost transport-one-way transport-platform transport-change-bus transport-connect-flight
  transport-miss-flight transport-miss-bus transport-board-plane transport-tour-bus transport-abroad transport-carsick
  transport-shortcut transport-expressway transport-lane transport-overtake transport-brake transport-tire
  transport-flat-tire transport-refuel transport-breakdown transport-crash-into transport-drunk-driving
  transport-speed transport-checkpoint transport-reverse transport-public-transport transport-rush-hour
  transport-on-the-way transport-stop-by transport-detour transport-vehicle-formal transport-customs
  transport-immigration food-plain-water food-pad-thai food-orange-fruit food-curry food-seafood food-durian
  food-fried-egg food-omelette food-dessert food-beverage food-steamed-rice food-box food-wrap-takeaway food-side-dish
  food-dipping-sauce food-grilled-pork food-cilantro food-bean food-coconut-milk food-cook-rice food-mix food-burnt
  food-raw food-crispy food-bland food-spoiled-food food-expired food-meatless food-street-stall food-food-court
  food-split-bill food-tip food-drunk food-soft-drink food-straw food-can food-meal food-ingredient food-season-food
  food-strong-taste food-consume house-aircon house-wash house-lock house-elevator house-building house-tap
  house-blocked house-leak house-power-cut house-light-bulb house-repairman house-remote house-dry-battery
  house-spare-part house-furniture house-mattress house-bedsheet house-broom house-detergent house-hang-laundry
  house-iron-clothes house-tenant house-owner-house house-lease house-renew-contract house-security-deposit
  house-water-bill house-electric-bill house-dormitory house-for-rent house-building-formal house-ground-floor
  house-land house-guard house-keycard house-next-door house-report-repair house-torn house-fall-apart house-shatter
  house-labour-cost shop-haggle shop-refund shop-genuine shop-fake shop-second-hand shop-brand shop-model shop-basket
  shop-cart shop-queue-up shop-just-looking shop-kilo shop-order-things shop-label shop-complain-formal
  shop-get-cheated shop-ring-up shop-banknote-spoken shop-open-account shop-account-number shop-balance shop-fee
  shop-exchange-rate shop-withdraw-atm shop-swipe-card shop-scan-pay shop-slip shop-deduct shop-overdue
  shop-credit-formal shop-parcel shop-envelope shop-wrap tech-mobile tech-phone-number tech-top-up tech-battery-dead
  tech-monthly tech-call-back tech-mute tech-power-bank tech-verify-id tech-sign-up tech-cctv office-address
  office-surname office-photocopy office-birth-date office-sex office-extend-visa office-overstay office-work-permit
  office-report-in office-district office-bangkok-district office-submit-docs office-queue-ticket office-opening-hours
  office-public-holiday office-authorize office-certified-copy office-urgent office-renew weather-hot-season
  weather-rainy-season-spoken weather-cool-season weather-view weather-muggy weather-forecast weather-degree
  weather-strong-sun weather-seaside weather-smog weather-natural-disaster weather-monsoon weather-climate
  animal-dog-formal animal-insect hotel-check-in hotel-vacancy hotel-accommodation hotel-stay-overnight
  hotel-leave-bags hotel-wake-someone hotel-guest hotel-confirm-booking hotel-facilities place-national-park
  place-public-park place-fresh-market place-flea-market place-laundry-shop place-provinces place-escalator place-area
  place-city-centre place-countryside place-local place-entrance-fee sign-no-entry sign-sign sign-no-parking
  sign-no-smoking sign-please-formal sign-toilet-sign sign-slippery sign-refrain sign-closed-renovation
  sign-out-of-order sign-info-desk sign-disabled sign-violate emergency-lose-thing emergency-police-report
  emergency-pickpocket emergency-flee emergency-fire-exit emergency-rescue emergency-tourist-police emergency-damaged
  emergency-insurance-claim emergency-assault emergency-evacuate emergency-fatality emergency-ask-help hobby-cycle
  hobby-hike hobby-dive hobby-compete hobby-cheer hobby-rehearse sport-sport sport-football sport-muay-thai sport-gym
  sport-hobby sport-concert sport-tour sport-referee sport-spectator place-ancient-site place-real-estate
  health-fall-over health-illegal-drugs health-doctor-formal food-smell food-smell-good food-smell-bad house-cigarette
  clothing-get-dressed body-get-haircut verb-fall-asleep shop-give-back shop-gold transport-route place-isan
  place-region sport-film-formal sport-singer sport-celebrity sport-party emotion-impatient emotion-mean
  emotion-kreng-jai emotion-misunderstand emotion-intend emotion-trust emotion-change-mind emotion-at-ease
  emotion-helpful emotion-neat emotion-awkward emotion-overthink emotion-moral-support emotion-inspiration
  emotion-pressure emotion-hesitate emotion-hope emotion-care-about emotion-strange emotion-scary emotion-habit
  emotion-mindfulness adj-good-at adj-suit adj-appropriate adj-fair adj-worth-it adj-clear adj-normal adj-ordinary
  adj-special adj-personal adj-independent adj-public adj-sacred func-at-all func-just-only func-softener-na
  func-softener-noi func-really-roe func-what-about func-urging-si func-immediately func-tend-to func-rather
  func-not-very func-gradually func-at-least func-especially func-just-in-case func-just-right func-directly
  func-generally func-finally func-actually func-continually func-about-concerning func-for-example func-mostly
  func-dont func-in-progress func-several func-in-a-moment time-every-day time-last-night time-all-the-time
  time-used-to-before time-these-days time-right-now time-in-advance time-regularly verb-ask-for verb-think-that
  verb-chat-talk verb-find-after-looking verb-recognize verb-couldnt-catch verb-in-time verb-cant-sleep verb-keep
  verb-increase verb-reduce verb-quit verb-forbid verb-be-careful verb-inspect verb-correct-error verb-participate
  verb-avoid verb-prevent verb-treat-illness verb-manage verb-risk verb-carry-out verb-be-successful verb-transform
  verb-know-polite verb-be-involved verb-specify verb-state-say verb-happen verb-consult verb-recommend verb-propose
  verb-settle-deal verb-refuse verb-compare verb-mean-that verb-refer-to verb-summarize verb-consider
  verb-ask-permission verb-disturb verb-contact verb-arrange-meet verb-treat-meal phrase-no-problem
  phrase-keep-fighting phrase-calm-down phrase-how-is-it-going phrase-forget-it phrase-up-to-you phrase-anything-fine
  family-close-friends family-adult family-elderly-person family-relationship family-funeral family-take-care
  family-concerned family-responsible family-grateful family-wedding family-pregnant school-matter school-problem
  school-opinion school-issue school-reason school-method school-cause school-impact school-situation school-condition
  school-detail school-ability school-go-over school-type school-characteristic school-goal school-memory
  school-factor school-standard school-step school-process school-education school-pronounce school-accent
  school-expert school-content school-culture school-tradition school-belief school-buddha-image place-community
  work-large-project work-opportunity work-mistake work-obstacle work-postpone work-cancel work-present work-topic
  work-tied-up work-department work-coordinate work-achievement work-efficiency work-form work-approve work-benefits
  work-qualifications work-business work-negotiate work-industry work-produce work-service work-officer
  work-organization work-society work-the-people work-government work-minister work-politics work-elect work-policy
  work-democracy work-law work-illegal work-legal-case work-evidence work-fine-penalty work-adjust work-crime
  work-corrupt work-right-entitlement work-freedom work-develop work-peace work-id-card work-permit
  work-government-service work-event tech-news tech-media tech-announce tech-tendency tech-ai tech-install
  tech-settings tech-online tech-scammer tech-keep-up-with tech-innovation tech-register tech-answer-call money-invest
  money-profit money-economy money-tax money-income money-assets money-production-cost money-guarantee number-rate
  nature-environment nature-energy nature-conserve nature-resources adj-necessary adj-same-as-before func-should-be
  time-at-first verb-cause-to verb-talk-about verb-make-excuses verb-live-life school-usefulness verb-put-down
  verb-come-to-end verb-look-toward verb-take-break verb-be-left-over verb-stick-to verb-verify verb-improve
  verb-promote adj-complete adj-strong-force adj-tough time-first-time tech-newspaper school-truth work-interests
  work-research work-enquire work-ministry work-exempt work-activity work-population
`);

/** Worth knowing, but not often needed (word-tiers.ts). */
export const ADDED_LESS_COMMON_WORDS = ids(`
  health-cast health-gums health-quarantine health-supplement transport-drop-pin food-lemongrass house-termite
  house-common-fee house-demolish office-consul weather-mangrove weather-tsunami place-pawnshop emotion-find-odd
  emotion-spoiled emotion-modest emotion-arrogant emotion-suffer adj-permanent func-i-guess func-by-chance
  time-day-after-tomorrow time-holy-day time-lent-start time-loy-krathong verb-fail verb-expand verb-mean-it
  verb-give-up verb-procrastinate verb-object verb-tease verb-gossip verb-beg verb-plant-grow verb-chant verb-ordain
  verb-have-fortune-told phrase-condolences family-court-flirt family-make-up-after family-engaged
  family-be-unfaithful family-son-in-law family-mother-in-law family-father-in-law school-agreement school-spell
  school-dialect school-karma school-ghost work-team work-subordinate work-internship work-marketing work-export
  work-import work-volunteer work-politician work-vote work-rule work-sue tech-rumor tech-trend tech-update
  tech-tv-drama tech-hang-up money-make-a-loss money-stock-share nature-global-warming
`);

/** Classifier → the words it counts (classifiers.ts). */
export const ADDED_WORD_CLASSIFIERS: Record<string, string[]> = {
  ขวด: [
    'health-sunscreen', 'health-repellent', 'health-eye-drops', 'food-plain-water', 'food-soy-sauce',
    'food-soft-drink',
  ],
  แผ่น: ['health-plaster', 'health-sanitary-pad'],
  เม็ด: ['health-antibiotic', 'food-bean'],
  คน: [
    'health-pharmacist', 'transport-pedestrian', 'house-repairman', 'house-plumber', 'house-tenant', 'house-landlord',
    'house-owner-house', 'house-guard', 'house-resident', 'house-contractor', 'office-consul', 'hotel-receptionist',
    'hotel-guest', 'sign-disabled', 'sign-outsider', 'emergency-tourist-police', 'emergency-fatality',
    'emergency-disaster-victim', 'emergency-other-party', 'sport-referee', 'sport-spectator', 'health-doctor-formal',
    'sport-singer', 'sport-celebrity', 'family-adult', 'family-teenager', 'family-elderly-person', 'family-ancestor',
    'family-son-in-law', 'family-mother-in-law', 'family-father-in-law', 'work-subordinate', 'work-employer',
    'work-interpreter', 'work-professional', 'work-competitor', 'work-volunteer', 'work-officer', 'work-the-people',
    'work-citizen', 'work-prime-minister', 'work-minister', 'work-politician', 'work-judge', 'work-witness',
    'work-suspect', 'tech-scammer', 'money-consumer',
  ],
  อัน: [
    'health-condom', 'food-straw', 'house-tap', 'house-extension-cord', 'house-remote', 'house-screwdriver',
    'house-shower-head', 'house-broom', 'house-iron', 'tech-power-bank',
  ],
  ทาง: ['transport-entrance'],
  คัน: ['transport-van', 'transport-tour-bus', 'transport-tow-truck', 'transport-vehicle-formal', 'shop-cart'],
  ลำ: ['transport-longtail', 'transport-ferry'],
  ตัว: [
    'transport-life-jacket', 'house-elevator', 'house-termite', 'tech-cctv', 'animal-jellyfish', 'animal-dog-formal',
    'animal-insect', 'place-escalator', 'school-ghost', 'nature-wildlife',
  ],
  เส้น: ['transport-shortcut', 'transport-tire', 'house-rope'],
  สาย: ['transport-expressway', 'transport-route'],
  ใบ: [
    'transport-traffic-ticket', 'food-box', 'food-can', 'house-keycard', 'shop-basket', 'shop-label',
    'shop-tax-invoice', 'shop-small-notes', 'shop-banknote-spoken', 'shop-slip', 'office-work-permit',
    'office-queue-ticket', 'office-medical-certificate', 'office-birth-certificate', 'office-passport-photo',
    'work-form', 'work-id-card', 'work-permit', 'money-invoice',
  ],
  แห่ง: [
    'transport-checkpoint', 'food-street-stall', 'food-food-court', 'house-dormitory', 'office-subdistrict',
    'weather-hot-spring', 'weather-mangrove', 'hotel-accommodation', 'place-national-park', 'place-public-park',
    'place-fresh-market', 'place-flea-market', 'place-walking-street', 'place-monument', 'place-beauty-salon',
    'place-laundry-shop', 'place-pawnshop', 'sport-gym', 'place-ancient-site', 'place-sports-field', 'place-court',
    'place-community', 'work-organization', 'work-institution',
  ],
  จาน: ['food-pad-thai', 'food-omelette', 'food-steamed-rice', 'food-larb', 'food-spicy-salad'],
  ลูก: [
    'food-orange-fruit', 'food-durian', 'food-tomato', 'food-meatball', 'food-cucumber', 'weather-north-mountain',
    'weather-monsoon', 'food-papaya',
  ],
  ชาม: ['food-tom-yum', 'food-curry', 'food-egg-noodles', 'food-rice-porridge'],
  ฟอง: ['food-fried-egg'],
  แก้ว: ['food-beverage', 'food-smoothie', 'food-soy-milk'],
  หัว: ['food-onion'],
  ไม้: ['food-grilled-pork'],
  ต้น: ['food-cilantro', 'food-lemongrass', 'food-morning-glory'],
  ชิ้น: [
    'food-ginger', 'food-tofu', 'house-spare-part', 'house-furniture', 'shop-genuine', 'shop-fake', 'shop-parcel',
    'house-tool', 'work-achievement', 'work-evidence', 'tech-advertisement',
  ],
  ดอก: ['food-mushroom'],
  ก้อน: ['food-butter', 'house-dry-battery'],
  เครื่อง: ['house-aircon', 'house-water-heater', 'tech-mobile'],
  หลัง: ['house-building', 'house-mattress', 'house-building-formal', 'place-spirit-house', 'place-church'],
  ดวง: ['house-light-bulb', 'shop-stamp', 'school-soul'],
  ผืน: ['house-bedsheet', 'house-land'],
  บาน: ['house-window-screen'],
  ฉบับ: [
    'house-lease', 'office-marriage-registration', 'work-document-copy', 'work-constitution', 'work-law',
    'tech-newspaper',
  ],
  ห้อง: ['hotel-vacancy'],
  องค์: ['sport-amulet', 'school-buddha-image'],
  มวน: ['house-cigarette'],
  เรื่อง: ['sport-film-formal', 'school-article', 'tech-news', 'tech-rumor', 'tech-tv-drama'],
  งาน: ['sport-party'],
  ข้อ: [
    'school-problem', 'school-issue', 'school-agreement', 'school-proposal', 'school-reason', 'school-advantage',
    'school-disadvantage', 'school-condition', 'school-fact', 'work-mistake', 'work-qualifications', 'work-policy',
    'work-rule', 'work-regulation', 'work-right-entitlement', 'school-excuse',
  ],
  คำ: ['school-vocabulary'],
  เล่ม: ['school-dictionary', 'work-house-registration'],
};

/** Parts of speech of the words and their parts, in the style of POS_GROUPS (word-pos.ts). */
export const ADDED_POS_GROUPS: Record<string, string> = {
  'n.': 'ครีมกันแดด ยากันยุง พลาสเตอร์ ยาหยอดตา ยาทา ยาปฏิชีวนะ อาหารเป็นพิษ กรดไหลย้อน ตะคริว เบาหวาน มะเร็ง โรคหัวใจ โรค ไข้เลือดออก เฝือก เหงือก เภสัชกร โรคประจำตัว ถุงยางอนามัย ผ้าอนามัย เสมหะ ลมแดด สมุนไพร ผลข้างเคียง ภาวะแทรกซ้อน ปฐมพยาบาล อาหารเสริม ทางเข้า รถตู้ ไปกลับ มิเตอร์ เที่ยวเดียว ขาไป ขากลับ ขาเข้า ขาออก ชานชาลา ประตูขึ้นเครื่อง รถทัวร์ ตู้นอน ทางเดิน ต่างประเทศ เรือหางยาว เรือข้ามฟาก เสื้อชูชีพ ทางลัด ฟุตบาท สะพานลอย วงเวียน ทางด่วน เบรก ไฟเลี้ยว ยางแบน เมาแล้วขับ ความเร็ว จำกัดความเร็ว ใบสั่ง ด่านตรวจ ขนส่งสาธารณะ ชั่วโมงเร่งด่วน ทะเบียนรถ ทางตัน ทางโค้ง รถยก คนเดินเท้า ทางเบี่ยง ยานพาหนะ ศุลกากร ตรวจคนเข้าเมือง น้ำเปล่า ผัดไทย ต้มยำ แกง อาหารทะเล ทุเรียน มะเขือเทศ ไข่ดาว ไข่เจียว ของหวาน เครื่องดื่ม น้ำปั่น ข้าวสวย บะหมี่ หัวหอม ลูกชิ้น กับข้าว เส้นใหญ่ เส้นเล็ก ลาบ ยำ น้ำจิ้ม น้ำพริก หมูปิ้ง ผักชี ตะไคร้ ขิง เห็ด ผักบุ้ง แตงกวา ถั่ว เต้าหู้ กะทิ ซีอิ๊ว พริกไทย ผงชูรส เนย เครื่องปรุง สูตร บุฟเฟต์ ร้านข้างทาง ศูนย์อาหาร ทิป น้ำอัดลม น้ำเต้าหู้ หลอด กระป๋อง วัตถุดิบ ของว่าง สารกันบูด โภชนาการ แอร์ ลิฟต์ ตึก ก๊อกน้ำ หลอดไฟ ปลั๊กพ่วง ช่างประปา รีโมท ไขควง อะไหล่ เฟอร์นิเจอร์ ที่นอน ผ้าปูที่นอน มุ้งลวด ชักโครก ฝักบัว เครื่องทำน้ำอุ่น ไม้กวาด ผงซักฟอก เตารีด คราบ เชื้อรา ปลวก ยาฆ่าแมลง ผู้เช่า ผู้ให้เช่า เจ้าของบ้าน สัญญาเช่า เงินประกัน ค่าน้ำ ค่าไฟ ค่าส่วนกลาง หอพัก อาคาร ชั้นล่าง ที่ดิน ยาม นิติบุคคล คีย์การ์ด ข้างบ้าน ผู้อยู่อาศัย สนิม ผู้รับเหมา ค่าแรง ของแท้ ของปลอม ยี่ห้อ รุ่น ตะกร้า รถเข็น กิโล เก็บเงินปลายทาง ฉลาก ใบกำกับภาษี แบงก์ย่อย แบงก์ เลขบัญชี บัญชีออมทรัพย์ ยอดเงิน ค่าธรรมเนียม อัตราแลกเปลี่ยน สกุลเงิน สลิป วงเงิน รายจ่าย สินเชื่อ เบี้ยประกัน พัสดุ แสตมป์ เลขพัสดุ เบอร์โทร แบตสำรอง กล้องวงจรปิด หน่วยความจำ ที่อยู่ นามสกุล วันเดือนปีเกิด เพศ สถานภาพ ใบอนุญาตทำงาน อำเภอ เขต ตำบล บัตรคิว ช่องบริการ เวลาทำการ วันหยุดราชการ ใบรับรองแพทย์ สูติบัตร ทะเบียนสมรส กงสุล สำเนาถูกต้อง รูปติดบัตร หน้าร้อน หน้าฝน หน้าหนาว วิว ฝนปรอยๆ พยากรณ์อากาศ องศา แดดแรง น้ำขึ้น น้ำลง ริมทะเล น้ำพุร้อน ดอย ชายฝั่ง ป่าชายเลน ฝุ่นควัน ดินถล่ม กระแสน้ำ สึนามิ ภัยธรรมชาติ มรสุม ภูมิอากาศ แมงกะพรุน สุนัข แมลง ห้องว่าง ที่พัก เตียงคู่ พนักงานต้อนรับ ค่าเสียหาย สิ่งอำนวยความสะดวก อุทยานแห่งชาติ สวนสาธารณะ ตลาดสด ตลาดนัด ถนนคนเดิน อนุสาวรีย์ ร้านเสริมสวย ร้านซักรีด บันไดเลื่อน ย่าน ใจกลางเมือง ชานเมือง ชนบท โรงรับจำนำ ค่าเข้า สุขา ประชาสัมพันธ์ จุดนัดพบ คนพิการ เขตหวงห้าม บุคคลภายนอก ศีรษะ ของหาย ทางหนีไฟ ถังดับเพลิง กู้ภัย ตำรวจท่องเที่ยว ผู้เสียชีวิต ผู้ประสบภัย คู่กรณี มวยไทย งานอดิเรก คอนเสิร์ต ดอกไม้ไฟ ทัวร์ กรรมการ ผู้ชม พระเครื่อง ภูมิคุ้มกัน สุขอนามัย โบราณสถาน ทัศนียภาพ อสังหาริมทรัพย์ กรรมสิทธิ์ อุทกภัย อัคคีภัย ประจำเดือน ยาเสพติด แพทย์ โจ๊ก ข้าวโพด มะละกอ บุหรี่ เครื่องมือ เชือก หวย เส้นทาง ปลายทาง เมืองหลวง อีสาน ภาค ภาพยนตร์ นักร้อง ดารา งานเลี้ยง กำลังใจ แรงบันดาลใจ บุคลิก นิสัย ปัจจุบัน กำหนดส่ง เที่ยง ศตวรรษ พุทธศักราช วันพระ เข้าพรรษา ลอยกระทง เทศกาล ผู้ใหญ่ วัยรุ่น ผู้สูงอายุ บรรพบุรุษ ความสัมพันธ์ งานศพ งานแต่งงาน ลูกเขย แม่ยาย พ่อตา ปัญหา ความคิดเห็น มุมมอง ทัศนคติ ประเด็น ข้อตกลง ข้อเสนอ ข้อดี ข้อเสีย วิธี สาเหตุ ผลกระทบ สถานการณ์ เงื่อนไข รายละเอียด ข้อเท็จจริง ความสามารถ ทฤษฎี ประเภท ลักษณะ เป้าหมาย ความทรงจำ ปัจจัย องค์ประกอบ มาตรฐาน ขั้นตอน กระบวนการ คำศัพท์ สำเนียง ไวยากรณ์ พจนานุกรม บทความ เนื้อหา ภาษาถิ่น ปรัชญา วัฒนธรรม ประเพณี มารยาท กาลเทศะ ค่านิยม ศาสนา บุญ กรรม ความเชื่อ วิญญาณ พิธี ธรรมะ พระพุทธรูป วรรณกรรม ศาลพระภูมิ โบสถ์ ศาล ชายแดน ชุมชน ทีม โครงการ โอกาส ข้อผิดพลาด อุปสรรค กลยุทธ์ หัวข้อ วาระ แผนก ฝ่ายบุคคล ลูกน้อง หน้าที่ ความคืบหน้า ผลงาน ประสิทธิภาพ ลายเซ็น แบบฟอร์ม สำเนา นายจ้าง สวัสดิการ คุณสมบัติ ล่าม มืออาชีพ การตลาด คู่แข่ง อุตสาหกรรม บริการ อาสาสมัคร เจ้าหน้าที่ องค์กร สถาบัน สังคม ประชาชน พลเมือง รัฐบาล นายกรัฐมนตรี รัฐมนตรี รัฐสภา นักการเมือง การเมือง นโยบาย ประชาธิปไตย รัฐธรรมนูญ กฎหมาย กฎ ระเบียบ คดี ผู้พิพากษา พยาน หลักฐาน ผู้ต้องหา ค่าปรับ อาชญากรรม สิทธิ สิทธิมนุษยชน เสรีภาพ ความเท่าเทียม สงคราม สันติภาพ สัญชาติ ทะเบียนบ้าน บัตรประชาชน ใบอนุญาต ราชการ พระมหากษัตริย์ เหตุการณ์ สถิติ ข่าวลือ กระแส แนวโน้ม ปัญญาประดิษฐ์ มิจฉาชีพ นวัตกรรม รายการ โฆษณา ละคร กำไร หุ้น เศรษฐกิจ เงินเฟ้อ ดอกเบี้ย ภาษี รายได้ ทรัพย์สิน ต้นทุน ผู้บริโภค ใบแจ้งหนี้ จำนวน อัตรา มูลค่า สิ่งแวดล้อม มลพิษ ภาวะโลกร้อน พลังงาน ทรัพยากร ธรรมชาติ ภัยแล้ง สัตว์ป่า สารเคมี ประโยชน์ ข้ออ้าง ครั้งแรก หนังสือพิมพ์ ความลับ ความจริง ผลประโยชน์ กระทรวง กิจกรรม ประชากร ปฏิชีวนะ กรด หินปูน อนามัย ภาวะ ฟาก หมุด ทะเบียน โค้ง รส วัตถุ สาร ประปา มุ้ง ลวด โครก ฝัก บัว รา เบี้ย ตัวตน สมาชิก วงจร ช่อง น้ำพุ ควัน ภัย ชาน กาย บุคคล เพลิง กรณี แคมป์ สุข อัคคี แง่ดี สาระ ศต วรรษ พุทธ ศักราช พรรษา กระทง ความสำเร็จ อภัย บาตร มนต์ สมาธิ ความเสียใจ ศพ ครรภ์ เขย ทัศน คติ การณ์ เป้า องค์ มาตร บท ถิ่น กาล เทศะ พระภูมิ แดน กล ยุทธ์ ฝ่าย ประชา นายก สภา ธรรมนูญ มนุษยชน กษัตริย์ ชีพ มูล มล พลัง พันธุ์ เคมี ครีม วัคซีน ด่าน พาหนะ มะเขือ ชี บุ้ง แตง กวา ศูนย์ ก๊อก ผง หอ ปลาย ยอด ธรรมเนียม เบอร์ แบต ราย สกุล อำนาจ ริม สิ่ง อุทยาน ชาติ มวย สถาน น้ำใจ สัตย์ ช่วง วัย เหตุ กระบวน ธุระ ประสิทธิ แบบ ฟอร์ม สวัสดิ สมบัติ รัฐ มนตรี อาชญา ปัญญา ทรัพย์ สิน สิงโต ตาข่าย นายพราน ตั๊กแตน หมาจิ้งจอก ปีก ยอดเขา ต้นมะพร้าว หงส์ กิ้งก่า พระราชา สำนวน',
  'v.': 'แพ้อาหาร ตรวจสุขภาพ เลือดออก เคล็ด ฉีดวัคซีน ทำแผล ถอนฟัน อุดฟัน ขูดหินปูน คัดจมูก วินิจฉัย ระบาด กักตัว ลดน้ำหนัก จมน้ำ ลื่นล้ม หลงทาง ต่อรถ ต่อเครื่อง ตกเครื่อง ตกรถ ขึ้นเครื่อง โหลดกระเป๋า เติมน้ำมัน ชน ถอยรถ ปักหมุด เหมารถ เลยป้าย แวะ สัญจร ห่อกลับบ้าน หุงข้าว ผสม หมดอายุ หารกัน เสิร์ฟ ปรุงรส หมัก ย่อย บริโภค ล็อก รั่ว ไฟดับ ไฟช็อต ตกแต่ง ตากผ้า รีดผ้า ต่อสัญญา ให้เช่า เคาะประตู แจ้งซ่อม แตก รื้อ ต่อราคา คืนเงิน ต่อคิว แซงคิว ชั่ง สั่งของ ร้องเรียน โดนโกง คิดเงิน เปิดบัญชี กดเงิน รูดบัตร สแกนจ่าย หักเงิน ห่อ เติมเงิน โทรกลับ ปิดเสียง ยืนยันตัวตน สมัครสมาชิก ถ่ายเอกสาร ต่อวีซ่า อยู่เกินกำหนด รายงานตัว ยื่นเอกสาร มอบอำนาจ ต่ออายุ เช็คอิน เช็คเอาท์ ค้างคืน ฝากกระเป๋า ปลุก ยืนยันการจอง งด ชิดซ้าย แต่งกายสุภาพ ฝ่าฝืน แจ้งความ ล้วงกระเป๋า เคลมประกัน ทำร้าย อพยพ ขอความช่วยเหลือ ปั่นจักรยาน เดินป่า ตั้งแคมป์ ดำน้ำ ดำน้ำตื้น ตกปลา แข่งขัน เชียร์ เสมอกัน เย็บ ล่องเรือ ยืดเส้น หกล้ม หั่น ตัก แขวน แต่งตัว แต่งหน้า ตัดผม ฉลอง เกรงใจ เข้าใจผิด ไว้ใจ เปลี่ยนใจ กลุ้มใจ อดทน เสียหน้า คิดมาก ทนไม่ไหว เคารพ ชื่นชม ดูถูก กดดัน ทรมาน ลังเล ปลอบใจ ใส่ใจ เหมาะกับ มักจะ อย่า คิดว่า คือ รีบ หาเจอ จำได้ ฟังไม่ทัน นอนไม่หลับ เผลอ ทำหาย แบ่ง เพิ่ม เสียเวลา ห้าม ปล่อย กลายเป็น สังเกต ระวัง แก้ไข แก้ปัญหา สำเร็จ ล้มเหลว เข้าร่วม หลีกเลี่ยง ป้องกัน รักษา บังคับ ขโมย เอาจริง ทำใจ ยอมแพ้ พลาด เผชิญ มุ่งเน้น ดำเนินการ ริเริ่ม บรรลุ ประสบความสำเร็จ เปลี่ยนแปลง ผัดวันประกันพรุ่ง ทราบ เกี่ยวข้อง ระบุ กล่าว ประสงค์ เกิดขึ้น ตาย ไหว้ คัดค้าน อภิปราย ปรึกษา แนะนำ เสนอ ตกลง ปฏิเสธ ขึ้นอยู่กับ วิจารณ์ ตำหนิ โทษ ชม เปรียบเทียบ ประนีประนอม หมายความว่า หมายถึง พิจารณา วิเคราะห์ ขออนุญาต รบกวน โกหก ล้อเล่น นินทา ติดต่อ เลี้ยงข้าว ขอร้อง ให้อภัย ปลูก ทำบุญ ตักบาตร สวดมนต์ นั่งสมาธิ บวช ดูดวง ประหยัด เสียชีวิต ดูแล เป็นห่วง รับผิดชอบ ทะเลาะ จีบ เลิกกัน คืนดี นอกใจ ตั้งครรภ์ ทบทวน สะกด ออกเสียง เรียนต่อ ยกเลิก นำเสนอ ติดธุระ เลื่อนตำแหน่ง ขึ้นเงินเดือน มอบหมาย ประสานงาน เซ็นชื่อ กรอก แนบ อนุมัติ ฝึกงาน รับสมัคร ส่งออก นำเข้า เจรจา ผลิต บริจาค เลือกตั้ง ลงคะแนน ประท้วง ชุมนุม ปฏิรูป พัฒนา ประกาศ แถลงข่าว อัปเดต ติดตั้ง ตั้งค่า ติดตาม ลงทะเบียน รับสาย วางสาย ลงทุน ขาดทุน กู้เงิน ล้มละลาย รับประกัน อนุรักษ์ สูญพันธุ์ น่าจะ พูดถึง แก้ตัว ใช้ชีวิต มอง เหลือ แทน หยิบ ตรวจสอบ ปรับปรุง ส่งเสริม วิจัย สอบถาม ยกเว้น ย้อน อุด ขูด กัก เสริม จม โหลด ลอย จำกัด ปัก เหมา เบี่ยง ชู ปรุง ช็อต พ่วง ไข ควง ชัก ฆ่า เคาะ อาศัย กำกับ เกิน ทำการ รับรอง สูติ สมรส ถล่ม จำนำ แต่ง หวงห้าม ล้วง กู้ เคลม ประสบ ตั้ง ล่อง คุ้มกัน เสพติด ชื่น สม เนื่อง ต้องหา หยอด ผูก ลัด เติม ถอย เจียว ปั่น จิ้ม แช่ หาร อัด ดับ ฟอก ตาก เข็น โกง รูด มอบ พยากรณ์ อำนวย สูบ ช่วยเหลือ แข่ง ห่วง',
  'adv.': 'ก่อนอาหาร หลังอาหาร ระหว่างทาง ในร่ม โปรด แค่ ค่อนข้าง ไม่ค่อย ค่อยๆ อย่างน้อย โดยเฉพาะ พอดี แม้แต่ โดยตรง โดยทั่วไป ในที่สุด ที่จริง บังเอิญ เรื่อยๆ ส่วนใหญ่ เดี๋ยว ทุกวัน มะรืนนี้ ตลอดเวลา เมื่อก่อน เดี๋ยวนี้ ล่วงหน้า ตอนแรก มะรืน สุด มัก เฉพาะ',
  'adj.': 'ท้องผูก เมื่อย อักเสบ เมารถ ปลอดภาษี แช่แข็ง ดิบ กรอบ จืด เหนียว บูด มังสวิรัติ เมา กลมกล่อม รสจัด ตัน พัง ร้าว มือสอง ค้างชำระ ฟุ่มเฟือย รายเดือน ด่วน อบอ้าว จรจัด ท้องถิ่น ลื่น ชำรุด เสียหาย สายตาสั้น หอม เหม็น ใจร้อน ใจร้าย สบายใจ แปลกใจ จริงใจ ดื้อ เห็นแก่ตัว มีน้ำใจ เรียบร้อย เอาแต่ใจ มองโลกในแง่ดี อึดอัด ถ่อมตัว หยิ่ง สะเทือนใจ เต็มใจ แปลก น่ากลัว เก่ง อ่อนโยน ไร้สาระ เหมาะสม ยุติธรรม คุ้ม คล้าย ปกติ สุดยอด ต่อเนื่อง ถาวร ส่วนตัว คล่อง ทางการ สาธารณะ ศักดิ์สิทธิ์ มีเหตุผล ตรงกันข้าม ประจำ สนิท กตัญญู โสด เชี่ยวชาญ ผิดกฎหมาย ทุจริต ออนไลน์ อัตโนมัติ เฉลี่ย จำเป็น เหมือนเดิม ครบ ทันสมัย ลำบาก ข้างเคียง แทรกซ้อน ปฐม ปลอด ปรอยๆ ชิด พิการ กลุ้ม เท็จ เท่าเทียม สันติ มิจฉา เฟ้อ แล้ง คัด เดียว ต่าง ชูชีพ แบน เปล่า เทศ ล่าง แท้ สำรอง อดิเรก โบราณ ร้าย เหมาะ ละเอียด เสรี ราช เดิม แรก ลับ',
  'phr.': 'รถเสีย ดูเฉยๆ แบตหมด ห้ามเข้า ห้ามจอด ห้ามสูบบุหรี่ ห้ามถ่ายรูป ปิดปรับปรุง ไม่มีปัญหา ขอแสดงความเสียใจ สู้ๆ ใจเย็นๆ เป็นไงบ้าง ช่างมัน แล้วแต่ อะไรก็ได้',
  'part.': 'นะ เหรอ ล่ะ เนอะ มั้ง หรอก',
  'prep.': 'เกี่ยวกับ ภายนอก ไร้ โดย ตลอด',
  'conj.': 'เช่น',
  'q.': 'ไง',
};

/** The same for a spelling that POS_GROUPS files under another part of speech, in the style of POS_BY_MEANING. */
export const ADDED_POS_BY_MEANING: Record<string, string> = {
  'ลา|donkey': 'n.',
  'ตัว|body': 'n.',
  'ที่|place': 'n.',
  'ขน|feather': 'n.',
  'พื้น|ground, floor': 'n.',
  'ประตู|gate / door': 'n.',
  'ลูก|young (of an animal)': 'n.',
  "ป้า|aunt / (polite, for a woman about your parents' age)": 'n.',
  'ป้า|auntie (polite word for an older woman)': 'n.',
  "ลุง|uncle / (polite, for a man about your parents' age or older)": 'n.',
  'แล้ว|and then': 'adv.',
  'แล้ว|and then, and': 'adv.',
  'แล้ว|and then / already': 'adv.',
  'กลับ|instead, on the contrary': 'adv.',
  'กลับ|instead, contrary to what was expected': 'adv.',
  'เบา|softly, quietly': 'adv.',
  'อีก|again, anymore': 'adv.',
  'ตื่นเต้น|nervous, excited': 'adj.',
  'กับ|and': 'conj.',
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
  'เกิด|arise', 'เกิด|to arise', 'แรง|strength/force', 'แรง|force/strength', 'แรง|force', 'แรง|strength', 'ชม|watch', 'กรรม|act',
  'ค้าง|linger/remain overnight', 'ค้าง|remain', 'ค้าง|left over', 'กระแส|flow',
]);
