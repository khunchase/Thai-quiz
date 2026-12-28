import { useRef, useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForTyped, GRADE_GIVE_UP } from '../../lib/srs';
import { isThaiAnswerCorrect } from '../../lib/answer';
import { sayId } from '../../lib/quiz-generator';
import { heardThai, isSaidRight } from '../../lib/spoken';
import { tappablePieces } from '../../lib/word-lookup';
import { GhostButton } from '../ui/Button';
import { KeyboardIcon, MicIcon } from '../ui/icons';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { SolvedButton } from './SolvedButton';
import { ANSWER_STYLE } from './answer-style';
import { ExerciseLayout, StageMeaning, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { TypedAnswerResult } from './TypedAnswerResult';
import { WithThai } from './ThaiWord';
import { useSentenceTones } from './use-sentence-tones';
import { useWordLookup } from './use-word-lookup';
import { WordPopup } from './WordBreakdown';
import type { Word } from '../../types/word';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: { spoken: boolean }) => void;
  /** Skips the question without an answer. */
  onCantType: () => void;
}

type Result = 'correct' | 'incorrect' | 'gave-up';

/**
 * An English word to type in Thai, or to say with the keyboard's own dictation: iPhones have no speech recognition for
 * web apps opened from the Home Screen. Sets saved before typing was Thai-only may hold the other direction;
 * it's ignored.
 */
export function TypedAnswerQuestion({ question, onAnswered, onCantType, ...frame }: Props) {
  const [peek, setPeek] = useState<Word | null>(null);
  const [value, setValue] = useState('');
  const [result, setResult] = useState<Result | null>(null);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const { word } = question;
  const [spoken, setSpoken] = useState(false);
  /** What dictation wrote for the one miss that isn't counted: it may have misheard. */
  const [misheard, setMisheard] = useState<string | null>(null);
  const [notThai, setNotThai] = useState(false);
  /** Each new number is a new, empty input: dictation can put its text back into one that's only cleared. */
  const [inputKey, setInputKey] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const split = useSentenceTones();
  const lookup = useWordLookup();

  function submit() {
    if (result || !value.trim()) return;
    if (spoken && !heardThai(value)) {
      setNotThai(true);
      clear();
      return;
    }
    const correct = spoken ? isSaidRight(value, word, (text) => tappablePieces(split(text), lookup)) : isThaiAnswerCorrect(value, word.thai);
    if (spoken && !correct && misheard === null) {
      setMisheard(value.trim());
      clear();
      return;
    }
    setResult(correct ? 'correct' : 'incorrect');
    onAnswered(gradeForTyped(correct), correct, value.trim(), { spoken });
  }

  function clear() {
    setValue('');
    setInputKey((k) => k + 1);
  }

  function switchMode() {
    setSpoken(!spoken);
    setNotThai(false);
    // Within the tap, or an iPhone puts its keyboard away.
    input.current?.focus();
  }

  function giveUp() {
    if (result) return;
    setResult('gave-up');
    onAnswered(GRADE_GIVE_UP, false, undefined, { spoken });
  }

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      progressId={spoken ? sayId(word.id) : undefined}
      answered={!!result}
      result={result ? [result === 'correct' ? 'right' : result === 'incorrect' ? 'wrong' : 'gave-up', word.thai] : undefined}
      action={result ? undefined : { label: 'Check', onClick: submit, disabled: !value.trim() }}
      playText={word.thai}
      // Hearing the Thai would give away the spelling.
      playDisabled={!result}
    >
      {/* The card doesn't fill the screen here, so the box below stays above the phone's keyboard. */}
      <div className={result ? '' : 'min-h-64 in-data-keyboard:min-h-52 flex flex-col'}>
        <WordStage label={spoken ? 'Say it in Thai' : 'Type it in Thai'} hideTools={!!result}>
          <StageMeaning text={word.english} />
        </WordStage>
      </div>
      {result ? (
        <TypedAnswerResult word={word} typed={result === 'incorrect' ? value : undefined} spoken={spoken} correct={result === 'correct'} />
      ) : (
        <div className={`h-14 rounded-lg border flex items-center has-focus-visible:outline-2 outline-offset-2 outline-txt-primary ${ANSWER_STYLE.open}`}>
          <input
            key={inputKey}
            ref={input}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setNotThai(false);
            }}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            autoFocus
            enterKeyHint="done"
            lang="th"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-label="Your answer in Thai"
            placeholder={spoken ? 'ภาษาไทย' : 'พิมพ์ภาษาไทย'}
            className={`${thaiFont} flex-1 min-w-0 h-full rounded-[inherit] bg-transparent px-4 text-2xl outline-none!`}
          />
          {/* The Check below makes way for the phone's keyboard, so there's one here too while typing. */}
          {value.trim() ? (
            <button type="button" onClick={submit} className="h-11 mr-1.5 px-4 shrink-0 rounded-xl bg-app-surface font-semibold">
              Check
            </button>
          ) : (
            <button type="button" onClick={switchMode} className="h-11 mr-1.5 px-3 shrink-0 rounded-xl bg-app-surface font-semibold flex items-center gap-1.5">
              {spoken ? <KeyboardIcon className="w-5 h-5" /> : <MicIcon className="w-5 h-5" />}
              {spoken ? 'Type it' : 'Say it'}
            </button>
          )}
        </div>
      )}
      {!result && spoken && (
        <p role="status" className="text-center text-[15px] leading-5 text-txt-secondary text-balance">
          {notThai ? (
            "That didn't come out in Thai. Switch to your Thai keyboard, then tap its mic."
          ) : misheard !== null ? (
            <WithThai text={`Heard “${misheard}”. Say it once more: that miss doesn't count.`} thaiFont={thaiFont} onOpen={setPeek} />
          ) : (
            'Tap the mic on your Thai keyboard and say the word.'
          )}
        </p>
      )}
      {!result && (
        <UnderAnswers>
          <div className="flex flex-wrap justify-center gap-x-2">
            <GhostButton onClick={giveUp}>I don't know</GhostButton>
            <SolvedButton />
            <GhostButton onClick={onCantType}>Can't type now</GhostButton>
          </div>
        </UnderAnswers>
      )}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}
