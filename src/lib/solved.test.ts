import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { READINGS } from '../data/readings';
import { STARTER_WORDS } from '../data/starter-words';
import { useDailyStore } from '../stores/daily-store';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import { generateClassifierQuiz } from './classifier-quiz';
import { generateDailyQuiz } from './daily-quiz';
import { isCard } from './new-word-cards';
import { buildRound, skipSolved } from './practice-round';
import { TYPE_ITEM_PREFIX, generateQuiz, wordsToType } from './quiz-generator';
import { nextReading, readingScoreId } from './readings';
import { solvedKeys } from './seen-sentences';
import { isSolved, markSolved, solvedKey } from './solved';
import { createInitialReviewState } from './srs';
import { BLANK_PROGRESS, mergeProgress } from './sync-merge';

type States = Record<string, ReviewState>;
const NOW = Date.UTC(2026, 11, 28);
const DAY = 86_400_000;
const known = (id: string): ReviewState => ({ ...createInitialReviewState(id, NOW), intervalDays: 6, repetitions: 2, dueAt: NOW - 1000, lastReviewedAt: NOW - 6 * DAY });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});
afterEach(() => vi.useRealTimers());

describe('markSolved', () => {
  const key = solvedKey('typed', 'type:animal-cat');

  it('holds for seven days, for that kind of question only', () => {
    const states = markSolved({}, [key], true, NOW);
    expect(isSolved('typed', 'type:animal-cat', states, NOW + 7 * DAY - 1)).toBe(true);
    expect(isSolved('typed', 'type:animal-cat', states, NOW + 7 * DAY)).toBe(false);
    expect(isSolved('multiple-choice', 'animal-cat', states, NOW)).toBe(false);
  });

  it('syncs, and an undo wins over the copy on another device', () => {
    const solved = markSolved({}, [key], true, NOW);
    const undone = markSolved(solved, [key], false, NOW);
    const merge = (a: States, b: States) => mergeProgress({ ...BLANK_PROGRESS, reviewStates: a }, { ...BLANK_PROGRESS, reviewStates: b }).reviewStates;
    expect(isSolved('typed', 'type:animal-cat', merge(solved, {}), NOW)).toBe(true);
    expect(isSolved('typed', 'type:animal-cat', merge(solved, undone), NOW)).toBe(false);
    expect(isSolved('typed', 'type:animal-cat', merge(undone, solved), NOW)).toBe(false);
  });

  it('drops old ones, and nothing else', () => {
    const states = markSolved({ 'animal-cat': known('animal-cat') }, [key], true, NOW);
    const later = markSolved(states, [solvedKey('rule', 'x')], true, NOW + 8 * DAY);
    expect(Object.keys(later).sort()).toEqual(['animal-cat', solvedKey('rule', 'x')].sort());
  });
});

describe('what is asked', () => {
  const some = STARTER_WORDS.filter((w) => ['animals', 'household'].includes(w.categoryId)).slice(0, 12);
  const states: States = Object.fromEntries(STARTER_WORDS.slice(0, 400).concat(some).map((w) => [w.id, known(w.id)]));
  const [hidden] = some;

  it.each([
    ['multiple-choice', (id: string) => id],
    ['listening', (id: string) => `listen:${id}`],
  ] as const)('leaves a word out of %s but not out of the others', (type, idOf) => {
    const marked = markSolved(states, [solvedKey(type, idOf(hidden.id))], true);
    const ids = (forceType: 'multiple-choice' | 'listening') =>
      generateQuiz({ words: some, distractorWords: STARTER_WORDS, reviewStates: marked, sessionLength: 99, direction: 'both', forceType }).map((q) => q.word.id.replace('listen:', ''));
    const other = type === 'listening' ? 'multiple-choice' : 'listening';
    expect(ids(type)).not.toContain(hidden.id);
    // Known words due take a third of a session, so all twelve fit.
    expect(ids(other)).toContain(hidden.id);
  });

  it('leaves a word out of typing', () => {
    const id = TYPE_ITEM_PREFIX + hidden.id;
    const typed = (s: States) => wordsToType(some, s, NOW).map((w) => w.id);
    expect(typed(states)).toContain(id);
    expect(typed(markSolved(states, [solvedKey('typed', id)], true))).not.toContain(id);
  });

  it('never brings back what was marked, in any quiz, round or set', () => {
    const askAll = (s: States): QuizQuestion[] => [
      ...(['multiple-choice', 'context', 'connector', 'order', 'tone', 'speak', 'rule', 'letter-class', 'typed', 'listening'] as const).flatMap((forceType) =>
        generateQuiz({ words: STARTER_WORDS.slice(0, 400), distractorWords: STARTER_WORDS, reviewStates: s, sessionLength: 8, direction: 'both', forceType })
      ),
      ...generateClassifierQuiz({ words: STARTER_WORDS, reviewStates: s, dailyLog: {}, level: 2, sessionLength: 5, askedIds: [] }),
      ...buildRound({ words: STARTER_WORDS, reviewStates: s, level: 2, examUnlocked: false, direction: 'both', listening: true, typing: true }),
      ...generateDailyQuiz(STARTER_WORDS, s),
    ];
    let marked = states;
    const gone = new Set<string>();
    for (let i = 0; i < 12; i++) {
      const keys = askAll(marked).filter((q) => !isCard(q)).flatMap(solvedKeys);
      expect(keys.filter((k) => gone.has(k))).toEqual([]);
      keys.forEach((k) => gone.add(k));
      marked = markSolved(marked, keys, true);
    }
    expect(gone.size).toBeGreaterThan(300);
  });

  it('asks a connector with its other sentences, until none are left', () => {
    const word = STARTER_WORDS.find((w) => CONNECTOR_INFO[w.id])!;
    const ask = (s: States) => generateQuiz({ words: [word], reviewStates: s, sessionLength: 1, direction: 'both', forceType: 'connector' });
    let marked: States = {};
    for (let i = 0; i < CONNECTOR_INFO[word.id].sentences.length; i++) {
      const [question] = ask(marked);
      expect(question).toBeDefined();
      marked = markSolved(marked, solvedKeys(question), true);
    }
    expect(ask(marked)).toEqual([]);
  });

  it('counts a story question as done, so the story does not come straight back', () => {
    const [first] = READINGS;
    const marked = markSolved({}, first.questions.map((_, i) => solvedKey('reading', readingScoreId(first, i))), true);
    expect(nextReading(READINGS, marked).id).not.toBe(first.id);
  });
});

describe('the question on screen', () => {
  const question = (id: string, wordId = id): QuizQuestion => ({ id, word: STARTER_WORDS.find((w) => w.id === wordId)!, type: 'multiple-choice', direction: 'th-en' });
  const [a, b, spare] = [question('animal-cat'), question('animal-dog'), question('animal-bird')];

  it('gives its place to the spare one, and its retry goes too', () => {
    const left = skipSolved([a, b, question('again', 'animal-cat')], 0, 2, spare);
    expect(left).toEqual({ questions: [spare, b], total: 2 });
  });

  it("shortens today's set without a spare, and can be put back", () => {
    useDailyStore.getState().start('2026-12-28', [a, b]);
    const before = useDailyStore.getState().session!;
    useDailyStore.getState().dropSolved();
    expect(useDailyStore.getState().session).toMatchObject({ queue: [b], total: 1, answered: 0 });
    useDailyStore.getState().restore(before);
    expect(useDailyStore.getState().session).toEqual(before);
  });

  it('while retrying, only drops the question', () => {
    useDailyStore.setState({ session: { date: 'd', total: 3, answered: 3, correct: 1, missedWordIds: [], queue: [a, b] } });
    useDailyStore.getState().dropSolved();
    expect(useDailyStore.getState().session).toMatchObject({ queue: [b], total: 3, answered: 3 });
  });
});
