import { useSyncExternalStore } from 'react';
import { isSpeechSupported, speakingText, speakThai, stopSpeaking, subscribeSpeaking } from '../../lib/speech';
import { useSettingsStore } from '../../stores/settings-store';
import { PlayIcon, StopIcon } from '../ui/icons';

interface AudioButtonProps {
  text: string;
  /** Multiplier on the normal speaking rate (e.g. 0.5 for half speed). */
  speed?: number;
  className?: string;
  /**
   * 'icon' is a 44 px circle and 'tile' a 56 px one, for the word being asked about;
   * 'zone' fills its container's height as a wide tap strip;
   * 'bare' is just the icon.
   */
  variant?: 'icon' | 'zone' | 'bare' | 'tile';
  /** Greys the button out, e.g. while hearing the word would give away the answer. */
  disabled?: boolean;
  /** Turns into a stop button while it reads, for texts long enough to want one. */
  stoppable?: boolean;
}

const VARIANT_CLASSES = {
  icon: 'inline-flex shrink-0 w-11 h-11 rounded-full bg-app-surface active:scale-90 transition-transform',
  zone: 'flex self-stretch w-1/5 min-w-16 shrink-0 border-l border-border bg-app-surface/60 active:bg-app-surface transition-colors',
  bare: 'inline-flex shrink-0 w-11 h-11 rounded-full active:scale-90 transition-transform',
  tile: 'flex w-14 h-14 shrink-0 rounded-full bg-app-surface active:scale-90 transition-transform',
};

const ICON_CLASSES = {
  icon: 'w-5 h-5',
  zone: 'w-5 h-5',
  bare: 'w-6 h-6',
  tile: 'w-6 h-6',
};

export function AudioButton({ text, speed = 1, className = '', variant = 'icon', disabled = false, stoppable = false }: AudioButtonProps) {
  const audioEnabled = useSettingsStore((s) => s.settings.audioEnabled);
  const playing = useSyncExternalStore(subscribeSpeaking, () => stoppable && speakingText() === text);
  const Icon = playing ? StopIcon : PlayIcon;
  if (!audioEnabled || !isSpeechSupported()) return null;
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        if (playing) stopSpeaking();
        else speakThai(text, speed);
      }}
      disabled={disabled}
      aria-label={playing ? 'Stop' : 'Play pronunciation'}
      className={`items-center justify-center text-txt-primary disabled:opacity-30 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${className}`}
    >
      <Icon className={ICON_CLASSES[variant]} />
    </button>
  );
}
