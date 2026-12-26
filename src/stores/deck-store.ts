import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Word, Category, WordLevel } from '../types/word';
import { STARTER_WORDS } from '../data/starter-words';
import { withExtraBreakdown } from '../data/extra-breakdowns';
import { withExampleSentence } from '../data/example-sentences';

/** Built-in words, with breakdowns filled in for compounds whose entries lack one, and an example sentence for each. */
const BUILTIN_WORDS = STARTER_WORDS.map((w) => withExampleSentence(withExtraBreakdown(w)));
import { generateId } from '../lib/id';
import { withoutTones } from '../lib/tone';
import { isTrackable } from '../lib/trackable-word';
import { shareMeaning } from '../lib/word-senses';

/** Where words added without a category go. */
export const MY_WORDS_CATEGORY: Category = { id: 'my-words', name: 'My words', icon: '⭐', custom: true };

interface DeckStore {
  customWords: Word[];
  customCategories: Category[];
  addWord: (input: { thai: string; romanization: string; pronunciation?: string; english: string; categoryId?: string; level?: WordLevel }) => Word;
  updateWord: (id: string, updates: Partial<Pick<Word, 'thai' | 'romanization' | 'english' | 'categoryId' | 'level'>>) => void;
  deleteWord: (id: string) => void;
  addCategory: (name: string, icon: string) => Category;
  deleteCategory: (id: string) => void;
  hydrate: (data: { customWords: Word[]; customCategories: Category[] }) => void;
}

export const useDeckStore = create<DeckStore>()(
  persist(
    (set) => ({
      customWords: [],
      customCategories: [],

      addWord: (input) => {
        const word: Word = { id: generateId('word'), custom: true, ...input, categoryId: input.categoryId ?? MY_WORDS_CATEGORY.id };
        set((state) => ({
          customWords: [...state.customWords, word],
          customCategories:
            word.categoryId === MY_WORDS_CATEGORY.id && !state.customCategories.some((c) => c.id === MY_WORDS_CATEGORY.id)
              ? [...state.customCategories, MY_WORDS_CATEGORY]
              : state.customCategories,
        }));
        return word;
      },

      updateWord: (id, updates) =>
        set((state) => ({
          customWords: state.customWords.map((w) => {
            if (w.id !== id) return w;
            const edited = { ...w, ...updates };
            // The form has no tone marks, so a pronunciation from the glossary no longer fits a changed word.
            const sameSound = edited.thai === w.thai && edited.romanization === w.romanization;
            return sameSound ? edited : { ...edited, pronunciation: undefined };
          }),
        })),

      deleteWord: (id) => set((state) => ({ customWords: state.customWords.filter((w) => w.id !== id) })),

      addCategory: (name, icon) => {
        const category: Category = { id: generateId('cat'), name, icon, custom: true };
        set((state) => ({ customCategories: [...state.customCategories, category] }));
        return category;
      },

      deleteCategory: (id) =>
        set((state) => ({
          customCategories: state.customCategories.filter((c) => c.id !== id),
          customWords: state.customWords.filter((w) => w.categoryId !== id),
        })),

      hydrate: (data) => set(data),
    }),
    {
      name: 'thai-quiz-deck',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ customWords: state.customWords, customCategories: state.customCategories }),
    }
  )
);

/** The id a card's progress is saved under. A word that's only in the glossary becomes one of the learner's own first. */
export function idToMark(word: Word): string {
  if (isTrackable(word)) return word.id;
  const { customWords, addWord } = useDeckStore.getState();
  // Its card can still be the glossary's when the deck has another word with this spelling.
  const own = customWords.find((w) => w.thai === word.thai && shareMeaning(w.english, word.english));
  const { thai, pronunciation, english } = word;
  return (own ?? addWord({ thai, romanization: withoutTones(pronunciation ?? word.romanization), pronunciation, english })).id;
}

/** Remembers what `build` makes of a list of words, as every sentence on a card asks for it. */
export function oncePer<T>(build: (words: Word[]) => T): (words: Word[]) => T {
  const built = new WeakMap<Word[], T>();
  return (words) => {
    if (!built.has(words)) built.set(words, build(words));
    return built.get(words)!;
  };
}

const withBuiltin = oncePer((customWords) => [...BUILTIN_WORDS, ...customWords.map(withExtraBreakdown)]);

/** Every word of the deck: the same array for all who ask, until the user's own words change. */
export function useAllWords(): Word[] {
  return withBuiltin(useDeckStore((s) => s.customWords));
}
