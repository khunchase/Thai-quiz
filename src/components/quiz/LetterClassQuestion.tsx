import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { consonantClass, withoutTones, type ConsonantClass } from '../../lib/tone';
import { CLASS_MNEMONIC, classTip, consonantFor, lettersOfClass } from '../../lib/letter-classes';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { WithThai } from './ThaiWord';
import { GhostButton } from '../ui/Button';
import { AnswerMark } from './AnswerRow';
import { ANSWER_STYLE, answerState, spokenResult } from './answer-style';
import { WordDetails } from './ItemSheet';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

const CLASSES: { cls: ConsonantClass; label: string }[] = [
  { cls: 'mid', label: 'Mid' },
  { cls: 'high', label: 'High' },
  { cls: 'low', label: 'Low' },
];

const LABEL = Object.fromEntries(CLASSES.map((c) => [c.cls, c.label])) as Record<ConsonantClass, string>;

/** One consonant, answered with its class: mid, high or low. */
export function LetterClassQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const thaiFont = singleThaiFontClass(fontStyle);
  const consonant = consonantFor(question.word.id)!;
  const cls = consonantClass(consonant.letter);
  const [pick, setPick] = useState<ConsonantClass | null>(null);
  const [gaveUp, setGaveUp] = useState(false);

  const done = gaveUp || pick !== null;
  const correct = pick === cls;
  const mnemonic = cls === 'low' ? null : CLASS_MNEMONIC[cls];
  const tip = classTip(consonant.letter);

  // The name without its tones or its class, or the hint would be the answer.
  const hint = {
    ...question.word,
    pronunciation: undefined,
    romanization: withoutTones(consonant.pronunciation),
    english: consonant.english,
  };

  function choose(picked: ConsonantClass) {
    setPick(picked);
    onAnswered(gradeForMultipleChoice(picked === cls), picked === cls, picked);
  }

  function giveUp() {
    setGaveUp(true);
    onAnswered(GRADE_GIVE_UP, false);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={question.word}
      answered={done}
      spoken={done ? spokenResult(gaveUp ? 'gave-up' : correct ? 'right' : 'wrong', `${LABEL[cls]} class`) : ''}
      // Every high-class name is said with a rising tone, so its color, like its sound, would give the class away.
      hideTones={!done}
      sheet={done ? undefined : { label: 'Hint: show the letter\'s name', content: <WordDetails word={hint} /> }}
      playText={`${consonant.letter} ${consonant.nameWord}`}
      playDisabled={!done}
    >
      <WordStage label="Which class is this letter?">
        <span className={`${thaiFont} text-[clamp(72px,12dvh,104px)] leading-[1.4] font-medium`}>{consonant.letter}</span>
        <span className="text-txt-secondary text-base">
          <span className={`${thaiFont} text-lg`}>
            {consonant.letter} {consonant.nameWord}
          </span>
          {done && <> · {consonant.pronunciation}</>} · {consonant.english}
        </span>
      </WordStage>

      <div className="flex flex-col">
        <div className="grid grid-cols-3 gap-2">
          {CLASSES.map((c) => {
            const state = answerState(done, c.cls === cls, c.cls === pick);
            return (
              <button
                key={c.cls}
                type="button"
                onClick={() => choose(c.cls)}
                disabled={done}
                className={`h-16 rounded-lg border flex items-center justify-center gap-1.5 text-lg font-medium transition-colors active:bg-app-surface ${ANSWER_STYLE[state]}`}
              >
                <span className={state === 'wrong' ? 'line-through' : ''}>{c.label}</span>
                <AnswerMark state={state} className="w-5 h-5" />
              </button>
            );
          })}
        </div>
        {!done && (
          <UnderAnswers>
            <GhostButton onClick={giveUp}>I don't know</GhostButton>
          </UnderAnswers>
        )}
      </div>

      {done && (
        <div className="flex flex-col gap-3 pb-3">
          {tip && <div className="text-txt-secondary text-[15px] leading-relaxed"><WithThai text={tip} thaiFont={thaiFont} /></div>}

          <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 py-3 flex flex-col gap-2">
            <div className="text-base font-semibold">{LABEL[cls]} class letters</div>
            <div className={`${thaiFont} text-2xl leading-normal text-txt-secondary flex flex-wrap gap-x-2.5`}>
              {lettersOfClass(cls).map((l) => (
                <span
                  key={l}
                  className={l === consonant.letter ? 'text-txt-primary font-semibold underline decoration-2 underline-offset-8' : ''}
                >
                  {l}
                </span>
              ))}
            </div>
            {mnemonic ? (
              <div className="text-[15px] text-txt-secondary leading-relaxed border-t border-border pt-2">
                <div>Remember it with:</div>
                <div className={`${thaiFont} text-lg text-txt-primary`}>{mnemonic.thai}</div>
                <div>{mnemonic.romanization}</div>
                <div>“{mnemonic.english}”</div>
              </div>
            ) : (
              <div className="text-[15px] text-txt-secondary leading-relaxed border-t border-border pt-2">
                Low class is everything that isn't mid or high — learn the {lettersOfClass('mid').length} mid and{' '}
                {lettersOfClass('high').length} high letters and the other {lettersOfClass('low').length} are low.
              </div>
            )}
          </div>
        </div>
      )}
    </ExerciseLayout>
  );
}
