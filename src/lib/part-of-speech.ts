import { ADDED_POS_BY_MEANING, ADDED_POS_GROUPS } from '../data/added-word-facts';
import { STORY_MEANINGS } from '../data/readings';
import { POS_BY_MEANING, POS_GROUPS } from '../data/word-pos';

const byThai = new Map<string, string>();
for (const [pos, list] of [...Object.entries(POS_GROUPS), ...Object.entries(ADDED_POS_GROUPS)]) {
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
    const key = `${thai}|${english.trim().toLowerCase()}`;
    const exact = POS_BY_MEANING[key] ?? ADDED_POS_BY_MEANING[key];
    if (exact) return exact;
  }
  // A story's own meaning is often another part of speech: ลา the donkey, not "to take leave".
  const known = STORY_MEANINGS.has(`${thai}|${english}`) ? undefined : byThai.get(thai);
  if (known) return known;
  if (english && /^to\s/i.test(english.trim())) return 'v.';
  return null;
}
