import { useMemo } from 'react';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { explainTones } from '../../lib/tone';
import { TONE_LABEL, TONE_STYLE } from './tone-style';

interface ThaiWordProps {
  text: string;
  /** Tone-marked romanization; when given, each syllable is colored by its tone. */
  pronunciation?: string;
  size?: 'lg' | 'md' | 'sm';
  align?: 'center' | 'left';
  className?: string;
}

const SIZE_CLASSES = {
  lg: 'text-5xl',
  md: 'text-4xl',
  sm: 'text-3xl',
};

/**
 * Thai text with each syllable in its tone's color, when tone colors are on
 * and the syllables can be worked out. Otherwise the plain text.
 */
export function ToneColoredThai({ text, pronunciation }: { text: string; pronunciation?: string }) {
  const enabled = useSettingsStore((s) => s.settings.toneColors);
  const syllables = useMemo(() => {
    if (!enabled || !pronunciation || /\s/.test(text)) return null;
    const sylls = explainTones(text, pronunciation);
    // Only color when the syllables spell the word exactly.
    if (!sylls || sylls.map((s) => s.thai).join('') !== text.normalize('NFC')) return null;
    return sylls;
  }, [enabled, text, pronunciation]);

  if (!syllables) return <>{text}</>;
  return (
    <>
      {syllables.map((s, i) => (
        <span key={i} className={TONE_STYLE[s.tone].text} title={`${s.pronunciation} · ${TONE_LABEL[s.tone].toLowerCase()} tone`}>
          {s.thai}
        </span>
      ))}
    </>
  );
}

export function ThaiWord({ text, pronunciation, size = 'lg', align = 'center', className = '' }: ThaiWordProps) {
  const fontStyle = useSettingsStore((state) => state.settings.thaiFontStyle);
  return (
    <div
      className={`${singleThaiFontClass(fontStyle)} font-semibold leading-tight ${SIZE_CLASSES[size]} ${
        align === 'center' ? 'text-center' : 'text-left'
      } ${className}`}
    >
      <ToneColoredThai text={text} pronunciation={pronunciation} />
    </div>
  );
}
