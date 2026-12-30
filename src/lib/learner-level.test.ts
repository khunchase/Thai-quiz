import { describe, expect, it } from 'vitest';
import { ADDED_WORD_IDS } from '../data/added-words';
import { STARTER_WORDS } from '../data/starter-words';
import type { Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import {
  currentLevel,
  isExamUnlocked,
  isExamWord,
  knownCount,
  levelOf,
  levelToSave,
  newWords,
  practicePool,
} from './learner-level';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

function word(over: Partial<Word> & { id?: string } = {}): Word {
  return { id: 'w', thai: 'ก', romanization: 'k', english: 'x', categoryId: 'misc', level: 1, ...over };
}
function known(id: string): ReviewState {
  return {
    wordId: id,
    easeFactor: 2.5,
    intervalDays: 7,
    repetitions: 3,
    dueAt: now + 7 * DAY,
    lastReviewedAt: now,
    lapses: 0,
  };
}
function knownStates(ids: string[]): Record<string, ReviewState> {
  return Object.fromEntries(ids.map((id) => [id, known(id)]));
}
function levelWords(level: WordLevel, count: number): Word[] {
  return Array.from({ length: count }, (_, i) => word({ id: `L${level}-${i}`, level }));
}
const ids = (list: Word[]) => list.map((w) => w.id);

describe('learner level', () => {
  const tenL1 = levelWords(1, 10);
  const oneL2 = levelWords(2, 1);
  const words = [...tenL1, ...oneL2];
  const firstKnown = (n: number) => knownStates(ids(tenL1).slice(0, n));

  it('gives an unrated custom word level 1 and a connector none', () => {
    expect(levelOf(word({ custom: true, level: undefined }))).toBe(1);
    expect(levelOf(word({ custom: undefined, level: undefined }))).toBeUndefined();
  });

  it('saves a level only when the learner picks another one', () => {
    const unrated = word({ custom: true, level: undefined });
    expect(levelToSave(unrated, 1)).toBeUndefined();
    expect(levelToSave(unrated, 2)).toBe(2);
    expect(levelToSave(word({ custom: true, level: 3 }), 3)).toBe(3);
    expect(levelToSave(word({ custom: true, level: 3 }), 1)).toBe(1);
  });

  it('counts the known words in a list', () => {
    expect(knownCount(tenL1, firstKnown(7))).toBe(7);
    expect(knownCount(oneL2, firstKnown(7))).toBe(0);
  });

  it('moves up at exactly 80% known', () => {
    expect(currentLevel(words, firstKnown(7))).toBe(1);
    expect(currentLevel(words, firstKnown(8))).toBe(2);
  });

  it('leaves words added by a swipe out of it, known or not', () => {
    const added = Array.from({ length: 10 }, (_, i) => word({ id: `own${i}`, custom: true, level: undefined, pronunciation: 'kɔɔ' }));
    expect(currentLevel([...words, ...added], firstKnown(8))).toBe(2);
    expect(currentLevel([...words, ...added], { ...firstKnown(7), ...knownStates(ids(added)) })).toBe(1);
  });

  it('skips levels that have no words', () => {
    expect(currentLevel(levelWords(3, 4), {})).toBe(3);
  });

  it('with every level at 80%, picks the lowest level with an unseen word, else 5', () => {
    const l1 = levelWords(1, 5);
    const l2 = levelWords(2, 5);
    const all = [...l1, ...l2];
    const fourEach = knownStates([...ids(l1).slice(0, 4), ...ids(l2).slice(0, 4)]);
    expect(currentLevel(all, fourEach)).toBe(1);
    expect(currentLevel(all, { ...fourEach, ...knownStates([ids(l1)[4]]) })).toBe(2);
    expect(currentLevel(all, knownStates(ids(all)))).toBe(5);
  });

  it('ignores exam words when working out the level', () => {
    const l4 = levelWords(4, 5);
    const exam = [word({ id: 'cutep-1', categoryId: 'cutep', level: 4 }), word({ id: 'cutep-2', categoryId: 'cutep', level: 4 })];
    const l5 = levelWords(5, 3);
    expect(currentLevel([...l4, ...exam, ...l5], knownStates(ids(l4)))).toBe(5);
  });
});

describe('practice pool and new words', () => {
  const l1 = word({ id: 'l1', level: 1 });
  const l2 = word({ id: 'l2', level: 2 });
  const l5seen = word({ id: 'l5seen', level: 5 });
  const l5 = word({ id: 'l5', level: 5 });
  const connector = word({ id: 'conn', level: undefined });
  const exam = word({ id: 'exam', categoryId: 'cutep', level: 4 });
  const mine = word({ id: 'mine', custom: true, level: undefined, categoryId: 'mine' });
  const words = [l1, l2, l5seen, l5, connector, exam];

  it('pool: levels up to the current one, seen words from any level, no locked exam words', () => {
    expect(ids(practicePool(words, { l5seen: known('l5seen') }, 2, false))).toEqual(['l1', 'l2', 'l5seen']);
    expect(ids(practicePool(words, { exam: known('exam') }, 2, false))).not.toContain('exam');
    expect(ids(practicePool(words, {}, 2, true))).toContain('exam');
  });

  it('pool: a seen connector joins, an unseen one does not', () => {
    expect(ids(practicePool(words, {}, 2, false))).not.toContain('conn');
    expect(ids(practicePool(words, { conn: known('conn') }, 2, false))).toContain('conn');
  });

  it('pool: an unrated custom word is there from level 1', () => {
    expect(ids(practicePool([...words, mine], {}, 1, false))).toEqual(['l1', 'mine']);
  });

  it('new words: unseen at the current level, plus unlocked exam words', () => {
    expect(ids(newWords(words, {}, 2, false))).toEqual(['l2']);
    expect(ids(newWords(words, {}, 2, true))).toEqual(['l2', 'exam']);
  });

  it("new words include the learner's own words from lower levels", () => {
    expect(ids(newWords([l1, l2, mine], {}, 2, false))).toEqual(['l2', 'mine']);
  });

  it('pool: a word practised only by tone counts as seen for that prefix', () => {
    const states = { 'tone:l5': known('tone:l5') };
    expect(ids(practicePool(words, states, 2, false, 'tone:'))).toContain('l5');
    expect(ids(practicePool(words, states, 2, false))).not.toContain('l5');
  });
});

describe('exam unlock', () => {
  const foundation = levelWords(2, 3);
  it('unlocks by setting, or once every level 1-4 word is known', () => {
    expect(isExamUnlocked(foundation, {}, true)).toBe(true);
    expect(isExamUnlocked(foundation, {}, false)).toBe(false);
    expect(isExamUnlocked(foundation, knownStates(ids(foundation)), false)).toBe(true);
    expect(isExamUnlocked([], {}, false)).toBe(false);
  });
});

describe('words added to the app later', () => {
  const before = STARTER_WORDS.filter((w) => !ADDED_WORD_IDS.has(w.id));
  const added = STARTER_WORDS.filter((w) => ADDED_WORD_IDS.has(w.id));
  const at = (list: Word[], level: WordLevel) => list.filter((w) => w.level === level && !isExamWord(w));
  /** The first 80% of every level up to `level`. */
  const doneTo = (level: number) =>
    knownStates(([1, 2, 3, 4, 5] as WordLevel[]).filter((l) => l <= level).flatMap((l) => ids(at(before, l)).slice(0, Math.ceil(at(before, l).length * 0.8))));

  it('move nobody down a level', () => {
    for (const done of [0, 1, 2, 3, 4, 5]) {
      expect([done, currentLevel(STARTER_WORDS, doneTo(done))]).toEqual([done, currentLevel(before, doneTo(done))]);
    }
    expect(currentLevel(STARTER_WORDS, knownStates(ids(before)))).toBe(5);
  });

  it('count toward their level once known', () => {
    const states = doneTo(2);
    const short = knownStates(ids(at(before, 3)).slice(0, Math.ceil(at(before, 3).length * 0.8) - 5));
    expect(currentLevel(STARTER_WORDS, { ...states, ...short })).toBe(3);
    expect(currentLevel(STARTER_WORDS, { ...states, ...short, ...knownStates(ids(at(added, 3)).slice(0, 5)) })).toBe(4);
  });

  it('leave the exam words open for whoever had finished levels 1-4', () => {
    const finished = knownStates(ids(before.filter((w) => w.level && w.level <= 4 && !isExamWord(w))));
    expect(isExamUnlocked(STARTER_WORDS, finished, false)).toBe(true);
  });

  it('come as new words once the level itself has none left, and after them the next level', () => {
    const fresh = (states: Record<string, ReviewState>, level: WordLevel) => newWords(STARTER_WORDS, states, level, false);
    expect(fresh({}, 4).every((w) => w.level === 4)).toBe(true);
    const seen = knownStates(ids([...before, ...at(added, 4)]));
    expect(ids(fresh(seen, 4))).toEqual(ids(added.filter((w) => w.level! < 4)));
    expect(fresh(knownStates(ids(STARTER_WORDS)), 5)).toEqual([]);
    const two = fresh(knownStates(ids(STARTER_WORDS.filter((w) => (w.level ?? 0) <= 2))), 2);
    expect(two.length).toBeGreaterThan(0);
    expect(two.every((w) => w.level === 3 && !isExamWord(w))).toBe(true);
  });
});
