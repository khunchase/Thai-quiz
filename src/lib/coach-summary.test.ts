import { expect, it } from 'vitest';
import { STARTER_WORDS } from '../data/starter-words';
import { coachSummary } from './coach-summary';
import { dateKey } from './date-utils';

const now = Date.now();
const [A, B] = STARTER_WORDS;
const daysAgo = (n: number) => {
  const d = new Date(now);
  d.setDate(d.getDate() - n);
  return dateKey(d);
};
const base = { words: STARTER_WORDS, reviewStates: {}, level: 2, streak: 3, goalMinutes: 30 };

it('sums up the weeks and names the mistakes', () => {
  const [today, before] = [daysAgo(0), daysAgo(8)];
  const text = coachSummary(
    {
      ...base,
      dailyLog: {
        [before]: { date: before, reviewed: 10, correct: 5 },
        [today]: {
          date: today, reviewed: 20, correct: 15, seconds: 600,
          mistakes: [{ w: A.id, t: 'multiple-choice', a: B.id, at: now }, { w: B.id, t: 'multiple-choice', a: A.id, at: now }, { w: `type:${A.id}`, t: 'typed', a: 'กก', at: now }],
        },
      },
    },
    now
  );
  expect(text).toContain('Last 7 days: 1 of 7 days, 10 min, 20 answers, 75% right');
  expect(text).toContain('The 7 days before: 1 of 7 days, 10 answers, 50% right');
  expect(text).toContain(`${A.thai} (${A.english}): missed 2x`);
  expect(text).toContain(`${A.thai} (${A.english}): I typed กก`);
  expect(text).toContain('OFTEN MIXED UP');
});

it('leaves out what there is nothing to say about', () => {
  const text = coachSummary({ ...base, dailyLog: {} }, now);
  expect(text).toContain('Last 7 days: no practice');
  expect(text).toContain('Words, Listening, Fill in, Typing');
  expect(text).not.toMatch(/WORDS TO WORK ON|MIXED UP|TYPING|GRAMMAR|FIRST TRY|undefined|NaN/);
});
