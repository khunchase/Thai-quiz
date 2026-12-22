import type { Tone } from '../../lib/tone';
import { CONTOUR, PITCH_LEVELS } from './tone-style';

/**
 * A tone's pitch shape. With `staff`, it's drawn over the faint five-line
 * pitch staff of a tone chart (only worth it at larger sizes).
 */
export function ToneContour({ tone, className = 'w-12 h-5', staff = false }: { tone: Tone; className?: string; staff?: boolean }) {
  return (
    <svg viewBox="0 0 48 20" className={`overflow-visible ${className}`} data-tone-mark aria-hidden>
      {staff &&
        PITCH_LEVELS.map((level) => {
          const y = (level * 20) / 12;
          return <line key={level} x1="2" x2="46" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.2" />;
        })}
      <path d={CONTOUR[tone]} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}
