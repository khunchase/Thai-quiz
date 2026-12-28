/** Less than this is the browser's own bars coming and going. */
const MIN_KEYBOARD = 120;

/**
 * Keeps the app in the part of the screen above the phone's keyboard. An iPhone doesn't make the page shorter for its
 * keyboard: it slides the whole page up, and the question with it. index.css sizes and places the app from what's set
 * here, and `in-data-keyboard:` styles what makes way meanwhile.
 */
export function followKeyboard() {
  const view = window.visualViewport;
  if (!view) return;
  const page = document.documentElement;

  const update = () => {
    // Once open, only the keyboard going away closes it: moving everything as soon as the box loses the focus would pull
    // Check out from under the finger tapping it.
    const typing = page.hasAttribute('data-keyboard') || document.activeElement?.matches('input, textarea');
    // Zoomed in, less of the page shows too.
    const open = !!typing && view.scale < 1.01 && page.clientHeight - view.height > MIN_KEYBOARD;
    page.toggleAttribute('data-keyboard', open);
    if (!open) return;
    page.style.setProperty('--view-height', `${view.height}px`);
    page.style.setProperty('--view-top', `${Math.max(0, view.pageTop)}px`);
  };

  view.addEventListener('resize', update);
  view.addEventListener('scroll', update);
  window.addEventListener('scroll', update);
  document.addEventListener('focusin', update);
}
