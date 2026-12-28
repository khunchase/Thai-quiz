import { useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Word } from '../../types/word';
import { COUNTED_BY, alsoCounts } from '../../data/classifier-quiz';
import { KOREAN_NOTES, koreanPhrase } from '../../data/classifier-korean';
import { CLASSIFIERS } from '../../data/classifiers';
import { NUMBER_SOUNDS, checkClassifier, othersCounted, type ClassifierVerdict } from '../../lib/classifier-quiz';
import { isPaused, pauseQuestions } from '../../lib/question-pause';
import { GRADE_GIVE_UP, gradeForMultipleChoice, gradeForTyped } from '../../lib/srs';
import { useAllWords } from '../../stores/deck-store';
import { singleThaiFontClass, useSettingsStore } from '../../stores/settings-store';
import { GhostButton } from '../ui/Button';
import { SolvedButton } from './SolvedButton';
import { AnswerRow } from './AnswerRow';
import { ANSWER_STYLE, answerState } from './answer-style';
import { AudioButton } from './AudioButton';
import { ExerciseLayout, UnderAnswers, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { WordHead } from './ItemSheet';
import { fitThai } from './thai-size';
import { SentenceWord, ToneColoredThai, WithThai } from './ThaiWord';
import { useClassifierCard } from './use-word-lookup';
import { WordPopup } from './WordBreakdown';
import { SectionRow, WordSection } from './WordSection';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string) => void;
}

/** What was answered, and how it did; no answer after "I don't know". */
interface Given {
  answer?: string;
  verdict: ClassifierVerdict | 'gave-up';
}

/** A noun and a number, answered with the word that counts it: picked from four, or typed once it's been right before. */
export function ClassifierQuestion({ question, onAnswered, ...frame }: Props) {
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const words = useAllWords();
  const { noun, number, typed } = question.counted!;
  const classifier = CLASSIFIERS[question.word.thai];
  const [typing, setTyping] = useState(() => typed && !isPaused(useSettingsStore.getState().settings.typingPausedUntil));
  const [value, setValue] = useState('');
  /** อัน or ชิ้น, typed for something with a classifier of its own: worth another try. */
  const [casual, setCasual] = useState<string | null>(null);
  const [given, setGiven] = useState<Given | null>(null);
  const [opened, setOpened] = useState<Word | null>(null);

  const right = given?.verdict === 'right' || given?.verdict === 'also';
  const phrase = `${noun.thai}${number}${classifier.thai}`;
  const cardFor = useClassifierCard();
  const openClassifier = () => setOpened(cardFor(classifier.thai) ?? null);
  const numberCard = words.find((w) => w.thai === number);
  const korean = koreanPhrase(noun.id, number);
  const by = COUNTED_BY[classifier.thai];
  const alternatives = alsoCounts(noun, classifier.thai);
  const mixedUp = given?.verdict === 'wrong' && given.answer ? CLASSIFIERS[given.answer] : undefined;

  function choose(answer: string) {
    if (given) return;
    const correct = answer === classifier.thai;
    setGiven({ answer, verdict: correct ? 'right' : 'wrong' });
    onAnswered(gradeForMultipleChoice(correct), correct, answer);
  }

  function submit() {
    const answer = value.trim();
    if (given || !answer) return;
    const verdict = checkClassifier(answer, noun, classifier.thai, number);
    if (verdict === 'casual' && casual === null) {
      setCasual(answer);
      setValue('');
      return;
    }
    const correct = verdict === 'right' || verdict === 'also';
    setGiven({ answer, verdict: correct ? verdict : 'wrong' });
    onAnswered(gradeForTyped(correct), correct, answer);
  }

  function giveUp() {
    setGiven({ verdict: 'gave-up' });
    onAnswered(GRADE_GIVE_UP, false);
  }

  /** The same question with choices, and no typing for a while. */
  function cantType() {
    pauseQuestions('typed');
    setTyping(false);
  }

  return (
    <ExerciseLayout
      {...frame}
      word={noun}
      progressId={question.word.id}
      answered={!!given}
      result={given ? [right ? 'right' : given.verdict === 'gave-up' ? 'gave-up' : 'wrong', classifier.thai] : undefined}
      // The noun's own card names its classifier.
      sheet={given ? undefined : { label: 'Hint: show the noun', content: <WordHead word={noun} /> }}
      action={typing && !given ? { label: 'Check', onClick: submit, disabled: !value.trim() } : undefined}
      playText={phrase}
      playDisabled={!given}
    >
      {/* While typing, the card doesn't fill the screen, so the box below stays above the phone's keyboard. */}
      <div className={typing ? 'min-h-64 in-data-keyboard:min-h-52 flex flex-col' : 'contents'}>
        <WordStage label={typing ? 'Type the word that counts it' : 'Which word counts it?'}>
          <div lang="th" className={`${thaiFont} text-[clamp(32px,9.5vw,44px)] leading-[1.5] font-medium text-balance`}>
            <SentenceWord onOpen={() => setOpened(noun)}>
              <ToneColoredThai text={noun.thai} pronunciation={noun.pronunciation} />
            </SentenceWord>{' '}
            <SentenceWord onOpen={() => numberCard && setOpened(numberCard)}>
              <ToneColoredThai text={number} pronunciation={NUMBER_SOUNDS[number]} />
            </SentenceWord>{' '}
            {given ? (
              <SentenceWord onOpen={openClassifier} className="underline decoration-2 underline-offset-[10px]">
                <ToneColoredThai text={classifier.thai} pronunciation={classifier.pronunciation} />
              </SentenceWord>
            ) : (
              <span role="img" aria-label="blank" className="inline-block w-14 border-b-2 border-edge" />
            )}
          </div>
          {/* Only the Thai until it's answered. The rest keeps its room, so nothing moves when it's shown, unless the keyboard needs it. */}
          <div className={given ? '' : 'invisible in-data-keyboard:hidden'}>
            <div className="mt-1 text-txt-secondary">
              {noun.pronunciation ?? noun.romanization} {NUMBER_SOUNDS[number]} {classifier.pronunciation}
            </div>
            {korean && (
              <div lang="ko" className="mt-2 text-xl font-semibold text-balance break-keep">
                {korean}
              </div>
            )}
            <div className={korean ? 'mt-0.5 text-[15px] text-txt-secondary text-balance' : 'mt-1 text-lg font-semibold text-balance'}>
              {noun.english}
              {by && <span className="font-normal text-txt-secondary"> · {by}</span>}
            </div>
          </div>
        </WordStage>
      </div>

      {typing ? (
        <div className="flex flex-col gap-2">
          {given ? (
            <>
              {given.answer && !right && (
                <div className={`rounded-lg border px-4 py-2 ${ANSWER_STYLE.wrong}`}>
                  <span className={`${thaiFont} text-2xl leading-normal line-through wrap-anywhere`}>{given.answer}</span>
                </div>
              )}
              <div className={`rounded-lg border px-4 py-2 flex items-center gap-3 ${ANSWER_STYLE.right}`}>
                <span className={`${thaiFont} text-3xl leading-normal`}>
                  <SentenceWord onOpen={openClassifier}>{classifier.thai}</SentenceWord>
                </span>
                <span className="flex-1">{classifier.pronunciation}</span>
                <AudioButton text={classifier.thai} variant="bare" className="-mr-2 text-on-correct!" />
              </div>
            </>
          ) : (
            <div className={`h-14 rounded-lg border flex items-center has-focus-visible:outline-2 outline-offset-2 outline-txt-primary ${ANSWER_STYLE.open}`}>
              <input
                value={value}
                onChange={(e) => setValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && submit()}
                autoFocus
                enterKeyHint="done"
                lang="th"
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                aria-label="The classifier, in Thai"
                placeholder="พิมพ์ภาษาไทย"
                className={`${thaiFont} flex-1 min-w-0 h-full rounded-[inherit] bg-transparent px-4 text-2xl outline-none!`}
              />
              {/* The Check below makes way for the phone's keyboard, so there's one here too while typing. */}
              {value.trim() && (
                <button type="button" onClick={submit} className="h-11 mr-1.5 px-4 shrink-0 rounded-xl bg-app-surface font-semibold">
                  Check
                </button>
              )}
            </div>
          )}
          {!given && casual && (
            <p role="status" className="text-center text-[15px] leading-5 text-txt-secondary text-balance">
              <WithThai text={`You'll hear ${casual}, but there's a better one for this. Try once more: that didn't count.`} thaiFont={thaiFont} onOpen={setOpened} cardFor={cardFor} />
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {question.options!.map(({ text, word }) => (
            <AnswerRow
              key={text}
              state={answerState(!!given, text === classifier.thai, text === given?.answer)}
              audio={text}
              meaning={word.english}
              onClick={() => (given ? setOpened(cardFor(text) ?? word) : choose(text))}
            >
              <span className={`${thaiFont} block leading-normal`} style={{ fontSize: fitThai(text, '28px', 20) }}>
                <ToneColoredThai text={text} pronunciation={word.pronunciation} />
              </span>
            </AnswerRow>
          ))}
        </div>
      )}

      {!given && (
        <UnderAnswers>
          <div className="flex flex-wrap justify-center gap-x-2">
            <GhostButton onClick={giveUp}>I don't know</GhostButton>
            <SolvedButton />
            {typing && <GhostButton onClick={cantType}>Can't type now</GhostButton>}
          </div>
        </UnderAnswers>
      )}

      {given && (
        <div className="flex flex-col gap-4 pb-3">
          <div className="flex flex-col gap-1 leading-relaxed">
            <p>
              <WithThai text={`${classifier.thai} counts ${classifier.usedFor}.`} thaiFont={thaiFont} onOpen={setOpened} cardFor={cardFor} />
            </p>
            <p>
              <WithThai text={`${classifier.thai} = ${KOREAN_NOTES[classifier.thai]}`} thaiFont={thaiFont} onOpen={setOpened} cardFor={cardFor} />
            </p>
            {mixedUp && (
              <p className="text-txt-secondary">
                <WithThai text={`${mixedUp.thai} is for ${mixedUp.usedFor}.`} thaiFont={thaiFont} onOpen={setOpened} cardFor={cardFor} />
              </p>
            )}
            {alternatives.length > 0 && (
              <p className="text-txt-secondary">
                <WithThai text={`Also said here: ${alternatives.join(' · ')}`} thaiFont={thaiFont} onOpen={setOpened} cardFor={cardFor} />
              </p>
            )}
          </div>
          <OthersCounted words={words} classifier={classifier.thai} noun={noun} onOpen={setOpened} />
        </div>
      )}
      {opened && <WordPopup word={opened} onClose={() => setOpened(null)} />}
    </ExerciseLayout>
  );
}

function OthersCounted({ words, classifier, noun, onOpen }: { words: Word[]; classifier: string; noun: Word; onOpen: (word: Word) => void }) {
  const others = othersCounted(words, classifier, noun);
  if (!others.length) return null;
  return (
    <WordSection title="Counted the same way">
      {others.map((w) => (
        <SectionRow key={w.id} thai={w.thai} english={w.english} sound={w.pronunciation ?? w.romanization} onClick={() => onOpen(w)} />
      ))}
    </WordSection>
  );
}
