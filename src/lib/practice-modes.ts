import type { QuestionType } from '../types/quiz';

export type DrillMode = Extract<
  QuestionType,
  'multiple-choice' | 'listening' | 'connector' | 'order' | 'tone' | 'speak' | 'rule' | 'letter-class'
>;

/** The single quiz types, each one tap away on the Practice screen. */
export const DRILLS: { id: DrillMode; label: string }[] = [
  { id: 'multiple-choice', label: '🃏 Words' },
  { id: 'listening', label: '👂 Listening' },
  { id: 'connector', label: '🔗 Sentences' },
  { id: 'order', label: '🧩 Order' },
  { id: 'tone', label: '🎵 Tones' },
  // The artifact copy can't use the microphone, so it leaves Speak out.
  ...(import.meta.env.VITE_NO_MIC ? [] : [{ id: 'speak' as const, label: '🎤 Speak' }]),
  { id: 'rule', label: '📐 Tone rules' },
  { id: 'letter-class', label: '🔤 Letters' },
];

/** The drill's name without its emoji, for the question screen's title. */
export function drillTitle(mode: DrillMode): string {
  return DRILLS.find((d) => d.id === mode)!.label.replace(/^\S+ /, '');
}
