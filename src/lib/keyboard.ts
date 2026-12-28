/** Less than this is the browser's own bars coming and going. */
const MIN_KEYBOARD = 120;

/** How long nothing has been typed into before the keyboard counts as gone. Leaves time for a tap on Check to land. */
const GONE_MS = 500;
const LOOK_MS = 100;

/**
 * Keeps the app in the part of the screen above the phone's keyboard. An iPhone doesn't make the page shorter for its
 * keyboard: it slides the whole page up, and the question with it. index.css sizes and places the app from what's set
 * here, and `in-data-keyboard:` styles what makes way meanwhile.
 */
export function followKeyboard() {
  const view = window.visualViewport;
  if (!view) return;
  const page = document.documentElement;
  const inBox = () => !!document.activeElement?.matches('input, textarea');
  let looking: ReturnType<typeof setInterval> | undefined;

  const close = () => {
    clearInterval(looking);
    looking = undefined;
    if (!page.hasAttribute('data-keyboard')) return;
    page.removeAttribute('data-keyboard');
    // The app fills the screen, so only the keyboard scrolls the page. An iPhone can leave it that way.
    window.scrollTo(0, 0);
  };

  // When the box being typed in is taken away, as by "Can't type now", an iPhone may close its keyboard without a word:
  // no resize, no blur. Without this, what makes way for the keyboard, like Next, would stay hidden.
  const watchForGone = () => {
    let lastInBox = Date.now();
    looking ??= setInterval(() => {
      if (inBox()) lastInBox = Date.now();
      else if (Date.now() - lastInBox >= GONE_MS) close();
    }, LOOK_MS);
  };

  const update = () => {
    // Once open, only the keyboard going away closes it: moving everything as soon as the box loses the focus would pull
    // Check out from under the finger tapping it.
    const typing = page.hasAttribute('data-keyboard') || inBox();
    // Zoomed in, less of the page shows too.
    const open = typing && view.scale < 1.01 && page.clientHeight - view.height > MIN_KEYBOARD;
    if (!open) return close();
    page.setAttribute('data-keyboard', '');
    watchForGone();
    page.style.setProperty('--view-height', `${view.height}px`);
    page.style.setProperty('--view-top', `${Math.max(0, view.pageTop)}px`);
    // The same place for what's fixed, which the page's own scrolling doesn't move.
    page.style.setProperty('--view-offset', `${Math.max(0, view.offsetTop)}px`);
  };

  view.addEventListener('resize', update);
  view.addEventListener('scroll', update);
  window.addEventListener('scroll', update);
  document.addEventListener('focusin', update);
}
