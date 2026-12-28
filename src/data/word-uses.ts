// ไป and มา after a verb often don't mean "go" and "come". For the Order sentences whose own note doesn't say so,
// this is what the word does there, with a short example.

import type { ExampleSentence } from '../types/word';

export interface WordUse {
  thai: string;
  /** The meaning here, short enough for the list of words in the hints. */
  meaning: string;
  note: string;
  example: ExampleSentence;
  /** Said as well when the word was put right before one of these blocks. */
  before?: { blocks: string[]; note: string };
}

const USES = {
  while: {
    thai: 'ไป',
    meaning: 'keeps the action going',
    note: 'After a verb, ไป can mean the action is going on, not "go". Verb + ไปด้วย is "while also doing this", so say it after each of the two verbs. In casual speech you can drop ด้วย.',
    example: { thai: 'กินไป ดูไป', romanization: 'kin pai duu pai', english: 'Eating while watching.' },
    before: {
      blocks: ['ถูพื้น', 'ร้องเพลง'],
      note: 'In your answer, ไป came before a verb, where it means "go": ไปถูพื้น is "go and mop the floor". Here it has to come after the verb.',
    },
  },
  change: {
    thai: 'ไป',
    meaning: 'the change has happened',
    note: 'Nobody goes anywhere here. After a verb like wilt, close or forget, ไป shows that something has changed or is gone.',
    example: { thai: 'ฉันลืมไปแล้ว', romanization: 'chan lɯɯm pai lɛɛw', english: "I've forgotten." },
  },
  along: {
    thai: 'ไป',
    meaning: 'go, take along',
    note: 'Here ไป does mean "go": เอา + thing + ไปด้วย is "take it along with you". After two verbs in a row, ไปด้วย means something else: doing both at the same time.',
    example: { thai: 'ฉันไปด้วยได้ไหม', romanization: 'chan pai duay dai mai', english: 'Can I come too?' },
  },
  since: {
    thai: 'มา',
    meaning: 'up to now',
    note: 'Before a length of time, มา doesn\'t mean "come". It shows that something has gone on from then until now.',
    example: { thai: 'เขาอยู่ที่นี่มาสองปีแล้ว', romanization: 'khau yuu thii nii maa sɔɔŋ pii lɛɛw', english: 'He has lived here for two years.' },
  },
  done: {
    thai: 'มา',
    meaning: 'done before now',
    note: 'After a verb, มา can show that something was done earlier and still matters now: you have what you bought, or still feel what happened.',
    example: { thai: 'ฉันกินข้าวมาแล้ว', romanization: 'chan kin khaau maa lɛɛw', english: "I've already eaten." },
  },
  toward: {
    thai: 'มา',
    meaning: 'to me, to us',
    note: 'After verbs like send and call, มา shows the direction: toward the person speaking. That\'s why Thai can leave out "me". Going the other way, it\'s ไป.',
    example: { thai: 'เพื่อนส่งรูปมา', romanization: 'phɯɯan soŋ ruup maa', english: 'A friend sent me a photo.' },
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
};

export const SENTENCES_WITH_USES = Object.keys(USE_OF);

/** What ไป or มา does in an Order sentence, where it's easily taken for "go" or "come". */
export function wordUseIn(chunks: string[]): WordUse | undefined {
  const use = USE_OF[chunks.join('')];
  return use && USES[use];
}

/** The note on the learner's own order, if the word was put right before a verb it belongs after. */
export function misplacedNote(use: WordUse, built: string[]): string | undefined {
  return built.some((b, i) => b === use.thai && use.before?.blocks.includes(built[i + 1])) ? use.before?.note : undefined;
}
