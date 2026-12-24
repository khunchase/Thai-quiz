import { useMemo } from 'react';
import { useSettingsStore } from '../../stores/settings-store';
import { explainTones } from '../../lib/tone';
import { ToneContour } from './ToneContour';
import { TONE_STYLE } from './tone-style';

interface Props {
  /** The Thai the romanization is of. */
  text: string;
  /** Its tone-marked romanization, e.g. phan rá yaa. */
  pronunciation: string;
  /** Draws each syllable's pitch line under it, centred in the space given. */
  lines?: boolean;
  /** 'inherit' is for running text, without lines. */
  size?: 'lg' | 'sm' | 'inherit';
}

const SIZES = {
  lg: { text: 'text-[22px] leading-7 font-medium', gap: 'gap-x-4 gap-y-2', syllable: 'min-w-12 gap-1', line: 'w-12 h-5' },
  sm: { text: 'text-base leading-5', gap: 'gap-x-3 gap-y-1', syllable: 'min-w-8 gap-0.5', line: 'w-8 h-3.5' },
  inherit: { text: '', gap: '', syllable: '', line: '' },
};

/**
 * Romanization with each syllable in its tone's color, following the tone
 * colors setting. Plain text when that's off or the syllables can't be worked
 * out. Shows the tones, so never use it where they're the question.
 */
export function TonedRomanization({ text, pronunciation, lines = false, size = 'lg' }: Props) {
  const enabled = useSettingsStore((s) => s.settings.toneColors);
  const syllables = useMemo(() => (enabled ? explainTones(text, pronunciation) : null), [enabled, text, pronunciation]);
  const style = SIZES[size];

  if (!syllables) return <span className={style.text}>{pronunciation}</span>;
  if (!lines) {
    return (
      <span className={style.text}>
        {syllables.map((s, i) => (
          <span key={i} className={TONE_STYLE[s.tone].text}>
            {i > 0 && ' '}
            {s.pronunciation}
          </span>
        ))}
      </span>
    );
  }
  return (
    <span className={`flex flex-wrap justify-center ${style.gap} ${style.text}`}>
      {syllables.map((s, i) => (
        <span key={i} className={`flex flex-col items-center ${style.syllable} ${TONE_STYLE[s.tone].text}`}>
          {/* The space is for copying and screen readers; the gap does the spacing. */}
          <span>{s.pronunciation} </span>
          <ToneContour tone={s.tone} className={style.line} />
        </span>
      ))}
    </span>
  );
}
