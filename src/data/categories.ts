import type { Category } from '../types/word';

export const BUILTIN_CATEGORIES: Category[] = [
  { id: 'greetings', name: 'Greetings & Basics', icon: '👋' },
  { id: 'numbers', name: 'Numbers', icon: '🔢' },
  { id: 'numerals', name: 'Thai Numerals (๐-๙)', icon: '🔟' },
  { id: 'classifiers', name: 'Classifiers (counting words)', icon: '🧮' },
  { id: 'mai-muan', name: 'The 20 ใ Words', icon: '🌀' },
  { id: 'family', name: 'Family', icon: '👪' },
  { id: 'food', name: 'Food & Drink', icon: '🍜' },
  { id: 'colors', name: 'Colors', icon: '🎨' },
  { id: 'time', name: 'Time & Days', icon: '🗓️' },
  { id: 'verbs', name: 'Common Verbs', icon: '🏃' },
  { id: 'places', name: 'Places', icon: '📍' },
  { id: 'animals', name: 'Animals', icon: '🐘' },
  { id: 'adjectives', name: 'Adjectives', icon: '✨' },
  { id: 'pronouns', name: 'Pronouns & People', icon: '🙋' },
  { id: 'body', name: 'Body Parts', icon: '🧍' },
  { id: 'health', name: 'Health & Emergency', icon: '🏥' },
  { id: 'clothing', name: 'Clothing & Accessories', icon: '👕' },
  { id: 'weather', name: 'Weather & Nature', icon: '⛅' },
  { id: 'transport', name: 'Transportation & Travel', icon: '🚗' },
  { id: 'tech', name: 'Technology & Communication', icon: '📱' },
  { id: 'shopping', name: 'Money & Shopping', icon: '💰' },
  { id: 'work', name: 'Work & Occupations', icon: '💼' },
  { id: 'school', name: 'School & Education', icon: '🎓' },
  { id: 'emotions', name: 'Emotions & Feelings', icon: '😊' },
  { id: 'household', name: 'Household Items & Furniture', icon: '🛋️' },
  { id: 'directions', name: 'Directions & Question Words', icon: '🧭' },
  { id: 'conjunctions', name: 'Conjunctions & Connectors', icon: '🔗' },
  { id: 'cutep', name: 'CU-TEP Vocabulary', icon: '📘' },
  { id: 'stories', name: 'Storybook Vocabulary', icon: '📖' },
];

/**
 * Exam vocabulary (CU-TEP: tenacious, bias, dilemma…) is locked in the quiz
 * until every level 1–4 word is known; see lib/unlocks.ts.
 */
export const LOCKED_CATEGORY_IDS = ['cutep'];
