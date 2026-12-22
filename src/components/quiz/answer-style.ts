import { PLAIN_TONES } from './tones-hidden';

/** How an answer is drawn: still to choose, the right one, a wrong pick, or one of the rest once answered. */
export type AnswerState = 'open' | 'right' | 'wrong' | 'other';

/** Outline and fill, never a color of their own: those belong to the tones. */
export const ANSWER_STYLE: Record<AnswerState, string> = {
  open: 'border-edge text-txt-primary light:bg-app-card',
  right: `border-right bg-right text-on-right font-semibold ${PLAIN_TONES}`,
  wrong: `border-edge text-txt-secondary light:bg-app-card ${PLAIN_TONES}`,
  other: `border-edge text-txt-secondary light:bg-app-card ${PLAIN_TONES}`,
};

export function answerState(answered: boolean, isRight: boolean, isPicked: boolean): AnswerState {
  if (!answered) return 'open';
  return isRight ? 'right' : isPicked ? 'wrong' : 'other';
}

/** What screen readers hear once a question is answered. */
export function spokenResult(result: 'right' | 'wrong' | 'gave-up', answer: string): string {
  if (result === 'right') return 'Correct';
  return `${result === 'wrong' ? 'Wrong. ' : ''}The answer is ${answer}`;
}
