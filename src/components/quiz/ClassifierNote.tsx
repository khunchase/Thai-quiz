import type { Word } from '../../types/word';
import { classifierFor } from '../../data/classifiers';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';

/**
 * The classifier used to count a noun, with the word counted as an example
 * (แมว สอง ตัว "two cats"). Renders nothing for words without one.
 * `compact` is a single line for small cards.
 */
export function ClassifierNote({
  word,
  compact = false,
  align = 'center',
  className = '',
}: {
  word: Word;
  compact?: boolean;
  align?: 'center' | 'left';
  className?: string;
}) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const classifier = classifierFor(word);
  if (!classifier) return null;
  const thaiFont = singleThaiFontClass(fontStyle);

  if (compact) {
    return (
      <div className={`text-sm text-txt-secondary ${className}`}>
        classifier{' '}
        <span className={`${thaiFont} font-semibold text-txt-primary`}>{classifier.thai}</span>{' '}
        {classifier.pronunciation}
      </div>
    );
  }

  return (
    <div className={`w-full ${align === 'center' ? 'text-center' : 'text-left'} ${className}`}>
      {align === 'center' && (
        <div className="text-txt-secondary text-sm mb-1">Classifier</div>
      )}
      <div className={`flex items-baseline gap-2 ${align === 'center' ? 'justify-center' : ''}`}>
        <span className={`${thaiFont} text-2xl leading-9 font-medium`}>{classifier.thai}</span>
        <span className="text-txt-secondary">{classifier.pronunciation}</span>
      </div>
      <div className="text-txt-secondary text-[15px]">for {classifier.usedFor}</div>
      <div className="mt-2 text-txt-secondary">
        <span className={`${thaiFont} text-lg`}>
          {word.thai} สอง <span className="font-semibold text-txt-primary">{classifier.thai}</span>
        </span>
        <span className="text-sm"> (two)</span>
      </div>
      <div className="text-txt-secondary text-[15px]">
        {word.pronunciation ?? word.romanization} sɔ̌ɔŋ {classifier.pronunciation}
      </div>
    </div>
  );
}
