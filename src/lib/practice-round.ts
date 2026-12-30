import type { Word, WordLevel } from '../types/word';
import type { ReviewState } from '../types/progress';
import type { Direction, QuestionType, QuizQuestion } from '../types/quiz';
import { isExamWord, levelOf, newWordRank, newWords, practicePool, sentenceWords } from './learner-level';
import { addCards, changeAhead, isCard, metWordsFirst } from './new-word-cards';
import { orderPicker, pointIds, scoreId, type OrderPick } from './grammar-points';
import type { PausableType } from './question-pause';
import {
  LISTEN_ITEM_PREFIX,
  SAY_ITEM_PREFIX,
  TYPE_ITEM_PREFIX,
  buildOrderQuestion,
  buildQuestions,
  classifyWords,
  listeningQuizWords,
  weakestFirst,
  wordsToType,
} from './quiz-generator';
import { hasOpenSentence, rankKnownConnectors, solvedKeys } from './seen-sentences';
import { isReplyId, mixReplies } from './replies';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { isDue, isFullyLearned } from './srs';
import { contextSentences } from './word-questions';

export const ROUND_SIZE = 10;

const SENTENCE_SLOTS = 2;
/** How often one of them is a "What would you say back?" question. */
const REPLY_SHARE = 1 / 2;
/** One in five of the questions that aren't sentences. */
const LISTENING_SLOTS = Math.round((ROUND_SIZE - SENTENCE_SLOTS) / 5);
const TYPING_SLOTS = 2;
/** How many of the words picked to be asked on sight are asked in a sentence instead. */
const FILL_IN_SLOTS = 2;
const LEARNING_SLOTS = 4;
const DUE_SLOTS = 3;
const NEW_SLOTS = 3;
/** New words in a round, sentence words included: each gets a card first, and more would be a lot to take in. */
const MAX_NEW = 3;
/** How many of those the round's sentences may take, so the words of the level keep the rest. */
const NEW_IN_SENTENCES = 1;
/** Typed questions leave few places for the rest, so in those rounds new words and reviews are sure of this many. */
const NEW_WITH_TYPING = 2;
const DUE_WITH_TYPING = 1;
/** New words slow to `NEW_WHEN_BEHIND` a round while this many are still being learned... */
const MAX_LEARNING = 15;
/** ...or this many are due, so reviews don't pile up faster than they clear. */
const MAX_DUE = 30;
/** Never none: with a long backlog, that would mean no new words for months. */
const NEW_WHEN_BEHIND = 1;
/** In those rounds, places for words first met in the last days... */
const JUST_MET_SLOTS = 1;
/** ...which are the ones with hardly any answers, the last of them this recent. */
const JUST_MET_MS = 4 * 24 * 60 * 60 * 1000;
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
  typing: boolean;
  /** Words and grammar points asked lately, oldest first: `askedIds` of the last round, or `recentWordIds` when a session starts. */
  previousWordIds?: string[];
  now?: number;
}

interface RoundPicks {
  sentences: ({ type: 'connector'; word: Word } | ({ type: 'order' } & OrderPick))[];
  listening: Word[];
  typed: Word[];
  words: Word[];
}

/** What Continue asks with a score apart from the word's own. */
const OWN_SCORE_PREFIXES = [LISTEN_ITEM_PREFIX, TYPE_ITEM_PREFIX, SAY_ITEM_PREFIX];

/** The word's own id, whether it was asked by ear, typed, spoken or on sight. A grammar point isn't a word, so its id stays as it is. */
export function baseId(id: string): string {
  const prefix = OWN_SCORE_PREFIXES.find((p) => id.startsWith(p)) ?? '';
  return id.slice(prefix.length);
}

/** Whether the word was never answered, so it gets a card before its question. */
export function isNewWord({ id }: Word, reviewStates: Record<string, ReviewState>): boolean {
  return !isReplyId(id) && !reviewStates[id] && !reviewStates[baseId(id)];
}

/** Whether a word was met in the last days and still needs its first reviews. */
export function isJustMet(state: ReviewState | undefined, now = Date.now()): boolean {
  return !!state && state.intervalDays <= 1 && state.repetitions <= 1 && state.lapses <= 1 && now - (state.lastReviewedAt ?? 0) < JUST_MET_MS;
}

/** What these questions asked, in order: the word, after the grammar point if it has one. */
export function askedIds(questions: QuizQuestion[]): string[] {
  return questions.flatMap((q) => [...new Set([scoreId(q), q.word.id])]);
}

/**
 * The words and grammar points answered most recently, on sight, by ear or typed, oldest first. The first round of a session has no round
 * before it to go by, so this is how it knows what today's set, or a round that was left, has just asked.
 */
export function recentWordIds(words: Word[], reviewStates: Record<string, ReviewState>, now = Date.now()): string[] {
  const answeredAt = (id: string) => reviewStates[id]?.lastReviewedAt ?? 0;
  return [...words.map((w) => w.id), ...pointIds(reviewStates)]
    .map((id) => ({ id, at: Math.max(...['', ...OWN_SCORE_PREFIXES].map((prefix) => answeredAt(prefix + id))) }))
    .filter((w) => w.at >= now - RECENT_MS)
    .sort((a, b) => a.at - b.at)
    .slice(-RECENT_WORDS)
    .map((w) => w.id);
}

/** Decides what a round asks, before any question is built. */
function pickRound(options: RoundOptions): RoundPicks {
  const { words, reviewStates, level, examUnlocked, listening, typing, previousWordIds = [], now = Date.now() } = options;

  const askedOrder = new Map(previousWordIds.map((id, i) => [baseId(id), i]));
  const orderOf = (w: Word) => askedOrder.get(baseId(w.id));
  /** Words just asked go last, the one asked longest ago first. */
  const previousLast = (list: Word[]) => [
    ...list.filter((w) => orderOf(w) === undefined),
    ...list.filter((w) => orderOf(w) !== undefined).sort((a, b) => orderOf(a)! - orderOf(b)!),
  ];
  const mix = (list: Word[]) => previousLast(weakestFirst(list, reviewStates, now));

  const used = new Set<string>();
  let newCount = 0;
  /** Takes up to `count` words from the front of the list, skipping any already in the round and new ones over `maxNew`. */
  function take(list: Word[], count: number, maxNew = MAX_NEW): Word[] {
    const taken: Word[] = [];
    for (const word of list) {
      if (taken.length >= count) break;
      if (used.has(baseId(word.id))) continue;
      if (isNewWord(word, reviewStates)) {
        if (newCount >= maxNew) continue;
        newCount++;
      }
      used.add(baseId(word.id));
      taken.push(word);
    }
    return taken;
  }

  const isOpen = (w: Word) => !isSolved('multiple-choice', w.id, reviewStates, now);
  const pool = classifyWords(practicePool(words, reviewStates, level, examUnlocked).filter(isOpen), reviewStates, now);
  const learning = mix(pool.learning);
  const due = mix(pool.reviews);
  const unseen = shuffle(newWords(words, reviewStates, level, examUnlocked).filter(isOpen));
  const fresh = previousLast(unseen.sort((a, b) => newWordRank(a) - newWordRank(b)));

  /** Due or learning, then unseen, then known, then fully learned ones. */
  function rankConnectors(): Word[] {
    const candidates = words.filter((w) => hasOpenSentence(w, reviewStates, now));
    const groups = classifyWords(candidates, reviewStates, now);
    const grouped = new Set([...groups.reviews, ...groups.learning, ...groups.unseen]);
    const rest = rankKnownConnectors(candidates.filter((w) => !grouped.has(w)), reviewStates);
    const learned = (w: Word) => isFullyLearned(reviewStates[w.id], now);
    return previousLast([
      ...shuffle([...groups.reviews, ...groups.learning]),
      ...shuffle(groups.unseen),
      ...rest.filter((w) => !learned(w)),
      ...rest.filter(learned),
    ]);
  }
  const connectors = rankConnectors();
  const nextOrder = orderPicker(sentenceWords(words, reviewStates, level, examUnlocked), reviewStates, {
    previousIds: previousWordIds,
    now,
  });
  const sentences: RoundPicks['sentences'] = [];
  function addConnector(maxNew?: number): boolean {
    const [word] = take(connectors, 1, maxNew);
    if (word) sentences.push({ type: 'connector', word });
    return !!word;
  }
  /** Only about words met before: an Order answer doesn't count for the word, so a new one would stay new. */
  function addOrder(): boolean {
    const pick = nextOrder((w) => used.has(w.id) || isNewWord(w, reviewStates));
    if (pick) {
      used.add(pick.word.id);
      sentences.push({ type: 'order', ...pick });
    }
    return !!pick;
  }
  /** Alternates the two types; when one runs out, the other takes its place. */
  function addSentences(count: number, maxNew?: number) {
    for (let i = 0; i < count; i++) {
      const connector = () => addConnector(maxNew);
      const turns = sentences.at(-1)?.type === 'connector' ? [addOrder, connector] : [connector, addOrder];
      turns.some((add) => add());
    }
  }
  addSentences(SENTENCE_SLOTS, NEW_IN_SENTENCES);

  let heard: Word[] = [];
  let heardDue = 0;
  if (listening) {
    const seen = practicePool(words, reviewStates, level, examUnlocked, LISTEN_ITEM_PREFIX).filter(
      (w) =>
        (reviewStates[w.id] || reviewStates[LISTEN_ITEM_PREFIX + w.id]) &&
        !isSolved('listening', LISTEN_ITEM_PREFIX + w.id, reviewStates, now)
    );
    const byEar = classifyWords(listeningQuizWords(seen), reviewStates, now);
    const dueByEar = take(mix(byEar.reviews), LISTENING_SLOTS);
    heardDue = dueByEar.length;
    const notDue = previousLast([...shuffle(byEar.learning), ...shuffle(byEar.unseen)]);
    heard = [...dueByEar, ...take(notDue, LISTENING_SLOTS - heardDue)];
  }

  // Locked exam words don't count as sharing a meaning, as in the Typing quiz.
  const open = examUnlocked ? words : words.filter((w) => !isExamWord(w));
  const typed = typing ? take(previousLast(wordsToType(open, reviewStates, now)), TYPING_SLOTS) : [];

  const picked: Word[] = [];
  const slotsLeft = () => ROUND_SIZE - sentences.length - heard.length - typed.length - picked.length;
  const add = (list: Word[], count: number) => picked.push(...take(list, Math.min(count, slotsLeft())));

  // Connectors have no level and are only introduced by sentences, so they don't hold back new words.
  const beingLearned = pool.learning.filter((w) => levelOf(w) !== undefined).length;
  const behind = pool.reviews.length >= MAX_DUE;
  const slowNew = beingLearned >= MAX_LEARNING || behind;
  if (slowNew) {
    add(fresh, NEW_WHEN_BEHIND - newCount);
    // Or the new words of the last days would wait behind the whole backlog.
    const justMet = pool.learning.filter((w) => isJustMet(reviewStates[w.id], now) && isDue(reviewStates[w.id], now));
    add(shuffle(justMet.filter((w) => orderOf(w) === undefined)), JUST_MET_SLOTS);
  }
  if (behind) {
    // In one list, as words that have faded below 50% are filed under learning.
    add(mix([...pool.reviews, ...pool.learning.filter((w) => isDue(reviewStates[w.id], now))]), ROUND_SIZE);
  } else {
    if (typed.length) {
      if (!slowNew) add(fresh, NEW_WITH_TYPING);
      add(due, DUE_WITH_TYPING);
    }
    // A listening question stands in for a review if it's due, else for a word being learned.
    add(learning, LEARNING_SLOTS - (heard.length - heardDue));
    add(due, DUE_SLOTS - heardDue);
    if (!slowNew) add(fresh, NEW_SLOTS);
  }

  // A full round matters more than the mix.
  for (const list of [learning, due, fresh]) add(list, ROUND_SIZE);
  addSentences(slotsLeft());

  return { sentences, listening: heard, typed, words: picked };
}

/** The round, not opening with the word asked just before it if there's another to ask. */
export function openWithAnother(round: QuizQuestion[], previousWordIds: string[]): QuizQuestion[] {
  const [first, second, ...rest] = round;
  const lastAsked = previousWordIds.at(-1);
  return lastAsked && second && baseId(first.word.id) === baseId(lastAsked) ? [second, first, ...rest] : round;
}

/** The next questions for Continue, with a card ahead of each new word's; empty only when there's nothing to ask. */
export function buildRound(options: RoundOptions): QuizQuestion[] {
  const { words, reviewStates, examUnlocked, direction, previousWordIds = [] } = options;
  const picks = pickRound(options);
  const ctx = {
    // Locked exam words don't show up as wrong answers either.
    allWords: examUnlocked ? words : words.filter((w) => !isExamWord(w)),
    reviewStates,
    direction,
  };
  const build = (type: Exclude<QuestionType, 'order'>, list: Word[]) => buildQuestions(type, list, ctx);

  const sentences = picks.sentences.flatMap((pick) =>
    pick.type === 'order' ? buildOrderQuestion(pick, `${pick.word.id}-order-${Date.now()}`) : build(pick.type, [pick.word])
  );
  if (sentences.length) {
    const place = Math.floor(Math.random() * Math.min(SENTENCE_SLOTS, sentences.length));
    // One with a new word stays, as that's the round's new word.
    if (!isNewWord(sentences[place].word, reviewStates)) {
      sentences.splice(place, 1, ...mixReplies([sentences[place]], REPLY_SHARE, previousWordIds, options));
    }
  }
  // A new word is met on its own first, not in a sentence.
  const canFillIn = (w: Word) => reviewStates[w.id] && contextSentences(w).length > 0 && !isSolved('context', w.id, reviewStates);
  const fillIns = shuffle(picks.words.filter(canFillIn)).slice(0, FILL_IN_SLOTS);
  const isNew = (w: Word) => isNewWord(w, reviewStates);
  const mixed = shuffle([
    ...build('multiple-choice', picks.words.filter((w) => !fillIns.includes(w))),
    ...build('context', fillIns),
    ...build('listening', picks.listening),
    ...build('typed', picks.typed),
    ...sentences.slice(SENTENCE_SLOTS),
  ]);
  const round = metWordsFirst(mixed, isNew);
  // One sentence halfway and one at the end; splice puts them last in a shorter round.
  sentences.slice(0, SENTENCE_SLOTS).forEach((question, i) => {
    round.splice(((i + 1) * ROUND_SIZE) / SENTENCE_SLOTS - 1, 0, question);
  });

  return addCards(openWithAnother(round, previousWordIds), isNew);
}

/** A question to take the place of one that's skipped: about a word met before and not in `askedIds`, if there is one. */
export function spareQuestion(options: RoundOptions, askedIds: string[]): QuizQuestion | undefined {
  const asked = new Set(askedIds.map(baseId));
  const previousWordIds = [...(options.previousWordIds ?? []), ...askedIds];
  // Sound and typing stay out, as today's set has rules of its own for them.
  return buildRound({ ...options, listening: false, typing: false, previousWordIds }).find(
    ({ word }) => !isNewWord(word, options.reviewStates) && !asked.has(word.id)
  );
}

/** "Skip": `spare` takes the place of the question at `index`, and others it keeps away go too. See `changeAhead` for `total`. */
export function skipSolved(questions: QuizQuestion[], index: number, total: number, spare?: QuizQuestion) {
  const current = questions[index];
  const keys = new Set(solvedKeys(current));
  return changeAhead(questions, index, total, (q) =>
    q === current ? (spare ? [spare] : []) : !isCard(q) && solvedKeys(q).some((key) => keys.has(key)) ? [] : [q]
  );
}

/** Takes out the questions of this type still to come, retries included. See `changeAhead` for `total`. */
export function skipType(type: PausableType, questions: QuizQuestion[], index: number, total: number) {
  return changeAhead(questions, index, total, (q) => (q.type === type ? [] : [q]));
}

/**
 * The numbers on the Continue card: how many questions the next round has, and how many of its words are new. Not how
 * many are due: hundreds can be, and a round takes the weakest of them anyway.
 * They come from a trial pick, and picks are partly random, so the round that follows can be one off.
 */
export function practiceCounts(options: RoundOptions): { questions: number; fresh: number } {
  const { sentences, listening, typed, words: picked } = pickRound(options);
  const fresh = [...sentences.map((s) => s.word), ...picked].filter((w) => isNewWord(w, options.reviewStates)).length;
  return { questions: sentences.length + listening.length + typed.length + picked.length, fresh };
}
