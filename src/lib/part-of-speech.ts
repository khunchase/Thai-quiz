import { POS_BY_MEANING, POS_GROUPS } from '../data/word-pos';

const byThai = new Map<string, string>();
for (const [pos, list] of Object.entries(POS_GROUPS)) {
  for (const thai of list.split(' ')) if (thai) byThai.set(thai, pos);
}

export const POS_NAMES: Record<string, string> = {
  'n.': 'noun',
  'v.': 'verb',
  'adj.': 'adjective',
  'adv.': 'adverb',
  'pron.': 'pronoun',
  'prep.': 'preposition',
  'conj.': 'conjunction',
  'num.': 'number',
  'clf.': 'classifier',
  'part.': 'particle',
  'q.': 'question word',
  'interj.': 'interjection',
  'phr.': 'phrase',
};

/** Short part-of-speech tag (n., v., adj. …) for a word, or null if unknown. */
export function partOfSpeech(thai: string, english?: string): string | null {
  if (english) {
    const exact = POS_BY_MEANING[`${thai}|${english.trim().toLowerCase()}`];
    if (exact) return exact;
  }
  const known = byThai.get(thai);
  if (known) return known;
  if (english && /^to\s/i.test(english.trim())) return 'v.';
  return null;
}
