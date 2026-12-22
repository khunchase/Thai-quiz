interface ProgressBarProps {
  value: number;
  className?: string;
}

export function ProgressBar({ value, className = '' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    // Daylight's track is white, so it needs an outline to show on white.
    <div className={`h-1.5 light:h-2 w-full rounded-full bg-track light:border light:border-edge overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full bg-bar transition-[width] duration-300"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
