import { useEffect, useRef } from 'react';

/**
 * For a card over the page: puts the focus in it, closes it on Escape, and gives the focus back to what opened it.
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
      // Of two cards on top of each other, only the one with the focus closes.
      if (e.key !== 'Escape' || !ref.current?.contains(document.activeElement)) return;
      close.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);

  useEffect(() => ref.current?.focus({ preventScroll: true }), [content]);
  return ref;
}
