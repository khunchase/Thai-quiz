import { PLAIN_TONES } from './tones-hidden';

/** How an answer is drawn: still to choose, the right one, a wrong pick, or one of the rest once answered. */
export type AnswerState = 'open' | 'right' | 'wrong' | 'other';

/** Green for the right answer and red for a wrong pick, always as a fill: colored letters are for the tones. */
export const ANSWER_STYLE: Record<AnswerState, string> = {
  open: 'border-edge text-txt-primary light:bg-app-card',
  right: `border-correct bg-correct text-on-correct font-semibold ${PLAIN_TONES}`,
  wrong: `border-wrong bg-wrong text-on-wrong ${PLAIN_TONES}`,
  other: `border-edge text-txt-secondary light:bg-app-card ${PLAIN_TONES}`,
};

export function answerState(answered: boolean, isRight: boolean, isPicked: boolean): AnswerState {
  if (!answered) return 'open';
  return isRight ? 'right' : isPicked ? 'wrong' : 'other';
}

/** A result in a pill of its color. */
export const RESULT_PILL = {
  right: 'rounded-full bg-correct text-on-correct inline-flex items-center font-semibold',
  wrong: 'rounded-full bg-wrong text-on-wrong inline-flex items-center font-semibold',
};

/** How a question went, and its right answer. */
export type AnswerResult = [result: 'right' | 'wrong' | 'gave-up', answer: string];

/** What screen readers hear once a question is answered. */
export function spokenResult([result, answer]: AnswerResult): string {
  if (result === 'right') return 'Correct';
  return `${result === 'wrong' ? 'Wrong. ' : ''}The answer is ${answer}`;
}
