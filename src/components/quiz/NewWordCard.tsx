import { useEffect, useState } from 'react';
import type { QuizQuestion } from '../../types/quiz';
import type { Word } from '../../types/word';
import { examplesOf } from '../../data/example-sentences';
import { hasThaiVoice, speakThai } from '../../lib/speech';
import { canListen } from '../../lib/use-learner';
import { useSettingsStore } from '../../stores/settings-store';
import { ExerciseLayout, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { ExampleLine, WordHead } from './ItemSheet';
import { WordPopup } from './WordBreakdown';
import { WordSection } from './WordSection';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  /** "I know this": the word's question isn't asked. */
  onKnown: () => void;
}

/** Introduces a word before its first question: nothing to answer, and its sound plays by itself. */
export function NewWordCard({ question, onKnown, title, onExit, onNext }: Props) {
  const { word } = question;
  const [example] = examplesOf(word);
  const [spoken, setSpoken] = useState('');
  const [opened, setOpened] = useState<Word | null>(null);

  useEffect(() => {
    if (canListen(useSettingsStore.getState().settings, hasThaiVoice())) speakThai(word.thai);
    // Set after the first draw, since screen readers only announce a change.
    const timer = setTimeout(() => setSpoken(`New word: ${word.english}`), 100);
    return () => clearTimeout(timer);
  }, [word.thai, word.english]);

  return (
    <ExerciseLayout
      title="New word"
      subtitle={title}
      onExit={onExit}
      onNext={onNext}
      answered
      word={word}
      playText={word.thai}
      spoken={spoken}
      hideProgress
      secondaryAction={{ label: 'I know this', onClick: onKnown }}
    >
      <WordStage>
        <WordHead word={word} />
      </WordStage>
      {example && (
        <WordSection title="Example">
          <ExampleLine word={word} example={example} onOpen={setOpened} />
        </WordSection>
      )}
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </ExerciseLayout>
  );
}
