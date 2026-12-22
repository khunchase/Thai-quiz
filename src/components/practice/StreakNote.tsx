import { FlameIcon } from '../ui/icons';

/** The day streak within a line of text. */
export function StreakNote({ days }: { days: number }) {
  return (
    <span className="inline-flex items-center align-bottom gap-1 whitespace-nowrap">
      <FlameIcon className="w-[18px] h-[18px]" />
      {days} day streak
    </span>
  );
}
