import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Word, WordLevel } from '../types/word';
import { WORD_LEVELS } from '../lib/levels';
import { useAllWords, useAllCategories, useDeckStore } from '../stores/deck-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../stores/settings-store';
import { useNavigationStore } from '../stores/navigation-store';
import { buildWordBooks, bookMasteryCount, type WordBook } from '../lib/word-books';
import { Card } from '../components/ui/Card';
import { AccentButton, GhostButton, SecondaryButton } from '../components/ui/Button';
import { AudioButton } from '../components/quiz/AudioButton';
import { FlashcardDeck } from '../components/flashcards/FlashcardDeck';
import { ToneColoredThai } from '../components/quiz/ThaiWord';
import { WordSheet } from '../components/WordSheet';
import { PickerSheet } from '../components/PickerSheet';

/** A compact filter showing its current value; tapping it opens a pop-up list. */
function FilterButton({
  label,
  value,
  active,
  onClick,
}: {
  label: string;
  value: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 min-w-0 h-14 px-3 rounded-lg border flex items-center gap-2 transition-colors ${
        active ? 'border-accent/60 bg-accent/10' : 'border-border bg-app-surface'
      }`}
    >
      <span className="flex-1 min-w-0 flex flex-col text-left">
        <span className="text-txt-tertiary text-[11px] font-semibold">{label}</span>
        <span className={`truncate text-sm font-semibold ${active ? 'text-accent' : 'text-txt-primary'}`}>{value}</span>
      </span>
      <span className="text-txt-tertiary shrink-0">▾</span>
    </button>
  );
}

/** Lowercase, tone marks and accents off, so "mai" finds mâi, mái and mǎi. */
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
const squash = (s: string) => s.replace(/[\s\-']/g, '');

/**
 * How well a word matches the search, or 0 for no match. Searches the Thai,
 * the romanization and pronunciation (spaces and tone marks ignored) and the
 * English. A whole match beats a start-of-word match, which beats one inside.
 */
function matchScore(word: Word, query: string): number {
  const q = fold(query);
  if (!q) return 1;
  const qs = squash(q);
  let best = 0;
  const consider = (text: string | undefined, squashed = false) => {
    if (!text) return;
    const t = squashed ? squash(fold(text)) : fold(text);
    const needle = squashed ? qs : q;
    if (!needle) return;
    if (t === needle) best = Math.max(best, 3);
    else if (t.startsWith(needle) || (!squashed && t.split(/[\s,;/()]+/).some((w) => w.startsWith(needle))))
      best = Math.max(best, 2);
    else if (t.includes(needle)) best = Math.max(best, 1);
  };
  consider(word.thai);
  consider(word.romanization, true);
  consider(word.pronunciation, true);
  consider(word.english);
  return best;
}

type ViewMode = 'list' | 'flashcards';

export function WordsPage() {
  const words = useAllWords();
  const categories = useAllCategories();
  const addWord = useDeckStore((s) => s.addWord);
  const updateWord = useDeckStore((s) => s.updateWord);
  const deleteWord = useDeckStore((s) => s.deleteWord);
  const addCategory = useDeckStore((s) => s.addCategory);
  const deleteCategory = useDeckStore((s) => s.deleteCategory);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const setFlashcardActive = useNavigationStore((s) => s.setFlashcardActive);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeBook, setActiveBook] = useState<WordBook | null>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const [levelFilter, setLevelFilter] = useState<WordLevel | null>(null);
  const [query, setQuery] = useState('');
  const [picking, setPicking] = useState<'level' | 'category' | null>(null);
  const closePicker = useCallback(() => setPicking(null), []);
  const [openWordId, setOpenWordId] = useState<string | null>(null);
  const openWord = openWordId ? (words.find((w) => w.id === openWordId) ?? null) : null;
  const closeWord = useCallback(() => setOpenWordId(null), []);
  const [showAddWord, setShowAddWord] = useState(false);
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<{
    thai: string;
    romanization: string;
    english: string;
    categoryId: string;
    level?: WordLevel;
  }>({
    thai: '',
    romanization: '',
    english: '',
    categoryId: categories[0]?.id ?? '',
  });
  const [categoryForm, setCategoryForm] = useState({ name: '', icon: '📁' });

  useEffect(() => {
    setFlashcardActive(activeBook !== null);
    return () => setFlashcardActive(false);
  }, [activeBook, setFlashcardActive]);

  const searching = query.trim() !== '';
  // A search looks through every word; the level and category filters apply to browsing.
  const visibleWords = useMemo(() => {
    if (!query.trim())
      return words.filter((w) => (!filter || w.categoryId === filter) && (!levelFilter || w.level === levelFilter));
    return words
      .map((w) => ({ w, score: matchScore(w, query) }))
      .filter((m) => m.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((m) => m.w);
  }, [words, filter, levelFilter, query]);
  const filterCategory = filter ? categories.find((c) => c.id === filter) : null;
  const wordBooks = buildWordBooks(words, categories);

  function resetForm() {
    setForm({ thai: '', romanization: '', english: '', categoryId: filter ?? categories[0]?.id ?? '' });
  }

  function submitWord() {
    if (!form.thai.trim() || !form.romanization.trim() || !form.english.trim() || !form.categoryId) return;
    if (editingId) updateWord(editingId, form);
    else addWord(form);
    setEditingId(null);
    setShowAddWord(false);
    resetForm();
  }

  function startEdit(word: Word) {
    setForm({
      thai: word.thai,
      romanization: word.romanization,
      english: word.english,
      categoryId: word.categoryId,
      level: word.level,
    });
    setEditingId(word.id);
    setShowAddWord(true);
  }

  function submitCategory() {
    if (!categoryForm.name.trim()) return;
    addCategory(categoryForm.name.trim(), categoryForm.icon || '📁');
    setCategoryForm({ name: '', icon: '📁' });
    setShowAddCategory(false);
  }

  if (activeBook) {
    return <FlashcardDeck words={activeBook.words} bookName={activeBook.name} onExit={() => setActiveBook(null)} />;
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
      <div className="p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Words</h1>
          {viewMode === 'list' && (
            <SecondaryButton onClick={() => setShowAddCategory(true)}>+ Category</SecondaryButton>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setViewMode('list')}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
              viewMode === 'list' ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
            }`}
          >
            📃 List
          </button>
          <button
            onClick={() => setViewMode('flashcards')}
            className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-colors ${
              viewMode === 'flashcards' ? 'bg-accent text-app-bg' : 'bg-app-surface text-txt-secondary'
            }`}
          >
            🗂️ Flashcards
          </button>
        </div>

        {viewMode === 'flashcards' && (
          <div className="flex flex-col gap-2">
            {wordBooks.map((book) => {
              const { known, total } = bookMasteryCount(book, reviewStates);
              return (
                <Card key={book.id} onClick={() => setActiveBook(book)} className="flex items-center gap-3">
                  <div className="text-2xl shrink-0">{book.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold truncate">{book.name}</div>
                    <div className="text-txt-tertiary text-xs mt-0.5">
                      {total} words · ✓ {known} known
                    </div>
                  </div>
                  <div className="text-txt-tertiary text-lg shrink-0">›</div>
                </Card>
              );
            })}
          </div>
        )}

        {viewMode === 'list' && (
          <>
            <div className="relative">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Thai, romanization or English"
                aria-label="Search words"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                className={`w-full h-11 rounded-lg bg-app-surface border border-border pl-10 pr-10 ${singleThaiFontClass(fontStyle)} [&::-webkit-search-cancel-button]:hidden`}
              />
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-txt-tertiary pointer-events-none">🔍</span>
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-7 h-7 rounded-full bg-app-card text-txt-secondary text-sm"
                >
                  ✕
                </button>
              )}
            </div>
            {searching && (
              <div className="text-txt-tertiary text-xs -mt-2">
                {visibleWords.length} {visibleWords.length === 1 ? 'word' : 'words'} found in all words
              </div>
            )}

            {!searching && (
              <>
                <div className="flex gap-2">
                  <FilterButton
                    label="Level"
                    value={
                      levelFilter
                        ? `Lv ${levelFilter} · ${WORD_LEVELS.find((l) => l.level === levelFilter)?.name}`
                        : 'All'
                    }
                    active={levelFilter !== null}
                    onClick={() => setPicking('level')}
                  />
                  <FilterButton
                    label="Category"
                    value={filterCategory ? `${filterCategory.icon} ${filterCategory.name}` : 'All'}
                    active={filter !== null}
                    onClick={() => setPicking('category')}
                  />
                </div>
                {(filter || levelFilter) && (
                  <div className="flex items-center justify-between -mt-2 text-xs text-txt-tertiary">
                    <span>
                      {visibleWords.length} of {words.length} words
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFilter(null);
                        setLevelFilter(null);
                      }}
                      className="font-semibold text-accent"
                    >
                      Clear filters
                    </button>
                  </div>
                )}

                {filterCategory?.custom && (
                  <GhostButton
                    onClick={() => {
                      deleteCategory(filterCategory.id);
                      setFilter(null);
                    }}
                    className="text-danger self-start"
                  >
                    Delete this category
                  </GhostButton>
                )}
              </>
            )}
          </>
        )}

        {viewMode === 'list' && showAddCategory && (
          <Card className="flex flex-col gap-3">
            <div className="flex gap-2">
              <input
                value={categoryForm.icon}
                onChange={(e) => setCategoryForm((f) => ({ ...f, icon: e.target.value }))}
                className="w-14 h-11 rounded-lg bg-app-surface border border-border text-center text-xl"
                maxLength={2}
              />
              <input
                value={categoryForm.name}
                onChange={(e) => setCategoryForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Category name"
                className="flex-1 h-11 rounded-lg bg-app-surface border border-border px-3"
              />
            </div>
            <div className="flex gap-2">
              <AccentButton size="medium" onClick={submitCategory}>
                Add
              </AccentButton>
              <GhostButton onClick={() => setShowAddCategory(false)}>Cancel</GhostButton>
            </div>
          </Card>
        )}

        {viewMode === 'list' && (
          <div className="flex flex-col gap-2">
            {visibleWords.map((word) => {
              const category = categories.find((c) => c.id === word.categoryId);
              return (
                <Card key={word.id} onClick={() => setOpenWordId(word.id)} className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`${singleThaiFontClass(fontStyle)} text-2xl`}>
                        <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
                      </span>
                      <span className="text-txt-secondary text-base">{word.pronunciation ?? word.romanization}</span>
                    </div>
                    <div className="text-txt-secondary text-sm truncate">{word.english}</div>
                    <div className="text-txt-tertiary text-[10px] mt-1">
                      {word.level && <span className="font-semibold text-txt-secondary">Lv {word.level} · </span>}
                      {category?.icon} {category?.name}
                    </div>
                  </div>
                  <AudioButton text={word.thai} />
                  {word.custom && (
                    <div className="flex flex-col gap-1" onClick={(e) => e.stopPropagation()}>
                      <GhostButton onClick={() => startEdit(word)}>Edit</GhostButton>
                      <GhostButton onClick={() => deleteWord(word.id)} className="text-danger">
                        Delete
                      </GhostButton>
                    </div>
                  )}
                </Card>
              );
            })}
            {visibleWords.length === 0 && (
              <div className="text-center text-txt-tertiary text-sm py-8">
                {query.trim() ? `No words match “${query.trim()}”.` : 'No words here yet.'}
              </div>
            )}
          </div>
        )}
      </div>

      {viewMode === 'list' && (
        <div className="sticky bottom-0 p-4 bg-app-bg border-t border-divider">
          {showAddWord ? (
            <Card className="flex flex-col gap-3">
              <input
                value={form.thai}
                onChange={(e) => setForm((f) => ({ ...f, thai: e.target.value }))}
                placeholder="Thai script (e.g. สวัสดี)"
                className={`h-11 rounded-lg bg-app-surface border border-border px-3 ${singleThaiFontClass(fontStyle)}`}
              />
              <input
                value={form.romanization}
                onChange={(e) => setForm((f) => ({ ...f, romanization: e.target.value }))}
                placeholder="Romanization (e.g. sawatdee)"
                className="h-11 rounded-lg bg-app-surface border border-border px-3"
              />
              <input
                value={form.english}
                onChange={(e) => setForm((f) => ({ ...f, english: e.target.value }))}
                placeholder="English meaning"
                className="h-11 rounded-lg bg-app-surface border border-border px-3"
              />
              <select
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                className="h-11 rounded-lg bg-app-surface border border-border px-3"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
              <select
                value={form.level ?? ''}
                onChange={(e) =>
                  setForm((f) => ({
                    ...f,
                    level: e.target.value ? (Number(e.target.value) as WordLevel) : undefined,
                  }))
                }
                className="h-11 rounded-lg bg-app-surface border border-border px-3"
              >
                <option value="">No level (shows at every level)</option>
                {WORD_LEVELS.map((l) => (
                  <option key={l.level} value={l.level}>
                    Level {l.level} · {l.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <AccentButton size="medium" onClick={submitWord}>
                  {editingId ? 'Save' : 'Add word'}
                </AccentButton>
                <GhostButton
                  onClick={() => {
                    setShowAddWord(false);
                    setEditingId(null);
                    resetForm();
                  }}
                >
                  Cancel
                </GhostButton>
              </div>
            </Card>
          ) : (
            <AccentButton
              onClick={() => {
                resetForm();
                setShowAddWord(true);
              }}
            >
              + Add word
            </AccentButton>
          )}
        </div>
      )}
      {openWord && <WordSheet word={openWord} onClose={closeWord} />}
      {picking === 'level' && (
        <PickerSheet<WordLevel | null>
          title="Level"
          selected={levelFilter}
          onSelect={setLevelFilter}
          onClose={closePicker}
          options={[
            { value: null, label: 'All levels', detail: words.length },
            ...WORD_LEVELS.map((l) => ({
              value: l.level,
              label: `Lv ${l.level} · ${l.name}`,
              detail: words.filter((w) => w.level === l.level).length,
            })),
          ]}
        />
      )}
      {picking === 'category' && (
        <PickerSheet<string | null>
          title="Category"
          selected={filter}
          onSelect={setFilter}
          onClose={closePicker}
          options={[
            { value: null, label: 'All categories', detail: words.length },
            ...categories.map((c) => ({
              value: c.id,
              label: `${c.icon} ${c.name}`,
              detail: words.filter((w) => w.categoryId === c.id).length,
            })),
          ]}
        />
      )}
    </div>
  );
}
