import type { ReactNode } from 'react';
import { BookmarkIcon, CheckIcon, CloseIcon } from '../ui/icons';
import { AudioButton } from './AudioButton';
import { ANSWER_STYLE, type AnswerState } from './answer-style';

/** ✓ on the right answer and ✕ on a wrong pick, said in words to screen readers. */
export function AnswerMark({ state, className = 'w-6 h-6' }: { state: AnswerState; className?: string }) {
  if (state !== 'right' && state !== 'wrong') return null;
  const Icon = state === 'right' ? CheckIcon : CloseIcon;
  return (
    <span role="img" aria-label={state === 'right' ? 'Correct' : 'Your answer, wrong'} className="shrink-0">
      <Icon className={`${className} [stroke-width:2.6]`} />
    </span>
  );
}

/** What a swipe on the word's card marked it as. */
export function MarkedAs({ status }: { status: 'known' | 'learn' }) {
  const Icon = status === 'known' ? CheckIcon : BookmarkIcon;
  return (
    <span className="shrink-0 inline-flex items-center gap-1 text-sm font-medium">
      <Icon className="w-4 h-4" />
      {status === 'known' ? 'Known' : 'To learn'}
    </span>
  );
}

const AUDIO_STYLE: Partial<Record<AnswerState, string>> = {
  right: 'text-on-correct! border-on-correct/30!',
  wrong: 'text-on-wrong! border-on-wrong/30!',
};

interface Props {
  state: AnswerState;
  /** Left out once there's nothing more for the row to do, so what's in it can be tapped instead. */
  onClick?: () => void;
  marked?: 'known' | 'learn';
  /** Thai to read out from a strip at the end of the row. */
  audio?: string;
  /** What this choice means, shown beside it when it was picked by mistake. */
  meaning?: ReactNode;
  children: ReactNode;
}

/** One choice, as wide as the screen. */
export function AnswerRow({ state, onClick, marked, audio, meaning, children }: Props) {
  const Row = onClick ? 'button' : 'div';
  return (
    <div className={`w-full rounded-lg border flex items-stretch transition-colors ${ANSWER_STYLE[state]}`}>
      <Row
        {...(onClick && { type: 'button' as const, onClick })}
        className="flex-1 min-w-0 min-h-[clamp(56px,calc(10dvh_-_22px),72px)] rounded-[inherit] px-4 py-1 flex items-center gap-3 text-left text-base leading-snug"
      >
        {state === 'wrong' ? (
          // Side by side unless the choice is long, so the rows below stay put.
          <span className="@container flex-1 min-w-0 flex flex-wrap items-center gap-x-3 wrap-anywhere">
            <span className="line-through">{children}</span>
            <span className="flex-[1_1_5rem] min-w-0 text-sm leading-snug font-medium">{meaning}</span>
          </span>
        ) : (
          <span className="@container flex-1 min-w-0">{children}</span>
        )}
        {marked && <MarkedAs status={marked} />}
        <AnswerMark state={state} />
      </Row>
      {audio && (
        <AudioButton
          text={audio}
          variant="zone"
          className={`rounded-r-[21px] bg-transparent! ${AUDIO_STYLE[state] ?? ''}`}
        />
      )}
    </div>
  );
}
