import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAllWords, useAllCategories } from '../stores/deck-store';
import { useProgressStore, displayedStreak } from '../stores/progress-store';
import { useNavigationStore } from '../stores/navigation-store';
import { classifyWords, filterWords, generateQuiz, listeningQuizWords, speakQuizWords, toneQuizWords } from '../lib/quiz-generator';
import { hasThaiVoice, isSpeechSupported } from '../lib/speech';
import { useSettingsStore } from '../stores/settings-store';
import { ALL_LEVELS, WORD_LEVELS } from '../lib/levels';
import type { ScheduleOptions } from '../lib/srs';
import type { QuizQuestion, Grade, Direction } from '../types/quiz';
import type { WordLevel } from '../types/word';
import { QuestionRenderer } from '../components/quiz/QuestionRenderer';
import { AccentButton } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { FilterButton } from '../components/FilterButton';
import { DailyQuiz } from '../components/quiz/DailyQuiz';
import { DailyQuizCard } from '../components/quiz/DailyQuizCard';
import { MultiPickerSheet } from '../components/PickerSheet';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { ORDER_SENTENCES } from '../data/word-order';
import { LOCKED_CATEGORY_IDS } from '../data/categories';
import { foundationProgress } from '../lib/unlocks';
import { ruleQuizWords } from '../lib/tone-rules';
import { classQuizWords } from '../lib/letter-classes';

interface Answer {
  question: QuizQuestion;
  correct: boolean;
}

type Phase = 'start' | 'daily' | 'active' | 'caught-up';

type QuizMode = 'multiple-choice' | 'listening' | 'connector' | 'order' | 'tone' | 'speak' | 'rule' | 'letter-class';

const QUIZ_MODES: { id: QuizMode; label: string }[] = [
  { id: 'multiple-choice', label: '🃏 Words' },
  { id: 'listening', label: '👂 Listening' },
  { id: 'connector', label: '🔗 Sentences' },
  { id: 'order', label: '🧩 Order' },
  { id: 'tone', label: '🎵 Tones' },
  // The artifact copy can't use the microphone, so it leaves Speak out.
  ...(import.meta.env.VITE_NO_MIC ? [] : [{ id: 'speak' as const, label: '🎤 Speak' }]),
  { id: 'rule', label: '📐 Tone Rules' },
  { id: 'letter-class', label: '🔤 Letter Classes' },
];

/** Questions picked at a time — small, so each batch reflects the latest answers. */
const BATCH_SIZE = 5;

/** "All", "1–3", "1, 3, 5" or "None". */
function levelSummary(levels: WordLevel[]): string {
  if (levels.length === 0) return 'None';
  if (levels.length === ALL_LEVELS.length) return 'All';
  const sorted = [...levels].sort();
  const run = sorted.every((l, i) => i === 0 || l === sorted[i - 1] + 1);
  if (sorted.length === 1) return `Lv ${sorted[0]} · ${WORD_LEVELS.find((l) => l.level === sorted[0])?.name}`;
  return run ? `Lv ${sorted[0]}–${sorted.at(-1)}` : `Lv ${sorted.join(', ')}`;
}
/** Words asked this recently sit out the next batch so nothing comes straight back. */
const RECENT_GAP = 3;

export function QuizPage() {
  const words = useAllWords();
  const categories = useAllCategories();
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const recordAnswer = useProgressStore((s) => s.recordAnswer);
  const currentStreak = useProgressStore((s) => displayedStreak(s.currentStreak, s.lastActiveDate));

  const examWordsUnlocked = useSettingsStore((s) => s.settings.examWordsUnlocked);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const foundation = useMemo(() => foundationProgress(words, reviewStates), [words, reviewStates]);
  const unlocked = examWordsUnlocked || foundation.known === foundation.total;
  const isLocked = (categoryId: string) => !unlocked && LOCKED_CATEGORY_IDS.includes(categoryId);

  const [phase, setPhase] = useState<Phase>('start');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(() =>
    categories.filter((c) => !isLocked(c.id)).map((c) => c.id)
  );

  // The moment every level 1–4 word is known, exam words unlock for good…
  useEffect(() => {
    if (!examWordsUnlocked && foundation.total > 0 && foundation.known === foundation.total)
      updateSettings({ examWordsUnlocked: true });
  }, [examWordsUnlocked, foundation, updateSettings]);
  // …and join the selection.
  const [wasUnlocked, setWasUnlocked] = useState(unlocked);
  if (unlocked !== wasUnlocked) {
    setWasUnlocked(unlocked);
    if (unlocked) setSelectedCategories((prev) => [...new Set([...prev, ...LOCKED_CATEGORY_IDS])]);
  }
  const [selectedLevels, setSelectedLevels] = useState<WordLevel[]>(ALL_LEVELS);
  const [quizMode, setQuizMode] = useState<QuizMode>('multiple-choice');
  const [picking, setPicking] = useState<'levels' | 'categories' | null>(null);
  const closePicker = useCallback(() => setPicking(null), []);
  const [direction, setDirection] = useState<Direction | 'both'>('both');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const setQuizActive = useNavigationStore((s) => s.setQuizActive);

  useEffect(() => {
    setQuizActive(phase === 'active' || phase === 'daily');
    return () => setQuizActive(false);
  }, [phase, setQuizActive]);

  // The Sentences and Order quizzes have their own word sets, so they ignore the category picks.
  const isConnectorMode = quizMode === 'connector';
  const isOrderMode = quizMode === 'order';
  const isToneMode = quizMode === 'tone';
  // The Tones quiz asks the same words as the Words quiz, so it keeps the category and level picks.
  const isSpeakMode = quizMode === 'speak';
  const isListeningMode = quizMode === 'listening';
  const usesCategories = quizMode === 'multiple-choice' || isListeningMode || isToneMode || isSpeakMode;
  const audioEnabled = useSettingsStore((s) => s.settings.audioEnabled);
  // Listening is all sound, so it can't start without it.
  const missingAudio = isListeningMode && (!audioEnabled || !isSpeechSupported());
  const available = useMemo(
    () =>
      classifyWords(
        quizMode === 'connector'
          ? words.filter((w) => CONNECTOR_INFO[w.id])
          : quizMode === 'order'
            ? words.filter((w) => ORDER_SENTENCES[w.id])
            : quizMode === 'rule'
              ? ruleQuizWords()
              : quizMode === 'letter-class'
              ? classQuizWords()
              : quizMode === 'tone'
              ? toneQuizWords(filterWords(words, selectedCategories, selectedLevels))
              : quizMode === 'listening'
              ? listeningQuizWords(filterWords(words, selectedCategories, selectedLevels))
              : quizMode === 'speak'
              ? speakQuizWords(filterWords(words, selectedCategories, selectedLevels))
              : filterWords(words, selectedCategories, selectedLevels),
        reviewStates
      ),
    [words, reviewStates, selectedCategories, selectedLevels, quizMode]
  );
  const nothingToQuiz = available.unseen.length + available.learning.length + available.reviews.length === 0;

  const pickableCategories = categories.filter((c) => !isLocked(c.id));
  const allCategoriesSelected = pickableCategories.every((c) => selectedCategories.includes(c.id));
  const allLevelsSelected = selectedLevels.length === ALL_LEVELS.length;

  const canStart =
    !missingAudio && (!usesCategories || (selectedCategories.length > 0 && selectedLevels.length > 0));

  // Picks the next few questions from the latest review states. If too few words are left to keep the
  // recent ones out, they're let back in rather than ending the quiz.
  function nextBatch(recentWordIds: string[]): QuizQuestion[] {
    const options = {
      words,
      reviewStates: useProgressStore.getState().reviewStates,
      sessionLength: BATCH_SIZE,
      direction,
      // While some categories are locked, "all" still has to name the open ones.
      categoryFilter: allCategoriesSelected && unlocked ? undefined : selectedCategories,
      levelFilter: allLevelsSelected ? undefined : selectedLevels,
      forceType: quizMode === 'multiple-choice' ? undefined : quizMode,
    };
    for (const excludeWordIds of [recentWordIds, recentWordIds.slice(-1), []]) {
      const batch = generateQuiz({ ...options, excludeWordIds });
      if (batch.length) return batch;
    }
    return [];
  }

  function startQuiz() {
    if (!canStart) return;
    const batch = nextBatch([]);
    setQuestions(batch);
    setIndex(0);
    setAnswers([]);
    if (batch.length) setPhase('active');
  }

  // The quiz never runs out on its own: a new batch follows each one until Back, or until nothing is left to ask.
  function handleAnswered(grade: Grade, correct: boolean, _userAnswer?: string, options?: ScheduleOptions) {
    const question = questions[index];
    recordAnswer(question.word.id, grade, correct, options);
    setAnswers((prev) => [...prev, { question, correct }]);
    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }
    const batch = nextBatch(questions.slice(-RECENT_GAP).map((q) => q.word.id));
    if (!batch.length) {
      setPhase('caught-up');
      return;
    }
    setQuestions(batch);
    setIndex(0);
  }

  if (phase === 'daily') return <DailyQuiz onExit={() => setPhase('start')} />;

  if (phase === 'active' && questions[index]) {
    return (
      <QuestionRenderer
        key={questions[index].id}
        question={questions[index]}
        title="Quiz"
        onExit={() => setPhase('start')}
        onAnswered={handleAnswered}
        // Only swipes mark other words, so a correct one is a "known" swipe.
        onMarkWord={(wordId, grade, correct) =>
          recordAnswer(wordId, grade, correct, { countActivity: false, markedKnown: correct })
        }
      />
    );
  }

  if (phase === 'caught-up') {
    const correctCount = answers.filter((a) => a.correct).length;
    return (
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center p-6 gap-6 text-center overflow-y-auto">
        <div className="text-5xl">🎉</div>
        <div>
          <div className="text-2xl font-bold">All caught up</div>
          <div className="text-txt-secondary text-sm mt-2">
            {answers.length} answered · {correctCount} correct · 🔥 {currentStreak} day streak
          </div>
          <div className="text-txt-tertiary text-xs mt-2">
            Every word here is learned — come back when reviews are due, or pick more categories or levels.
          </div>
        </div>
        <AccentButton onClick={() => setPhase('start')}>Done</AccentButton>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col p-4 gap-5 overflow-y-auto">
      <div>
        <h1 className="text-2xl font-bold">Thai Word Quiz</h1>
        <p className="text-txt-secondary text-sm mt-1">
          {available.unseen.length} new · {available.learning.length} learning · {available.reviews.length} due for review
        </p>
      </div>

      <DailyQuizCard examWordsUnlocked={unlocked} onOpen={() => setPhase('daily')} />

      <Card>
        <div className="text-txt-secondary text-xs font-semibold uppercase tracking-wide mb-3">Quiz Mode</div>
        <div className="grid grid-cols-2 gap-2">
          {QUIZ_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => setQuizMode(m.id)}
              className={`flex-1 px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                quizMode === m.id ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        {quizMode === 'multiple-choice' && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            See a word and pick its meaning from four choices.
          </div>
        )}
        {isListeningMode && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            Hear a word and pick its meaning from four choices. The spelling stays hidden until you answer. Listening
            progress is kept apart from word progress.
          </div>
        )}
        {isListeningMode && !isSpeechSupported() && (
          <div className="text-danger text-[11px] mt-2">This browser can't read Thai aloud.</div>
        )}
        {isListeningMode && isSpeechSupported() && !audioEnabled && (
          <div className="text-danger text-[11px] mt-2">
            Audio pronunciation is off.{' '}
            <button className="underline font-semibold" onClick={() => updateSettings({ audioEnabled: true })}>
              Turn it on
            </button>
          </div>
        )}
        {isListeningMode && !missingAudio && hasThaiVoice() === false && (
          <div className="text-warning text-[11px] mt-2">
            No Thai voice found on this device, so words may be silent or sound wrong. You can usually add one in the
            device's text-to-speech settings.
          </div>
        )}
        {isConnectorMode && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            Fill the blank in a Thai sentence with the right connector (when, before, as long as…) for the
            highlighted English. Uses the Conjunctions &amp; Connectors words.
          </div>
        )}
        {isToneMode && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            Read a word and pick the tone of each syllable, one at a time: mid, low, falling, high or rising. Work it
            out from the
            spelling, so the pronunciation stays hidden until you answer. Tone progress is kept apart from word
            progress.
          </div>
        )}
        {isSpeakMode && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            Say a one-syllable word out loud. The microphone follows your pitch, tells you which tone it heard and
            draws your voice over the target tone, so you can see what to fix. Listen first with ▶, and play your
            own recording back. Works best in a quiet room.
          </div>
        )}
        {quizMode === 'rule' && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            Learn the tone rules themselves: see a rule like “Low class + dead, short vowel + no tone mark” and
            pick the tone it gives. After each answer you get the reason and real syllables that follow it.
          </div>
        )}
        {quizMode === 'letter-class' && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            See a consonant and say whether it's mid, high or low class — step one of every tone rule. After each
            answer you see the whole class and a sentence to remember it by.
          </div>
        )}
        {isOrderMode && (
          <div className="text-txt-tertiary text-[11px] mt-2">
            Rebuild a Thai sentence from its shuffled word blocks to match the English. Tap a block to place it,
            tap it again to send it back.
          </div>
        )}
      </Card>

      {usesCategories && (
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            <FilterButton
              label="Levels"
              value={levelSummary(selectedLevels)}
              active={!allLevelsSelected}
              error={selectedLevels.length === 0}
              onClick={() => setPicking('levels')}
            />
            <FilterButton
              label="Categories"
              value={
                allCategoriesSelected
                  ? unlocked
                    ? 'All'
                    : 'All · 🔒 CU-TEP'
                  : selectedCategories.length === 0
                    ? 'None'
                    : selectedCategories.length === 1
                      ? (() => {
                          const c = categories.find((x) => x.id === selectedCategories[0]);
                          return c ? `${c.icon} ${c.name}` : '1 selected';
                        })()
                      : `${selectedCategories.length} of ${pickableCategories.length}`
              }
              active={!allCategoriesSelected}
              error={selectedCategories.length === 0}
              onClick={() => setPicking('categories')}
            />
          </div>
          {(selectedLevels.length === 0 || selectedCategories.length === 0) && (
            <div className="text-danger text-[11px]">
              Select at least one {selectedLevels.length === 0 ? 'level' : 'category'} to start a quiz.
            </div>
          )}
        </div>
      )}

      {usesCategories && !isListeningMode && (
        <Card>
          <div className="text-txt-secondary text-xs font-semibold uppercase tracking-wide mb-3">Direction</div>
          <div className="flex gap-2">
            {(['both', 'th-en', 'en-th'] as (Direction | 'both')[]).map((dir) => (
              <button
                key={dir}
                onClick={() => setDirection(dir)}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold ${
                  direction === dir ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
                }`}
              >
                {dir === 'both'
                  ? 'Both'
                  : dir === 'th-en'
                    ? 'TH → EN'
                    : 'EN → TH'}
              </button>
            ))}
          </div>
        </Card>
      )}

      <div className="mt-auto">
        {canStart && nothingToQuiz && (
          <div className="text-txt-tertiary text-xs text-center mb-2">
            Every word here is learned — come back when reviews are due, or pick more categories or levels.
          </div>
        )}
        <AccentButton onClick={startQuiz} disabled={!canStart || nothingToQuiz}>
          Start Quiz
        </AccentButton>
      </div>

      {picking === 'levels' && (
        <MultiPickerSheet<WordLevel>
          title="Levels"
          selected={selectedLevels}
          onChange={setSelectedLevels}
          onClose={closePicker}
          shortcuts={WORD_LEVELS.slice(0, -1).map((l) => ({
            label: l.level === 1 ? 'Level 1 only' : `Levels 1–${l.level}`,
            values: ALL_LEVELS.filter((x) => x <= l.level),
          }))}
          options={WORD_LEVELS.map((l) => ({
            value: l.level,
            label: `Lv ${l.level} · ${l.name}`,
            detail: words.filter((w) => w.level === l.level).length,
          }))}
        />
      )}
      {picking === 'categories' && (
        <MultiPickerSheet<string>
          title="Categories"
          selected={selectedCategories}
          onChange={setSelectedCategories}
          onClose={closePicker}
          options={categories.map((c) =>
            isLocked(c.id)
              ? {
                  value: c.id,
                  label: `🔒 ${c.icon} ${c.name}`,
                  detail: `Lv 1–4: ${foundation.known}/${foundation.total}`,
                  disabled: true,
                }
              : { value: c.id, label: `${c.icon} ${c.name}`, detail: words.filter((w) => w.categoryId === c.id).length }
          )}
        />
      )}
    </div>
  );
}
