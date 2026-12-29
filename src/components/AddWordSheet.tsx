import { useState } from 'react';
import { motion } from 'framer-motion';
import type { WordLevel } from '../types/word';
import { useCardFocus } from '../lib/use-card-focus';
import { WORD_LEVELS } from '../lib/levels';
import { singleThaiFontClass, useSettingsStore } from '../stores/settings-store';
import { AccentButton } from './ui/Button';
import { ChevronDownIcon, CloseIcon } from './ui/icons';

export interface WordForm {
  thai: string;
  romanization: string;
  english: string;
  level: WordLevel;
}

const FIELD = 'w-full h-12 rounded-2xl border border-edge bg-app-bg light:bg-app-card px-4 text-base';

interface Props {
  /** A word of the learner's own to change, rather than a new one. */
  editing: boolean;
  initial: WordForm;
  onSave: (form: WordForm) => void;
  onClose: () => void;
}

/** The form for a word of the learner's own, as a sheet from the bottom. */
export function AddWordSheet({ editing, initial, onSave, onClose }: Props) {
  const [form, setForm] = useState(initial);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const sheetRef = useCardFocus('form', onClose);
  const changed = (Object.keys(initial) as (keyof WordForm)[]).some((k) => form[k] !== initial[k]);
  const set = (change: Partial<WordForm>) => setForm((f) => ({ ...f, ...change }));

  return (
    <div className="absolute inset-0 z-40 flex flex-col justify-end">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        // A stray tap doesn't throw away what was typed; ✕ does.
        onClick={changed ? undefined : onClose}
        className="absolute inset-x-0 bottom-0 -top-[env(safe-area-inset-top)] bg-black/60"
      />
      <motion.div
        ref={sheetRef}
        tabIndex={-1}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 420, damping: 42 }}
        role="dialog"
        aria-modal="true"
        aria-label={editing ? 'Edit word' : 'Add a word'}
        className="relative max-h-full overflow-y-auto rounded-t-3xl border-t border-border bg-app-card px-5 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom))] in-data-keyboard:pb-3 flex flex-col gap-2.5 [&>*]:shrink-0 outline-none!"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{editing ? 'Edit word' : 'Add a word'}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-11 h-11 -mr-2 rounded-full flex items-center justify-center text-txt-secondary active:scale-90 transition-transform"
          >
            <CloseIcon />
          </button>
        </div>
        <input
          value={form.thai}
          onChange={(e) => set({ thai: e.target.value })}
          placeholder="Thai script (e.g. สวัสดี)"
          aria-label="Thai script"
          className={`${FIELD} ${singleThaiFontClass(fontStyle)}`}
        />
        <input
          value={form.romanization}
          onChange={(e) => set({ romanization: e.target.value })}
          placeholder="Romanization (e.g. sawatdee)"
          aria-label="Romanization"
          className={FIELD}
        />
        <input
          value={form.english}
          onChange={(e) => set({ english: e.target.value })}
          placeholder="English meaning"
          aria-label="English meaning"
          className={FIELD}
        />
        <div className="relative">
          <select
            value={form.level}
            onChange={(e) => set({ level: Number(e.target.value) as WordLevel })}
            aria-label="Level"
            className={`${FIELD} appearance-none`}
          >
            {WORD_LEVELS.map((l) => (
              <option key={l.level} value={l.level}>
                Level {l.level} · {l.name}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="absolute right-4 top-3.5 w-5 h-5 text-txt-secondary pointer-events-none" />
        </div>
        <AccentButton
          className="mt-1"
          disabled={!form.thai.trim() || !form.romanization.trim() || !form.english.trim()}
          onClick={() => onSave(form)}
        >
          {editing ? 'Save' : 'Add word'}
        </AccentButton>
      </motion.div>
    </div>
  );
}
