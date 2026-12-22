import type { QuestionType } from '../types/quiz';

export type DrillMode = Extract<
  QuestionType,
  'multiple-choice' | 'listening' | 'context' | 'typed' | 'connector' | 'order' | 'tone' | 'speak' | 'rule' | 'letter-class'
>;

/** Names a line icon; the Practice screen draws it. */
export type DrillIcon = 'cards' | 'ear' | 'blank' | 'keyboard' | 'message' | 'swap' | 'tone' | 'mic' | 'ruler' | 'letter';

/** The single quiz types, each one tap away on the Practice screen. */
export const DRILLS: { id: DrillMode; label: string; icon: DrillIcon }[] = [
  { id: 'multiple-choice', label: 'Words', icon: 'cards' },
  { id: 'listening', label: 'Listening', icon: 'ear' },
  { id: 'context', label: 'Fill in', icon: 'blank' },
  { id: 'typed', label: 'Typing', icon: 'keyboard' },
  { id: 'connector', label: 'Sentences', icon: 'message' },
  { id: 'order', label: 'Order', icon: 'swap' },
  { id: 'tone', label: 'Tones', icon: 'tone' },
  // The artifact copy can't use the microphone, so it leaves Speak out.
  ...(import.meta.env.VITE_NO_MIC ? [] : [{ id: 'speak' as const, label: 'Speak', icon: 'mic' as const }]),
  { id: 'rule', label: 'Tone rules', icon: 'ruler' },
  { id: 'letter-class', label: 'Letters', icon: 'letter' },
];

/** The drill's name, for the question screen's title. */
export function drillTitle(mode: DrillMode): string {
  return DRILLS.find((d) => d.id === mode)!.label;
}
