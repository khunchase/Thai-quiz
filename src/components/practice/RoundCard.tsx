import { AccentButton, GhostButton } from '../ui/Button';
import { Card } from '../ui/Card';

interface Props {
  correct: number;
  total: number;
  minutesToday: number;
  onContinue: () => void;
  onDone: () => void;
}

/** Between rounds: how the last one went, then more or stop. */
export function RoundCard({ correct, total, minutesToday, onContinue, onDone }: Props) {
  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 overflow-y-auto">
      <Card className="my-auto pt-8! flex flex-col gap-2 text-center">
        <div className="text-xl font-bold mb-6">
          {correct}/{total} correct · {minutesToday} min today
        </div>
        <AccentButton onClick={onContinue}>Keep going</AccentButton>
        <GhostButton onClick={onDone} className="h-11">
          Done
        </GhostButton>
      </Card>
    </div>
  );
}
