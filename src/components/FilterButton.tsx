/** A compact filter showing its current value; tapping it opens a pop-up list. */
export function FilterButton({
  label,
  value,
  active,
  onClick,
  error = false,
}: {
  label: string;
  value: string;
  active: boolean;
  onClick: () => void;
  /** Nothing is picked, so the quiz can't start. */
  error?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 min-w-0 h-14 px-3 rounded-lg border flex items-center gap-2 transition-colors ${
        error
          ? 'border-danger/60 bg-danger/10'
          : active
            ? 'border-accent/60 bg-accent/10'
            : 'border-border bg-app-surface'
      }`}
    >
      <span className="flex-1 min-w-0 flex flex-col text-left">
        <span className="text-txt-tertiary text-[11px] font-semibold">{label}</span>
        <span
          className={`truncate text-sm font-semibold ${error ? 'text-danger' : active ? 'text-accent' : 'text-txt-primary'}`}
        >
          {value}
        </span>
      </span>
      <span className="text-txt-tertiary shrink-0">▾</span>
    </button>
  );
}
