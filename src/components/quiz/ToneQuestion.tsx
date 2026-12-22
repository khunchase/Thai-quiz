import { useMemo, useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Tone } from '../../lib/tone';
import { toneQuizSyllables } from '../../lib/tone';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { CheckIcon } from '../ui/icons';
import { AnswerMark } from './AnswerRow';
import { spokenResult } from './answer-style';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { SyllableRow } from './ToneExplanation';
import { WordDetailsRow } from './ItemSheet';
import { ToneContour } from './ToneContour';
import { TonePicker } from './TonePicker';
import { TONE_LABEL as LABEL, TONE_STYLE } from './tone-style';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

/**
 * Name the tone of each syllable of a word, one syllable at a time: the
 * current syllable is highlighted, each pick is marked straight away, and
 * once the word is done every syllable's reasoning is shown.
 */
export function ToneQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const toneColors = useSettingsStore((s) => s.settings.toneColors);
  const { word } = question;
  const syllables = useMemo(() => toneQuizSyllables(word.thai, word.pronunciation) ?? [], [word]);
  const [picks, setPicks] = useState<Tone[]>([]);
  const [gaveUp, setGaveUp] = useState(false);
  const thaiFont = singleThaiFontClass(fontStyle);

  // A long word gets smaller boxes, four to a row, so the tones to pick stay on screen and an answer moves nothing.
  const many = syllables.length > 3;

  const done = gaveUp || picks.length === syllables.length;
  const current = done ? -1 : picks.length;
  const allRight = !gaveUp && picks.every((p, i) => p === syllables[i].tone);
  const grade: Grade | null = !done ? null : gaveUp ? GRADE_GIVE_UP : gradeForMultipleChoice(allRight);
  const rightCount = picks.filter((p, i) => p === syllables[i].tone).length;

  function pick(tone: Tone) {
    if (done) return;
    setPicks((p) => [...p, tone]);
  }

  function next() {
    if (grade === null) return;
    onAnswered(grade, allRight, picks.map((t) => LABEL[t]).join(' '));
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={done}
      spoken={done ? spokenResult(gaveUp ? 'gave-up' : allRight ? 'right' : 'wrong', syllables.map((s) => LABEL[s.tone]).join(', ')) : ''}
      pendingGrade={grade}
      onNext={next}
      hideTones={!done}
      playText={word.thai}
      // Hearing it would give the tones away.
      playDisabled={!done}
    >
      <WordStage label={syllables.length > 1 ? 'Pick the tone of each syllable' : 'Pick the tone'}>
        <div className={`w-full flex flex-wrap justify-center pt-2 ${many ? 'gap-1.5' : 'gap-2'}`}>
          {syllables.map((s, i) => {
            const answered = i < picks.length || gaveUp;
            const color = toneColors ? TONE_STYLE[s.tone].text : 'text-txt-primary';
            const right = i < picks.length && picks[i] === s.tone;
            return (
              <div
                key={i}
                aria-current={i === current ? 'step' : undefined}
                className={`${many ? 'w-[calc((100%-18px)/4)]' : 'min-w-[84px] px-2'} rounded-lg border-2 pt-1 pb-2 flex flex-col items-center ${
                  i === current ? 'border-txt-primary bg-app-surface light:bg-app-bg' : 'border-border'
                }`}
              >
                <span
                  className={`${thaiFont} ${many ? 'text-[28px]' : 'text-[44px]'} font-medium leading-[1.5] ${
                    answered ? color : i === current ? 'text-txt-primary' : 'text-txt-secondary'
                  }`}
                >
                  {s.thai}
                </span>
                <span className={`min-h-[74px] flex flex-col items-center justify-start gap-1 font-medium ${many ? 'text-xs' : 'text-sm'}`}>
                  {answered ? (
                    <>
                      <span className={`flex flex-col items-center gap-1 text-base leading-5 ${color}`}>
                        {s.pronunciation}
                        {toneColors && <ToneContour tone={s.tone} className="w-9 h-4" />}
                      </span>
                      {right ? (
                        <span className={`h-6 rounded-full bg-right text-on-right inline-flex items-center font-semibold ${many ? 'px-1 gap-px' : 'px-2 gap-1'}`}>
                          <AnswerMark state="right" className={many ? 'w-3 h-3' : 'w-4 h-4'} />
                          {LABEL[s.tone]}
                        </span>
                      ) : (
                        <>
                          {i < picks.length && (
                            <span className={`inline-flex items-center text-txt-secondary ${many ? 'gap-px' : 'gap-1'}`}>
                              <AnswerMark state="wrong" className={many ? 'w-3 h-3' : 'w-4 h-4'} />
                              <span className="line-through">{LABEL[picks[i]]}</span>
                            </span>
                          )}
                          <span className="font-semibold">{LABEL[s.tone]}</span>
                        </>
                      )}
                    </>
                  ) : i === current ? (
                    <span className="pt-2 text-xl font-semibold">?</span>
                  ) : null}
                </span>
              </div>
            );
          })}
        </div>
        <div className="mt-2 text-base text-txt-secondary">{word.english}</div>
      </WordStage>

      {!done && (
        <div className="flex flex-col">
          <TonePicker onPick={pick} />
          <UnderAnswers>
            <GhostButton onClick={() => setGaveUp(true)}>I don't know</GhostButton>
          </UnderAnswers>
        </div>
      )}

      {done && (
        <div className="flex flex-col gap-3 pb-3">
          <div className="flex items-center justify-center gap-1.5 text-lg font-semibold">
            {allRight && <CheckIcon className="w-5 h-5 [stroke-width:2.6]" />}
            {allRight ? 'Correct!' : gaveUp ? 'Here’s why' : `${rightCount} of ${syllables.length} right`}
          </div>
          <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 py-2 flex flex-col">
            {syllables.map((s, i) => (
              <SyllableRow key={i} s={s} thaiFont={thaiFont} />
            ))}
          </div>
          <WordDetailsRow word={word} />
        </div>
      )}
    </ExerciseLayout>
  );
}
