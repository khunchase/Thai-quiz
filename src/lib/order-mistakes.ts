import { ORDER_SENTENCES, acceptedOrders, closestOrder, isCorrectOrder, type OrderSentence } from '../data/word-order';
import type { DailyLogEntry } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';
import type { Word } from '../types/word';
import type { RoundOptions } from './practice-round';
import { seenAt, sentenceKey } from './seen-sentences';
import { shuffle } from './shuffle';
import { isSolved } from './solved';
import { recentMistakes } from './work-on';

// Pop quiz questions from sentences put in the wrong order: only the part that was mixed up is asked, with what was built as a choice.

/** With fewer blocks there's no third order to offer. */
const MIN_BLOCKS = 3;
/** Longer parts make choices too long to compare. */
const MAX_BLOCKS = 6;
/** One answered this recently isn't asked again yet. */
const REST_MS = 3 * 24 * 60 * 60 * 1000;

const sorted = (blocks: string[]) => [...blocks].sort().join(' ');

function permutations(blocks: string[]): string[][] {
  if (blocks.length < 2) return [blocks];
  return blocks.flatMap((block, i) => permutations([...blocks.slice(0, i), ...blocks.slice(i + 1)]).map((rest) => [block, ...rest]));
}

/**
 * An order that's surely wrong: as few blocks as possible follow the one they follow in an accepted order. Among those,
 * one that starts or ends as the right one does, so it isn't given away.
 */
function anotherWrongOrder(sentence: OrderSentence, before: string[], right: string[], built: string[], after: string[]): string | undefined {
  const pairs = (blocks: string[]) => blocks.slice(1).map((block, i) => `${blocks[i]} ${block}`);
  const good = new Set(acceptedOrders(sentence).flatMap(pairs));
  const taken = new Set([right.join(''), built.join('')]);
  const scored = shuffle(permutations(right))
    .filter((order) => !taken.has(order.join('')) && !isCorrectOrder(sentence, [...before, ...order, ...after]))
    .map((order) => ({
      text: order.join(''),
      good: pairs([...before.slice(-1), ...order, ...after.slice(0, 1)]).filter((p) => good.has(p)).length,
      edges: Number(order[0] === right[0]) + Number(order.at(-1) === right.at(-1)),
    }));
  return scored.sort((a, b) => a.good - b.good || b.edges - a.edges)[0]?.text;
}

/** The mixed-up part of a sentence as a blank to fill, or nothing if so much was that it's hardly a part. */
export function mixedUpPart(sentence: OrderSentence, built: string[]) {
  if (sorted(built) !== sorted(sentence.chunks) || isCorrectOrder(sentence, built)) return undefined;
  const right = closestOrder(sentence, built);
  let start = right.findIndex((block, i) => block !== built[i]);
  let end = right.findLastIndex((block, i) => block !== built[i]) + 1;
  while (end - start < MIN_BLOCKS && (start > 0 || end < right.length)) {
    if (start > 0) start--;
    else end++;
  }
  if (end - start > MAX_BLOCKS) return undefined;
  const [before, after] = [right.slice(0, start), right.slice(end)];
  const [answer, own] = [right.slice(start, end), built.slice(start, end)];
  const other = anotherWrongOrder(sentence, before, answer, own, after);
  return { thai: `${before.join('')}___${after.join('')}`, answer: answer.join(''), wrong: [own.join(''), ...(other ? [other] : [])] };
}

/**
 * A question for each sentence recently put in the wrong order, the latest first, ones already asked last. `restedSince`:
 * leaves out sentences seen after this, as their right order may still be in mind.
 */
export function orderMistakeQuestions(
  { words, reviewStates, now = Date.now() }: Pick<RoundOptions, 'words' | 'reviewStates' | 'now'>,
  dailyLog: Record<string, DailyLogEntry>,
  restedSince = Infinity
): QuizQuestion[] {
  const byId = new Map<string, Word>(words.map((w) => [w.id, w]));
  const asked = new Set<OrderSentence>();
  const found: { question: QuizQuestion; seen: number }[] = [];
  for (const { t, o, w, a, at } of recentMistakes(dailyLog, now).sort((x, y) => y.at - x.at)) {
    // Before grammar points had scores, the word was saved in its own place.
    const word = byId.get(o ?? w);
    if (t !== 'order' || !a || !word) continue;
    const built = a.split(' ');
    const original = ORDER_SENTENCES[word.id]?.find((s) => sorted(s.chunks) === sorted(built));
    if (!original?.grammar || asked.has(original)) continue;
    if (Math.max(at, seenAt(original, reviewStates[`grammar:${original.grammar.tag}`])) > restedSince) continue;
    const part = mixedUpPart(original, built);
    if (!part) continue;
    asked.add(original);
    const { note, tag } = original.grammar;
    const sentence = { thai: part.thai, english: original.english, why: note, showEnglish: true };
    const key = sentenceKey(sentence);
    const seen = seenAt(sentence, reviewStates[`grammar:${tag}`]);
    if (now - seen < REST_MS || isSolved('usage', key, reviewStates, now) || isSolved('order', sentenceKey(original), reviewStates, now)) continue;
    found.push({
      seen,
      question: {
        id: `${word.id}-usage-${key}-${now}`,
        word,
        type: 'usage',
        direction: 'en-th',
        sentence,
        usage: { point: tag, answer: part.answer, choices: shuffle([part.answer, ...part.wrong]) },
      },
    });
  }
  return found.sort((a, b) => a.seen - b.seen).map(({ question }) => question);
}
