import type { ReactNode } from 'react';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { SpaceIcon } from '../ui/icons';

/** How Thai is shown everywhere: its tone colors and the spaces between words on or off, and the font. `floating` puts them on glass. */
export function ReadingButtons({ floating = false, className = '' }: { floating?: boolean; className?: string }) {
  const { toneColors, wordSpaces, thaiFontStyle } = useSettingsStore((s) => s.settings);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  // Anything but loopless shows as looped, the old book style (Taviraj) included.
  const other = thaiFontStyle === 'loopless' ? 'looped' : 'loopless';
  return (
    <div className={`shrink-0 flex ${floating ? 'glass h-11 items-center px-1 rounded-full *:text-txt-primary **:border-transparent' : ''} ${className}`}>
      <ReadingButton label="Tone colors" pressed={toneColors} onClick={() => updateSettings({ toneColors: !toneColors })}>
        <span className="font-thai text-[13px] font-semibold">
          <span className={toneColors ? 'text-tone-falling' : ''}>ก</span>
          <span className={toneColors ? 'text-tone-low' : ''}>ข</span>
        </span>
      </ReadingButton>
      <ReadingButton label="Spaces between words" pressed={wordSpaces} onClick={() => updateSettings({ wordSpaces: !wordSpaces })}>
        <SpaceIcon className={`w-[18px] h-[18px] ${wordSpaces ? 'text-txt-primary [stroke-width:2.8]' : ''}`} />
      </ReadingButton>
      {/* Drawn the way a tap would draw it. */}
      <ReadingButton label={`Show Thai in ${other === 'looped' ? 'traditional' : 'modern'} letters`} onClick={() => updateSettings({ thaiFontStyle: other })}>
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
