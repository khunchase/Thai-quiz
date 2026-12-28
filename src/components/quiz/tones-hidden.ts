import { createContext, useContext } from 'react';

/** Tone colors turned into whatever color the text around them has, e.g. on a filled answer row. */
export const PLAIN_TONES =
  '[--color-tone-mid:currentColor] [--color-tone-low:currentColor] [--color-tone-falling:currentColor] [--color-tone-high:currentColor] [--color-tone-rising:currentColor]';

/** True inside a tone question that isn't answered yet, its hint sheet and the cards opened from it. */
export const TonesHidden = createContext(false);

/**
 * Classes that take tone colors, chips and pitch lines out of everything inside, while the tones are the question.
 * A popup drawn outside the sheet has to put them on itself.
 */
export function useHiddenToneClasses(): string {
  return useContext(TonesHidden) ? `${PLAIN_TONES} [&_[data-tone-mark]]:hidden` : '';
}
