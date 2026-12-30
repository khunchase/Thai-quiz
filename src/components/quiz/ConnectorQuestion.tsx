import { Fragment, useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import { gradeForMultipleChoice, GRADE_GIVE_UP, GRADE_KNOWN, type ScheduleOptions } from '../../lib/srs';
import { CONNECTOR_GROUP_LABELS, CONNECTOR_INFO, fillBlank } from '../../data/conjunctions';
import { CONNECTOR_NOTES } from '../../data/connector-usage';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { ChipButton, GhostButton } from '../ui/Button';
import { SentenceExplained } from './SentenceExplained';
import { AnswerRow } from './AnswerRow';
import { answerState } from './answer-style';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { WordDetailPopup, type ReviewStatus } from './MultipleChoiceQuestion';
import { Sentences, TappablePieces, WithThai } from './ThaiWord';
import { WordPopup } from './WordBreakdown';
import { fitThai } from './thai-size';
import { THAI_BREAK } from '../../lib/thai-break';
import { splitSentences } from '../../lib/sentence-ends';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
  onMarkWord?: (wordId: string, grade: Grade, correct: boolean) => void;
}

const GAVE_UP = Symbol('gave-up');

/**
 * Clause ___ clause: pick the connector that gives the sentence its meaning.
 * A 'context' question is the same, with any word blanked out of its example sentence.
 */
export function ConnectorQuestion({ question, onAnswered, onMarkWord, ...frame }: Props) {
  const [selected, setSelected] = useState<string | typeof GAVE_UP | null>(null);
  const [reviewed, setReviewed] = useState<Record<string, ReviewStatus>>({});
  const [detailWord, setDetailWord] = useState<Word | null>(null);
  /** A word of the sentence that isn't one of the choices. */
  const [peek, setPeek] = useState<Word | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word, sentence, options = [] } = question;
  const [showEnglish, setShowEnglish] = useState(!!sentence?.showEnglish);
  if (!sentence) return null;
  const { english } = sentence;

  const answered = selected !== null;
  const correct = selected === word.id;
  const answer = sentence.form ?? word.thai;
  const [before, after] = sentence.thai.split('___');
  const group = question.type === 'connector' ? CONNECTOR_INFO[word.id]?.group : undefined;
  const note = sentence.why ?? (group && CONNECTOR_NOTES[word.id].differs);

  function choose(wordId: string) {
    if (answered) return;
    setSelected(wordId);
    const isRight = wordId === word.id;
    onAnswered(gradeForMultipleChoice(isRight), isRight, wordId);
  }

  function giveUp() {
    if (answered) return;
    setSelected(GAVE_UP);
    onAnswered(GRADE_GIVE_UP, false);
  }

  // Same as the Words quiz: swiping the question word replaces its grade; other words are recorded straight away.
  function reviewWord(wordId: string, status: ReviewStatus) {
    if (reviewed[wordId]) return;
    setReviewed((r) => ({ ...r, [wordId]: status }));
    if (wordId === word.id) {
      const known = status === 'known';
      const picked = typeof selected === 'string' ? selected : undefined;
      onAnswered(known ? GRADE_KNOWN : GRADE_GIVE_UP, correct, picked, { markedKnown: known });
    } else if (status === 'known') onMarkWord?.(wordId, GRADE_KNOWN, true);
    else onMarkWord?.(wordId, GRADE_GIVE_UP, false);
    setDetailWord(null);
  }

  // Once answered, one of the choices opens the card its row does, where swiping grades this question.
  function openWord(tapped: Word) {
    const option = answered && options.find((o) => o.word.id === tapped.id);
    if (option) setDetailWord(option.word);
    else setPeek(tapped);
  }

  // The whole sentence tells whether its spaces end sentences or are only pauses.
  const hasEnds = splitSentences(sentence.thai, english).length > 1;
  const clause = (text: string) => (
    <Sentences sentences={hasEnds ? text.split(' ') : [text]}>
      {(part) => <TappablePieces text={part} english={english} onOpen={openWord} />}
    </Sentences>
  );

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={answered}
      result={answered ? [selected === GAVE_UP ? 'gave-up' : correct ? 'right' : 'wrong', answer] : undefined}
      playText={fillBlank(sentence, word)}
      // Hearing the sentence would give the answer away.
      playDisabled={!answered}
    >
      <WordStage label="Which word fits?">
        <div className={`${thaiFont} w-full text-left pt-1 text-[28px] font-medium leading-normal`}>
          {clause(before)}
          {/* Safari doesn't wrap Thai beside a block without these. */}
          {THAI_BREAK}
          {answered ? (
            // A block of its own, so the word stays in one piece when it doesn't fit on the line; tall enough for its tone marks.
            <button
              type="button"
              onClick={() => setDetailWord(word)}
              className="relative after:absolute after:inset-x-0 after:-inset-y-1 inline-block max-w-full mx-1 px-1.5 pt-1 rounded-[10px] bg-correct text-on-correct leading-normal active:scale-95 transition-transform"
            >
              {answer}
            </button>
          ) : (
            <span className="inline-flex align-middle items-center justify-center w-14 h-9 mx-1 rounded-[10px] border-2 border-dashed border-edge text-txt-secondary text-xl font-semibold">
              ?
            </span>
          )}
          {THAI_BREAK}
          {clause(after ?? '')}
        </div>
        {/* Many everyday words can fill the same blank, so this says which one is meant. */}
        {question.type === 'context' && (
          <div className="w-full mt-1 text-left text-[17px] leading-6 text-txt-secondary">
            Missing word: <span className="font-semibold text-txt-primary">{word.english}</span>
          </div>
        )}
        {/* Hidden at first, but a tap away: some sentences take more than one of the choices until it's known what's meant.
            It keeps its room, so nothing moves when it's shown. */}
        <div className="relative w-full mt-1 min-h-11 text-left">
          <div className={`text-[17px] leading-6 text-txt-secondary ${answered || showEnglish ? '' : 'invisible'}`}>
            <Highlighted text={sentence.english} />
          </div>
          {!answered && !showEnglish && (
            <div className="absolute top-0 -left-3">
              <GhostButton onClick={() => setShowEnglish(true)}>Show English</GhostButton>
            </div>
          )}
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
              meaning={option.word.english}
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
              {group && !sentence.why && (
                <span className="text-sm">
                  Relationship: <span className="text-txt-primary font-semibold">{CONNECTOR_GROUP_LABELS[group]}</span>
                </span>
              )}
              {group ? 'Tap a word to see details' : 'Tap a word to see details, then swipe to mark it known or to learn'}
            </>
          ) : (
            <ChipButton onClick={giveUp}>I don't know</ChipButton>
          )}
        </UnderAnswers>
        {answered && note && <p className="mt-1 rounded-lg bg-app-card px-4 py-3 text-[15px] leading-6"><WithThai text={note} thaiFont={thaiFont} onOpen={openWord} /></p>}
      </div>

      {answered && <SentenceExplained text={fillBlank(sentence, word)} english={english} headword={word} onOpen={openWord} />}

      {detailWord && (
        <WordDetailPopup
          word={detailWord}
          reviewStatus={reviewed[detailWord.id]}
          onClose={() => setDetailWord(null)}
          onReview={(status) => reviewWord(detailWord.id, status)}
        />
      )}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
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
