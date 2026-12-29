import type { ReactNode, Ref } from 'react';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { ArrowUpIcon } from '../ui/icons';

interface Props {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  label: string;
  placeholder?: string;
  inputRef?: Ref<HTMLInputElement>;
  /** Each new key is a new, empty input. */
  inputKey?: number;
  /** In place of the send button while nothing is typed. */
  whenEmpty?: ReactNode;
}

/** Where a Thai answer is typed: a glass bar like a chat's, along the bottom or just above the phone's keyboard. */
export function AnswerBox({ value, onChange, onSubmit, label, placeholder = 'พิมพ์ภาษาไทย', inputRef, inputKey, whenEmpty }: Props) {
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const empty = !value.trim();
  return (
    <div className="glass h-15 p-1.5 rounded-full flex items-center has-[input:focus]:border-edge">
      <input
        key={inputKey}
        ref={inputRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSubmit()}
        autoFocus
        enterKeyHint="done"
        lang="th"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-label={label}
        placeholder={placeholder}
        className={`${thaiFont} flex-1 min-w-0 h-full bg-transparent pl-4 pr-2 text-2xl outline-none!`}
      />
      {empty && whenEmpty ? (
        whenEmpty
      ) : (
        <button
          type="button"
          onClick={onSubmit}
          disabled={empty}
          aria-label="Check"
          className="w-11.5 h-11.5 shrink-0 rounded-full flex items-center justify-center bg-accent text-on-accent disabled:bg-txt-primary/10 disabled:text-txt-secondary active:scale-95 transition-transform"
        >
          <ArrowUpIcon className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
