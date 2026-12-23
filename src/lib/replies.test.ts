import { expect, it } from 'vitest';
import { REPLIES } from '../data/replies';
import { STARTER_WORDS } from '../data/starter-words';
import type { ReviewState } from '../types/progress';
import { isCard } from './new-word-cards';
import { buildRound } from './practice-round';
import { buildReplyQuestion, rankReplies } from './replies';
import { createInitialReviewState } from './srs';

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();
const state = (id: string, over: Partial<ReviewState>) => ({ [id]: { ...createInitialReviewState(id), lastReviewedAt: now - DAY, ...over } });

it('has 200 replies, each with four different choices and a reason', () => {
  expect(new Set(REPLIES.map((r) => r.id)).size).toBe(200);
  for (const r of REPLIES) {
    expect(new Set([r.answer, ...r.wrong].map((c) => c.thai)).size, r.id).toBe(4);
    expect(r.why && r.line.english && r.answer.english, r.id).toBeTruthy();
  }
});

it('asks missed ones first, then unseen ones, then the longest ago, and none above the level', () => {
  const [missed, right, older, ...unseen] = REPLIES.filter((r) => r.level === 2);
  const reviewStates = {
    ...state(`reply:${missed.id}`, { repetitions: 0, lapses: 1, dueAt: now - 1 }),
    ...state(`reply:${right.id}`, { repetitions: 1, intervalDays: 1, dueAt: now - 1 }),
    ...state(`reply:${older.id}`, { repetitions: 1, intervalDays: 1, dueAt: now - 1, lastReviewedAt: now - 3 * DAY }),
  };
  const ids = rankReplies({ reviewStates, level: 2, now }).map((r) => r.id);
  expect(ids[0]).toBe(missed.id);
  expect(ids.slice(1, -2).sort()).toEqual(unseen.map((r) => r.id).sort());
  expect(ids.slice(-2)).toEqual([older.id, right.id]);
  expect(rankReplies({ reviewStates: {}, level: 1 })).toEqual([]);
});

it('takes a sentence place in some Continue rounds, never two, without a card for it', () => {
  const reviewStates = Object.assign({}, ...STARTER_WORDS.slice(0, 200).map((w) => state(w.id, { intervalDays: 3, repetitions: 1, dueAt: now })));
  const round = (level: 1 | 2) =>
    buildRound({ words: STARTER_WORDS, reviewStates, level, examUnlocked: false, direction: 'both', listening: false, typing: false, now });
  const counts = Array.from({ length: 60 }, () => {
    const questions = round(2);
    expect(questions.filter((q) => !isCard(q))).toHaveLength(10);
    expect(questions.filter((q) => isCard(q) && q.word.id.startsWith('reply:'))).toEqual([]);
    return questions.filter((q) => q.type === 'reply').length;
  });
  expect(new Set(counts)).toEqual(new Set([0, 1]));
  for (let i = 0; i < 10; i++) expect(round(1).some((q) => q.type === 'reply')).toBe(false);
});

it('keeps the reply right wherever its choices land', () => {
  const [reply] = REPLIES;
  const { options, word } = buildReplyQuestion(reply);
  expect(options!.filter((o) => o.text === reply.answer.thai)).toHaveLength(1);
  expect(word).toMatchObject({ id: `reply:${reply.id}`, thai: reply.line.thai });
});
