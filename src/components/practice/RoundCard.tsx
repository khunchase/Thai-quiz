import type { Word } from '../../types/word';
import { AccentButton, GhostButton } from '../ui/Button';
import { Results } from './Results';

interface Props {
  correct: number;
  total: number;
  missed: Word[];
  minutesToday: number;
  onContinue: () => void;
  onDone: () => void;
}

/** Between rounds: how the last one went, then more or stop. */
export function RoundCard({ correct, total, missed, minutesToday, onContinue, onDone }: Props) {
  return (
    <Results title="Round done" correct={correct} total={total} missed={missed} detail={`correct · ${minutesToday} min today`}>
      <AccentButton onClick={onContinue}>Keep going</AccentButton>
      <GhostButton onClick={onDone}>Done</GhostButton>
    </Results>
  );
}
