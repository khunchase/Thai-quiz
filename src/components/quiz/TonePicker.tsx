import type { Tone } from '../../lib/tone';
import { AnswerMark } from './AnswerRow';
import { ANSWER_STYLE, answerState } from './answer-style';
import { ToneContour } from './ToneContour';
import { TONE_ORDER } from './tone-style';

interface Props {
  onPick: (tone: Tone) => void;
  /** The right tone, once the question is answered. */
  answer?: Tone;
  picked?: Tone | null;
}

/** The five tones to choose from, each with its pitch line in the text color: a tone's own color would be a clue. */
export function TonePicker({ onPick, answer, picked = null }: Props) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {TONE_ORDER.map(({ tone, label }) => {
        const state = answerState(!!answer, tone === answer, tone === picked);
        return (
          <button
            key={tone}
            type="button"
            onClick={() => onPick(tone)}
            disabled={!!answer}
            className={`h-[72px] rounded-lg border flex flex-col items-center justify-center gap-2 text-sm font-medium transition-colors active:bg-app-surface ${ANSWER_STYLE[state]}`}
          >
            <span className="h-5 flex items-center">
              {state === 'right' || state === 'wrong' ? (
                <AnswerMark state={state} className="w-5 h-5" />
              ) : (
                <ToneContour tone={tone} className="w-9 h-4" />
              )}
            </span>
            <span className={state === 'wrong' ? 'line-through' : ''}>{label}</span>
          </button>
        );
      })}
    </div>
  );
}
