import type { ReactNode } from 'react';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';

/** How Thai is shown everywhere: its tone colors on or off, and looped or modern letters. */
export function ReadingButtons({ className = '' }: { className?: string }) {
  const { toneColors, thaiFontStyle } = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const other = thaiFontStyle === 'looped' ? 'loopless' : 'looped';
  return (
    <div className={`shrink-0 flex ${className}`}>
      <ReadingButton label="Tone colors" pressed={toneColors} onClick={() => updateSettings({ toneColors: !toneColors })}>
        <span className="font-thai text-[13px] font-semibold">
          <span className={toneColors ? 'text-tone-falling' : ''}>ก</span>
          <span className={toneColors ? 'text-tone-low' : ''}>ข</span>
        </span>
      </ReadingButton>
      {/* พ changes a lot between the two, and is drawn the way a tap would draw it. */}
      <ReadingButton label={`Show Thai in ${other} letters`} onClick={() => updateSettings({ thaiFontStyle: other })}>
        <span className={`text-lg font-medium ${singleThaiFontClass(other)}`}>พ</span>
      </ReadingButton>
    </div>
  );
}

function ReadingButton({ label, pressed, onClick, children }: { label: string; pressed?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        // The cards it sits on have taps of their own (close, flip).
        e.stopPropagation();
        onClick();
      }}
      aria-label={label}
      aria-pressed={pressed}
      title={label}
      className="w-10 h-11 flex items-center justify-center text-txt-secondary active:scale-90 transition-transform"
    >
      <span aria-hidden="true" className="w-7 h-7 flex items-center justify-center rounded-lg border border-edge leading-none">
        {children}
      </span>
    </button>
  );
}
