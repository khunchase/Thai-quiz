import type { Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import type { Direction, QuestionType, QuizQuestion } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { ORDER_SENTENCES } from '../data/word-order';
import { isExamWord, levelOf, newWords, practicePool } from './learner-level';
import { LISTEN_ITEM_PREFIX, buildQuestions, classifyWords, listeningQuizWords } from './quiz-generator';
import { shuffle } from './shuffle';
import { isDue, isFullyLearned } from './srs';
import { contextSentences } from './word-questions';

export const ROUND_SIZE = 10;

const SENTENCE_SLOTS = 2;
/** One in five of the questions that aren't sentences. */
const LISTENING_SLOTS = Math.round((ROUND_SIZE - SENTENCE_SLOTS) / 5);
/** How many of the words picked to be asked on sight are asked in a sentence instead. */
const FILL_IN_SLOTS = 2;
const LEARNING_SLOTS = 4;
const DUE_SLOTS = 3;
const NEW_SLOTS = 3;
/** New words pause while this many are still being learned... */
const MAX_LEARNING = 15;
/** ...or this many are due, so reviews don't pile up faster than they clear. */
const MAX_DUE = 30;
/** How many of the last words answered count as just asked: a whole daily set (up to 26) plus words swiped in passing. */
const RECENT_WORDS = 40;
/** ...and for how long, so yesterday's words come up as usual. */
const RECENT_MS = 12 * 60 * 60 * 1000;

export interface RoundOptions {
  words: Word[];
  reviewStates: Record<string, ReviewState>;
  level: WordLevel;
  examUnlocked: boolean;
  direction: Direction | 'both';
  listening: boolean;
  /** Words asked lately, oldest first: `question.word.id` of the last round, or `recentWordIds` when a session starts. */
  previousWordIds?: string[];
  now?: number;
}

type SentenceType = 'connector' | 'order';

interface RoundPicks {
  sentences: { type: SentenceType; word: Word }[];
  listening: Word[];
  words: Word[];
}

/** The word's own id, whether it was asked by ear or on sight. */
export function baseId(id: string): string {
  return id.startsWith(LISTEN_ITEM_PREFIX) ? id.slice(LISTEN_ITEM_PREFIX.length) : id;
}

/**
 * The words answered most recently, on sight or by ear, oldest first. The first round of a session has no round
 * before it to go by, so this is how it knows what today's set, or a round that was left, has just asked.
 */
export function recentWordIds(words: Word[], reviewStates: Record<string, ReviewState>, now = Date.now()): string[] {
  const answeredAt = (id: string) => reviewStates[id]?.lastReviewedAt ?? 0;
  return words
    .map(({ id }) => ({ id, at: Math.max(answeredAt(id), answeredAt(LISTEN_ITEM_PREFIX + id)) }))
    .filter((w) => w.at >= now - RECENT_MS)
    .sort((a, b) => a.at - b.at)
    .slice(-RECENT_WORDS)
    .map((w) => w.id);
}

/** Decides what a round asks, before any question is built. */
function pickRound(options: RoundOptions): RoundPicks {
  const { words, reviewStates, level, examUnlocked, listening, previousWordIds = [], now = Date.now() } = options;

  const askedOrder = new Map(previousWordIds.map((id, i) => [baseId(id), i]));
  const orderOf = (w: Word) => askedOrder.get(baseId(w.id));
  /** Words just asked go last, the one asked longest ago first. */
  const previousLast = (list: Word[]) => [
    ...list.filter((w) => orderOf(w) === undefined),
    ...list.filter((w) => orderOf(w) !== undefined).sort((a, b) => orderOf(a)! - orderOf(b)!),
  ];
  const mix = (list: Word[]) => previousLast(shuffle(list));

  const used = new Set<string>();
  /** Takes up to `count` words from the front of the list, skipping any already in the round. */
  function take(list: Word[], count: number): Word[] {
    const taken: Word[] = [];
    for (const word of list) {
      if (taken.length >= count) break;
      if (used.has(baseId(word.id))) continue;
      used.add(baseId(word.id));
      taken.push(word);
    }
    return taken;
  }

  const pool = classifyWords(practicePool(words, reviewStates, level, examUnlocked), reviewStates, now);
  const learning = mix(pool.learning);
  const due = mix(pool.reviews);
  const unseen = shuffle(newWords(words, reviewStates, level, examUnlocked));
  const fresh = previousLast([...unseen.filter((w) => w.custom), ...unseen.filter((w) => !w.custom)]);

  /** Sentence words at any level: due or learning, then unseen, then known ones, longest-unpractised first. */
  function rankSentenceWords(hasSentence: (id: string) => boolean): Word[] {
    const candidates = words.filter(
      (w) => hasSentence(w.id) && (examUnlocked || !isExamWord(w)) && !isFullyLearned(reviewStates[w.id], now)
    );
    const groups = classifyWords(candidates, reviewStates, now);
    const grouped = new Set([...groups.reviews, ...groups.learning, ...groups.unseen]);
    const lastSeen = (w: Word) => reviewStates[w.id].lastReviewedAt ?? 0;
    const known = candidates.filter((w) => !grouped.has(w)).sort((a, b) => lastSeen(a) - lastSeen(b));
    return previousLast([...shuffle([...groups.reviews, ...groups.learning]), ...shuffle(groups.unseen), ...known]);
  }
  const sentenceWords: Record<SentenceType, Word[]> = {
    connector: rankSentenceWords((id) => !!CONNECTOR_INFO[id]),
    order: rankSentenceWords((id) => !!ORDER_SENTENCES[id]),
  };
  const sentences: RoundPicks['sentences'] = [];
  /** Alternates the two types; when one runs out, the other takes its place. */
  function addSentences(count: number) {
    for (let i = 0; i < count; i++) {
      const turns: SentenceType[] = sentences.at(-1)?.type === 'connector' ? ['order', 'connector'] : ['connector', 'order'];
      for (const type of turns) {
        const [word] = take(sentenceWords[type], 1);
        if (!word) continue;
        sentences.push({ type, word });
        break;
      }
    }
  }
  addSentences(SENTENCE_SLOTS);

  let heard: Word[] = [];
  let heardDue = 0;
  if (listening) {
    const seen = practicePool(words, reviewStates, level, examUnlocked, LISTEN_ITEM_PREFIX).filter(
      (w) => reviewStates[w.id] || reviewStates[LISTEN_ITEM_PREFIX + w.id]
    );
    const byEar = classifyWords(listeningQuizWords(seen), reviewStates, now);
    const dueByEar = take(mix(byEar.reviews), LISTENING_SLOTS);
    heardDue = dueByEar.length;
    const notDue = previousLast([...shuffle(byEar.learning), ...shuffle(byEar.unseen)]);
    heard = [...dueByEar, ...take(notDue, LISTENING_SLOTS - heardDue)];
  }

  const picked: Word[] = [];
  const slotsLeft = () => ROUND_SIZE - sentences.length - heard.length - picked.length;
  const add = (list: Word[], count: number) => picked.push(...take(list, Math.min(count, slotsLeft())));

  // Connectors have no level and are only introduced by sentences, so they don't hold back new words.
  const beingLearned = pool.learning.filter((w) => levelOf(w) !== undefined).length;
  const pauseNew = beingLearned >= MAX_LEARNING || pool.reviews.length >= MAX_DUE;
  // A listening question stands in for a review if it's due, else for a word being learned.
  add(learning, LEARNING_SLOTS - (heard.length - heardDue));
  add(due, DUE_SLOTS - heardDue);
  if (!pauseNew) add(fresh, NEW_SLOTS);

  // A full round matters more than the mix.
  for (const list of [learning, due, fresh]) add(list, ROUND_SIZE);
  addSentences(slotsLeft());

  return { sentences, listening: heard, words: picked };
}

/** The next questions for Continue; empty only when there's nothing to ask. */
export function buildRound(options: RoundOptions): QuizQuestion[] {
  const { words, reviewStates, examUnlocked, direction, previousWordIds = [] } = options;
  const picks = pickRound(options);
  const ctx = {
    // Locked exam words don't show up as wrong answers either.
    allWords: examUnlocked ? words : words.filter((w) => !isExamWord(w)),
    reviewStates,
    direction,
  };
  const build = (type: QuestionType, list: Word[]) => buildQuestions(type, list, ctx);

  const sentences = picks.sentences.flatMap(({ type, word }) => build(type, [word]));
  // A new word is met on its own first, not in a sentence.
  const fillIns = shuffle(picks.words.filter((w) => reviewStates[w.id] && contextSentences(w).length)).slice(0, FILL_IN_SLOTS);
  const round = shuffle([
    ...build('multiple-choice', picks.words.filter((w) => !fillIns.includes(w))),
    ...build('context', fillIns),
    ...build('listening', picks.listening),
    ...sentences.slice(SENTENCE_SLOTS),
  ]);
  // One sentence halfway and one at the end; splice puts them last in a shorter round.
  sentences.slice(0, SENTENCE_SLOTS).forEach((question, i) => {
    round.splice(((i + 1) * ROUND_SIZE) / SENTENCE_SLOTS - 1, 0, question);
  });

  const lastAsked = previousWordIds.at(-1);
  if (lastAsked && round.length > 1 && baseId(round[0].word.id) === baseId(lastAsked)) {
    [round[0], round[1]] = [round[1], round[0]];
  }
  return round;
}

/** Takes out the listening questions still to come, retries included. The first `total` questions are first tries. */
export function skipListening(questions: QuizQuestion[], index: number, total: number) {
  const stays = (q: QuizQuestion, i: number) => i < index || q.type !== 'listening';
  return { questions: questions.filter(stays), total: questions.slice(0, total).filter(stays).length };
}

/**
 * The numbers on the Continue card: words waiting for review, and new words the next round brings.
 * `fresh` comes from a trial pick, and picks are partly random, so the round that follows can be one off it.
 */
export function practiceCounts(options: RoundOptions): { due: number; fresh: number } {
  const { words, reviewStates, level, examUnlocked, now = Date.now() } = options;
  const due = practicePool(words, reviewStates, level, examUnlocked).filter((w) => {
    const state = reviewStates[w.id];
    // Not classifyWords: it files words that have faded below 50% under learning.
    return state && !isFullyLearned(state, now) && isDue(state, now);
  }).length;
  const fresh = pickRound(options).words.filter((w) => !reviewStates[w.id]).length;
  return { due, fresh };
}
