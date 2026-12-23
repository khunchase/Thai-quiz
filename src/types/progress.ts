export interface ReviewState {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: number;
  lastReviewedAt: number | null;
  lapses: number;
  /** When each of the word's connector and order sentences was last answered, by `sentenceKey`. */
  seenSentences?: Record<string, number>;
}

export interface DailyLogEntry {
  date: string;
  reviewed: number;
  correct: number;
  /** Set once that day's set is finished: its first-try score. */
  dailyQuiz?: { correct: number; total: number };
  /** Seconds spent practising that day; entries saved before this existed read as 0. */
  seconds?: number;
}
