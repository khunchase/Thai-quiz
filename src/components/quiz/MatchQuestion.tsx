import { useState } from 'react';
import type { QuizQuestion } from '../../types/quiz';
import type { Word } from '../../types/word';
import { shuffle } from '../../lib/quiz-generator';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { AccentButton, GhostButton } from '../ui/Button';
import { ExerciseHeader, type ExerciseFrame } from './ExerciseLayout';
import { ToneColoredThai } from './ThaiWord';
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
  /** The two tiles of the last wrong try, red until the next tap. */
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
    let style = 'bg-app-card border-border text-txt-primary';
    if (matched.includes(word.id)) {
      if (!done) style = 'bg-app-card border-border opacity-30';
      else if (missed.includes(word.id)) style = 'bg-danger/15 border-danger text-danger';
      else style = 'bg-success/15 border-success text-success';
    } else if (wrong.some(is)) style = 'bg-danger/15 border-danger text-danger';
    else if (is(picked)) style = 'bg-accent/15 border-accent text-txt-primary';

    return (
      <button
        key={word.id}
        type="button"
        onClick={() => tap({ side, id: word.id })}
        aria-pressed={is(picked)}
        disabled={matched.includes(word.id) && !done}
        className={`w-full h-20 px-2 rounded-lg border-2 flex items-center justify-center text-center leading-snug transition-colors ${style}`}
      >
        {side === 'thai' ? (
          <span className={`${singleThaiFontClass(fontStyle)} font-semibold ${word.thai.length > 9 ? 'text-xl' : 'text-3xl'}`}>
            <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
          </span>
        ) : (
          <span className="text-base font-medium">{word.english}</span>
        )}
      </button>
    );
  }

  // Once done, both columns line up so each word sits beside its meaning.
  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <ExerciseHeader {...frame} />
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-4 flex flex-col gap-4 [&>*]:shrink-0">
        <div className="text-txt-secondary font-semibold py-2">Match the pairs</div>
        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-2">{thaiColumn.map((w) => renderTile(w, 'thai'))}</div>
          <div className="flex flex-col gap-2">{(done ? thaiColumn : englishColumn).map((w) => renderTile(w, 'english'))}</div>
        </div>
        {done ? (
          <div className="text-txt-tertiary text-xs text-center">Tap a word to see details</div>
        ) : (
          <GhostButton onClick={giveUp} className="self-center">
            I don't know
          </GhostButton>
        )}
      </div>
      <div className="shrink-0 px-4 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        <AccentButton onClick={() => onPairsAnswered?.(missed)} disabled={!done}>
          Next
        </AccentButton>
      </div>
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </div>
  );
}
