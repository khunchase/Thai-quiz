import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import type { SyllableTone, Tone } from '../../lib/tone';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { CheckIcon, CloseIcon } from '../ui/icons';
import { SolvedButton } from './SolvedButton';
import { AnswerMark } from './AnswerRow';
import { RESULT_PILL } from './answer-style';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { AudioButton } from './AudioButton';
import { ToneCard } from './ToneCard';
import { AskedSentence, SentenceRomanization, TappableSentence } from './ThaiWord';
import { WordPopup } from './WordBreakdown';
import { ToneContour } from './ToneContour';
import { TonePicker } from './TonePicker';
import { TONE_LABEL as LABEL, TONE_STYLE } from './tone-style';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

/**
 * Name the tones of a sentence's hard syllables, one at a time: the current
 * one is highlighted and each pick is marked straight away. Once they're
 * done, tapping a syllable shows why it has its tone.
 * There's no hint: a tap on a word shows its card, without its tones.
 */
export function ToneQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const toneColors = useSettingsStore((s) => s.settings.toneColors);
  const { word, toneSentence } = question;
  const [picks, setPicks] = useState<Tone[]>([]);
  const [gaveUp, setGaveUp] = useState(false);
  /** The word of the sentence whose card is open. Until it's answered, the card leaves out the tones. */
  const [peek, setPeek] = useState<Word | null>(null);
  /** The syllable whose tone card is open, after answering. */
  const [why, setWhy] = useState<SyllableTone | null>(null);
  const thaiFont = singleThaiFontClass(fontStyle);
  if (!toneSentence) return null;
  const { asked: syllables, example, pieces } = toneSentence;

  // Three or four syllables get smaller boxes, to fit one row.
  const many = syllables.length > 2;

  const done = gaveUp || picks.length === syllables.length;
  const current = done ? -1 : picks.length;
  const allRight = !gaveUp && picks.every((p, i) => p === syllables[i].tone);
  const ResultIcon = allRight ? CheckIcon : CloseIcon;
  const rightCount = picks.filter((p, i) => p === syllables[i].tone).length;

  function pick(tone: Tone) {
    if (done) return;
    const all = [...picks, tone];
    setPicks(all);
    if (all.length < syllables.length) return;
    const right = all.every((p, i) => p === syllables[i].tone);
    onAnswered(gradeForMultipleChoice(right), right, all.join(' '));
  }

  function giveUp() {
    setGaveUp(true);
    onAnswered(GRADE_GIVE_UP, false);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={done}
      result={done ? [gaveUp ? 'gave-up' : allRight ? 'right' : 'wrong', syllables.map((s) => LABEL[s.tone]).join(', ')] : undefined}
      hideTones={!done}
    >
      <WordStage hideTools label={done ? 'Tap a syllable to see why' : 'Pick the tone of each marked syllable'}>
        <div lang="th" className={`${thaiFont} text-[26px] font-medium leading-[1.65]`}>
          {done ? <TappableSentence text={example.thai} english={example.english} onOpen={setPeek} /> : <AskedSentence pieces={pieces} current={current} english={example.english} onOpen={setPeek} />}
        </div>
        {done && (
          <div className="mt-1 text-[15px] leading-6">
            <SentenceRomanization sentence={example} />
          </div>
        )}
        <div className="mt-1 text-[15px] leading-5 text-txt-secondary text-balance">{example.english}</div>
        <div className={`w-full flex justify-center pt-3 ${many ? 'gap-1.5' : 'gap-2'}`}>
          {syllables.map((s, i) => {
            const answered = i < picks.length || gaveUp;
            const color = toneColors ? TONE_STYLE[s.tone].text : 'text-txt-primary';
            const right = i < picks.length && picks[i] === s.tone;
            return (
              <button
                key={i}
                type="button"
                disabled={!done}
                onClick={() => setWhy(s)}
                aria-current={i === current ? 'step' : undefined}
                className={`${many ? 'flex-1 min-w-0 max-w-[92px]' : 'min-w-[84px] px-2'} rounded-lg border-2 pt-1 pb-2 flex flex-col items-center active:scale-95 transition-transform ${
                  i === current ? 'border-txt-primary bg-app-surface light:bg-app-bg' : 'border-border'
                }`}
              >
                <span
                  className={`${thaiFont} ${many ? 'text-[28px]' : 'text-[36px]'} font-medium leading-[1.5] ${
                    answered ? color : i === current ? 'text-txt-primary' : 'text-txt-secondary'
                  }`}
                >
                  {/* ลาด alone would be falling: it's the ต of ตลาด that makes it low. */}
                  {s.ledBy && <span className="opacity-60">{s.ledBy}</span>}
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
                        <span className={`h-6 ${RESULT_PILL.right} ${many ? 'px-1 gap-px' : 'px-2 gap-1'}`}>
                          <AnswerMark state="right" className={many ? 'w-3 h-3' : 'w-4 h-4'} />
                          {LABEL[s.tone]}
                        </span>
                      ) : (
                        <>
                          {i < picks.length && (
                            <span className={`h-6 ${RESULT_PILL.wrong} ${many ? 'px-1 gap-px' : 'px-2 gap-1'}`}>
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
              </button>
            );
          })}
        </div>
        {done && <AudioButton text={example.thai} variant="tile" className="mt-3" />}
      </WordStage>

      {!done && (
        <div className="flex flex-col">
          <TonePicker onPick={pick} />
          <UnderAnswers>
            <div className="flex flex-wrap justify-center gap-x-2">
              <GhostButton onClick={giveUp}>I don't know</GhostButton>
              <SolvedButton />
            </div>
          </UnderAnswers>
        </div>
      )}

      {done && (
        <div className="flex flex-col gap-3 pb-3">
          <div className={`self-center text-lg ${gaveUp ? 'font-semibold' : `h-9 px-4 gap-1.5 ${RESULT_PILL[allRight ? 'right' : 'wrong']}`}`}>
            {!gaveUp && <ResultIcon className="w-5 h-5 [stroke-width:2.6]" />}
            {allRight ? 'Correct!' : gaveUp ? 'Here’s why' : `${rightCount} of ${syllables.length} right`}
          </div>
        </div>
      )}
      {why && <ToneCard syllable={why} thaiFont={thaiFont} onClose={() => setWhy(null)} />}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}
