import type { Word } from '../types/word';
import type { ReviewState } from '../types/progress';
import { isKnown } from './srs';
import type { WordGroup } from './word-groups';

export const BOOK_SIZE = 50;

export interface WordBook {
  id: string;
  name: string;
  icon: string;
  words: Word[];
}

/**
 * Splits each word group into ~50-word "books" for flashcard study. A group
 * over BOOK_SIZE becomes "Book 1", "Book 2", etc. in its existing word order;
 * a smaller one stays whole.
 */
export function buildWordBooks(groups: WordGroup[]): WordBook[] {
  const books: WordBook[] = [];
  for (const group of groups) {
    const chunkCount = Math.ceil(group.words.length / BOOK_SIZE);
    for (let i = 0; i < chunkCount; i++) {
      books.push({
        id: `${group.id}-book${i + 1}`,
        name: chunkCount > 1 ? `${group.name} — Book ${i + 1}` : group.name,
        icon: group.icon,
        words: group.words.slice(i * BOOK_SIZE, (i + 1) * BOOK_SIZE),
      });
    }
  }
  return books;
}

export function bookMasteryCount(book: WordBook, reviewStates: Record<string, ReviewState>) {
  const known = book.words.filter((w) => isKnown(reviewStates[w.id])).length;
  return { known, total: book.words.length };
}
