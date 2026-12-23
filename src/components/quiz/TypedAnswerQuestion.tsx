import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForTyped, GRADE_GIVE_UP } from '../../lib/srs';
import { isThaiAnswerCorrect } from '../../lib/answer';
import { GhostButton } from '../ui/Button';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { ANSWER_STYLE, spokenResult } from './answer-style';
import { ExerciseLayout, StageMeaning, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { TypedAnswerResult } from './TypedAnswerResult';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string) => void;
}

type Result = 'correct' | 'incorrect' | 'gave-up';

interface Pending {
  grade: Grade;
  correct: boolean;
  answer?: string;
}

/** An English word to type in Thai. Sets saved before typing was Thai-only may hold the other direction; it's ignored. */
export function TypedAnswerQuestion({ question, onAnswered, ...frame }: Props) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word } = question;

  function submit() {
    if (result || !value.trim()) return;
    const correct = isThaiAnswerCorrect(value, word.thai);
    setResult(correct ? 'correct' : 'incorrect');
    setPending({ grade: gradeForTyped(correct), correct, answer: value.trim() });
  }

  function giveUp() {
    if (result) return;
    setResult('gave-up');
    setPending({ grade: GRADE_GIVE_UP, correct: false });
  }

  function next() {
    if (!pending) return;
    onAnswered(pending.grade, pending.correct, pending.answer);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={!!result}
      spoken={result ? spokenResult(result === 'correct' ? 'right' : result === 'incorrect' ? 'wrong' : 'gave-up', word.thai) : ''}
      pendingGrade={pending?.grade}
      onNext={next}
      action={result ? undefined : { label: 'Check', onClick: submit, disabled: !value.trim() }}
      playText={word.thai}
      // Hearing the Thai would give away the spelling.
      playDisabled={!result}
    >
      {/* The card doesn't fill the screen here, so the box below stays above the phone's keyboard. */}
      <div className={result ? '' : 'min-h-64 flex flex-col'}>
        <WordStage label="Type it in Thai" hideTools={!!result}>
          <StageMeaning text={word.english} />
        </WordStage>
      </div>
      {result ? (
        <TypedAnswerResult word={word} typed={result === 'incorrect' ? value : undefined} correct={result === 'correct'} />
      ) : (
        <div className={`h-14 rounded-lg border flex items-center has-focus-visible:outline-2 outline-offset-2 outline-txt-primary ${ANSWER_STYLE.open}`}>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            autoFocus
            enterKeyHint="done"
            lang="th"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Your answer in Thai"
            placeholder="พิมพ์ภาษาไทย"
            className={`${thaiFont} flex-1 min-w-0 h-full rounded-[inherit] bg-transparent px-4 text-2xl outline-none!`}
          />
          {/* The phone's keyboard covers the Check below, so there's one here too while typing. */}
          {value.trim() && (
            <button type="button" onClick={submit} className="h-11 mr-1.5 px-4 shrink-0 rounded-xl bg-app-surface font-semibold">
              Check
            </button>
          )}
        </div>
      )}
      {!result && (
        <UnderAnswers>
          <GhostButton onClick={giveUp}>I don't know</GhostButton>
        </UnderAnswers>
      )}
    </ExerciseLayout>
  );
}
