import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { SentenceExplained } from './SentenceExplained';
import { AnswerRow } from './AnswerRow';
import { answerState } from './answer-style';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { SentenceRomanization, TappableSentence, ToneColoredSentence, WithThai } from './ThaiWord';
import { WordPopup } from './WordBreakdown';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

const GAVE_UP = 'gave-up';

/** Someone says something in Thai: pick what to say back. */
export function ReplyQuestion({ question, onAnswered, ...frame }: Props) {
  /** The id of the choice picked. */
  const [selected, setSelected] = useState<string | null>(null);
  const [peek, setPeek] = useState<Word | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word, options = [] } = question;
  const { situation, line, answer, why } = question.reply!;
  const answered = selected !== null;
  const rightId = options.find((o) => o.text === answer.thai)?.word.id;
  const correct = selected === rightId;

  function choose(id: string) {
    if (answered) return;
    setSelected(id);
    onAnswered(gradeForMultipleChoice(id === rightId), id === rightId, options.find((o) => o.word.id === id)?.text);
  }

  function giveUp() {
    if (answered) return;
    setSelected(GAVE_UP);
    onAnswered(GRADE_GIVE_UP, false);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={answered}
      result={answered ? [selected === GAVE_UP ? 'gave-up' : correct ? 'right' : 'wrong', answer.thai] : undefined}
      playText={line.thai}
      sheet={{
        label: 'Hint: show what they said',
        content: (
          <div className="flex flex-col gap-5 pt-4 pb-6 text-center">
            {(answered ? [line, answer] : [line]).map((sentence) => (
              <div key={sentence.thai}>
                <div className={`${thaiFont} text-2xl leading-normal`}>
                  <TappableSentence text={sentence.thai} english={sentence.english} onOpen={setPeek} />
                </div>
                <div className="text-[15px] text-txt-secondary">
                  <SentenceRomanization sentence={sentence} />
                </div>
                <div className="mt-1 text-lg">{sentence.english}</div>
              </div>
            ))}
          </div>
        ),
      }}
    >
      <WordStage label="What would you say back?">
        <div className="w-full text-left text-[15px] leading-5 text-txt-secondary">{situation}</div>
        <div className={`${thaiFont} w-full text-left pt-1 text-[28px] font-medium leading-normal`}>
          <TappableSentence text={line.thai} english={line.english} onOpen={setPeek} />
        </div>
        {/* Keeps its room, so nothing moves when it's shown. */}
        <div className={`w-full text-left mt-1 text-[17px] leading-6 text-txt-secondary ${answered ? '' : 'invisible'}`}>{line.english}</div>
      </WordStage>

      <div className="flex flex-col">
        <div className="flex flex-col gap-2">
          {options.map((option) => {
            const state = answerState(answered, option.word.id === rightId, option.word.id === selected);
            const { english } = option.word;
            return (
              <AnswerRow
                key={option.word.id}
                state={state}
                audio={answered ? option.text : undefined}
                meaning={english}
                onClick={answered ? undefined : () => choose(option.word.id)}
              >
                <span className={`${thaiFont} block text-[22px] leading-normal`}>
                  {answered ? (
                    <TappableSentence text={option.text} english={english} onOpen={setPeek} />
                  ) : (
                    <ToneColoredSentence text={option.text} english={english} />
                  )}
                </span>
                {answered && state !== 'wrong' && <span className="block pb-1 text-sm font-normal">{english}</span>}
              </AnswerRow>
            );
          })}
        </div>
        <UnderAnswers>{answered ? 'Tap any word to see its card' : <GhostButton onClick={giveUp}>I don't know</GhostButton>}</UnderAnswers>
        {answered && <p className="rounded-lg bg-app-card px-4 py-3 text-[15px] leading-6"><WithThai text={why} thaiFont={thaiFont} onOpen={setPeek} /></p>}
      </div>

      {answered && <SentenceExplained title="What they said" text={line.thai} english={line.english} onOpen={setPeek} />}
      {answered && <SentenceExplained title="The answer" text={answer.thai} english={answer.english} onOpen={setPeek} />}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}
