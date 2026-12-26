/**
 * Where Thai may wrap. A zero-width space, not a <wbr>: Safari can draw a word twice, at the end of one line and the
 * start of the next, when a <wbr> is near words kept on one line.
 */
export const THAI_BREAK = '\u200B';
