import type { Word } from '../types/word';
import type { ReviewState } from '../types/progress';
import type { QuizQuestion } from '../types/quiz';

// "New word" cards sit in the list of questions but aren't questions: they're left out of every count.

/** How many questions come between a card and its word's question, where the round has that many. */
const GAP = 3;

export function isCard(question: QuizQuestion): boolean {
  return question.type === 'new-word';
}

/** Up to `GAP` questions that need no card go first, so there's room for cards before the ones that do. */
export function metWordsFirst(questions: QuizQuestion[], needsCard: (word: Word) => boolean): QuizQuestion[] {
  const first = questions.filter((q) => !needsCard(q.word)).slice(0, GAP);
  return [...first, ...questions.filter((q) => !first.includes(q))];
}

/** Puts each card in the list `GAP` questions before its own, or closer rather than next to another card. */
function placeCards(list: QuizQuestion[]): QuizQuestion[] {
  const cards = new Map(list.filter(isCard).map((card) => [card.word.id, card]));
  if (!cards.size) return list;
  const questions = metWordsFirst(list.filter((q) => !isCard(q)), (word) => cards.has(word.id));
  const before = new Map<number, QuizQuestion[]>();
  questions.forEach(({ word }, i) => {
    const card = cards.get(word.id);
    if (!card) return;
    let place = Math.max(0, i - GAP);
    while (before.has(place) && place < i - 1) place++;
    before.set(place, [...(before.get(place) ?? []), card]);
  });
  return questions.flatMap((q, i) => [...(before.get(i) ?? []), q]);
}

/** The questions with a card ahead of each one that needs it. */
export function addCards(questions: QuizQuestion[], needsCard: (word: Word) => boolean): QuizQuestion[] {
  const cards = questions
    .filter((q) => needsCard(q.word))
    .map(({ id, word }): QuizQuestion => ({ id: `card-${id}`, word, type: 'new-word', direction: 'th-en' }));
  return placeCards([...cards, ...questions]);
}

/** The list without this word's card, or the cards of words met some other way since (a swipe, another device). */
export function passCards(list: QuizQuestion[], reviewStates: Record<string, ReviewState>, wordId?: string): QuizQuestion[] {
  return list.filter((q) => !isCard(q) || (q.word.id !== wordId && !reviewStates[q.word.id]));
}

/**
 * Swaps or takes out questions from `index` on, and spaces the cards still to come again. The first `total` questions
 * are first tries, cards not counted; retries stay behind them.
 */
export function changeAhead(
  list: QuizQuestion[],
  index: number,
  total: number,
  change: (question: QuizQuestion) => QuizQuestion[]
): { questions: QuizQuestion[]; total: number } {
  const firstTries = total + list.filter(isCard).length;
  const ahead = placeCards(list.slice(index, firstTries).flatMap(change));
  return {
    questions: [...list.slice(0, index), ...ahead, ...list.slice(Math.max(index, firstTries)).flatMap(change)],
    total: [...list.slice(0, Math.min(index, firstTries)), ...ahead].filter((q) => !isCard(q)).length,
  };
}

/** After "I know this": `spare` takes the place of the word's question, or without one the round gets shorter. */
export function replaceQuestion(list: QuizQuestion[], index: number, total: number, wordId: string, spare?: QuizQuestion) {
  return changeAhead(list, index, total, (q) => (isCard(q) || q.word.id !== wordId ? [q] : spare ? [spare] : []));
}
