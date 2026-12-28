import { useState, type ReactNode } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { withoutTones, type Tone } from '../../lib/tone';
import { ruleById, ruleExamples, ruleParts, ruleWhy } from '../../lib/tone-rules';
import { stringPicture } from '../../lib/tone-strings';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useAllWords } from '../../stores/deck-store';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { SolvedButton } from './SolvedButton';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { WordDetails } from './ItemSheet';
import { ThaiRun } from './ThaiWord';
import { WordPopup } from './WordBreakdown';
import type { Word } from '../../types/word';
import { StringBox } from './StringBox';
import { ToneChip } from './ToneExplanation';
import { TonePicker } from './TonePicker';
import { TONE_LABEL, TONE_STYLE } from './tone-style';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

function Token({ children }: { children: ReactNode }) {
  return (
    <span className="w-full max-w-72 min-h-10 rounded-[10px] bg-app-surface px-3 py-1 flex items-center justify-center text-base font-medium">
      {children}
    </span>
  );
}

function Sign({ children }: { children: string }) {
  return <span className="h-5 text-base leading-5 font-semibold text-txt-secondary">{children}</span>;
}

/** A tone rule written as a sum — "Low class + dead, short vowel + no tone mark = ?" — answered with a tone. */
export function RuleQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const words = useAllWords();
  const thaiFont = singleThaiFontClass(fontStyle);
  const rule = ruleById(question.word.id)!;
  const parts = ruleParts(rule);
  const [pick, setPick] = useState<Tone | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const [peek, setPeek] = useState<Word | null>(null);
  const examples = ruleExamples(words)[rule.id] ?? [];

  const done = gaveUp || pick !== null;
  const correct = pick === rule.tone;

  // The example without its tone, or the hint would be the answer.
  const hint = {
    ...question.word,
    pronunciation: undefined,
    romanization: withoutTones(rule.example.pronunciation),
    english: rule.example.english,
  };

  function choose(tone: Tone) {
    setPick(tone);
    onAnswered(gradeForMultipleChoice(tone === rule.tone), tone === rule.tone, tone);
  }

  function giveUp() {
    setGaveUp(true);
    onAnswered(GRADE_GIVE_UP, false);
  }

  const hintContent = (
    <div className="flex flex-col gap-5">
      <StringBox rule={rule} answered={false} thaiFont={thaiFont} />
      <WordDetails word={hint} />
    </div>
  );
  const allExamples = [{ ...rule.example, fromWord: undefined as string | undefined }, ...examples];

  return (
    <ExerciseLayout
      {...frame}
      word={question.word}
      answered={done}
      result={done ? [gaveUp ? 'gave-up' : correct ? 'right' : 'wrong', `${TONE_LABEL[rule.tone]} tone`] : undefined}
      hideTones={!done}
      sheet={done ? undefined : { label: 'Hint: show an example', content: hintContent }}
      playText={done ? rule.example.thai : undefined}
    >
      <WordStage label="Which tone does this rule give?">
        <div className="w-full pt-2 flex flex-col items-center">
          <Token>{parts.cls}</Token>
          <Sign>+</Sign>
          <Token>{parts.syllable}</Token>
          <Sign>+</Sign>
          <Token>
            {rule.mark ? (
              <>
                <span className={`${thaiFont} text-2xl leading-8 mr-2`}>◌{rule.mark}</span>
                {parts.mark.slice(3)}
              </>
            ) : (
              parts.mark
            )}
          </Token>
          <Sign>=</Sign>
          <span
            className={`w-full max-w-72 min-h-11 rounded-[10px] border flex items-center justify-center text-lg font-semibold ${
              done ? 'border-correct bg-correct text-on-correct' : 'border-dashed border-edge text-txt-secondary'
            }`}
          >
            {done ? `${TONE_LABEL[rule.tone]} tone` : '?'}
          </span>
        </div>
      </WordStage>

      <div className="flex flex-col">
        <TonePicker onPick={choose} answer={done ? rule.tone : undefined} picked={pick} />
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
          {stringPicture(rule) && (
            <div className="rounded-lg border border-transparent light:border-border bg-app-card p-4">
              <div className="mb-3 text-base font-semibold">See why</div>
              <StringBox rule={rule} answered thaiFont={thaiFont} />
            </div>
          )}
          <div className="text-[15px] leading-relaxed text-txt-secondary">{ruleWhy(rule)}</div>
          <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 pt-3 pb-1 flex flex-col">
            <div className="text-base font-semibold pb-1">Examples</div>
            {allExamples.map((ex) => (
              <div key={ex.thai} className="flex items-center gap-3 py-2 border-t border-border">
                <span className={`${thaiFont} min-w-12 text-2xl leading-normal font-medium ${TONE_STYLE[rule.tone].text}`}>
                  {ex.fromWord ? ex.thai : <ThaiRun text={ex.thai} onOpen={setPeek} />}
                </span>
                <span className="flex-1 min-w-0 text-sm text-txt-secondary">
                  <span className="text-txt-primary text-base font-medium mr-2">{ex.pronunciation}</span>
                  {ex.fromWord ? (
                    <>
                      in <span className={thaiFont}><ThaiRun text={ex.fromWord} onOpen={setPeek} /></span> ({ex.english})
                    </>
                  ) : (
                    ex.english
                  )}
                </span>
                <ToneChip tone={rule.tone} />
              </div>
            ))}
          </div>
        </div>
      )}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}
