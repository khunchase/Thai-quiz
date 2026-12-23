import type { Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import { LOCKED_CATEGORY_IDS } from '../data/categories';
import { EVERYDAY_WORDS, LESS_COMMON_WORDS } from '../data/word-tiers';
import { ALL_LEVELS } from './levels';
import { isKnown } from './srs';
import { foundationProgress } from './unlocks';

type States = Record<string, ReviewState>;

/** Share of a level that must be known before the learner moves up. */
export const LEVEL_DONE_SHARE = 0.8;

/** Custom words the learner hasn't rated count as level 1; built-in connectors have no level. */
export function levelOf(word: Word): WordLevel | undefined {
  if (word.level !== undefined) return word.level;
  return word.custom ? 1 : undefined;
}

/** Which new words come first within a level: your own, then everyday, common and less common ones. */
export function newWordRank(word: Word): number {
  if (word.custom) return 0;
  return EVERYDAY_WORDS.has(word.id) ? 1 : LESS_COMMON_WORDS.has(word.id) ? 3 : 2;
}

/** The level to save for an edited word: one saved without a level stays that way unless the learner picks another. */
export function levelToSave(word: Word, picked: WordLevel): WordLevel | undefined {
  return levelOf(word) === picked ? word.level : picked;
}

export function knownCount(words: Word[], states: States): number {
  return words.filter((w) => isKnown(states[w.id])).length;
}

export function isExamWord(word: Word): boolean {
  return LOCKED_CATEGORY_IDS.includes(word.categoryId);
}

export function isExamUnlocked(words: Word[], states: States, setting: boolean): boolean {
  if (setting) return true;
  const { known, total } = foundationProgress(words, states);
  return total > 0 && known === total;
}

/** The lowest level that isn't 80% known yet; exam words never count toward it. */
export function currentLevel(words: Word[], states: States): WordLevel {
  const counted = words.filter((w) => !isExamWord(w) && levelOf(w) !== undefined);
  const byLevel = ALL_LEVELS.map((level) => counted.filter((w) => levelOf(w) === level));

  for (const list of byLevel) {
    if (list.length === 0) continue;
    if (knownCount(list, states) / list.length < LEVEL_DONE_SHARE) return levelOf(list[0])!;
  }
  // Every level is done: stay on the lowest one that still has something unseen.
  for (const list of byLevel) {
    if (list.some((w) => !states[w.id])) return levelOf(list[0])!;
  }
  return 5;
}

/**
 * Words to practise: everything at or below `level`, anything already seen
 * (any level, connectors included), and exam words once unlocked. `prefix`
 * is for progress stored as `listen:<id>` etc.
 */
export function practicePool(
  words: Word[],
  states: States,
  level: WordLevel,
  examUnlocked: boolean,
  prefix = ''
): Word[] {
  return words.filter((w) => {
    if (isExamWord(w)) return examUnlocked;
    if (states[w.id] || states[prefix + w.id]) return true;
    const l = levelOf(w);
    return l !== undefined && l <= level;
  });
}

/** Unseen words to introduce: the current level, the learner's own words at or below it, unlocked exam words. */
export function newWords(words: Word[], states: States, level: WordLevel, examUnlocked: boolean): Word[] {
  return words.filter((w) => {
    if (states[w.id]) return false;
    if (isExamWord(w)) return examUnlocked;
    const l = levelOf(w);
    if (l === undefined) return false;
    return l === level || (!!w.custom && l < level);
  });
}
