interface SegmentedProps<T extends string> {
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
  /** What's being chosen, for screen readers. */
  label: string;
  /** On glass, for a header. */
  glass?: boolean;
}

/** A row of choices with one picked. Fills a column; in a row it's as wide as its labels. */
export function Segmented<T extends string>({ value, options, onChange, label, glass = false }: SegmentedProps<T>) {
  return (
    <div role="group" aria-label={label} className={`shrink-0 flex rounded-full p-1 ${glass ? 'glass h-11' : 'h-14 border border-border bg-app-card'}`}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          aria-pressed={value === o.id}
          className={`flex-1 ${glass ? 'px-4' : 'px-3'} rounded-full text-[15px] whitespace-nowrap transition-colors ${
            value !== o.id
              ? `${glass ? 'text-txt-primary/75' : 'text-txt-secondary'} font-medium`
              : glass
                ? 'bg-txt-primary/10 text-txt-primary font-semibold'
                : 'bg-picked text-on-picked font-semibold'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
