import { useState, type ReactNode } from 'react';
import type { Word } from '../../types/word';
import type { Grade } from '../../types/quiz';
import type { ScheduleOptions } from '../../lib/srs';
import { isSpeechSupported } from '../../lib/speech';
import { useSettingsStore } from '../../stores/settings-store';
import { BackIcon, HelpIcon } from '../ui/icons';
import { AudioButton } from './AudioButton';
import { ItemSheet } from './ItemSheet';

/** What the screen hosting an exercise decides: its title and where Back goes. */
export interface ExerciseFrame {
  title: string;
  subtitle?: string;
  onExit: () => void;
}

interface HeaderProps extends ExerciseFrame {
  /** Thai text the ▶ button reads out; no ▶ without it. */
  playText?: string;
  playSpeed?: number;
  /** Greyed out while hearing it would give the answer away. */
  playDisabled?: boolean;
  /** What ? does; no ? without it. */
  onHelp?: () => void;
  helpLabel?: string;
  helpDisabled?: boolean;
}

/** Round back button, centered title, and a pill holding ▶ and ?. */
export function ExerciseHeader({
  title,
  subtitle,
  onExit,
  playText,
  playSpeed,
  playDisabled,
  onHelp,
  helpLabel = "I don't know",
  helpDisabled,
}: HeaderProps) {
  const audioEnabled = useSettingsStore((s) => s.settings.audioEnabled);
  const showPlay = !!playText && audioEnabled && isSpeechSupported();

  return (
    <div className="shrink-0 flex items-center gap-3 px-3 pt-3 pb-2">
      <button
        type="button"
        onClick={onExit}
        aria-label="Back"
        className="w-14 h-14 shrink-0 rounded-full border border-border bg-app-card text-txt-primary flex items-center justify-center active:scale-95 transition-transform"
      >
        <BackIcon />
      </button>
      <div className="flex-1 min-w-0 text-center">
        <div className="text-txt-primary text-xl font-bold truncate">{title}</div>
        {subtitle && <div className="text-txt-secondary text-xs font-semibold mt-0.5">{subtitle}</div>}
      </div>
      {showPlay || onHelp ? (
        <div className="shrink-0 h-14 px-1.5 rounded-full border border-border bg-app-card flex items-center gap-1">
          {showPlay && <AudioButton text={playText} speed={playSpeed} variant="bare" disabled={playDisabled} />}
          {onHelp && (
            <button
              type="button"
              onClick={onHelp}
              disabled={helpDisabled}
              aria-label={helpLabel}
              title={helpLabel}
              className="w-11 h-11 rounded-full inline-flex items-center justify-center text-accent active:scale-90 transition-transform disabled:opacity-30 disabled:pointer-events-none"
            >
              <HelpIcon className="w-8 h-8" />
            </button>
          )}
        </div>
      ) : (
        // Keeps the title centered when there are no buttons on the right.
        <div className="w-14 shrink-0" />
      )}
    </div>
  );
}

interface PromptProps {
  label: string;
  /** Thai text the ▶ tile beside the prompt reads out; no tile without it. */
  playText?: string;
  /** Greyed out while hearing it would give the answer away. */
  playDisabled?: boolean;
  children: ReactNode;
}

/** The instruction ("Find the word") over the thing being asked about, with a ▶ tile to hear it. */
export function ExercisePrompt({ label, playText, playDisabled, children }: PromptProps) {
  return (
    <div className="flex flex-col gap-3 py-2">
      <div className="text-txt-secondary font-semibold">{label}</div>
      <div className="flex items-center gap-4">
        {playText && <AudioButton text={playText} variant="tile" disabled={playDisabled} />}
        <div className="flex-1 min-w-0">{children}</div>
      </div>
    </div>
  );
}

interface LayoutProps extends Omit<HeaderProps, 'onHelp' | 'helpLabel' | 'helpDisabled'> {
  word: Word;
  /** The question has been answered, so Next is live. Only matters with `onNext`. */
  answered?: boolean;
  pendingGrade?: Grade | null;
  pendingOptions?: ScheduleOptions;
  onNext?: () => void;
  /** Leave out the bottom sheet's progress bar. */
  hideProgress?: boolean;
  /** Replaces the word's details in the ? sheet, with its own label for the ? button. */
  sheet?: { label: string; content: ReactNode };
  /** Replaces the sheet's Next button (e.g. Check, then Next). */
  action?: { label: string; onClick: () => void; disabled?: boolean };
  /** A quieter button beside `action`. */
  secondaryAction?: { label: string; onClick: () => void };
  children: ReactNode;
}

/** A full exercise screen: header, the question, and the progress sheet along the bottom; ? pulls the sheet up. */
export function ExerciseLayout({
  word,
  answered = false,
  pendingGrade,
  pendingOptions,
  onNext,
  hideProgress,
  sheet,
  action,
  secondaryAction,
  children,
  ...header
}: LayoutProps) {
  // Keyed by word so moving to the next flashcard starts with the sheet closed.
  const [openFor, setOpenFor] = useState<string | null>(null);
  const sheetOpen = openFor === word.id;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
      <ExerciseHeader {...header} onHelp={() => setOpenFor(word.id)} helpLabel={sheet?.label ?? 'Show word info'} />
      {/* Bottom padding clears the collapsed sheet. Children never shrink: when the content is taller than the
          screen it scrolls, instead of squashing a box (like the Order answer row) so its blocks spill out. */}
      <div className="flex-1 min-h-0 overflow-y-auto px-4 pt-2 pb-[calc(9rem+env(safe-area-inset-bottom))] flex flex-col gap-4 [&>*]:shrink-0">
        {children}
      </div>
      <ItemSheet
        key={word.id}
        word={word}
        open={sheetOpen}
        onOpenChange={(open) => setOpenFor(open ? word.id : null)}
        answered={answered}
        pendingGrade={pendingGrade}
        pendingOptions={pendingOptions}
        onNext={onNext}
        hideProgress={hideProgress}
        details={sheet?.content}
        action={action}
        secondaryAction={secondaryAction}
      />
    </div>
  );
}
