import { partOfSpeech, POS_NAMES } from '../../lib/part-of-speech';

/** Small muted part-of-speech label, e.g. "n." — shown before an English meaning. */
export function PosTag({ thai, english, className = '' }: { thai: string; english?: string; className?: string }) {
  const pos = partOfSpeech(thai, english);
  if (!pos) return null;
  return (
    <span
      title={POS_NAMES[pos]}
      className={`inline-block align-middle italic font-medium text-txt-secondary text-[0.6em] mr-1.5 ${className}`}
    >
      {pos}
    </span>
  );
}
