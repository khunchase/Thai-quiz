import { useEffect, type ReactNode } from 'react';
import { motion } from 'framer-motion';

export interface PickerOption<T> {
  value: T;
  label: ReactNode;
  /** Shown on the right, e.g. a word count. */
  detail?: ReactNode;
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
