import { useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { QuizQuestion, Grade } from '../../types/quiz';
import { gradeForMultipleChoice, GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { closestOrder, isCorrectOrder } from '../../data/word-order';
import { joinIdiom, mistakeNote, wordUseIn, type WordUse } from '../../data/word-uses';
import { scoreId } from '../../lib/grammar-points';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { ChipButton, SecondaryButton } from '../ui/Button';
import { CheckIcon, CloseIcon } from '../ui/icons';
import { SentenceExplained } from './SentenceExplained';
import { SkipButton } from './SolvedButton';
import { ANSWER_STYLE, RESULT_PILL } from './answer-style';
import { ExerciseLayout, ExerciseTools, UnderAnswers, type ExerciseFrame } from './ExerciseLayout';
import { ExampleLine } from './ItemSheet';
import { WordPopup } from './WordBreakdown';
import { useWordLookup } from './use-word-lookup';
import { SentenceWord, ToneColoredThai, WithThai } from './ThaiWord';
import type { Word } from '../../types/word';
import { relatedCard } from '../../lib/related-words';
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
  /** The word whose card is open. */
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
    const right = isCorrectOrder(sentence, built);
    setResult(right ? 'right' : 'wrong');
    onAnswered(gradeForMultipleChoice(right), right, built.join(' '));
  }

  function giveUp() {
    setResult('gave-up');
    onAnswered(GRADE_GIVE_UP, false);
  }

  const use = wordUseIn(sentence.chunks);
  // An idiom has a card of its own only here: as a word everywhere, it would be cut out of ก็ + ได้งาน "then got a job" too.
  const useWord = use && (use.idiom ? relatedCard([use.thai, use.idiom.pronunciation, use.meaning], []) : lookup(use.thai));
  const blockBase = `${thaiFont} text-[28px] font-medium min-h-14 min-w-12 px-3 py-1.5 rounded-lg border leading-normal select-none`;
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
      result={result ? [result, fullThai] : undefined}
      progressId={scoreId(question)}
      hideProgress={!answered}
      action={answered ? undefined : { label: 'Check', onClick: check, disabled: !allPlaced }}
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
            onOpen={setPeek}
          />
        ),
      }}
      playText={fullThai}
      // Hearing the sentence would give the order away.
      playDisabled={!answered}
    >
      <div className="relative flex flex-col gap-1 pt-1">
        {!answered && <SkipButton className="-top-2 -right-3" />}
        <h2 className="text-base leading-5 font-medium text-txt-secondary">Put the words in order</h2>
        <div className="text-xl leading-snug font-semibold text-balance">{sentence.english}</div>
      </div>
      <ExerciseTools />

      {/* Answer row; giving up with nothing placed leaves none to show. */}
      {!(answered && placed.length === 0) && (
        <div
          ref={answerRef}
          className={`min-h-[74px] rounded-lg border p-2 flex flex-wrap content-start gap-2 transition-colors ${
            answered
              ? 'border-transparent bg-app-card light:border-border'
              : drag && drag.dropAt !== null
                ? 'border-dashed border-txt-primary bg-app-card'
                : 'border-dashed border-edge'
          }`}
        >
          {rowItems.length === 0 && (
            <div className="self-center w-full text-center text-txt-secondary text-base">Tap or drag the words here</div>
          )}
          {rowItems.map((item, pos) => {
            if (item === 'gap') {
              return (
                <div key="gap" className={`${blockBase} border-dashed border-txt-primary text-transparent`}>
                  {heldText}
                </div>
              );
            }
            const placedPos = placed.indexOf(item);
            const inPlace = built[placedPos] === target[placedPos];
            const style = answered ? ANSWER_STYLE[inPlace ? 'right' : 'wrong'] : 'bg-app-card border-border text-txt-primary';
            const MarkIcon = inPlace ? CheckIcon : CloseIcon;
            return (
              <button
                key={item}
                ref={(el) => {
                  if (el) answerBlockRefs.current.set(item, el);
                  else answerBlockRefs.current.delete(item);
                }}
                type="button"
                aria-label={
                  answered
                    ? `${sentence.chunks[item]}, ${inPlace ? 'right place' : 'wrong place'}: show meaning`
                    : `${sentence.chunks[item]}, position ${pos + 1}`
                }
                className={`${blockBase} ${style} ${answered ? 'active:scale-95' : 'cursor-grab active:scale-95'}`}
                {...(answered ? { onClick: () => tap(item) } : handlers(item, 'answer'))}
              >
                <span className={answered && !inPlace ? 'line-through' : ''}>{colored(sentence.chunks[item])}</span>
                {answered && <MarkIcon className="inline-block ml-1.5 w-4 h-4 align-middle [stroke-width:2.8]" />}
              </button>
            );
          })}
        </div>
      )}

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
                className={`${blockBase} bg-app-surface border-transparent light:border-edge light:bg-app-card text-txt-primary cursor-grab active:scale-95`}
                {...handlers(block, 'bank')}
              >
                {colored(sentence.chunks[block])}
              </button>
            );
          })}
        </div>
      )}

      {!answered && (
        <UnderAnswers>
          <div className="flex flex-wrap justify-center gap-2">
            <ChipButton onClick={giveUp}>I don't know</ChipButton>
            {/* Always there, so nothing moves with the first word placed. */}
            <ChipButton disabled={!placed.length} onClick={() => setPlaced([])} className="disabled:opacity-40">
              Clear
            </ChipButton>
          </div>
        </UnderAnswers>
      )}

      {answered && (
        <div className="text-center flex flex-col gap-1">
          {(result === 'right' || result === 'wrong') && (
            <div className={`self-center h-9 px-4 gap-1.5 text-lg ${RESULT_PILL[result]}`}>
              {result === 'right' ? <CheckIcon className="w-5 h-5 [stroke-width:2.6]" /> : <CloseIcon className="w-5 h-5 [stroke-width:2.6]" />}
              {result === 'right' ? 'Correct!' : 'Not quite'}
            </div>
          )}
          {result !== 'right' && <div className="text-lg font-semibold">The answer is</div>}
          {result !== 'right' && (
            <div className="flex flex-wrap justify-center gap-2 mt-1">
              {joinIdiom(sentence.chunks, use).map((blocks, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPeek(useWord && blocks.length > 1 ? useWord : lookup(blocks[0]))}
                  className={`${blockBase} light:bg-app-card border-edge text-txt-primary active:scale-95`}
                >
                  {/* An idiom's blocks share a box, with a line where they meet. */}
                  {blocks.map((chunk, j) => (
                    <span key={j} className={j > 0 ? 'ml-2 pl-2 border-l border-dashed border-edge' : ''}>
                      {colored(chunk)}
                    </span>
                  ))}
                </button>
              ))}
            </div>
          )}
          {result === 'right' && built.join('') !== fullThai && (
            <div className="text-txt-secondary text-sm">
              Also right: {sentence.chunks.map((chunk, i) => (
                <span key={i} className={thaiFont}>
                  {i > 0 && ' '}
                  <SentenceWord onOpen={() => setPeek(lookup(chunk))}>{chunk}</SentenceWord>
                </span>
              ))}
            </div>
          )}
          <div className="text-txt-secondary text-[13px] mt-2">Tap a word to see what it means</div>
        </div>
      )}

      {answered && <SentenceExplained text={fullThai} english={sentence.english} onOpen={setPeek} />}
      {answered && sentence.grammar && <GrammarNote grammar={sentence.grammar} thaiFont={thaiFont} onOpen={setPeek} />}
      {answered && use && useWord && (
        <WordUseNote
          use={use}
          word={useWord}
          mistake={result === 'wrong' ? mistakeNote(sentence.chunks, built) : undefined}
          thaiFont={thaiFont}
          onOpen={setPeek}
        />
      )}

      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}

      {/* The held block follows the finger. */}
      {drag &&
        createPortal(
          <div
            className={`${blockBase} fixed whitespace-nowrap z-[70] pointer-events-none bg-app-surface border-txt-primary text-txt-primary shadow-xl shadow-black/40 scale-105`}
            style={{ left: drag.x - drag.grabX, top: drag.y - drag.grabY, width: drag.width }}
          >
            {colored(heldText)}
          </div>,
          document.body
        )}
    </ExerciseLayout>
  );
}

/** "[fact], ดังนั้น + [conclusion]" as pieces in boxes. */
function PatternPieces({ pattern, thaiFont, onOpen }: { pattern: string; thaiFont: string; onOpen: (word: Word) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[15px]">
      {pattern.split(' + ').map((piece, i) => (
        <span key={i} className="flex items-center gap-1.5">
          {i > 0 && <span className="text-txt-secondary">+</span>}
          <span className="rounded-[10px] border border-edge px-2 py-0.5 text-txt-secondary">
            <WithThai text={piece} thaiFont={thaiFont} onOpen={onOpen} />
          </span>
        </span>
      ))}
    </div>
  );
}

/** After answering: the sentence's pattern and a short note on how it's built. */
function GrammarNote({ grammar, thaiFont, onOpen }: { grammar: { pattern: string; note: string }; thaiFont: string; onOpen: (word: Word) => void }) {
  return (
    <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 py-3 flex flex-col gap-2">
      <div className="text-base font-semibold">How it's built</div>
      <PatternPieces pattern={grammar.pattern} thaiFont={thaiFont} onOpen={onOpen} />
      <p className="text-txt-secondary text-[15px] leading-relaxed">
        <WithThai text={grammar.note} thaiFont={thaiFont} onOpen={onOpen} />
      </p>
    </div>
  );
}

/** After answering: what a word like ไป, or an idiom, does in this sentence, with examples of its own. */
function WordUseNote({
  use,
  word,
  mistake,
  thaiFont,
  onOpen,
}: {
  use: WordUse;
  word: Word;
  mistake?: string;
  thaiFont: string;
  onOpen: (word: Word) => void;
}) {
  const cardFor = (thai: string) => (thai === use.thai ? word : undefined);
  return (
    <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 pt-3 pb-1 flex flex-col gap-2">
      <div className="text-base font-semibold">
        {use.idiom ? (
          <>
            Idiom: <WithThai text={use.thai} thaiFont={thaiFont} onOpen={onOpen} cardFor={cardFor} /> · {use.meaning}
          </>
        ) : (
          <>
            What <WithThai text={use.thai} thaiFont={thaiFont} onOpen={onOpen} cardFor={cardFor} /> means here
          </>
        )}
      </div>
      {[mistake, use.note].map(
        (text) =>
          text && (
            <p key={text} className="text-txt-secondary text-[15px] leading-relaxed">
              <WithThai text={text} thaiFont={thaiFont} onOpen={onOpen} cardFor={cardFor} />
            </p>
          )
      )}
      <ul className="-mx-3 border-t border-border divide-y divide-border">
        {use.examples.map((example) => (
          <ExampleLine key={example.thai} word={word} example={example} onOpen={onOpen} />
        ))}
      </ul>
    </div>
  );
}

/** One hint, hidden until tapped so the learner takes only as much help as they need. */
function Hint({ title, shown, onShow, children }: { title: string; shown: boolean; onShow: () => void; children: ReactNode }) {
  return (
    <div className="rounded-lg border border-border px-4 py-3 flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <div className="text-base font-semibold">{title}</div>
        {!shown && (
          <SecondaryButton
            type="button"
            onClick={onShow}
            className="shrink-0"
          >
            Show
          </SecondaryButton>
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
  onOpen,
}: {
  sentence: OrderSentence;
  blockOrder: number[];
  answered: boolean;
  thaiFont: string;
  colored: (thai: string) => ReactNode;
  lookup: (thai: string) => Word;
  onOpen: (word: Word) => void;
}) {
  const [shown, setShown] = useState<Set<string>>(new Set());
  const show = (k: string) => setShown((s) => new Set(s).add(k));
  const is = (k: string) => answered || shown.has(k);
  const order = blockOrder.length ? blockOrder : sentence.chunks.map((_, i) => i);
  const use = wordUseIn(sentence.chunks);
  const seen = new Set<string>();
  const words = order.map((i) => sentence.chunks[i]).filter((c) => !seen.has(c) && seen.add(c));

  return (
    <div className="flex flex-col gap-3 pt-1">
      <div className="text-2xl font-semibold">Hints</div>
      <div className="text-txt-secondary text-base">Open one at a time, from a small nudge to a big one.</div>

      <Hint title="1. What each word means" shown={is('words')} onShow={() => show('words')}>
        <div className="flex flex-col divide-y divide-border">
          {words.map((chunk) => {
            const w = lookup(chunk);
            const meaning = use?.thai === chunk ? `here: ${use.meaning}` : null;
            return (
              <div key={chunk} className="flex items-center gap-3 py-2">
                <span className={`${thaiFont} shrink-0 min-w-16 text-2xl leading-normal font-medium`}>
                  <SentenceWord onOpen={() => onOpen(w)}>{colored(chunk)}</SentenceWord>
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-base font-medium">
                    {meaning ?? (w.english ? (
                      <>
                        <PosTag thai={chunk} english={w.english} className="text-[0.85em] mr-1" />
                        {w.english}
                      </>
                    ) : (
                      <span className="text-txt-secondary font-normal">grammar word</span>
                    ))}
                  </span>
                  <span className="block text-txt-secondary text-sm">{w.pronunciation ?? w.romanization}</span>
                </span>
              </div>
            );
          })}
        </div>
      </Hint>

      {sentence.grammar && (
        <Hint title="2. Sentence pattern" shown={is('pattern')} onShow={() => show('pattern')}>
          <PatternPieces pattern={sentence.grammar.pattern} thaiFont={thaiFont} onOpen={onOpen} />
        </Hint>
      )}

      <Hint title={`${sentence.grammar ? 3 : 2}. The first word`} shown={is('first')} onShow={() => show('first')}>
        <div className={`${thaiFont} text-[28px] leading-normal font-medium`}>
          <SentenceWord onOpen={() => onOpen(lookup(sentence.chunks[0]))}>{colored(sentence.chunks[0])}</SentenceWord>
        </div>
      </Hint>
    </div>
  );
}
