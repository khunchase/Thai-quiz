// What a word does in an Order sentence when it isn't what it looks like, with short examples: ไป and มา after a verb
// often don't mean "go" and "come", and ก็ ได้ is an idiom. Its two blocks are placed one by one, since where ก็ goes is
// the question, and shown as one once answered.

import type { ExampleSentence } from '../types/word';

export interface WordUse {
  thai: string;
  /** The meaning here, short enough for the list of words in the hints. */
  meaning: string;
  note: string;
  examples: ExampleSentence[];
  /** For an idiom of several blocks: how it's said. `thai` is the blocks joined. */
  idiom?: { blocks: string[]; pronunciation: string };
}

const KO_DAI = { thai: 'ก็ได้', idiom: { blocks: ['ก็', 'ได้'], pronunciation: 'kɔ̂ɔ dâi' } };

const USES = {
  while: {
    thai: 'ไป',
    meaning: 'keeps the action going',
    note: 'After a verb, ไป can mean the action is going on, not "go". Verb + ไปด้วย is "while also doing this", so say it after each of the two verbs. In casual speech you can drop ด้วย.',
    examples: [{ thai: 'กินไป ดูไป', romanization: 'kin pai duu pai', english: 'Eating while watching.' }],
  },
  change: {
    thai: 'ไป',
    meaning: 'the change has happened',
    note: 'Nobody goes anywhere here. After a verb like wilt, close or forget, ไป shows that something has changed or is gone.',
    examples: [{ thai: 'ฉันลืมไปแล้ว', romanization: 'chan lɯɯm pai lɛɛw', english: "I've forgotten." }],
  },
  along: {
    thai: 'ไป',
    meaning: 'go, take along',
    note: 'Here ไป does mean "go": เอา + thing + ไปด้วย is "take it along with you". After two verbs in a row, ไปด้วย means something else: doing both at the same time.',
    examples: [{ thai: 'ฉันไปด้วยได้ไหม', romanization: 'chan pai duay dai mai', english: 'Can I come too?' }],
  },
  since: {
    thai: 'มา',
    meaning: 'up to now',
    note: 'Before a length of time, มา doesn\'t mean "come". It shows that something has gone on from then until now.',
    examples: [{ thai: 'เขาอยู่ที่นี่มาสองปีแล้ว', romanization: 'khau yuu thii nii maa sɔɔŋ pii lɛɛw', english: 'He has lived here for two years.' }],
  },
  done: {
    thai: 'มา',
    meaning: 'done before now',
    note: 'After a verb, มา can show that something was done earlier and still matters now: you have what you bought, or still feel what happened.',
    examples: [{ thai: 'ฉันกินข้าวมาแล้ว', romanization: 'chan kin khaau maa lɛɛw', english: "I've already eaten." }],
  },
  toward: {
    thai: 'มา',
    meaning: 'to me, to us',
    note: 'After verbs like send and call, มา shows the direction: toward the person speaking. That\'s why Thai can leave out "me". Going the other way, it\'s ไป.',
    examples: [{ thai: 'เพื่อนส่งรูปมา', romanization: 'phɯɯan soŋ ruup maa', english: 'A friend sent me a photo.' }],
  },
  any: {
    ...KO_DAI,
    meaning: 'any … is fine',
    note: 'Question word + ก็ได้ is "any … is fine". On its own ตรงไหน asks "where?", but ตรงไหนก็ได้ is "anywhere". Asked what you\'d like to eat, you can just say อะไรก็ได้.',
    examples: [
      { thai: 'อะไรก็ได้', romanization: 'a rai kɔɔ dai', english: 'Anything is fine.' },
      { thai: 'เมื่อไหร่ก็ได้', romanization: 'mɯɯa rai kɔɔ dai', english: 'Any time is fine.' },
      { thai: 'ใครก็ได้', romanization: 'khrai kɔɔ dai', english: 'Anyone is fine.' },
    ],
  },
  fine: {
    ...KO_DAI,
    meaning: "that's fine too",
    note: 'With no question word before it, ก็ได้ after a choice is "that\'s fine too". It sounds easygoing, not like an order.',
    examples: [{ thai: 'พรุ่งนี้ก็ได้', romanization: 'phruŋ nii kɔɔ dai', english: 'Tomorrow is fine too.' }],
  },
  maybe: {
    ...KO_DAI,
    meaning: "it's possible",
    note: 'After อาจจะ, ก็ได้ gives no permission. It says this is only one possibility: "it might be".',
    examples: [{ thai: 'เขาอาจจะหลับอยู่ก็ได้', romanization: 'khau aat ca lap yuu kɔɔ dai', english: 'He might be asleep.' }],
  },
} satisfies Record<string, WordUse>;

/** By the sentence, its blocks joined. */
const USE_OF: Record<string, keyof typeof USES> = {
  แม่ถูพื้นไปด้วยร้องเพลงไปด้วย: 'while',
  แดดแรงจนต้นไม้ที่ระเบียงเหี่ยวไปหลายต้น: 'change',
  ร้านอาหารที่เพื่อนแนะนำปิดไปแล้ว: 'change',
  เอาเสื้อกันหนาวไปด้วยเผื่อในรถหนาว: 'along',
  เราไม่ได้เจอกันมาเกือบสิบปีแล้วนะ: 'since',
  รถมือสองที่พ่อซื้อมายังดูใหม่อยู่: 'done',
  ฉันทำเสื้อกันฝนที่เพิ่งซื้อมาหาย: 'done',
  ดูไม่ออกเลยว่าเขาเพิ่งอกหักมา: 'done',
  วิดีโอที่คุณส่งมาเปิดไม่ได้ค่ะ: 'toward',
  ตอนคุณโทรมาผมกำลังอาบน้ำอยู่: 'toward',
  คลินิกส่งข้อความมาเตือนว่ามีนัดหมายพรุ่งนี้: 'toward',
  คุณจะนั่งตรงไหนก็ได้ครับ: 'any',
  ฉันกินอะไรก็ได้ที่ไม่เผ็ด: 'any',
  นักเรียนเลือกเรียนวิชาไหนก็ได้: 'any',
  'จอดตรงนี้ก็ได้ครับผมเดินต่อเอง': 'fine',
  'ยังไม่ต้องจ่ายเงินตอนนี้ก็ได้ค่ะ': 'fine',
  'กุญแจอาจจะอยู่ในกระเป๋าอีกใบก็ได้': 'maybe',
};

/** Whether one of `first` comes right before one of `then`. */
const follows = (built: string[], first: string[], then: string[]) =>
  built.some((b, i) => first.includes(b) && then.includes(built[i + 1]));

/** What to say about an easy mistake in one sentence, and how to tell it was made. */
const MISTAKES: Record<string, { made: (built: string[]) => boolean; note: string }> = {
  แม่ถูพื้นไปด้วยร้องเพลงไปด้วย: {
    made: (built) => follows(built, ['ไป'], ['ถูพื้น', 'ร้องเพลง']),
    note: 'In your answer, ไป came before a verb, where it means "go": ไปถูพื้น is "go and mop the floor". Here it has to come after the verb.',
  },
  คุณจะนั่งตรงไหนก็ได้ครับ: {
    made: (built) => built.length > 0 && !follows(built, ['ก็'], ['ได้']),
    note: 'In your answer, ก็ wasn\'t right before ได้. Near the start it sounds like "also": คุณก็จะนั่ง is "you\'ll sit too".',
  },
};

export const SENTENCES_WITH_USES = Object.keys(USE_OF);

/** The word or idiom to explain in an Order sentence, if it has one. */
export function wordUseIn(chunks: string[]): WordUse | undefined {
  const use = USE_OF[chunks.join('')];
  return use && USES[use];
}

/** The note on the learner's own wrong order, if it has the mistake this sentence is known for. */
export function mistakeNote(chunks: string[], built: string[]): string | undefined {
  const mistake = MISTAKES[chunks.join('')];
  return mistake?.made(built) ? mistake.note : undefined;
}

/** The blocks with an idiom's put together, for showing the answer. */
export function joinIdiom(chunks: string[], use?: WordUse): string[][] {
  const blocks = use?.idiom?.blocks;
  const at = blocks ? chunks.findIndex((_, i) => blocks.every((b, j) => chunks[i + j] === b)) : -1;
  if (!blocks || at < 0) return chunks.map((c) => [c]);
  const single = (list: string[]) => list.map((c) => [c]);
  return [...single(chunks.slice(0, at)), blocks, ...single(chunks.slice(at + blocks.length))];
}
