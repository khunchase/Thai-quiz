export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Splits an answer like "watch / look" or "you (polite)" into acceptable alternatives. */
export function answerAlternatives(correctAnswer: string): string[] {
  const withoutParens = correctAnswer.replace(/\([^)]*\)/g, '').trim();
  const parts = withoutParens
    .split(/[/,]/)
    .map((p) => p.trim())
    .filter(Boolean);
  return [correctAnswer, withoutParens, ...parts].filter(Boolean);
}

/**
 * Evens out ways of typing the same Thai: spaces and invisible characters, two เ for แ, ํ + า for ำ, and a tone mark
 * typed before the vowel it sits on. Tone marks and vowels themselves always count.
 */
function normalizeThai(text: string): string {
  return text
    .normalize('NFC')
    .replace(/[\s\u200B-\u200D\u2060\uFEFF]/g, '')
    .replace(/เเ/g, 'แ')
    .replace(/([\u0E48-\u0E4B])([\u0E31\u0E34-\u0E37\u0E4D])/g, '$2$1')
    .replace(/\u0E4D([\u0E48-\u0E4B]?)\u0E32/g, '$1\u0E33');
}

/** Whether typed Thai spells the word, tone marks included. */
export function isThaiAnswerCorrect(userInput: string, correctThai: string): boolean {
  const input = normalizeThai(userInput);
  return !!input && input === normalizeThai(correctThai);
}

const THAI_TONE_MARKS = /[่-๋]/g;

/**
 * Thai script check that forgives tone marks (่ ้ ๊ ๋): 'exact' when the
 * spelling matches, 'tone' when only tone marks are missing or wrong,
 * otherwise 'wrong'. Everything else (consonants, vowels) must still match.
 */
export function checkThaiIgnoringTones(userInput: string, correctThai: string): 'exact' | 'tone' | 'wrong' {
  if (isThaiAnswerCorrect(userInput, correctThai)) return 'exact';
  const strip = (s: string) => s.trim().normalize('NFC').replace(THAI_TONE_MARKS, '');
  const input = strip(userInput);
  if (!input) return 'wrong';
  return input === strip(correctThai) ? 'tone' : 'wrong';
}
