export interface Category {
  id: string;
  name: string;
  icon: string;
  custom?: boolean;
}

/** Difficulty from 1 (first-weeks basics) to 5 (advanced / academic). */
export type WordLevel = 1 | 2 | 3 | 4 | 5;

export interface WordPart {
  thai: string;
  romanization: string;
  english: string;
}

export interface ExampleSentence {
  thai: string;
  romanization: string;
  english: string;
}

export interface Word {
  id: string;
  thai: string;
  romanization: string;
  /**
   * Tone-marked pronunciation guide in the Thai Language Station textbook
   * convention (see starter-words.ts): unmarked = mid tone, à = low,
   * â = falling, á = high, ǎ = rising. Optional — falls back to
   * `romanization` for display when absent (e.g. user-added words).
   */
  pronunciation?: string;
  english: string;
  /** What it means in the sentence it was tapped in, when that isn't `english`. Never saved. */
  here?: string;
  categoryId: string;
  /** Difficulty level; see WORD_LEVELS. Unset on custom words the user hasn't rated. */
  level?: WordLevel;
  custom?: boolean;
  /** For transparent compounds, the component words this word is built from. */
  breakdown?: WordPart[];
  /** Shown on the back of the flashcard when available. */
  exampleSentence?: ExampleSentence;
  /** Further examples, shown after the first. */
  moreExamples?: ExampleSentence[];
}

/**
 * A sentence with one word blanked out, for the connectors quiz. `thai`
 * marks the blank with `___`; `english` wraps the matching English words in
 * [brackets] so they can be highlighted.
 */
export interface ClozeSentence {
  thai: string;
  english: string;
  /** Other word ids that would also fit here, so they're never offered as wrong answers. */
  alsoOk?: string[];
  /** The answer as people would say it here, when it isn't just the word: เว้นแต่ว่า for เว้นแต่. */
  form?: string;
  /** Another choice would fit the Thai too, with another meaning, so the English is shown from the start. */
  showEnglish?: boolean;
  /** For a "Which one fits?" comparison: the only wrong answers to offer, the words it's easily confused with... */
  against?: string[];
  /** ...and why it isn't one of them. */
  why?: string;
}
