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

interface Props {
  state: AnswerState;
  onClick: () => void;
  marked?: 'known' | 'learn';
  /** Thai to read out from a strip at the end of the row. */
  audio?: string;
  children: ReactNode;
}

/** One choice, as wide as the screen. */
export function AnswerRow({ state, onClick, marked, audio, children }: Props) {
  return (
    <div className={`w-full rounded-lg border flex items-stretch transition-colors ${ANSWER_STYLE[state]}`}>
      <button
        type="button"
        onClick={onClick}
        className="flex-1 min-w-0 min-h-[clamp(56px,calc(10dvh_-_22px),72px)] rounded-[inherit] px-4 py-1 flex items-center gap-3 text-left text-base leading-snug"
      >
        <span className={`@container flex-1 min-w-0 ${state === 'wrong' ? 'line-through' : ''}`}>{children}</span>
        {marked && <MarkedAs status={marked} />}
        <AnswerMark state={state} />
      </button>
      {audio && (
        <AudioButton
          text={audio}
          variant="zone"
          className={`rounded-r-[15px] bg-transparent! ${state === 'right' ? 'text-on-right! border-on-right/30!' : ''}`}
        />
      )}
    </div>
  );
}
