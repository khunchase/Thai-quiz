export interface ReviewState {
  wordId: string;
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueAt: number;
  lastReviewedAt: number | null;
  lapses: number;
}

export interface DailyLogEntry {
  date: string;
  reviewed: number;
  correct: number;
  /** Set once that day's Daily Quiz is finished: its first-try score. */
  dailyQuiz?: { correct: number; total: number };
}
