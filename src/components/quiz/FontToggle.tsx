import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';

/** Switches all Thai between looped and modern letters. It shows พ, a letter that changes a lot, the way a tap would draw it. */
export function FontToggle({ className = '' }: { className?: string }) {
  const style = useSettingsStore((s) => s.settings.thaiFontStyle);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const other = style === 'looped' ? 'loopless' : 'looped';
  const label = `Show Thai in ${other} letters`;
  return (
    <button
      type="button"
      onClick={(e) => {
        // The cards it sits on have taps of their own (close, flip).
        e.stopPropagation();
        updateSettings({ thaiFontStyle: other });
      }}
      aria-label={label}
      title={label}
      className={`w-11 h-11 shrink-0 flex items-center justify-center rounded-full text-txt-secondary active:scale-90 transition-transform ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-7 h-7 flex items-center justify-center rounded-lg border border-edge text-lg leading-none font-medium ${singleThaiFontClass(other)}`}
      >
        พ
      </span>
    </button>
  );
}
