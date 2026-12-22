import { Fragment, useState } from 'react';
import type { QuizQuestion } from '../../types/quiz';
import type { Word } from '../../types/word';
import { shuffle } from '../../lib/quiz-generator';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { AccentButton, GhostButton } from '../ui/Button';
import { CheckIcon, CloseIcon } from '../ui/icons';
import { ANSWER_STYLE, type AnswerState } from './answer-style';
import { ExerciseHeader, type ExerciseFrame } from './ExerciseLayout';
import { ToneColoredThai } from './ThaiWord';
import { fitThai } from './thai-size';
import { WordPopup } from './WordBreakdown';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  /** Gets the ids of the words that were paired wrong or given up on. */
  onPairsAnswered?: (missedWordIds: string[]) => void;
}

type Side = 'thai' | 'english';
interface Tile {
  side: Side;
  id: string;
}

/** Tap a Thai word and then its meaning (or the other way round) until every pair is made. */
export function MatchQuestion({ question, onPairsAnswered, ...frame }: Props) {
  const pairs = question.pairs ?? [];
  const [thaiColumn] = useState(() => shuffle(pairs));
  const [englishColumn] = useState(() => shuffle(pairs));
  const [picked, setPicked] = useState<Tile | null>(null);
  /** The two tiles of the last wrong try, marked until the next tap. */
  const [wrong, setWrong] = useState<Tile[]>([]);
  const [matched, setMatched] = useState<string[]>([]);
  const [missed, setMissed] = useState<string[]>([]);
  const [peek, setPeek] = useState<Word | null>(null);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const done = matched.length === pairs.length;

  function tap(tile: Tile) {
    if (matched.includes(tile.id)) {
      if (done) setPeek(pairs.find((w) => w.id === tile.id) ?? null);
      return;
    }
    setWrong([]);
    if (!picked || picked.side === tile.side) {
      setPicked(picked?.id === tile.id && picked.side === tile.side ? null : tile);
      return;
    }
    setPicked(null);
    if (picked.id === tile.id) {
      setMatched((m) => [...m, tile.id]);
      return;
    }
    setWrong([picked, tile]);
    // The word tapped first is the one being asked about, so it takes the miss.
    setMissed((m) => (m.includes(picked.id) ? m : [...m, picked.id]));
  }

  function giveUp() {
    setMissed((m) => [...new Set([...m, ...pairs.filter((w) => !matched.includes(w.id)).map((w) => w.id)])]);
    setMatched(pairs.map((w) => w.id));
    setPicked(null);
    setWrong([]);
  }

  function renderTile(word: Word, side: Side) {
    const is = (t: Tile | null) => t?.side === side && t.id === word.id;
    const paired = matched.includes(word.id);
    let state: AnswerState = 'open';
    if (paired) state = done && missed.includes(word.id) ? 'wrong' : done ? 'right' : 'other';
    else if (wrong.some(is)) state = 'wrong';
    const Icon = state === 'wrong' ? CloseIcon : CheckIcon;
    const marked = paired || state === 'wrong';
    const markLabel = !paired ? 'Not a pair' : missed.includes(word.id) ? 'Missed' : 'Matched';

    return (
      <button
        key={word.id}
        type="button"
        onClick={() => tap({ side, id: word.id })}
        aria-pressed={is(picked)}
        disabled={paired && !done}
        className={`relative w-full min-h-[clamp(72px,10.5dvh,96px)] px-2 py-1 rounded-lg border flex items-center justify-center text-center transition-colors ${state === 'wrong' && !paired ? 'line-through' : ''} ${
          is(picked)
            ? 'border-txt-primary outline-1 outline-txt-primary bg-app-surface'
            : `${ANSWER_STYLE[state]} ${paired && !done ? 'opacity-50' : ''}`
        }`}
      >
        {side === 'thai' ? (
          <span className="@container w-full">
            <span
              className={`${singleThaiFontClass(fontStyle)} block font-medium leading-normal`}
              style={{ fontSize: fitThai(word.thai, '30px', 20) }}
            >
              <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
            </span>
          </span>
        ) : (
          <span className={`leading-snug font-medium ${word.english.length > 30 ? 'text-sm' : 'text-base'}`}>{word.english}</span>
        )}
        {marked && (
          <span role="img" aria-label={markLabel} className="absolute top-1.5 right-1.5">
            <Icon className="w-4 h-4 [stroke-width:2.8]" />
          </span>
        )}
      </button>
    );
  }

  // Once done, both columns line up so each word sits beside its meaning.
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <ExerciseHeader {...frame} />
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pt-1 pb-4 flex flex-col gap-4 [&>*]:shrink-0">
        <h2 className="text-base leading-5 font-medium text-txt-secondary text-center">Match the pairs</h2>
        <div className="my-auto flex-1 max-h-[540px] grid grid-cols-2 auto-rows-fr gap-2">
          {thaiColumn.map((w, i) => (
            <Fragment key={w.id}>
              {renderTile(w, 'thai')}
              {renderTile(done ? w : englishColumn[i], 'english')}
            </Fragment>
          ))}
        </div>
      </div>
      <div className="shrink-0 px-5 pt-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex items-center gap-4 light:border-t light:border-border light:bg-app-card">
        {done ? (
          <div className="flex-1 text-txt-secondary text-sm">Tap a word to see details</div>
        ) : (
          <GhostButton onClick={giveUp} className="flex-1 h-14 border border-edge">
            I don't know
          </GhostButton>
        )}
        <AccentButton
          onClick={() => onPairsAnswered?.(missed)}
          disabled={!done}
          className="w-[clamp(108px,30vw,132px)]! shrink-0 disabled:opacity-100! disabled:bg-app-surface disabled:border-transparent disabled:text-txt-secondary"
        >
          Next
        </AccentButton>
      </div>
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </div>
  );
}
