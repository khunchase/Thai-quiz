import { useContext, useEffect } from 'react';
import { SOLVED_DAYS } from '../../lib/solved';
import { GhostButton } from '../ui/Button';
import { SolvedContext } from './solved-context';

const NOTE_MS = 6000;

/** Keeps this kind of question about this word away for a week. In the question's top right corner until it's answered. */
export function SkipButton({ className = '' }: { className?: string }) {
  const onSolved = useContext(SolvedContext);
  return (
    onSolved && (
      <span className={`absolute z-10 ${className}`}>
        <GhostButton size="small" onClick={onSolved}>
          Skip
        </GhostButton>
      </span>
    )
  );
}

/** Says what the button did, over the title for a few seconds, with a way back. */
export function SolvedNote({ onUndo, onDone }: { onUndo: () => void; onDone: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onDone, NOTE_MS);
    return () => clearTimeout(timer);
    // Only counted from when it appears.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    // Leaves Back showing.
    <div role="status" className="absolute z-10 top-0 left-14 right-0 h-13 pr-2 flex items-center justify-between bg-app-bg">
      <span className="text-base font-medium">Hidden for {SOLVED_DAYS} days</span>
      <GhostButton onClick={onUndo} outline>
        Undo
      </GhostButton>
    </div>
  );
}
