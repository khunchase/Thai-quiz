import type { WordLevel } from './word';

/** Thai with its English, which also tells the word cards which meaning a word has here. */
export interface ReadingLine {
  thai: string;
  english: string;
}

export interface ReadingQuestion extends ReadingLine {
  answer: ReadingLine;
  wrong: ReadingLine[];
  /** Why it's right, pointing at the part of the story that says so. */
  why: string;
}

/** A short story and questions about it. Progress is saved by id: never change one. */
export interface Reading {
  id: string;
  level: WordLevel;
  title: ReadingLine;
  /** Each paragraph's sentences, in order. */
  paragraphs: ReadingLine[][];
  questions: ReadingQuestion[];
}
