import { REPLIES, type Reply } from '../data/replies';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { WordLevel } from '../types/word';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { isDue } from './srs';

// "What would you say back?" questions. Each has a score of its own, apart from the words in it.

const REPLY_ITEM_PREFIX = 'reply:';

interface ReplyOptions {
  reviewStates: Record<string, ReviewState>;
  level: WordLevel;
  now?: number;
}

export function isReplyId(id: string): boolean {
  return id.startsWith(REPLY_ITEM_PREFIX);
}

/** Missed ones that are due, then ones not seen yet, then the rest, longest ago first. */
export function rankReplies({ reviewStates, level, now = Date.now() }: ReplyOptions): Reply[] {
  const stateOf = (r: Reply) => reviewStates[REPLY_ITEM_PREFIX + r.id];
  // A wrong answer starts the count of right ones over.
  const missed = (r: Reply) => stateOf(r)?.repetitions === 0 && isDue(stateOf(r), now);
  const rank = (r: Reply) => (missed(r) ? 0 : stateOf(r) ? 2 : 1);
  const answeredAt = (r: Reply) => stateOf(r)?.lastReviewedAt ?? 0;
  return shuffle(REPLIES.filter((r) => r.level <= level && !isSolved('reply', REPLY_ITEM_PREFIX + r.id, reviewStates, now))).sort((a, b) => rank(a) - rank(b) || answeredAt(a) - answeredAt(b));
}

export function buildReplyQuestion(reply: Reply): QuizQuestion {
  const id = REPLY_ITEM_PREFIX + reply.id;
  const choice = (text: string, english: string, i: number) => ({
    text,
    word: { id: `${id}:${i}`, thai: text, romanization: '', english, categoryId: '' },
  });
  return {
    id: `${id}-${Date.now()}`,
    word: { id, ...reply.line, categoryId: '' },
    type: 'reply',
    direction: 'th-en',
    reply,
    options: shuffle([reply.answer, ...reply.wrong].map(({ thai, english }, i) => choice(thai, english, i))),
  };
}

/** Puts a reply in the place of each question with a chance of `share`. `askedIds` are left out, as just asked. */
export function mixReplies(questions: QuizQuestion[], share: number, askedIds: string[], options: ReplyOptions): QuizQuestion[] {
  const replies = rankReplies(options).filter((r) => !askedIds.includes(REPLY_ITEM_PREFIX + r.id));
  return questions.map((q) => {
    const reply = Math.random() < share && replies.shift();
    return reply ? buildReplyQuestion(reply) : q;
  });
}
