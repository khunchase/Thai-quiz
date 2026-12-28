import { useState } from 'react';
import type { Word } from '../../types/word';
import { classifierFor } from '../../data/classifiers';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { SentenceWord, ThaiRun } from './ThaiWord';
import { useClassifierCard } from './use-word-lookup';
import { WordPopup } from './WordBreakdown';
import { SectionRow, WordSection } from './WordSection';

/**
 * The classifier used to count a noun, with the word counted as an example
 * (แมว สอง ตัว "two cats"). Renders nothing for words without one.
 * `compact` is a single line for small cards; otherwise it's a section of the word's card.
 */
export function ClassifierNote({ word, compact = false }: { word: Word; compact?: boolean }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const [opened, setOpened] = useState<Word | null>(null);
  const cardFor = useClassifierCard();
  const classifier = classifierFor(word);
  if (!classifier) return null;
  const thaiFont = singleThaiFontClass(fontStyle);

  if (compact) {
    return (
      <div className="text-sm text-txt-secondary">
        classifier{' '}
        <span className={`${thaiFont} font-semibold text-txt-primary`}>{classifier.thai}</span>{' '}
        {classifier.pronunciation}
      </div>
    );
  }

  const open = () => setOpened(cardFor(classifier.thai) ?? null);
  return (
    <WordSection title="Classifier">
      <SectionRow thai={classifier.thai} sound={classifier.pronunciation} note={`for ${classifier.usedFor}`} onClick={open} />
      <li className="px-3 py-2.5 text-txt-secondary">
        <span className={`${thaiFont} text-lg`}>
          {word.thai} <ThaiRun text="สอง" onOpen={setOpened} />{' '}
          <SentenceWord onOpen={open} className="font-semibold text-txt-primary">
            {classifier.thai}
          </SentenceWord>
        </span>
        <span className="text-sm"> (two)</span>
        <div className="text-[15px]">
          {word.pronunciation ?? word.romanization} sɔ̌ɔŋ {classifier.pronunciation}
        </div>
      </li>
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </WordSection>
  );
}
