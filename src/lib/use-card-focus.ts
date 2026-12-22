import { useEffect, useRef } from 'react';

/** The open cards, the top one last. */
const openCards: object[] = [];

const STOPS = 'button:enabled, a[href], input:enabled, select:enabled, [tabindex="0"]';

/** What was last tapped or clicked, if nothing was typed since: Safari doesn't focus a tapped button. */
let tapped: Element | null = null;
const noteTap = (e: Event) => {
  tapped = e.target instanceof Element ? e.target.closest(STOPS) : null;
};
window.addEventListener('pointerdown', noteTap, true);
window.addEventListener('click', noteTap, true);
window.addEventListener('keydown', () => (tapped = null), true);

/** Keeps Tab going round inside the card. */
function wrapTab(e: KeyboardEvent, card: HTMLElement) {
  const stops = [...card.querySelectorAll<HTMLElement>(STOPS)];
  if (!stops.length) {
    e.preventDefault();
    return;
  }
  const focused = document.activeElement;
  const [first, last] = [stops[0], stops[stops.length - 1]];
  const leaving = !card.contains(focused) || focused === (e.shiftKey ? first : last) || (e.shiftKey && focused === card);
  if (!leaving) return;
  e.preventDefault();
  (e.shiftKey ? last : first).focus();
}

/**
 * For a card or sheet over the page: puts the focus in it and keeps it there, closes it on Escape, and gives the focus
 * back to what opened it. `content` is what the card shows; when that changes, the focus moves to the new content.
 * `open` is for a sheet that stays on the page while closed.
 */
export function useCardFocus(content: string, onClose: () => void, open = true) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const opener = tapped ?? document.activeElement;
    const onKey = (e: KeyboardEvent) => {
      // Of two cards on top of each other, only the top one answers.
      if (openCards.at(-1) !== ref) return;
      if (e.key === 'Escape') close.current();
      else if (e.key === 'Tab' && ref.current) wrapTab(e, ref.current);
    };
    openCards.push(ref);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      openCards.splice(openCards.indexOf(ref), 1);
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (open) ref.current?.focus({ preventScroll: true });
  }, [content, open]);
  return ref;
}
