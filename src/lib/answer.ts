export function normalizeAnswer(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFKC')
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Drops a leading "to", "a", "an" or "the", so "hire" matches "to hire". */
function withoutLeadingArticle(normalized: string): string {
  return normalized.replace(/^(?:to|an?|the) (?=\S)/, '');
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

export function isTypedAnswerCorrect(userInput: string, correctAnswer: string): boolean {
  const input = withoutLeadingArticle(normalizeAnswer(userInput));
  if (!input) return false;
  return answerAlternatives(correctAnswer).some((alt) => withoutLeadingArticle(normalizeAnswer(alt)) === input);
}

/**
 * Exact-match check for typed Thai script. Deliberately skips the general
 * normalizeAnswer() pipeline — its \p{L} filter would strip Thai combining
 * tone marks and vowel signs (they're Unicode category Mn, not L), silently
 * accepting wrong-toned spellings. Only trims whitespace and applies NFC so
 * visually-identical but differently-composed Unicode sequences still match.
 */
export function isThaiAnswerCorrect(userInput: string, correctThai: string): boolean {
  const input = userInput.trim().normalize('NFC');
  if (!input) return false;
  return input === correctThai.trim().normalize('NFC');
}

/**
 * Reduces a romanization to a plain-keyboard skeleton for lenient comparison.
 * Strips tone diacritics (à â á ǎ), spaces, hyphens and case, folds the
 * textbook letters to their usual ASCII spellings (ɔ = o/aw/or, ɛ = ae/e,
 * ɯ = ue/eu, ə = oe/er, ŋ = ng, c = j, final y = i, final w = o) and
 * ignores vowel length, so "khɔ̀ɔp khun", "khop khun" and "Khawpkhun" all
 * compare equal.
 */
export function normalizeRomanization(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
    .replace(/ŋ/g, 'ng')
    .replace(/c(?!h)/g, 'j')
    .replace(/ɯ|ue|eu/g, 'U')
    .replace(/ə|oe|er/g, 'E')
    .replace(/ɛ|ae/g, 'e')
    .replace(/ɔ|aw|or/g, 'o')
    .replace(/ao/g, 'au')
    .replace(/(?<=[aeiouUE])y/g, 'i')
    .replace(/(?<=[aeiE])[wo]/g, 'u')
    .replace(/(.)\1+/g, '$1');
}

/** Accepts either the plain romanization or the tone-marked pronunciation, ignoring tones and spacing. */
export function isRomanizationCorrect(userInput: string, accepted: string[]): boolean {
  const input = normalizeRomanization(userInput);
  if (!input) return false;
  return accepted.some((answer) =>
    answerAlternatives(answer).some((alt) => normalizeRomanization(alt) === input)
  );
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
