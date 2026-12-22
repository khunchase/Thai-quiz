import { useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface PickerOption<T> {
  value: T;
  label: ReactNode;
  /** Shown on the right, e.g. a word count. */
  detail?: ReactNode;
  /** Shown but can't be picked (e.g. locked); Select all skips it. */
  disabled?: boolean;
}

/** A pop-up list for picking one option: tap one to choose it, or tap outside, ✕ or Escape to close. */
export function PickerSheet<T>({
  title,
  options,
  selected,
  onSelect,
  onClose,
}: {
  title: string;
  options: PickerOption<T>[];
  selected: T;
  onSelect: (value: T) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 42 }}
        role="dialog"
        aria-label={title}
        className="relative max-h-[75%] flex flex-col rounded-t-3xl border-t border-border bg-app-card shadow-[0_-8px_30px_rgba(0,0,0,0.45)]"
      >
        <div className="shrink-0 flex items-center justify-between px-5 pt-4 pb-2">
          <div className="text-lg font-bold">{title}</div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-app-surface text-txt-secondary text-lg active:scale-90 transition-transform"
          >
            ✕
          </button>
        </div>
        <div className="flex-1 min-h-0 overflow-y-auto px-3 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {options.map((o, i) => {
            const active = o.value === selected;
            return (
              <button
                key={i}
                type="button"
                onClick={() => {
                  onSelect(o.value);
                  onClose();
                }}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors ${
                  active ? 'bg-accent/15 text-accent font-semibold' : 'text-txt-primary active:bg-app-surface'
                }`}
              >
                <span className="flex-1 min-w-0 truncate">{o.label}</span>
                {o.detail !== undefined && <span className="text-txt-tertiary text-sm shrink-0">{o.detail}</span>}
                <span className="w-5 shrink-0 text-center">{active ? '✓' : ''}</span>
              </button>
            );
          })}
        </div>
      </motion.div>
    </div>
  );
}

/**
 * A pop-up checklist: tap options to turn them on and off, then Done.
 * `shortcuts` are one-tap presets shown above the list (e.g. "Levels 1–3").
 */
export function MultiPickerSheet<T>({
  title,
  options,
  selected,
  onChange,
  onClose,
  shortcuts = [],
}: {
  title: string;
  options: PickerOption<T>[];
  selected: T[];
  onChange: (values: T[]) => void;
  onClose: () => void;
  shortcuts?: { label: string; values: T[] }[];
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const all = options.filter((o) => !o.disabled).map((o) => o.value);
  const allOn = all.every((v) => selected.includes(v));
  // Keep the options' own order whatever order they were tapped in.
  const toggle = (v: T) =>
    onChange(
      selected.includes(v) ? selected.filter((x) => x !== v) : all.filter((x) => x === v || selected.includes(x)),
    );

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 42 }}
        role="dialog"
        aria-label={title}
        className="relative max-h-[80%] flex flex-col rounded-t-3xl border-t border-border bg-app-card shadow-[0_-8px_30px_rgba(0,0,0,0.45)]"
      >
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 pt-4 pb-2">
          <div className="text-lg font-bold">{title}</div>
          <button
            type="button"
            onClick={() => onChange(allOn ? [] : all)}
            className="text-accent text-sm font-semibold"
          >
            {allOn ? 'Deselect all' : 'Select all'}
          </button>
        </div>
        {shortcuts.length > 0 && (
          <div className="shrink-0 flex flex-wrap gap-2 px-5 pb-2">
            {shortcuts.map((sc) => {
              const on = sc.values.length === selected.length && sc.values.every((v) => selected.includes(v));
              return (
                <button
                  key={sc.label}
                  type="button"
                  onClick={() => onChange(sc.values)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                    on ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
                  }`}
                >
                  {sc.label}
                </button>
              );
            })}
          </div>
        )}
        <div className="flex-1 min-h-0 overflow-y-auto px-3">
          {options.map((o, i) => {
            const on = selected.includes(o.value);
            return (
              <button
                key={i}
                type="button"
                role="checkbox"
                aria-checked={on}
                aria-disabled={o.disabled}
                onClick={() => !o.disabled && toggle(o.value)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left ${
                  o.disabled ? 'opacity-50 cursor-default' : 'active:bg-app-surface'
                }`}
              >
                <span
                  className={`w-5 h-5 shrink-0 rounded-md border-2 flex items-center justify-center text-xs font-bold ${
                    on ? 'bg-accent border-accent text-app-bg' : 'border-txt-tertiary'
                  }`}
                >
                  {on ? '✓' : ''}
                </span>
                <span
                  className={`flex-1 min-w-0 truncate ${on ? 'text-txt-primary font-semibold' : 'text-txt-secondary'}`}
                >
                  {o.label}
                </span>
                {o.detail !== undefined && <span className="text-txt-tertiary text-sm shrink-0">{o.detail}</span>}
              </button>
            );
          })}
        </div>
        <div className="shrink-0 px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] border-t border-divider">
          <button
            type="button"
            onClick={onClose}
            className="w-full h-12 rounded-xl bg-accent text-app-bg font-bold active:scale-[0.97] transition-transform"
          >
            Done · {selected.length} selected
          </button>
        </div>
      </motion.div>
    </div>
  );
}
