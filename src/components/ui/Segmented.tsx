interface SegmentedProps<T extends string> {
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
  /** What's being chosen, for screen readers. */
  label: string;
}

/** A row of choices with one picked. Fills a column; in a row it's as wide as its labels. */
export function Segmented<T extends string>({ value, options, onChange, label }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className="h-14 shrink-0 flex rounded-lg border border-border bg-app-card p-1">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`flex-1 px-3 rounded-xl text-[15px] whitespace-nowrap transition-colors ${
            value === o.id ? 'bg-app-surface text-txt-primary font-semibold' : 'text-txt-secondary font-medium'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
