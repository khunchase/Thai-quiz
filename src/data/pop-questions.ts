import type { ClozeSentence } from '../types/word';
import type { GrammarTag } from './word-order';

/** A sentence written for the Pop quiz. Its answer counts for the grammar point. */
export interface PopQuestion {
  point: GrammarTag;
  /** The deck word whose card goes with it. */
  wordId: string;
  sentence: ClozeSentence & { why: string };
  answer: string;
  wrong: string[];
}

type Row = [wordId: string, thai: string, english: string, answer: string, wrong: string[], why: string];

/**
 * Written from the learner's own mistakes ("Copy raw data" on Progress), by grammar point. Only one choice may fit once
 * the English is read. Progress is saved under the sentence's Thai, so don't reword one: add another.
 */
const ROWS: Partial<Record<GrammarTag, Row[]>> = {
  hai: [
    ['verb-cause-to', 'ข่าวนี้___ทุกคนตกใจ', 'This news shocked everyone.', 'ทำให้', ['ให้', 'ขอให้'], "News can't let or tell anyone to do something. When a thing causes a feeling, it's ทำให้."],
    ['maimuan-hai', 'แม่ไม่___ลูกเล่นเกมตอนดึก', "Mom doesn't let the kids play games late at night.", 'ให้', ['ทำให้', 'ได้'], 'Letting or not letting someone do something is ให้. ทำให้ would mean Mom is the cause of it.'],
    ['verb-cause-to', 'ฝนตกหนัก___รถติดมาก', 'Heavy rain made the traffic terrible.', 'ทำให้', ['ให้', 'เพื่อ'], 'Rain is a cause, so ทำให้ + the result. ให้ needs someone who lets or tells.'],
    ['maimuan-hai', 'พี่ซื้อขนมมา___น้อง', 'They bought snacks for their younger sibling.', 'ให้', ['ทำให้', 'ได้'], "Verb + ให้ + person means doing it for that person. Nothing is caused here, so it isn't ทำให้."],
    ['maimuan-hai', 'ครู___นักเรียนส่งการบ้านวันศุกร์', 'The teacher has the students hand in their homework on Friday.', 'ให้', ['ทำให้', 'ได้'], 'A person telling others to do something is ให้. ทำให้ is for a result that comes about, not an instruction.'],
    ['maimuan-hai', 'ฉันอยาก___เธอมาด้วย', 'I want you to come too.', 'ให้', ['ทำให้', 'จะ'], 'To want someone else to do something: อยากให้ + person + verb. อยากจะ is for what you want to do yourself.'],
  ],
  linking: [
    ['conj-if', '___เป็นคุณ คุณจะทำยังไง', 'If it were you, what would you do?', 'ถ้า', ['เพราะ', 'พอ'], "It's only imagined, so ถ้า (if). เพราะ gives a real reason, and พอ is something that really happens."],
    ['conj-once', 'เมื่อคืน___ถึงบ้าน เขาก็หลับทันที', 'Last night, as soon as they got home, they fell asleep.', 'พอ', ['ถ้า', 'เพราะ'], 'พอ…ก็ is one thing setting off the next. It really happened last night, so not ถ้า (if).'],
    ['conj-because', 'เมื่อวานฉันไม่ได้ไปทำงาน ___ไม่สบาย', "I didn't go to work yesterday because I was sick.", 'เพราะ', ['ถ้า', 'พอ'], 'Being sick is the reason, so เพราะ. The result comes first here and the reason second.'],
    ['conj-if', '___ไม่เข้าใจตรงไหน ถามครูได้เลยนะ', "If there's anything you don't understand, just ask the teacher.", 'ถ้า', ['เพราะ', 'พอ'], 'It may or may not happen, so ถ้า (if).'],
    ['conj-once', 'เมื่อกี้___ครูเดินเข้ามา ทุกคนก็เงียบ', 'Just now, as soon as the teacher walked in, everyone went quiet.', 'พอ', ['ถ้า', 'แต่'], 'พอ…ก็: the teacher walks in, and right away everyone goes quiet. เมื่อกี้ (just now) shows it really happened.'],
    ['conj-because', 'น้องกินเผ็ดไม่ได้ ___ยังเด็กอยู่', "My little sibling can't eat spicy food because they're still small.", 'เพราะ', ['พอ', 'แต่'], 'Still being small is the reason, so เพราะ.'],
  ],
  modal: [
    ['dir-must', 'พรุ่งนี้มีสอบ คืนนี้ฉัน___อ่านหนังสือ', "There's an exam tomorrow, so I have to study tonight.", 'ต้อง', ['ไหว', 'เคย'], 'ต้อง + verb: there is no choice. It goes before the verb.'],
    ['dir-can', 'ที่นี่ห้ามจอดรถ คุณจอดตรงนี้ไม่___', "Parking isn't allowed here. You can't park here.", 'ได้', ['เป็น', 'ต้อง'], "Verb + ไม่ได้: it's not allowed. Verb + ไม่เป็น would mean you never learned how."],
    ['dir-can', 'ฉันว่ายน้ำไม่___ เพราะไม่เคยเรียน', "I can't swim because I never learned.", 'เป็น', ['ไหว', 'ต้อง'], "Verb + ไม่เป็น: a skill you haven't learned. ไม่ไหว is when you're too tired or weak."],
    ['verb-should', 'คุณไอมาหลายวันแล้ว ___ไปหาหมอนะ', "You've been coughing for days. You should see a doctor.", 'ควร', ['ไหว', 'เคย'], 'ควร + verb is advice. It is softer than ต้อง (must).'],
    ['dir-must', 'วันนี้วันหยุด ฉันไม่___ไปทำงาน', "Today is a holiday, so I don't have to go to work.", 'ต้อง', ['ไหว', 'เคย'], "ไม่ต้อง: there's no need to. ไม่ควร is different: it means it's a bad idea."],
    ['dir-can', 'กระเป๋าหนักมาก ฉันยกไม่___', "The bag is so heavy that I can't lift it.", 'ไหว', ['เป็น', 'ต้อง'], "Verb + ไม่ไหว: you don't have the strength. ไม่เป็น would mean you don't know how to lift."],
  ],
};

export const POP_QUESTIONS: PopQuestion[] = Object.entries(ROWS).flatMap(([point, rows]) =>
  rows.map(([wordId, thai, english, answer, wrong, why]) => ({ point: point as GrammarTag, wordId, sentence: { thai, english, why }, answer, wrong }))
);
