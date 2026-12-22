import type { Word, WordLevel } from '../types/word';
import { WORD_LEVELS } from './levels';
import { isExamWord, levelOf } from './learner-level';

export interface WordGroup {
  id: string;
  name: string;
  icon: string;
  level?: WordLevel;
  words: Word[];
}

const LEVEL_ICONS = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'];

/** Words by level, then connecting words (built-ins with no level), then exam words. Empty groups are left out. */
export function groupWords(words: Word[]): WordGroup[] {
  const groups: WordGroup[] = WORD_LEVELS.map(({ level, name }) => ({
    id: `level-${level}`,
    name: `Level ${level} · ${name}`,
    icon: LEVEL_ICONS[level - 1],
    level,
    words: words.filter((w) => !isExamWord(w) && levelOf(w) === level),
  }));
  groups.push(
    {
      id: 'connectors',
      name: 'Connecting words',
      icon: '🔗',
      words: words.filter((w) => !isExamWord(w) && levelOf(w) === undefined),
    },
    { id: 'cutep', name: 'Exam words (CU-TEP)', icon: '📘', words: words.filter(isExamWord) }
  );
  return groups.filter((g) => g.words.length > 0);
}
