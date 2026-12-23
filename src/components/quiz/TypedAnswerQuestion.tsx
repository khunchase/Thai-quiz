import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForTyped, GRADE_GIVE_UP } from '../../lib/srs';
import { isThaiAnswerCorrect } from '../../lib/answer';
import { GhostButton } from '../ui/Button';
import { CheckIcon } from '../ui/icons';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { AnswerMark } from './AnswerRow';
import { ANSWER_STYLE, spokenResult } from './answer-style';
import { ExerciseLayout, StageMeaning, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';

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

  const state = result === null ? 'open' : result === 'correct' ? 'right' : 'wrong';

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
      <div className="min-h-64 flex flex-col">
        <WordStage label="Type it in Thai">
          <StageMeaning text={word.english} />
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
            lang="th"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Your answer in Thai"
            placeholder="พิมพ์ภาษาไทย"
            // Safari greys out disabled inputs on its own; opacity and fill undo that.
            className={`${thaiFont} flex-1 min-w-0 h-full rounded-[inherit] bg-transparent px-4 text-2xl outline-none! opacity-100 [-webkit-text-fill-color:currentColor] ${
              state === 'wrong' ? 'line-through' : ''
            }`}
          />
          {/* The phone's keyboard covers the Check below, so there's one here too while typing. */}
          {!result && value.trim() && (
            <button type="button" onClick={submit} className="h-11 mr-1.5 px-4 shrink-0 rounded-xl bg-app-surface font-semibold">
              Check
            </button>
          )}
          {result && (
            <span className="pr-4">
              <AnswerMark state={state} />
            </span>
          )}
        </div>
      )}
      {(result === 'incorrect' || result === 'gave-up') && (
        <div className={`rounded-lg border px-4 py-2 flex items-center gap-3 ${ANSWER_STYLE.right}`}>
          <span className="flex-1 min-w-0">
            <span className={`${thaiFont} block text-3xl font-medium leading-normal wrap-anywhere`}>{word.thai}</span>
            <span className="block text-lg wrap-anywhere">{word.pronunciation ?? word.romanization}</span>
          </span>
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
