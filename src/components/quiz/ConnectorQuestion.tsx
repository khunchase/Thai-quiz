import { Fragment, useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import { gradeForMultipleChoice, GRADE_GIVE_UP, GRADE_KNOWN, type ScheduleOptions } from '../../lib/srs';
import { CONNECTOR_GROUP_LABELS, CONNECTOR_INFO, fillBlank } from '../../data/conjunctions';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { CheckIcon, CloseIcon } from '../ui/icons';
import { AnswerRow } from './AnswerRow';
import { answerState, spokenResult } from './answer-style';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { WordDetailPopup, type ReviewStatus } from './MultipleChoiceQuestion';
import { ToneColoredSentence } from './ThaiWord';
import { fitThai } from './thai-size';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
  onMarkWord?: (wordId: string, grade: Grade, correct: boolean) => void;
}

const GAVE_UP = Symbol('gave-up');

interface Pending {
  grade: Grade;
  correct: boolean;
  answer?: string;
  markedKnown?: boolean;
}

/**
 * Clause ___ clause: pick the connector that gives the sentence its meaning.
 * A 'context' question is the same, with any word blanked out of its example sentence.
 */
export function ConnectorQuestion({ question, onAnswered, onMarkWord, ...frame }: Props) {
  const [selected, setSelected] = useState<string | typeof GAVE_UP | null>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [reviewed, setReviewed] = useState<Record<string, ReviewStatus>>({});
  const [detailWord, setDetailWord] = useState<Word | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word, sentence, options = [] } = question;
  if (!sentence) return null;

  const answered = selected !== null;
  const correct = selected === word.id;
  const [before, after] = sentence.thai.split('___');
  const group = question.type === 'connector' ? CONNECTOR_INFO[word.id]?.group : undefined;

  function choose(wordId: string) {
    if (answered) return;
    setSelected(wordId);
    const isRight = wordId === word.id;
    setPending({ grade: gradeForMultipleChoice(isRight), correct: isRight, answer: wordId });
  }

  function giveUp() {
    if (answered) return;
    setSelected(GAVE_UP);
    setPending({ grade: GRADE_GIVE_UP, correct: false });
  }

  function next() {
    if (!pending) return;
    onAnswered(pending.grade, pending.correct, pending.answer, { markedKnown: pending.markedKnown });
  }

  // Same as the Words quiz: swiping the question word replaces its grade; other words are recorded straight away.
  function reviewWord(wordId: string, status: ReviewStatus) {
    if (reviewed[wordId]) return;
    setReviewed((r) => ({ ...r, [wordId]: status }));
    if (wordId === word.id) {
      setPending(
        (p) => p && { ...p, grade: status === 'known' ? GRADE_KNOWN : GRADE_GIVE_UP, markedKnown: status === 'known' }
      );
    } else if (status === 'known') onMarkWord?.(wordId, GRADE_KNOWN, true);
    else onMarkWord?.(wordId, GRADE_GIVE_UP, false);
    setDetailWord(null);
  }

  // The blank isn't filled in; it just gets a ✓ or a ✕.
  let blankStyle = 'border-dashed border-edge text-txt-secondary';
  if (answered) blankStyle = correct ? 'border-right bg-right text-on-right' : 'border-edge text-txt-secondary';
  const BlankIcon = correct ? CheckIcon : CloseIcon;

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={answered}
      spoken={answered ? spokenResult(selected === GAVE_UP ? 'gave-up' : correct ? 'right' : 'wrong', word.thai) : ''}
      pendingGrade={pending?.grade}
      pendingOptions={{ markedKnown: pending?.markedKnown }}
      onNext={next}
      ownTools
      playText={fillBlank(sentence, word)}
      // Hearing the sentence would give the answer away.
      playDisabled={!answered}
    >
      <WordStage label="Which word fits?">
        <div className={`${thaiFont} pt-1 text-[28px] font-medium leading-normal`}>
          <ToneColoredSentence text={before} />
          <span
            className={`inline-flex align-middle items-center justify-center w-14 h-9 mx-1 rounded-[10px] border-2 text-xl font-semibold ${blankStyle}`}
          >
            {answered ? <BlankIcon className="w-5 h-5 [stroke-width:2.6]" /> : '?'}
          </span>
          <ToneColoredSentence text={after ?? ''} />
        </div>
        <div className="mt-1 text-[17px] leading-6 text-txt-secondary text-balance">
          <Highlighted text={sentence.english} />
        </div>
      </WordStage>

      <div className="flex flex-col">
        <div className="flex flex-col gap-2">
          {options.map((option) => (
            <AnswerRow
              key={option.word.id}
              state={answerState(answered, option.word.id === word.id, option.word.id === selected)}
              marked={reviewed[option.word.id]}
              audio={option.text}
              // Before answering a tap picks it; after, a tap opens its card.
              onClick={() => (answered ? setDetailWord(option.word) : choose(option.word.id))}
            >
              <span className={`${thaiFont} block font-medium leading-normal`} style={{ fontSize: fitThai(option.text, '28px', 20) }}>
                {option.text}
              </span>
            </AnswerRow>
          ))}
        </div>
        <UnderAnswers>
          {answered ? (
            <>
              {group && (
                <span className="text-sm">
                  Relationship: <span className="text-txt-primary font-semibold">{CONNECTOR_GROUP_LABELS[group]}</span>
                </span>
              )}
              {group ? 'Tap a word to see details' : 'Tap a word to see details, then swipe to mark it known or to learn'}
            </>
          ) : (
            <GhostButton onClick={giveUp}>I don't know</GhostButton>
          )}
        </UnderAnswers>
      </div>

      {detailWord && (
        <WordDetailPopup
          word={detailWord}
          reviewStatus={reviewed[detailWord.id]}
          onClose={() => setDetailWord(null)}
          onReview={(status) => reviewWord(detailWord.id, status)}
        />
      )}
    </ExerciseLayout>
  );
}

/** Renders "[When] I was young" with the bracketed words highlighted. */
function Highlighted({ text }: { text: string }) {
  const parts = text.split(/\[([^\]]+)\]/);
  return (
    <>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="text-txt-primary font-semibold underline decoration-2 underline-offset-4">
            {part}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        )
      )}
    </>
  );
}
