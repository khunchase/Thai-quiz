import type { Tone } from '../../lib/tone';
import { CONTOUR, PITCH_LEVELS } from './tone-style';

/**
 * A tone's pitch shape. With `staff`, it's drawn over the faint five-line
 * pitch staff of a tone chart (only worth it at larger sizes).
 */
export function ToneContour({ tone, className = 'w-4 h-3', staff = false }: { tone: Tone; className?: string; staff?: boolean }) {
  return (
    <svg viewBox="0 0 20 12" className={`overflow-visible ${className}`} aria-hidden>
      {staff &&
        PITCH_LEVELS.map((y) => (
          <line key={y} x1="1" x2="19" y1={y} y2={y} stroke="currentColor" strokeOpacity="0.2" strokeWidth="0.4" />
        ))}
      <path d={CONTOUR[tone]} fill="none" stroke="currentColor" strokeWidth={staff ? 1.4 : 2} strokeLinecap="round" />
    </svg>
  );
}
