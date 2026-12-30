import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Word } from '../../types/word';
import { isSpeechSupported } from '../../lib/speech';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { ChipButton } from '../ui/Button';
import { BackIcon, LightbulbIcon } from '../ui/icons';
import { TopBar } from '../ui/TopBar';
import { AudioButton } from './AudioButton';
import { ReadingButtons } from './ReadingButtons';
import { ItemSheet } from './ItemSheet';
import { SkipButton } from './SolvedButton';
import { spokenResult, type AnswerResult } from './answer-style';
import { SentenceWord, ToneColoredThai } from './ThaiWord';
import { fitThai } from './thai-size';
import { TonesHidden } from './tones-hidden';
import { Unanswered } from './unanswered';

/** What the screen hosting an exercise decides: its title and where Back and Next go. */
export interface ExerciseFrame {
  title: string;
  subtitle?: string;
  onExit: () => void;
  /** Moves on; the answer is already saved by then. Left out where something else does (e.g. swiping a flashcard). */
  onNext?: () => void;
}

interface HeaderProps extends ExerciseFrame {
  /** Thai text a ▶ on the right reads out. Only stories use it: questions keep ▶ by the word. */
  playText?: string;
  playSpeed?: number;
}

/** Back, the title over the count, and how Thai is shown. */
export function ExerciseHeader({ title, subtitle, onExit, playText, playSpeed }: HeaderProps) {
  return (
    <TopBar className="px-3 gap-2">
      <button
        type="button"
        onClick={onExit}
        aria-label="Back"
        className="glass w-11 h-11 shrink-0 rounded-full text-txt-primary flex items-center justify-center active:scale-95 transition-transform"
      >
        <BackIcon className="w-6 h-6" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="text-base leading-5 font-semibold truncate">{title}</div>
        {subtitle && <div className="text-txt-secondary text-sm leading-[18px]">{subtitle}</div>}
      </div>
      {playText ? <AudioButton text={playText} speed={playSpeed} variant="bare" /> : <ReadingButtons floating />}
    </TopBar>
  );
}

interface Tools {
  playText?: string;
  playDisabled?: boolean;
  onHint: () => void;
  hintLabel: string;
}

const ToolsContext = createContext<Tools | null>(null);

/** Hint as one of the small buttons above an answer box. */
export function HintChip() {
  const tools = useContext(ToolsContext);
  return (
    tools && (
      <ChipButton onClick={tools.onHint} aria-label={tools.hintLabel} className="flex items-center gap-1">
        <LightbulbIcon className="w-[18px] h-[18px]" />
        Hint
      </ChipButton>
    )
  );
}

/** Play in the middle and Hint beside it. `before` sits on Play's other side. */
export function ExerciseTools({ before, hideHint, className = '' }: { before?: ReactNode; hideHint?: boolean; className?: string }) {
  const audioEnabled = useSettingsStore((s) => s.settings.audioEnabled);
  const tools = useContext(ToolsContext);
  if (!tools) return null;
  const showPlay = !!tools.playText && audioEnabled && isSpeechSupported();

  return (
    <div className={`relative w-full h-14 flex items-center justify-center ${className}`}>
      {before && <div className="absolute right-[calc(50%+44px)]">{before}</div>}
      {showPlay && <AudioButton text={tools.playText!} variant="tile" disabled={tools.playDisabled} />}
      {!hideHint && (
        <button
          type="button"
          onClick={tools.onHint}
          aria-label={tools.hintLabel}
          title={tools.hintLabel}
          className={`w-12 h-12 rounded-full inline-flex items-center justify-center text-txt-secondary active:scale-90 transition-transform ${
            showPlay ? 'absolute left-[calc(50%+52px)]' : ''
          }`}
        >
          <LightbulbIcon className="w-[23px] h-[23px]" />
        </button>
      )}
    </div>
  );
}

interface StageProps {
  /** The instruction, e.g. "What does this mean?". */
  label?: ReactNode;
  /** Sits on Play's other side from Hint. */
  beforePlay?: ReactNode;
  /** Leave out Play and Hint, where what's below the card has them. */
  hideTools?: boolean;
  /** Leave out only Hint, where it's a HintChip below. */
  hideHint?: boolean;
  children?: ReactNode;
}

/** The card a question is asked on: the instruction, what's asked about, then Play and Hint. Fills the room left over. */
export function WordStage({ label, beforePlay, hideTools, hideHint, children }: StageProps) {
  const unanswered = useContext(Unanswered);
  return (
    <section className="relative flex-[1_0_auto] flex flex-col items-center rounded-lg border border-transparent light:border-border bg-app-card px-4 py-3 text-center">
      {label && (
        <h2 className="mb-[clamp(8px,calc(8dvh_-_58px),12px)] px-9 text-balance text-base leading-5 font-medium text-txt-secondary">{label}</h2>
      )}
      {label && unanswered && <SkipButton className="top-0 right-0" />}
      <div className="my-auto w-full flex flex-col items-center">
        {children}
        {!hideTools && <ExerciseTools before={beforePlay} hideHint={hideHint} className="mt-[clamp(8px,calc(10dvh_-_70px),24px)]" />}
      </div>
    </section>
  );
}

/**
 * The Thai asked about, as large as fits on one line. In Daylight it sits on the lines of a practice book.
 * Tapping it shows its details, as Hint does, unless a tap there already does something (`plain`).
 */
export function StageWord({ text, pronunciation, plain = false }: { text: string; pronunciation?: string; plain?: boolean }) {
  const tools = useContext(ToolsContext);
  const colored = <ToneColoredThai text={text} pronunciation={pronunciation} />;
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  return (
    // As wide as the card, so the lines run to its edges. The size is measured against the part inside the padding.
    <div className="@container self-stretch -mx-4 px-4">
      <div
        className={`relative isolate ${singleThaiFontClass(fontStyle)} font-medium leading-[1.5] text-balance wrap-anywhere`}
        style={{ fontSize: fitThai(text, 'clamp(46px, 14dvh - 53px, 80px)') }}
      >
        <div aria-hidden className="hidden light:block absolute -z-20 -inset-x-4 inset-y-0 overflow-hidden">
          {/* One set per line of text; the box cuts off the ones not needed. */}
          {[0, 1, 2].map((row) => (
            <div key={row} className="relative h-[1.5em]">
              <div className="absolute inset-x-0 top-[0.2em] border-t border-dashed border-border" />
              <div className="absolute inset-x-0 top-(--thai-line) border-t-[1.5px] border-edge/60" />
              <div className="absolute inset-x-0 top-[1.42em] border-t border-dashed border-border" />
            </div>
          ))}
        </div>
        {/* A paper-colored outline behind the letters, so a line stops short of any mark that reaches it. */}
        <div
          data-thai={text}
          lang="th"
          className="relative light:before:content-[attr(data-thai)_/_''] before:absolute before:inset-0 before:-z-10 before:text-transparent before:[-webkit-text-stroke:6px_var(--color-app-card)]"
        >
          {tools && !plain ? <SentenceWord onOpen={tools.onHint}>{colored}</SentenceWord> : colored}
        </div>
      </div>
    </div>
  );
}

/** The English asked about, stepped down when it's long. */
export function StageMeaning({ text }: { text: string }) {
  const size = text.length > 44 ? 'text-xl' : text.length > 18 ? 'text-2xl' : 'text-[32px]';
  return <div className={`${size} leading-snug font-semibold text-balance`}>{text}</div>;
}

/** The line under the answers, always as tall as "I don't know" so nothing jumps when it's swapped for a note. */
export function UnderAnswers({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-13 pt-2 flex flex-col items-center justify-center text-center text-txt-secondary text-[13px] leading-[18px] text-balance">
      {children}
    </div>
  );
}

interface LayoutProps extends ExerciseFrame {
  word: Word;
  /** Thai text ▶ reads out; no ▶ without it. */
  playText?: string;
  /** Greyed out while hearing it would give the answer away. */
  playDisabled?: boolean;
  /** The question has been answered, so Next is live. Only matters with `onNext`. */
  answered?: boolean;
  /** The tones are the question and it isn't answered yet: the hint sheet leaves out their colors and pitch lines. */
  hideTones?: boolean;
  /** How it went, once it's answered: shown beside Next, and read out by screen readers. */
  result?: AnswerResult;
  /** Read out by screen readers when it changes, where there's no one result (e.g. speaking). */
  spoken?: string;
  /** What the bottom sheet's progress bar is about, when that's not the word itself. */
  progressId?: string;
  /** Leave out the bottom sheet's progress bar. */
  hideProgress?: boolean;
  /** Replaces the word's details in the hint sheet, with its own label for the Hint button. */
  sheet?: { label: string; content: ReactNode };
  /** Replaces the sheet's Next button (e.g. Check, then Next). */
  action?: { label: string; onClick: () => void; disabled?: boolean };
  /** A quieter button beside `action`. */
  secondaryAction?: { label: string; onClick: () => void };
  /** Sits along the bottom in place of the progress and Next: an AnswerBox with its small buttons, while typing. */
  composer?: ReactNode;
  children: ReactNode;
}

/**
 * A full exercise screen: header, the question, and the progress sheet along the bottom; Hint pulls the sheet up.
 * The children place Play and Hint themselves, in a WordStage or an ExerciseTools.
 */
export function ExerciseLayout({
  word,
  playText,
  playDisabled,
  answered = false,
  hideTones,
  result,
  spoken = '',
  onNext,
  progressId,
  hideProgress,
  sheet,
  action,
  secondaryAction,
  composer,
  children,
  ...header
}: LayoutProps) {
  // Keyed by word so moving to the next flashcard starts with the sheet closed.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const sheetOpen = openFor === word.id;
  const tools: Tools = {
    playText,
    playDisabled,
    onHint: () => setOpenFor(word.id),
    hintLabel: sheet?.label ?? 'Hint: show word info',
  };

  return (
    <ToolsContext value={tools}>
      {/* Clipped rather than hidden, so nothing can scroll the closed sheet into view. */}
      <div className="relative flex-1 min-h-0 -mt-[env(safe-area-inset-top)] pt-[env(safe-area-inset-top)] flex flex-col overflow-clip">
        <ExerciseHeader {...header} />
        {/* Always there, since only a change to it is announced. */}
        <div role="status" className="sr-only">
          {result ? spokenResult(result) : spoken}
        </div>
        {/* Bottom padding clears the collapsed sheet. Children never shrink: when the content is taller than the
            screen it scrolls, instead of squashing a box (like the Order answer row) so its blocks spill out. */}
        <div
          className={`under-top [--top-gap:var(--head-room)] flex-1 min-h-0 overflow-y-auto px-5 flex flex-col gap-3 [&>*]:shrink-0 ${
            composer ? 'pb-2' : 'pb-[calc(6rem+env(safe-area-inset-bottom))] in-data-keyboard:pb-2'
          }`}
        >
          <Unanswered value={!answered}>
            <TonesHidden value={!!hideTones}>{children}</TonesHidden>
          </Unanswered>
        </div>
        {composer && (
          <div className="shrink-0 px-4 pt-1 pb-(--menu-bottom) in-data-keyboard:pb-2 flex flex-col gap-2.5">{composer}</div>
        )}
        <ItemSheet
          key={word.id}
          word={word}
          progressId={progressId}
          open={sheetOpen}
          onOpenChange={(open) => setOpenFor(open ? word.id : null)}
          answered={answered}
          result={result?.[0]}
          hideTones={hideTones}
          onNext={onNext}
          hideProgress={hideProgress}
          details={sheet?.content}
          action={action}
          secondaryAction={secondaryAction}
          hideBar={!!composer}
        />
      </div>
    </ToolsContext>
  );
}
