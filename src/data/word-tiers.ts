import { ADDED_EVERYDAY_WORDS, ADDED_LESS_COMMON_WORDS } from './added-word-facts';

/** How useful each word is in daily life, so the most useful new ones come first. */
const ids = (list: string) => list.trim().split(/\s+/);

/** Heard or needed nearly every day. */
export const EVERYDAY_WORDS = new Set([
  ...ids(`
  greet-hello greet-thanks greet-sorry greet-yes greet-no greet-noworries num-1 num-2 num-3 num-4 num-5 num-10 food-rice
  food-water food-spicy time-today time-tomorrow time-now verb-eat verb-go verb-come verb-speak verb-understand
  place-hospital place-airport place-bathroom adj-hot adj-good pron-i-f pron-i-m pron-you pron-he-she pron-we
  body-muscle body-breathe body-pain body-headache body-body clothing-sandals clothing-to-sew clothing-to-try-on
  clothing-leather clothing-helmet dir-on dir-in dir-between dir-opposite dir-here dir-up dir-down dir-what dir-where
  dir-when dir-which dir-how-much dir-and dir-but dir-because dir-so dir-also dir-with dir-for dir-from dir-to-until
  dir-about dir-like dir-than dir-if dir-before dir-after dir-while dir-every dir-all dir-only dir-again dir-still
  dir-already dir-must dir-can dir-through dir-across emotions-worried emotions-shocked emotions-confident emotions-calm
  emotions-fond-of emotions-regret emotions-brave emotions-depressed emotions-exhausted emotions-sleepy
  emotions-relieved emotions-hurt-feelings emotions-infatuated emotions-suspicious emotions-indifferent verbs-buy
  verbs-sell adjectives-expensive food-snack pronouns-it pronouns-older-sibling time-month time-year time-hour
  time-minute numbers-hundred numbers-thousand health-pharmacy health-stomachache health-bandage health-vomit
  health-diarrhea health-dizzy health-nauseous health-swollen health-rash health-itchy health-infected
  health-prescription health-painkiller health-blood-pressure health-emergency-room health-emergency health-safe
  health-surgery health-symptom household-key school-to-ask school-to-know school-to-graduate school-to-explain
  shopping-money shopping-price shopping-baht shopping-coin shopping-banknote shopping-cash shopping-receipt
  shopping-discount shopping-exchange-money shopping-atm shopping-to-pay shopping-change-money shopping-free-gift
  shopping-size-loanword shopping-bag shopping-souvenir shopping-expense shopping-budget shopping-shipping-fee
  shopping-to-order shopping-make-payment shopping-transfer-money shopping-deposit shopping-installment
  shopping-merchant-female tech-password tech-screen tech-plug tech-button tech-to-type tech-signal tech-data
  tech-account tech-user tech-log-in tech-code tech-to-scan tech-call-someone tech-take-photo tech-to-save
  tech-to-delete tech-notification transport-vehicle transport-skytrain transport-alley transport-bridge
  transport-intersection transport-train-station transport-bus-station transport-pier transport-ticket
  transport-passport transport-suitcase transport-luggage transport-to-drive transport-get-on transport-get-off
  transport-to-park transport-parking-lot transport-gasoline transport-gas-station transport-seatbelt
  transport-crosswalk transport-traffic-jam transport-flight transport-passenger transport-to-travel transport-to-tour
  transport-direction transport-distance transport-fare transport-to-book transport-island transport-hotel
  transport-exit transport-delayed weather-ice weather-rainy-season weather-air weather-waterfall weather-earthquake
  weather-temperature work-lawyer work-housekeeper work-entrepreneur work-employee work-chief work-document
  work-business-card work-contract work-position work-interview work-day-off work-occupation work-skill work-experience
  work-hire work-resign work-retire work-busy work-free cutep-adj-meticulous cutep-adj-plausible cutep-adj-ubiquitous
  cutep-adj-versatile cutep-adj-coherent cutep-adj-elaborate cutep-adj-candid cutep-adj-rigorous cutep-adj-volatile
  cutep-adj-intricate cutep-adj-adamant cutep-adj-feasible cutep-adj-hypothetical cutep-adj-imperative
  cutep-adj-scrupulous cutep-adj-transient cutep-verb-acknowledge cutep-verb-advocate cutep-verb-alleviate
  cutep-verb-assert cutep-verb-clarify cutep-verb-collaborate cutep-verb-compensate cutep-verb-comprise
  cutep-verb-consolidate cutep-verb-convey cutep-verb-correlate cutep-verb-designate cutep-verb-deteriorate
  cutep-verb-discern cutep-verb-exemplify cutep-verb-formulate cutep-verb-hinder cutep-verb-impede cutep-verb-neglect
  cutep-noun-phenomenon cutep-noun-bias cutep-noun-deprivation cutep-noun-disparity cutep-noun-contingency
  cutep-noun-entity cutep-noun-fallacy story-piglet-goat-raise story-piglet-goat-fuss story-piglet-goat-resentful
  maimuan-sai-put maimuan-bai maimuan-dai maimuan-chai-use maimuan-nai maimuan-hai maimuan-saphai greet-polite-m
  greet-polite-f greet-name greet-see-you greet-dont-understand greet-say-again greet-what-mean greet-speak-slowly
  greet-can-speak-thai greet-a-little greet-where-from greet-foreigner greet-farang pron-she pron-oneself pron-this
  pron-that pron-this-one pron-that-one food-delicious food-sticky-rice food-full food-sweet food-vegetable
  food-papaya-salad food-menu food-stir-fry food-to-order food-salt food-boil food-coconut food-vegetarian
  food-deep-fried food-grilled food-steamed food-liquor food-garlic food-taste food-pork-basil time-afternoon
  time-tonight time-occurrence time-oclock time-half time-often time-ever time-never time-time time-long-time time-later
  time-always time-moment-ago time-on-time verb-want verb-have verb-be verb-stay verb-do verb-take verb-will verb-wait
  verb-bring verb-send verb-look-for verb-meet verb-lost verb-forget verb-remember verb-help verb-tell verb-say
  verb-shower verb-wake-up verb-enter verb-go-out verb-start verb-finish verb-stop verb-need verb-know-person
  verb-go-trip verb-maybe verb-receive verb-meet-formal verb-try verb-change verb-choose verb-decide verb-believe
  verb-agree verb-plan verb-prepare verb-hold verb-fall verb-invite verb-fix verb-rent verb-move verb-practice verb-lose
  verb-call-name verb-follow verb-should verb-able verb-allow adj-very adj-little adj-easy adj-difficult adj-wrong
  adj-important adj-comfortable adj-same adj-true adj-enough adj-broken adj-dirty adj-correct adj-interesting
  adj-convenient adj-different adj-fresh adj-ripe adj-dark adj-wet adj-dry adj-full adj-warm adj-hard adj-soft adj-sure
  adj-ready place-mall place-floor place-near-here place-province place-7-eleven place-embassy place-museum dir-front
  dir-how-informal dir-how-long dir-of dir-that-rel dir-really dir-question dir-or-not dir-other dir-together dir-most
  dir-not-yet dir-middle dir-almost dir-just dir-too-much dir-certainly dir-probably health-exercise health-weight
  household-light household-tissue household-rent school-meaning shopping-lower-price shopping-piece
  shopping-thing-classifier shopping-sold-out shopping-product transport-arrive transport-stop-here transport-is-it-far
  transport-u-turn transport-motorbike-taxi transport-queue transport-seat transport-depart work-civil-servant clf-khon
  clf-bai clf-khan clf-met clf-fɔɔŋ clf-kɛɛw clf-khuuat clf-caan conj-when-time conj-since conj-once conj-if
  conj-because conj-so conj-in-order-to conj-but conj-whereas conj-and conj-or
`),
  ...ADDED_EVERYDAY_WORDS,
]);

/** Worth knowing, but not often needed. */
export const LESS_COMMON_WORDS = new Set([
  ...ids(`
  greet-bye fam-olderbro fam-youngersis fam-grandpa fam-grandma food-tea color-red color-blue color-green color-yellow
  color-black color-white color-orange color-pink verb-love place-school animal-dog animal-cat animal-elephant
  animal-bird animal-snake animal-tiger animal-cow animal-monkey adj-cold pron-they body-head body-hair body-face
  body-forehead body-eye body-eyebrow body-eyelash body-eyelid body-ear body-nose body-mouth body-lip body-chin
  body-cheek body-neck body-throat body-shoulder body-arm body-elbow body-hand body-palm body-finger body-fist
  body-heart body-blood body-sole body-toe body-eyeball body-mustache body-tear body-touch body-run body-laugh body-cry
  clothing-shirt clothing-pants clothing-shoes clothing-hat clothing-socks clothing-skirt clothing-coat clothing-glasses
  clothing-watch clothing-belt clothing-scarf clothing-gloves clothing-ring clothing-necklace clothing-earrings
  clothing-button clothing-pajamas clothing-necktie clothing-tshirt clothing-shorts clothing-handkerchief
  clothing-jacket clothing-silk clothing-wool clothing-polka-dot clothing-stripes clothing-beanie clothing-suit
  clothing-apron clothing-brooch clothing-mask clothing-fashion clothing-high-heels clothing-robe clothing-collar
  clothing-sleeve clothing-handbag clothing-stockings dir-straight dir-south dir-east dir-west emotions-sad
  emotions-jealous emotions-nervous emotions-hopeless emotions-hate emotions-shy emotions-cowardly emotions-fulfilled
  emotions-ashamed emotions-heartbroken adjectives-old food-milk animals-horse animals-mouse animals-frog animals-turtle
  animals-bee places-garden family-younger-brother family-older-sister family-grandmother colors-gray colors-purple
  colors-brown greetings-good-night greetings-welcome numbers-11 numbers-12 health-nurse health-help health-broken-bone
  health-pill health-sneeze household-table household-chair household-bed household-cabinet household-sofa
  household-pillow household-blanket household-shelf household-mirror household-rug household-curtain household-lamp
  household-tv household-fan household-microwave household-oven household-gas-stove household-rice-cooker
  household-toaster household-kettle household-plate household-bowl household-cup household-spoon household-fork
  household-knife household-chopsticks household-pan household-cutting-board household-thermos household-kitchen
  household-living-room household-reception-room household-study-room household-roof household-door household-window
  household-stairs household-floor household-wall household-wash-dishes household-sweep household-mop household-cook
  household-wash-car household-water-plants household-phone household-trash-can school-book school-pen school-pencil
  school-eraser school-ruler school-bag school-notebook school-paper school-blackboard school-classroom school-student
  school-teacher school-professor school-principal school-university school-homework school-exam school-test-paper
  school-mathematics school-science school-english-language school-history school-art school-music
  school-physical-education school-to-read school-to-write school-library school-classmate school-grade-level
  school-timetable school-calculator school-computer school-crayon school-glue school-folder school-semester
  school-school-year school-pass-exam school-fail-exam school-secondary-school school-kindergarten school-primary-school
  school-answer school-report school-project school-textbook school-term-break shopping-free shopping-rich shopping-poor
  shopping-salesperson shopping-open-shop shopping-close-shop shopping-full-price shopping-retail-price tech-internet
  tech-app tech-website tech-laptop tech-tablet tech-wifi tech-download tech-upload tech-file tech-video tech-song
  tech-game tech-camera tech-speaker tech-keyboard tech-mouse tech-to-share tech-to-post tech-to-like tech-to-comment
  tech-to-chat tech-social-media tech-facebook tech-browser tech-software tech-hardware tech-virus tech-to-click
  tech-printer tech-touchscreen tech-cloud tech-digital tech-smartphone tech-link transport-bus transport-coach
  transport-tuktuk transport-bicycle transport-truck transport-wheel transport-steering-wheel transport-driver
  weather-rain weather-wind weather-cloud weather-sky weather-thunder weather-lightning weather-snow weather-fog
  weather-tree weather-flower weather-leaf weather-grass weather-desert weather-rock weather-soil weather-sun
  weather-moon weather-star weather-stream weather-lake weather-hill weather-valley weather-volcano weather-dew
  weather-hail weather-shooting-star weather-space weather-plant weather-branch weather-root weather-rice-field
  weather-meadow weather-sunny weather-strong-wind weather-rain-cloud weather-rain-shower weather-pine-tree weather-rose
  work-engineer work-businessperson work-farmer work-chef work-pilot work-journalist work-carpenter work-architect
  work-musician work-athlete work-cook work-desk work-bonus work-start-work cutep-adj-arbitrary cutep-adj-concise
  cutep-adj-tedious cutep-adj-eloquent cutep-adj-skeptical cutep-adj-tangible cutep-adj-dubious cutep-adj-frivolous
  cutep-adj-intrinsic cutep-adj-lethargic cutep-adj-quintessential cutep-verb-articulate cutep-verb-attribute
  cutep-verb-deduce cutep-verb-diverge cutep-verb-encompass cutep-verb-exert cutep-verb-incorporate cutep-verb-interpret
  cutep-verb-obscure cutep-noun-paradox cutep-noun-controversy cutep-noun-dilemma cutep-noun-correlation
  cutep-noun-inference cutep-noun-assumption cutep-noun-skepticism cutep-noun-resilience cutep-noun-autonomy
  cutep-noun-equilibrium cutep-noun-paradigm cutep-noun-ambivalence cutep-noun-complacency cutep-noun-deterrent
  cutep-noun-digression cutep-noun-inertia cutep-noun-hindsight cutep-noun-juxtaposition cutep-noun-mediocrity
  cutep-noun-obsolescence cutep-noun-premise cutep-noun-resurgence numeral-0 numeral-1 numeral-2 numeral-3 numeral-4
  numeral-5 numeral-6 numeral-7 numeral-8 numeral-9 story-piglet-goat-piglet story-piglet-goat-goat
  story-piglet-goat-herd story-piglet-goat-pen story-piglet-goat-farmer story-piglet-goat-chase
  story-piglet-goat-confine story-piglet-goat-milk story-piglet-goat-slaughter story-piglet-goat-for-dear-life
  maimuan-yai maimuan-mai maimuan-fai maimuan-khrai maimuan-khrai-wish maimuan-sai-clear maimuan-tai maimuan-klai
  maimuan-bai-mute maimuan-yai-fiber maimuan-lai greet-congrats fam-grandchild fam-baby fam-divorce fam-twins
  time-calendar verb-stand verb-swim verb-dance verb-sing verb-ride verb-throw adj-cute adj-short-height adj-thin
  adj-light adj-handsome adj-old-person adj-lazy adj-smart adj-ugly adj-weak adj-shallow place-thailand place-cinema
  place-zoo animals-animal animals-duck animals-buffalo animals-ant animals-fly animals-gecko animals-crocodile
  animals-bear animals-rabbit animals-butterfly health-dentist household-soap household-shampoo work-unemployed
  work-overtime clf-lem clf-daam clf-laŋ clf-hɛŋ clf-lam clf-kha-buuan clf-ton clf-dɔɔk clf-duuaŋ clf-sen clf-phɛn
  clf-phɯɯn clf-woŋ clf-baan clf-sii clf-cha-bap clf-ruup conj-until-past conj-as-long-as conj-unless conj-in-case
  conj-otherwise conj-so-that conj-despite conj-instead conj-as-much-as conj-as-if conj-no-matter
`),
  ...ADDED_LESS_COMMON_WORDS,
]);
