import { memo, useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import type { Word, WordLevel } from '../types/word';
import { WORD_LEVELS } from '../lib/levels';
import { useAllWords, useDeckStore } from '../stores/deck-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../stores/settings-store';
import { useNavigationStore } from '../stores/navigation-store';
import { buildWordBooks, bookMasteryCount, type WordBook } from '../lib/word-books';
import { groupWords } from '../lib/word-groups';
import { knownCount, levelOf, levelToSave } from '../lib/learner-level';
import { useLearner } from '../lib/use-learner';
import { Card } from '../components/ui/Card';
import { AccentButton, GhostButton } from '../components/ui/Button';
import { AudioButton } from '../components/quiz/AudioButton';
import { ChevronDownIcon } from '../components/ui/icons';
import { FlashcardDeck } from '../components/flashcards/FlashcardDeck';
import { ToneColoredThai } from '../components/quiz/ThaiWord';
import { WordSheet } from '../components/WordSheet';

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

const EMPTY_FORM: { thai: string; romanization: string; english: string; level: WordLevel } = {
  thai: '',
  romanization: '',
  english: '',
  level: 1,
};

interface WordRowsProps {
  words: Word[];
  onOpen: (id: string) => void;
  onEdit: (word: Word) => void;
  onDelete: (id: string) => void;
}

/** Word cards in a column. Memoized so typing in the add form doesn't redraw hundreds of them. */
const WordRows = memo(function WordRows({ words, onOpen, onEdit, onDelete }: WordRowsProps) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  // A level can hold 500 words: draw a screenful at once and the rest right after, so opening it feels instant.
  const shown = useDeferredValue(words.length, 12);

  return words.slice(0, shown).map((word) => {
    const level = levelOf(word);
    return (
      <Card
        key={word.id}
        onClick={() => onOpen(word.id)}
        className="flex items-center gap-3 [content-visibility:auto] [contain-intrinsic-size:auto_4.5rem]"
      >
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className={`${singleThaiFontClass(fontStyle)} text-2xl`}>
              <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
            </span>
            <span className="text-txt-secondary text-base">{word.pronunciation ?? word.romanization}</span>
          </div>
          <div className="text-txt-secondary text-sm truncate">{word.english}</div>
          <div className="text-txt-secondary text-[10px] font-semibold mt-1">
            {level ? `Lv ${level}` : groupWords([word])[0].name}
          </div>
        </div>
        <AudioButton text={word.thai} />
        {word.custom && (
          <div className="flex flex-col gap-1" onClick={(e) => e.stopPropagation()}>
            <GhostButton onClick={() => onEdit(word)}>Edit</GhostButton>
            <GhostButton onClick={() => onDelete(word.id)} className="text-danger">
              Delete
            </GhostButton>
          </div>
        )}
      </Card>
    );
  });
});

export function WordsPage() {
  const words = useAllWords();
  const addWord = useDeckStore((s) => s.addWord);
  const updateWord = useDeckStore((s) => s.updateWord);
  const deleteWord = useDeckStore((s) => s.deleteWord);
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const { level } = useLearner();
  const setFlashcardActive = useNavigationStore((s) => s.setFlashcardActive);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeBook, setActiveBook] = useState<WordBook | null>(null);
  const [openGroups, setOpenGroups] = useState<ReadonlySet<string>>(() => new Set([`level-${level}`]));
  const [query, setQuery] = useState('');
  const [openWordId, setOpenWordId] = useState<string | null>(null);
  const openWord = openWordId ? (words.find((w) => w.id === openWordId) ?? null) : null;
  const closeWord = useCallback(() => setOpenWordId(null), []);
  const [showAddWord, setShowAddWord] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => {
    setFlashcardActive(activeBook !== null);
    return () => setFlashcardActive(false);
  }, [activeBook, setFlashcardActive]);

  const searching = query.trim() !== '';
  const found = useMemo(
    () =>
      query.trim()
        ? words
            .map((w) => ({ w, score: matchScore(w, query) }))
            .filter((m) => m.score > 0)
            .sort((a, b) => b.score - a.score)
            .map((m) => m.w)
        : [],
    [words, query]
  );
  const groups = useMemo(() => groupWords(words), [words]);
  const wordBooks = buildWordBooks(groups);

  function toggleGroup(id: string) {
    setOpenGroups((open) => {
      const next = new Set(open);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  /** Opens the group a saved word is in, so it doesn't seem to vanish into a closed one. */
  function openGroupOf(word: Word) {
    setOpenGroups((open) => new Set(open).add(groupWords([word])[0].id));
  }

  function submitWord() {
    if (!form.thai.trim() || !form.romanization.trim() || !form.english.trim()) return;
    if (editingId) {
      const word = words.find((w) => w.id === editingId);
      if (word) {
        const saved = { ...form, level: levelToSave(word, form.level) };
        updateWord(editingId, saved);
        if (saved.level !== word.level) openGroupOf({ ...word, ...saved });
      }
    } else {
      openGroupOf(addWord(form));
    }
    setEditingId(null);
    setShowAddWord(false);
    setForm(EMPTY_FORM);
  }

  const startEdit = useCallback((word: Word) => {
    setForm({
      thai: word.thai,
      romanization: word.romanization,
      english: word.english,
      level: levelOf(word) ?? 1,
    });
    setEditingId(word.id);
    setShowAddWord(true);
  }, []);

  if (activeBook) {
    return <FlashcardDeck words={activeBook.words} bookName={activeBook.name} onExit={() => setActiveBook(null)} />;
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col overflow-y-auto">
      <div className="p-4 flex flex-col gap-4">
        <h1 className="text-2xl font-bold">Words</h1>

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
                {found.length} {found.length === 1 ? 'word' : 'words'} found in all words
              </div>
            )}
          </>
        )}

        {viewMode === 'list' && searching && (
          <div className="flex flex-col gap-2">
            <WordRows words={found} onOpen={setOpenWordId} onEdit={startEdit} onDelete={deleteWord} />
            {found.length === 0 && (
              <div className="text-center text-txt-tertiary text-sm py-8">No words match “{query.trim()}”.</div>
            )}
          </div>
        )}

        {viewMode === 'list' && !searching && (
          <div className="flex flex-col gap-2">
            {groups.map((group) => {
              const open = openGroups.has(group.id);
              return (
                <section key={group.id} className="flex flex-col gap-2">
                  <h2>
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.id)}
                      aria-expanded={open}
                      className="w-full min-h-12 px-4 flex items-center gap-3 rounded-lg bg-app-surface text-left active:scale-[0.98] transition-transform"
                    >
                      <span className="flex-1 min-w-0 truncate font-semibold">{group.name}</span>
                      <span className="shrink-0 text-txt-secondary text-sm tabular-nums">
                        {knownCount(group.words, reviewStates)}/{group.words.length}
                      </span>
                      <ChevronDownIcon
                        className={`w-5 h-5 shrink-0 text-txt-secondary transition-transform ${open ? 'rotate-180' : ''}`}
                      />
                    </button>
                  </h2>
                  {open && (
                    <WordRows words={group.words} onOpen={setOpenWordId} onEdit={startEdit} onDelete={deleteWord} />
                  )}
                </section>
              );
            })}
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
                value={form.level}
                onChange={(e) => setForm((f) => ({ ...f, level: Number(e.target.value) as WordLevel }))}
                aria-label="Level"
                className="h-11 rounded-lg bg-app-surface border border-border px-3"
              >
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
                    setForm(EMPTY_FORM);
                  }}
                >
                  Cancel
                </GhostButton>
              </div>
            </Card>
          ) : (
            <AccentButton
              onClick={() => {
                setForm(EMPTY_FORM);
                setShowAddWord(true);
              }}
            >
              + Add word
            </AccentButton>
          )}
        </div>
      )}
      {openWord && <WordSheet word={openWord} onClose={closeWord} />}
    </div>
  );
}
