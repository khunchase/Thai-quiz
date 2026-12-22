import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForTyped, GRADE_GIVE_UP } from '../../lib/srs';
import { isRomanizationCorrect, isTypedAnswerCorrect } from '../../lib/answer';
import { GhostButton } from '../ui/Button';
import { CheckIcon } from '../ui/icons';
import { useSettingsStore } from '../../stores/settings-store';
import { AnswerMark } from './AnswerRow';
import { ANSWER_STYLE, spokenResult } from './answer-style';
import { ExerciseLayout, StageMeaning, StageWord, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { Romanization } from './Romanization';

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

export function TypedAnswerQuestion({ question, onAnswered, ...frame }: Props) {
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const scriptPractice = useSettingsStore((s) => s.settings.scriptPracticeMode);
  const { word, direction } = question;

  const correctAnswer = direction === 'th-en' ? word.english : word.romanization;
  const showRomanization = direction === 'th-en' && !scriptPractice;

  function submit() {
    if (result || !value.trim()) return;
    const correct =
      direction === 'th-en'
        ? isTypedAnswerCorrect(value, correctAnswer)
        : isRomanizationCorrect(value, [word.romanization, word.pronunciation ?? word.romanization]);
    setResult(correct ? 'correct' : 'incorrect');
    setPending({ grade: gradeForTyped(correct), correct, answer: value });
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

  const state = result === null ? 'open' : result === 'correct' ? 'right' : 'wrong';

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={!!result}
      spoken={result ? spokenResult(result === 'correct' ? 'right' : result === 'incorrect' ? 'wrong' : 'gave-up', correctAnswer) : ''}
      pendingGrade={pending?.grade}
      onNext={next}
      action={result ? undefined : { label: 'Check', onClick: submit, disabled: !value.trim() }}
      ownTools
      playText={word.thai}
      // Hearing the Thai would give away the romanization.
      playDisabled={direction === 'en-th' && !result}
    >
      {/* The card doesn't fill the screen here, so the box below stays above the phone's keyboard. */}
      <div className="min-h-64 flex flex-col">
        <WordStage label={direction === 'th-en' ? 'Type the meaning' : 'Type the romanization'}>
          {direction === 'th-en' ? (
            <StageWord text={word.thai} pronunciation={word.pronunciation} />
          ) : (
            <StageMeaning text={word.english} />
          )}
          {showRomanization && <Romanization word={word} />}
        </WordStage>
      </div>
      {/* Giving up with nothing typed leaves no answer to mark. */}
      {!(result === 'gave-up' && !value.trim()) && (
        <div className={`h-14 rounded-lg border flex items-center has-focus-visible:outline-2 outline-offset-2 outline-txt-primary ${ANSWER_STYLE[state]}`}>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            disabled={!!result}
            autoFocus
            enterKeyHint="done"
            autoCapitalize="none"
            aria-label={direction === 'th-en' ? 'The English meaning' : 'The romanization'}
            placeholder={direction === 'th-en' ? 'Type the English meaning' : 'Type the romanization'}
            // Safari greys out disabled inputs on its own; opacity and fill undo that.
            className={`flex-1 min-w-0 h-full rounded-[inherit] bg-transparent px-4 text-lg outline-none! opacity-100 [-webkit-text-fill-color:currentColor] ${
              state === 'wrong' ? 'line-through' : ''
            }`}
          />
          {result && (
            <span className="pr-4">
              <AnswerMark state={state} />
            </span>
          )}
        </div>
      )}
      {(result === 'incorrect' || result === 'gave-up') && (
        <div className={`min-h-14 rounded-lg border px-4 py-2 flex items-center gap-3 text-lg ${ANSWER_STYLE.right}`}>
          <span className="flex-1 min-w-0">{correctAnswer}</span>
          <span role="img" aria-label="Correct answer" className="shrink-0">
            <CheckIcon className="w-6 h-6 [stroke-width:2.6]" />
          </span>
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
