import { useEffect, type RefObject } from 'react';

/**
 * Escape closes a card or sheet, and focus moves into it while it's open, then back to what opened it.
 * With another card open on top, Escape is left to that one.
 */
export function useEscape(ref: RefObject<HTMLElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const onTop = [...document.querySelectorAll('[role=dialog]')].some((d) => d !== ref.current);
      if (!onTop) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ref, open, onClose]);

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    ref.current?.focus({ preventScroll: true });
    return () => {
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, [ref, open]);
}
