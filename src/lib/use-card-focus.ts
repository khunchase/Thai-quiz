import { useEffect, useRef } from 'react';

/** The open cards, the top one last. */
const openCards: object[] = [];

/** Keeps Tab going round inside the card. */
function wrapTab(e: KeyboardEvent, card: HTMLElement) {
  const stops = [...card.querySelectorAll<HTMLElement>('button:enabled, a[href], input:enabled, [tabindex="0"]')];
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
 * For a card over the page: puts the focus in it and keeps it there, closes it on Escape, and gives the focus back to what opened it.
 * `content` is what the card shows; when that changes, the focus moves to the new content.
 */
export function useCardFocus(content: string, onClose: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });

  useEffect(() => {
    const opener = document.activeElement;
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
  }, []);

  useEffect(() => ref.current?.focus({ preventScroll: true }), [content]);
  return ref;
}
