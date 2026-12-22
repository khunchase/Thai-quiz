import type { Word, WordLevel } from '../types/word';
import { WORD_LEVELS } from './levels';
import { isExamWord, levelOf } from './learner-level';

/** Names a line icon; the Words screen draws it. */
export type GroupIcon = 'cards' | 'message' | 'book';

export interface WordGroup {
  id: string;
  name: string;
  icon: GroupIcon;
  level?: WordLevel;
  words: Word[];
}

/** Words by level, then connecting words (built-ins with no level), then exam words. Empty groups are left out. */
export function groupWords(words: Word[]): WordGroup[] {
  const groups: WordGroup[] = WORD_LEVELS.map(({ level, name }) => ({
    id: `level-${level}`,
    name: `Level ${level} · ${name}`,
    icon: 'cards',
    level,
    words: words.filter((w) => !isExamWord(w) && levelOf(w) === level),
  }));
  groups.push(
    {
      id: 'connectors',
      name: 'Connecting words',
      icon: 'message',
      words: words.filter((w) => !isExamWord(w) && levelOf(w) === undefined),
    },
    { id: 'cutep', name: 'Exam words (CU-TEP)', icon: 'book', words: words.filter(isExamWord) }
  );
  return groups.filter((g) => g.words.length > 0);
}
