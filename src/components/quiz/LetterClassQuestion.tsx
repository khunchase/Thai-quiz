import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { consonantClass, withoutTones, type ConsonantClass } from '../../lib/tone';
import { CLASS_MNEMONIC, classTip, consonantFor, lettersOfClass } from '../../lib/letter-classes';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { SolvedButton } from './SolvedButton';
import { ThaiRun, WithThai } from './ThaiWord';
import { WordPopup } from './WordBreakdown';
import type { Word } from '../../types/word';
import { GhostButton } from '../ui/Button';
import { AnswerMark } from './AnswerRow';
import { ANSWER_STYLE, answerState } from './answer-style';
import { WordDetails } from './ItemSheet';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

/** From the top string down, as in the pictures of the tone rules. */
const CLASSES: { cls: ConsonantClass; label: string }[] = [
  { cls: 'high', label: 'High' },
  { cls: 'mid', label: 'Mid' },
  { cls: 'low', label: 'Low' },
];

const LABEL = Object.fromEntries(CLASSES.map((c) => [c.cls, c.label])) as Record<ConsonantClass, string>;

/** A string at rest, and plucked: up, down and still again. */
const REST = 'M0 20Q100 20 200 20';
const PLUCKED = [REST, 'M0 20Q100 0 200 20', 'M0 20Q100 36 200 20', 'M0 20Q100 11 200 20', REST];

/** One consonant, answered with its class: the string it sits on. */
export function LetterClassQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const thaiFont = singleThaiFontClass(fontStyle);
  const consonant = consonantFor(question.word.id)!;
  const cls = consonantClass(consonant.letter);
  const [pick, setPick] = useState<ConsonantClass | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [peek, setPeek] = useState<Word | null>(null);

  const still = useReducedMotion();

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
      result={done ? [gaveUp ? 'gave-up' : correct ? 'right' : 'wrong', `${LABEL[cls]} class`] : undefined}
      // Every high-class name is said with a rising tone, so its color, like its sound, would give the class away.
      hideTones={!done}
      sheet={done ? undefined : { label: 'Hint: show the letter\'s name', content: <WordDetails word={hint} /> }}
      playText={`${consonant.letter} ${consonant.nameWord}`}
      playDisabled={!done}
    >
      <WordStage label="Which string is this letter on?">
        <span className={`${thaiFont} text-[clamp(72px,12dvh,104px)] leading-[1.4] font-medium`}>{consonant.letter}</span>
        <span className="text-txt-secondary text-base">
          <span className={`${thaiFont} text-lg`}>
            {consonant.letter} <ThaiRun text={consonant.nameWord} onOpen={setPeek} />
          </span>
          {done && <> · {consonant.pronunciation}</>} · {consonant.english}
        </span>
      </WordStage>

      <div className="flex flex-col">
        <div className="rounded-lg border border-edge light:bg-app-card overflow-clip">
          {CLASSES.map((c) => {
            const state = answerState(done, c.cls === cls, c.cls === pick);
            const marked = state === 'right' || state === 'wrong';
            return (
              <button
                key={c.cls}
                type="button"
                onClick={() => choose(c.cls)}
                disabled={done}
                className={`w-full h-[clamp(48px,7.5dvh,64px)] pl-4 pr-3 flex items-center gap-3 text-left text-base font-medium -outline-offset-2! transition-colors active:bg-app-surface ${ANSWER_STYLE[state]}`}
              >
                <span className={`w-[84px] shrink-0 ${state === 'wrong' ? 'line-through' : ''}`}>{c.label} class</span>
                <span className="relative flex-1 min-w-0 h-10 flex items-center justify-center">
                  <span aria-hidden className="absolute left-0 top-1/2 w-2.5 h-2.5 -translate-1/2 rounded-full bg-current" />
                  <svg aria-hidden viewBox="0 0 200 40" preserveAspectRatio="none" className="absolute inset-0 w-full h-full overflow-visible">
                    <motion.path
                      initial={false}
                      animate={{ d: marked && !still ? PLUCKED : REST }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      strokeWidth={marked ? 4 : 2}
                      vectorEffect="non-scaling-stroke"
                      className="fill-none stroke-current"
                    />
                  </svg>
                  {state === 'right' && (
                    <span aria-hidden className={`${thaiFont} relative px-2 bg-correct text-[28px] leading-10`}>
                      {consonant.letter}
                    </span>
                  )}
                </span>
                <span className="w-5 shrink-0">
                  <AnswerMark state={state} className="w-5 h-5" />
                </span>
              </button>
            );
          })}
        </div>
        {!done && (
          <UnderAnswers>
            <div className="flex flex-wrap justify-center gap-x-2">
              <GhostButton onClick={giveUp}>I don't know</GhostButton>
              <SolvedButton />
            </div>
          </UnderAnswers>
        )}
      </div>

      {done && (
        <div className="flex flex-col gap-3 pb-3">
          {tip && <div className="text-txt-secondary text-[15px] leading-relaxed"><WithThai text={tip} thaiFont={thaiFont} onOpen={setPeek} /></div>}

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
                <div className={`${thaiFont} text-lg text-txt-primary`}><ThaiRun text={mnemonic.thai} onOpen={setPeek} /></div>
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
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}
