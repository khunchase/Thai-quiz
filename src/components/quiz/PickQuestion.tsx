import { useMemo, useState } from 'react';
import type { Grade, QuizQuestion } from '../../types/quiz';
import type { Word } from '../../types/word';
import { fillBlank } from '../../data/conjunctions';
import { scoreId } from '../../lib/grammar-points';
import { compareSpelling } from '../../lib/spelling';
import { gradeForMultipleChoice, GRADE_GIVE_UP } from '../../lib/srs';
import { THAI_BREAK } from '../../lib/thai-break';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { ChipButton, GhostButton } from '../ui/Button';
import { AnswerRow } from './AnswerRow';
import { answerState } from './answer-style';
import { ExerciseLayout, StageMeaning, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { SentenceExplained } from './SentenceExplained';
import { TappablePieces, WithThai } from './ThaiWord';
import { WordPopup } from './WordBreakdown';
import { WordDetailsRow } from './ItemSheet';
import { fitThai } from './thai-size';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string) => void;
}

const GAVE_UP = Symbol('gave-up');

/** Pop quiz: pick a word's right spelling, or its missing end, or what fits a sentence written for a grammar point. */
export function PickQuestion({ question, onAnswered, ...frame }: Props) {
  const [selected, setSelected] = useState<string | typeof GAVE_UP | null>(null);
  const [showEnglish, setShowEnglish] = useState(!!question.sentence?.showEnglish);
  const [opened, setOpened] = useState<Word | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word, sentence, spelling, usage } = question;
  const start = spelling?.start ?? '';
  const { answer, choices } = (spelling ?? usage)!;

  const answered = selected !== null;
  const picked = typeof selected === 'string' ? selected : undefined;
  const fullThai = usage && sentence ? fillBlank(sentence, { thai: answer }) : word.thai;
  // An ending is another word's, so there's no spelling to compare.
  const notes = useMemo(
    () => (spelling && !start && picked && picked !== answer ? (compareSpelling(picked, word)?.notes ?? []) : []),
    [spelling, start, picked, answer, word]
  );

  function choose(choice: string) {
    if (answered) return;
    setSelected(choice);
    onAnswered(gradeForMultipleChoice(choice === answer), choice === answer, start + choice);
  }

  function giveUp() {
    if (answered) return;
    setSelected(GAVE_UP);
    onAnswered(GRADE_GIVE_UP, false);
  }

  const blank = answered ? (
    <span className="inline-block max-w-full mx-1 px-1.5 pt-1 rounded-[10px] bg-correct text-on-correct leading-normal">{answer}</span>
  ) : (
    <span className="inline-flex align-middle items-center justify-center w-14 h-9 mx-1 rounded-[10px] border-2 border-dashed border-edge text-txt-secondary text-xl font-semibold">
      ?
    </span>
  );
  const [before, after] = sentence?.thai.split('___') ?? [];
  const english = sentence?.english ?? '';

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={answered}
      result={answered ? [selected === GAVE_UP ? 'gave-up' : selected === answer ? 'right' : 'wrong', start + answer] : undefined}
      playText={fullThai}
      // A word's sound is what there is to spell; a sentence read out would give its answer away.
      playDisabled={!!usage && !answered}
      progressId={scoreId(question)}
      hideProgress={!answered}
    >
      {/* The hint is the word's card, which would show the answer. */}
      <WordStage label={usage ? 'Which one fits?' : start ? 'Finish the word' : 'Which spelling is right?'} hideHint={!answered}>
        {usage ? (
          <>
            <div className={`${thaiFont} w-full text-left pt-1 text-[28px] font-medium leading-normal`}>
              <TappablePieces text={before} english={english} onOpen={setOpened} />
              {THAI_BREAK}
              {blank}
              {THAI_BREAK}
              <TappablePieces text={after} english={english} onOpen={setOpened} />
            </div>
            {/* Keeps its room, so nothing moves when it's shown. */}
            <div className="relative w-full mt-1 min-h-11 text-left">
              <div className={`text-[17px] leading-6 text-txt-secondary ${answered || showEnglish ? '' : 'invisible'}`}>{english}</div>
              {!answered && !showEnglish && (
                <div className="absolute top-0 -left-3">
                  <GhostButton onClick={() => setShowEnglish(true)}>Show English</GhostButton>
                </div>
              )}
            </div>
          </>
        ) : (
          <>
            <StageMeaning text={word.english} />
            {start && (
              <div className={`${thaiFont} mt-2 text-[34px] font-medium leading-normal`}>
                {start}
                {blank}
              </div>
            )}
          </>
        )}
      </WordStage>

      <div className="flex flex-col">
        <div className="flex flex-col gap-2">
          {choices.map((choice) => (
            <AnswerRow key={choice} state={answerState(answered, choice === answer, choice === selected)} onClick={answered ? undefined : () => choose(choice)}>
              <span className={`${thaiFont} block font-medium leading-normal`} style={{ fontSize: fitThai(choice, '28px', 20) }}>
                {choice}
              </span>
            </AnswerRow>
          ))}
        </div>
        {!answered && (
          <UnderAnswers>
            <ChipButton onClick={giveUp}>I don't know</ChipButton>
          </UnderAnswers>
        )}
        {answered && (sentence?.why || notes.length > 0) && (
          <div className="mt-3 rounded-lg border border-transparent light:border-border bg-app-card px-4 py-3 text-[15px] leading-6">
            {(sentence?.why ? [sentence.why] : notes).map((note) => (
              <p key={note}>
                <WithThai text={note} thaiFont={thaiFont} onOpen={setOpened} />
              </p>
            ))}
          </div>
        )}
      </div>

      {answered && (usage ? <SentenceExplained text={fullThai} english={english} onOpen={setOpened} /> : <WordDetailsRow word={word} />)}
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </ExerciseLayout>
  );
}
