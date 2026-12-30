import type { Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import { ADDED_WORD_IDS } from '../data/added-words';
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

/**
 * The lowest level that isn't 80% known yet; exam words never count toward it, nor do words added by a swipe, which
 * nobody rated. Words added later count once they're known but don't make their level any bigger, so new words in
 * the app never move anyone down.
 */
export function currentLevel(words: Word[], states: States): WordLevel {
  const counted = words.filter((w) => !isExamWord(w) && levelOf(w) !== undefined && !(w.custom && w.pronunciation));
  const byLevel = ALL_LEVELS.map((level) => {
    const list = counted.filter((w) => levelOf(w) === level);
    return { level, known: knownCount(list, states), first: list.filter((w) => !ADDED_WORD_IDS.has(w.id)) };
  });

  for (const { level, known, first } of byLevel) {
    if (first.length > 0 && known / first.length < LEVEL_DONE_SHARE) return level;
  }
  // Every level is done: stay on the lowest one that still has something unseen.
  for (const { level, first } of byLevel) {
    if (first.some((w) => !states[w.id])) return level;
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

/** Words whose sentences suit the learner: the ones to practise, and connectors, which have no level. */
export function sentenceWords(words: Word[], states: States, level: WordLevel, examUnlocked: boolean): Word[] {
  const pool = new Set(practicePool(words, states, level, examUnlocked));
  return words.filter((w) => pool.has(w) || (levelOf(w) === undefined && !isExamWord(w)));
}

/**
 * Unseen words to introduce: the current level, the learner's own words at or below it, unlocked exam words. Once the
 * level has none left, those added later to the levels below, then the next level that has some: a level can be met
 * long before it's known well enough to move up.
 */
export function newWords(words: Word[], states: States, level: WordLevel, examUnlocked: boolean): Word[] {
  const fresh = words.filter((w) => {
    if (states[w.id]) return false;
    if (isExamWord(w)) return examUnlocked;
    const l = levelOf(w);
    if (l === undefined) return false;
    return l === level || (!!w.custom && l < level);
  });
  if (fresh.some((w) => !w.custom && !isExamWord(w))) return fresh;
  const left = [...fresh, ...words.filter((w) => ADDED_WORD_IDS.has(w.id) && !states[w.id] && levelOf(w)! < level)];
  if (left.length) return left;
  const above = words.filter((w) => !states[w.id] && !isExamWord(w) && (levelOf(w) ?? 0) > level);
  const next = Math.min(...above.map((w) => levelOf(w)!));
  return above.filter((w) => levelOf(w) === next);
}
