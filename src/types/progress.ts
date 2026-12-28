import type { QuestionType } from './quiz';

export interface ReviewState {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: number;
  lastReviewedAt: number | null;
  lapses: number;
  /**
   * When each connector sentence of a word, or Order sentence of a grammar point, was last answered, by `sentenceKey`.
   * Order sentences answered before grammar points had scores are under their word.
   */
  seenSentences?: Record<string, number>;
}

/** The question's type, 'said' for a typed one answered by speaking, or 'reading' for one about a story. */
export type AnswerType = QuestionType | 'said' | 'reading';

/** A question answered wrong the first time it was asked. The names are short because hundreds are saved. */
export interface Mistake {
  /** The word, by the id its progress is saved under. */
  w: string;
  t: AnswerType;
  /** For an Order question, whose progress is its grammar point's: the word the sentence is for. For a classifier's: the noun. */
  o?: string;
  /**
   * What was answered: the id of the word picked or paired, the Thai typed or put in order, the tones picked
   * or heard, or the letter class. Left out after "I don't know".
   */
  a?: string;
  at: number;
}

/** How many questions of each type were asked, and how many of those were right. */
export type FirstTryCounts = Partial<Record<AnswerType, [asked: number, right: number]>>;

export interface DailyLogEntry {
  date: string;
  reviewed: number;
  correct: number;
  /** Set once that day's set is finished: its first-try score. */
  dailyQuiz?: { correct: number; total: number };
  /** Seconds spent practising that day; entries saved before this existed read as 0. */
  seconds?: number;
  /** Oldest first; only the latest 500 across all days are kept. */
  mistakes?: Mistake[];
  /** Unlike `reviewed`, leaves out missed questions asked again and swiped words. */
  firstTries?: FirstTryCounts;
  /** The day's last counted answer: when it was, and `getTimezoneOffset()` there. Tells a flight from a skipped day. */
  lastAnswer?: { at: number; offset: number };
}
