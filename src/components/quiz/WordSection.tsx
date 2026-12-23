import type { MouseEvent, ReactNode } from 'react';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { ChevronDownIcon } from '../ui/icons';
import { PosTag } from './PosTag';
import { fitThai } from './thai-size';

/** One section of a word card: a heading over a box of divided rows (`li`s). Every section uses it, so they all rank the same. */
export function WordSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="w-full flex flex-col gap-3">
      <h3 className="text-lg leading-6 font-semibold text-txt-primary">{title}</h3>
      <ul className="rounded-lg border border-border divide-y divide-border overflow-hidden">{children}</ul>
    </section>
  );
}

interface RowProps {
  thai: string;
  /** The Thai in its tone colors, when it has them. */
  colored?: ReactNode;
  english?: string;
  /** How it's said, and its tone chip. */
  sound: ReactNode;
  /** A few words under the rest. */
  note?: ReactNode;
  /** What's on the right: a play button, or a chevron from `onClick` and `expanded`. */
  control?: ReactNode;
  /** Makes the whole row a button. */
  onClick?: () => void;
  /** For a row that folds open: whether `children` are showing. */
  expanded?: boolean;
  /** Under the row and part of its button, so a tap there folds it and doesn't flip a flashcard. */
  children?: ReactNode;
}

/** Thai in a fixed column on the left, what it means and how it's said in the middle, one control on the right. */
export function SectionRow({ thai, colored, english, sound, note, control, onClick, expanded, children }: RowProps) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const Row = onClick ? 'button' : 'div';
  const turn = expanded === undefined ? '-rotate-90' : expanded ? 'rotate-180' : '';
  return (
    <li>
      <Row
        {...(onClick && {
          type: 'button' as const,
          'aria-expanded': expanded,
          onClick: (e: MouseEvent) => {
            // Keep the tap from also flipping or closing the card this sits in.
            e.stopPropagation();
            onClick();
          },
        })}
        className={`block w-full text-left ${onClick ? '-outline-offset-2! active:opacity-60 transition-opacity' : ''}`}
      >
        <span className="min-h-16 flex items-center gap-2 pl-3 pr-2 py-2.5">
          <span className="@container shrink-0 w-20">
            <span
              className={`${singleThaiFontClass(fontStyle)} block font-medium leading-[1.5] wrap-anywhere`}
              style={{ fontSize: fitThai(thai, '27px', 18, 0.75) }}
            >
              {colored || thai}
            </span>
          </span>
          <span className="flex-1 min-w-0 flex flex-col gap-1 leading-5 wrap-break-word">
            {english && (
              <span className="text-txt-primary">
                <PosTag thai={thai} english={english} className="text-[0.75em]" />
                {english}
              </span>
            )}
            <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-txt-secondary">{sound}</span>
            {note && <span className="text-sm leading-5 text-txt-secondary">{note}</span>}
          </span>
          {onClick ? (
            <span className="shrink-0 w-11 -ml-2 flex justify-center text-txt-secondary">
              <ChevronDownIcon className={`w-5 h-5 transition-transform ${turn}`} />
            </span>
          ) : (
            control
          )}
        </span>
        {children}
      </Row>
    </li>
  );
}
