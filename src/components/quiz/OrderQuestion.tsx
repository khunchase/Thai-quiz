import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { closestOrder, isCorrectOrder } from '../../data/word-order';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { AccentButton, GhostButton } from '../ui/Button';
import { ExerciseLayout, type ExerciseFrame } from './ExerciseLayout';
import { WordPopup } from './WordBreakdown';
import { useWordLookup } from './use-word-lookup';
import { ToneColoredThai } from './ThaiWord';
import type { Word } from '../../types/word';
import type { OrderSentence } from '../../data/word-order';
import { PosTag } from './PosTag';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

type Result = 'right' | 'wrong' | 'gave-up';

/** A block being held: which one, where it came from, and where the finger is. */
interface Drag {
  block: number;
  from: 'answer' | 'bank';
  /** Finger position, and where on the block it grabbed, for drawing the block under the finger. */
  x: number;
  y: number;
  grabX: number;
  grabY: number;
  width: number;
  /** Where in the answer it would land if let go now; null when it's not over the answer. */
  dropAt: number | null;
}

/** How far a finger has to move before a press becomes a drag instead of a tap. */
const DRAG_THRESHOLD = 6;

/**
 * Put the shuffled word blocks in order to make the Thai for an English sentence.
 * Tap a block to add it to the end (or send it back), or drag it to exactly where it goes.
 * The word bank never moves: a used block leaves a dotted gap in its place.
 */
export function OrderQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const { word, orderSentence: sentence, blockOrder = [] } = question;
  /** Block indexes in the answer row, in order. */
  const [placed, setPlaced] = useState<number[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  /** The word whose card is open, after answering. */
  const [peek, setPeek] = useState<Word | null>(null);
  const lookup = useWordLookup();
  /** A block's Thai, each syllable in its tone's color when tone colors are on. */
  const colored = (thai: string) => <ToneColoredThai text={thai} pronunciation={lookup(thai).pronunciation} />;
  /** The block pressed, where, and the answer row as it was then (it can't change mid-drag). */
  const press = useRef<{
    block: number;
    from: 'answer' | 'bank';
    x: number;
    y: number;
    el: HTMLElement;
    placed: number[];
  } | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const answerBlockRefs = useRef(new Map<number, HTMLElement>());
  // Window listeners read this, since the held block's own element disappears while it's lifted.
  const dragRef = useRef<Drag | null>(null);
  if (!sentence) return null;

  const answered = result !== null;
  const built = placed.map((i) => sentence.chunks[i]);
  const allPlaced = placed.length === sentence.chunks.length;
  const target = closestOrder(sentence, built);
  const fullThai = sentence.chunks.join('');
  const grade: Grade | null =
    result === null ? null : result === 'gave-up' ? GRADE_GIVE_UP : gradeForMultipleChoice(result === 'right');
  const thaiFont = singleThaiFontClass(fontStyle);

  function tap(block: number) {
    if (answered) {
      setPeek(lookup(sentence!.chunks[block]));
      return;
    }
    setPlaced((p) => (p.includes(block) ? p.filter((b) => b !== block) : [...p, block]));
  }

  /** Where a block dropped at (x, y) would go in the answer, or null when (x, y) isn't over the answer. */
  function dropIndex(x: number, y: number, held: number): number | null {
    const box = answerRef.current?.getBoundingClientRect();
    const slack = 24;
    if (!box || x < box.left - slack || x > box.right + slack || y < box.top - slack || y > box.bottom + slack) {
      return null;
    }
    const others = (press.current?.placed ?? []).filter((b) => b !== held);
    for (let i = 0; i < others.length; i++) {
      const r = answerBlockRefs.current.get(others[i])?.getBoundingClientRect();
      if (!r) continue;
      // Above this block's line, or on its line and left of its middle: it goes before this block.
      if (y < r.top || (y <= r.bottom && x < r.left + r.width / 2)) return i;
    }
    return others.length;
  }

  function updateDrag(next: Drag | null) {
    dragRef.current = next;
    setDrag(next);
  }

  function onPointerDown(e: ReactPointerEvent<HTMLElement>, block: number, from: 'answer' | 'bank') {
    if (answered || e.button !== 0 || press.current) return;
    press.current = { block, from, x: e.clientX, y: e.clientY, el: e.currentTarget, placed };
    const stop = () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
    const up = () => {
      stop();
      onPointerUp();
    };
    const cancel = () => {
      stop();
      onPointerCancel();
    };
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
  }

  function onPointerMove(e: PointerEvent) {
    const p = press.current;
    if (!p) return;
    const drag = dragRef.current;
    if (!drag) {
      if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < DRAG_THRESHOLD) return;
      const r = p.el.getBoundingClientRect();
      updateDrag({
        block: p.block,
        from: p.from,
        x: e.clientX,
        y: e.clientY,
        grabX: p.x - r.left,
        grabY: p.y - r.top,
        width: r.width,
        dropAt: dropIndex(e.clientX, e.clientY, p.block),
      });
      return;
    }
    updateDrag({ ...drag, x: e.clientX, y: e.clientY, dropAt: dropIndex(e.clientX, e.clientY, drag.block) });
  }

  function onPointerUp() {
    const p = press.current;
    press.current = null;
    const drag = dragRef.current;
    if (!p) return;
    if (!drag) {
      tap(p.block);
      return;
    }
    const { block, dropAt } = drag;
    updateDrag(null);
    setPlaced((prev) => {
      const rest = prev.filter((b) => b !== block);
      // Let go outside the answer: the block goes back to the bank.
      if (dropAt === null) return rest;
      return [...rest.slice(0, dropAt), block, ...rest.slice(dropAt)];
    });
  }

  function onPointerCancel() {
    press.current = null;
    updateDrag(null);
  }

  function check() {
    if (answered || !allPlaced || !sentence) return;
    setResult(isCorrectOrder(sentence, built) ? 'right' : 'wrong');
  }

  function next() {
    if (grade === null) return;
    onAnswered(grade, result === 'right', built.join(' '));
  }

  const blockBase = `${thaiFont} text-3xl font-semibold px-3 py-2 rounded-lg border-2 leading-snug select-none`;
  const handlers = (block: number, from: 'answer' | 'bank') => ({
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => onPointerDown(e, block, from),
    // Holding a block shouldn't scroll the page or open the long-press menu.
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
    style: { touchAction: 'none' as const },
  });

  // The answer row as drawn: the held block is lifted out, and a dotted gap shows where it would land.
  const rowItems: (number | 'gap')[] = placed.filter((b) => b !== drag?.block);
  if (drag && drag.dropAt !== null) rowItems.splice(drag.dropAt, 0, 'gap');
  const heldText = drag ? sentence.chunks[drag.block] : '';

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={answered}
      pendingGrade={grade}
      onNext={next}
      hideProgress
      sheet={{
        label: 'Hints',
        content: (
          <OrderHints
            key={sentence.chunks.join('|')}
            sentence={sentence}
            blockOrder={blockOrder}
            answered={answered}
            thaiFont={thaiFont}
            colored={colored}
            lookup={lookup}
          />
        ),
      }}
      playText={fullThai}
      // Hearing the sentence would give the order away.
      playDisabled={!answered}
    >
      <div className="flex flex-col gap-2 py-2">
        <div className="text-txt-primary text-xl font-semibold">{sentence.english}</div>
      </div>

      {/* Answer row */}
      <div
        ref={answerRef}
        className={`min-h-20 rounded-xl border-2 border-dashed p-2 flex flex-wrap content-start gap-2 transition-colors ${
          result === 'right'
            ? 'border-success'
            : answered
              ? 'border-danger'
              : drag?.dropAt !== null && drag
                ? 'border-accent bg-accent/5'
                : 'border-border'
        }`}
      >
        {rowItems.length === 0 && (
          <div className="self-center w-full text-center text-txt-tertiary text-sm">Tap or drag the words here</div>
        )}
        {rowItems.map((item, pos) => {
          if (item === 'gap') {
            return (
              <div key="gap" className={`${blockBase} border-dashed border-accent text-transparent`}>
                {heldText}
              </div>
            );
          }
          const placedPos = placed.indexOf(item);
          let style = 'bg-app-card border-accent/60 text-txt-primary';
          if (answered) {
            style =
              built[placedPos] === target[placedPos]
                ? 'bg-success/15 border-success text-success'
                : 'bg-danger/15 border-danger text-danger';
          }
          return (
            <button
              key={item}
              ref={(el) => {
                if (el) answerBlockRefs.current.set(item, el);
                else answerBlockRefs.current.delete(item);
              }}
              type="button"
              aria-label={answered ? `${sentence.chunks[item]}: show meaning` : `${sentence.chunks[item]}, position ${pos + 1}`}
              className={`${blockBase} ${style} ${answered ? 'active:scale-95' : 'cursor-grab active:scale-95'}`}
              {...(answered ? { onClick: () => tap(item) } : handlers(item, 'answer'))}
            >
              {colored(sentence.chunks[item])}
            </button>
          );
        })}
      </div>

      {/* Word bank: blocks keep their spot; a used one leaves a dotted gap. */}
      {!answered && (
        <div className="flex flex-wrap justify-center gap-2">
          {blockOrder.map((block) => {
            const used = placed.includes(block) || drag?.block === block;
            if (used) {
              return (
                <div key={block} aria-hidden className={`${blockBase} border-dashed border-border text-transparent`}>
                  {sentence.chunks[block]}
                </div>
              );
            }
            return (
              <button
                key={block}
                type="button"
                className={`${blockBase} bg-app-surface border-border text-txt-primary cursor-grab active:scale-95`}
                {...handlers(block, 'bank')}
              >
                {colored(sentence.chunks[block])}
              </button>
            );
          })}
        </div>
      )}

      {!answered && (
        <>
          <AccentButton onClick={check} disabled={!allPlaced}>
            Check
          </AccentButton>
          <div className="flex justify-center gap-2">
            {placed.length > 0 && <GhostButton onClick={() => setPlaced([])}>Clear</GhostButton>}
            <GhostButton onClick={() => setResult('gave-up')}>I don't know</GhostButton>
          </div>
        </>
      )}

      {answered && (
        <div className="text-center flex flex-col gap-1">
          <div className={`font-bold ${result === 'right' ? 'text-success' : 'text-danger'}`}>
            {result === 'right' ? 'Correct!' : result === 'wrong' ? 'Not quite' : 'The answer is'}
          </div>
          {result !== 'right' && (
            <div className="flex flex-wrap justify-center gap-2 mt-1">
              {sentence.chunks.map((chunk, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPeek(lookup(chunk))}
                  className={`${blockBase} bg-app-card border-border text-txt-primary active:scale-95`}
                >
                  {colored(chunk)}
                </button>
              ))}
            </div>
          )}
          {result === 'right' && built.join('') !== fullThai && (
            <div className="text-txt-tertiary text-xs">
              Also right: <span className={thaiFont}>{sentence.chunks.join(' ')}</span>
            </div>
          )}
          <div className="text-txt-tertiary text-xs mt-2">Tap a word to see what it means</div>
        </div>
      )}

      {answered && sentence.grammar && <GrammarNote grammar={sentence.grammar} thaiFont={thaiFont} />}

      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}

      {/* The held block follows the finger. */}
      {drag &&
        createPortal(
          <div
            className={`${blockBase} fixed z-[70] pointer-events-none bg-app-card border-accent text-txt-primary shadow-[0_8px_24px_rgba(0,0,0,0.5)] scale-105`}
            style={{ left: drag.x - drag.grabX, top: drag.y - drag.grabY, width: drag.width }}
          >
            {colored(heldText)}
          </div>,
          document.body
        )}
    </ExerciseLayout>
  );
}

/** Thai runs (with the spaces between them) in the Thai font and accent color; the rest as plain text. */
function WithThai({ text, thaiFont, thaiClass = 'text-accent' }: { text: string; thaiFont: string; thaiClass?: string }) {
  return (
    <>
      {text.split(/([\u0E00-\u0E7F]+(?:\s+[\u0E00-\u0E7F]+)*)/).map((part, i) =>
        i % 2 ? (
          <span key={i} className={`${thaiFont} ${thaiClass} font-semibold`}>
            {part}
          </span>
        ) : (
          part
        )
      )}
    </>
  );
}

/** After answering: the sentence's pattern and a short note on how it's built. */
function GrammarNote({ grammar, thaiFont }: { grammar: { pattern: string; note: string }; thaiFont: string }) {
  return (
    <div className="rounded-xl border border-border bg-app-surface/60 px-4 py-3 flex flex-col gap-2">
      <div className="text-txt-primary text-sm font-bold">How it's built</div>
      <div className="flex flex-wrap items-center gap-1.5 text-sm">
        {grammar.pattern.split(' + ').map((piece, i) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <span className="text-txt-tertiary">+</span>}
            <span
              className={`rounded-md px-2 py-0.5 ${
                /[\u0E00-\u0E7F]/.test(piece) ? 'bg-accent/15' : 'bg-app-card text-txt-secondary'
              }`}
            >
              <WithThai text={piece} thaiFont={`${thaiFont} text-base`} />
            </span>
          </span>
        ))}
      </div>
      <p className="text-txt-secondary text-sm leading-relaxed">
        <WithThai text={grammar.note} thaiFont={thaiFont} thaiClass="text-txt-primary" />
      </p>
    </div>
  );
}

/** One hint, hidden until tapped so the learner takes only as much help as they need. */
function Hint({ title, shown, onShow, children }: { title: string; shown: boolean; onShow: () => void; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-app-surface/60 px-4 py-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="text-txt-primary text-sm font-bold">{title}</div>
        {!shown && (
          <button
            type="button"
            onClick={onShow}
            className="shrink-0 h-9 px-4 rounded-lg bg-accent/15 text-accent text-sm font-semibold active:scale-95"
          >
            Show
          </button>
        )}
      </div>
      {shown && children}
    </div>
  );
}

/** The Order quiz's ? sheet: step-by-step hints, from the lightest (what each word means) to the first word. */
function OrderHints({
  sentence,
  blockOrder,
  answered,
  thaiFont,
  colored,
  lookup,
}: {
  sentence: OrderSentence;
  blockOrder: number[];
  answered: boolean;
  thaiFont: string;
  colored: (thai: string) => ReactNode;
  lookup: (thai: string) => Word;
}) {
  const [shown, setShown] = useState<Set<string>>(new Set());
  const show = (k: string) => setShown((s) => new Set(s).add(k));
  const is = (k: string) => answered || shown.has(k);
  const order = blockOrder.length ? blockOrder : sentence.chunks.map((_, i) => i);
  const seen = new Set<string>();
  const words = order.map((i) => sentence.chunks[i]).filter((c) => !seen.has(c) && seen.add(c));

  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="text-txt-primary text-2xl font-bold">Hints</div>
      <div className="text-txt-secondary text-sm">Open one at a time, from a small nudge to a big one.</div>

      <Hint title="1. What each word means" shown={is('words')} onShow={() => show('words')}>
        <div className="flex flex-col divide-y divide-border">
          {words.map((chunk) => {
            const w = lookup(chunk);
            return (
              <div key={chunk} className="flex items-center gap-3 py-2">
                <span className={`${thaiFont} shrink-0 min-w-16 text-2xl font-semibold`}>{colored(chunk)}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-txt-primary text-sm font-semibold">
                    {w.english ? (
                      <>
                        <PosTag thai={chunk} english={w.english} className="text-[0.85em] mr-1" />
                        {w.english}
                      </>
                    ) : (
                      <span className="text-txt-tertiary font-normal">grammar word</span>
                    )}
                  </span>
                  <span className="block text-txt-secondary text-xs">{w.pronunciation ?? w.romanization}</span>
                </span>
              </div>
            );
          })}
        </div>
      </Hint>

      {sentence.grammar && (
        <Hint title="2. Sentence pattern" shown={is('pattern')} onShow={() => show('pattern')}>
          <div className="flex flex-wrap items-center gap-1.5 text-sm">
            {sentence.grammar.pattern.split(' + ').map((piece, i) => (
              <span key={i} className="flex items-center gap-1.5">
                {i > 0 && <span className="text-txt-tertiary">+</span>}
                <span
                  className={`rounded-md px-2 py-0.5 ${
                    /[\u0E00-\u0E7F]/.test(piece) ? 'bg-accent/15' : 'bg-app-card text-txt-secondary'
                  }`}
                >
                  <WithThai text={piece} thaiFont={`${thaiFont} text-base`} />
                </span>
              </span>
            ))}
          </div>
        </Hint>
      )}

      <Hint title={`${sentence.grammar ? 3 : 2}. The first word`} shown={is('first')} onShow={() => show('first')}>
        <div className={`${thaiFont} text-3xl font-semibold`}>{colored(sentence.chunks[0])}</div>
      </Hint>
    </div>
  );
}
