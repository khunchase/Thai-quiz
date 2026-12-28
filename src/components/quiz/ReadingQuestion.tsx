import { useState } from 'react';
import type { Grade } from '../../types/quiz';
import type { Reading, ReadingLine } from '../../types/reading';
import type { Word } from '../../types/word';
import { shuffle } from '../../lib/shuffle';
import { gradeForMultipleChoice, GRADE_GIVE_UP } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { SolvedButton } from './SolvedButton';
import { AnswerRow } from './AnswerRow';
import { answerState } from './answer-style';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { StoryText } from './StoryText';
import { TappableSentence, ToneColoredSentence, WithThai } from './ThaiWord';
import { WordPopup } from './WordBreakdown';

interface Props extends ExerciseFrame {
  reading: Reading;
  /** Which of the story's questions, from 0. */
  index: number;
  onAnswered: (grade: Grade, correct: boolean) => void;
}

/** A question about a story, which Hint shows again. */
export function ReadingQuestion({ reading, index, onAnswered, ...frame }: Props) {
  const question = reading.questions[index];
  const { answer, why } = question;
  const [options] = useState(() => shuffle([answer, ...question.wrong]));
  const [selected, setSelected] = useState<ReadingLine | 'gave-up' | null>(null);
  const [peek, setPeek] = useState<Word | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const answered = selected !== null;

  function choose(picked: ReadingLine | 'gave-up') {
    if (answered) return;
    setSelected(picked);
    const correct = picked === answer;
    onAnswered(picked === 'gave-up' ? GRADE_GIVE_UP : gradeForMultipleChoice(correct), correct);
  }

  return (
    <ExerciseLayout
      {...frame}
      // Only names the question: nothing about the word itself is shown.
      word={{ id: `${reading.id}:${index}`, ...question, romanization: '', categoryId: '' }}
      hideProgress
      answered={answered}
      result={answered ? [selected === 'gave-up' ? 'gave-up' : selected === answer ? 'right' : 'wrong', answer.thai] : undefined}
      playText={question.thai}
      sheet={{ label: 'Show the story', content: <div className="pt-4 pb-6"><StoryText reading={reading} /></div> }}
    >
      <WordStage label="About the story">
        <div className={`${thaiFont} text-[26px] font-medium leading-normal`}>
          <TappableSentence text={question.thai} english={question.english} onOpen={setPeek} />
        </div>
        {/* Keeps its room, so nothing moves when it's shown. */}
        <div className={`mt-1 text-[17px] leading-6 text-txt-secondary text-balance ${answered ? '' : 'invisible'}`}>{question.english}</div>
      </WordStage>

      <div className="flex flex-col">
        <div className="flex flex-col gap-2">
          {options.map((option) => {
            const state = answerState(answered, option === answer, option === selected);
            return (
              <AnswerRow
                key={option.thai}
                state={state}
                audio={answered ? option.thai : undefined}
                meaning={option.english}
                onClick={answered ? undefined : () => choose(option)}
              >
                <span className={`${thaiFont} block text-[20px] leading-normal`}>
                  {answered ? (
                    <TappableSentence text={option.thai} english={option.english} onOpen={setPeek} />
                  ) : (
                    <ToneColoredSentence text={option.thai} english={option.english} />
                  )}
                </span>
                {answered && state !== 'wrong' && <span className="block pb-1 text-sm font-normal">{option.english}</span>}
              </AnswerRow>
            );
          })}
        </div>
        <UnderAnswers>
          {answered ? 'Tap the light bulb to see the story' : (
            <div className="flex flex-wrap justify-center gap-x-2">
              <GhostButton onClick={() => choose('gave-up')}>I don't know</GhostButton>
              <SolvedButton />
            </div>
          )}
        </UnderAnswers>
        {answered && <p className="rounded-lg bg-app-card px-4 py-3 text-[15px] leading-6"><WithThai text={why} thaiFont={thaiFont} onOpen={setPeek} /></p>}
      </div>
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}
