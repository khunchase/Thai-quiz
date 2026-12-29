import { memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import type { Word, WordLevel } from '../types/word';
import { WORD_LEVELS } from '../lib/levels';
import { useAllWords, useDeckStore } from '../stores/deck-store';
import { useProgressStore } from '../stores/progress-store';
import { useSettingsStore, singleThaiFontClass } from '../stores/settings-store';
import { useNavigationStore } from '../stores/navigation-store';
import { buildWordBooks, bookMasteryCount, type WordBook } from '../lib/word-books';
import { groupWords, type GroupIcon } from '../lib/word-groups';
import { knownCount, levelOf, levelToSave } from '../lib/learner-level';
import { useLearner } from '../lib/use-learner';
import { AccentButton, GhostButton, SecondaryButton } from '../components/ui/Button';
import { AudioButton } from '../components/quiz/AudioButton';
import { Segmented } from '../components/ui/Segmented';
import {
  BookIcon,
  CardsIcon,
  ChevronDownIcon,
  CloseIcon,
  MessageIcon,
  PencilIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from '../components/ui/icons';
import { FlashcardDeck } from '../components/flashcards/FlashcardDeck';
import { ToneColoredThai } from '../components/quiz/ThaiWord';
import { TonedRomanization } from '../components/quiz/TonedRomanization';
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

const VIEW_MODES: { id: ViewMode; label: string }[] = [
  { id: 'list', label: 'List' },
  { id: 'flashcards', label: 'Flashcards' },
];

const GROUP_ICONS: Record<GroupIcon, typeof CardsIcon> = { cards: CardsIcon, message: MessageIcon, book: BookIcon };

const PANEL = 'rounded-lg border border-transparent light:border-border bg-app-card divide-y divide-border overflow-hidden';
const FIELD = 'w-full h-12 rounded-[14px] border border-edge bg-app-bg light:bg-app-card px-3 text-base';

const EMPTY_FORM: { thai: string; romanization: string; english: string; level: WordLevel } = {
  thai: '',
  romanization: '',
  english: '',
  level: 1,
};

interface OwnWordActionsProps {
  onEdit: () => void;
  onDelete: () => void;
}

/** Deleting a row takes the focused button with it, so the focus goes to the row beside it, or the search box. */
function focusBeside(row: Element | null) {
  const beside = row?.nextElementSibling ?? row?.previousElementSibling;
  (beside ?? document).querySelector<HTMLElement>(beside ? 'button' : 'input[type="search"]')?.focus();
}

/** Edit and Delete under a word the learner added. Delete asks first. */
function OwnWordActions({ onEdit, onDelete }: OwnWordActionsProps) {
  /** null until Delete is first tapped, so Delete only takes the focus back after Keep. */
  const [asking, setAsking] = useState<boolean | null>(null);

  if (asking) {
    return (
      <div role="group" aria-label="Delete this word?" className="px-4 pt-1 pb-3">
        <p className="font-medium">Delete this word?</p>
        <div className="mt-2 flex gap-2">
          <GhostButton
            onClick={(e) => {
              focusBeside(e.currentTarget.closest('li'));
              onDelete();
            }}
            outline
            className="flex-1"
          >
            Delete
          </GhostButton>
          <SecondaryButton autoFocus onClick={() => setAsking(false)} className="flex-1">
            Keep
          </SecondaryButton>
        </div>
      </div>
    );
  }
  return (
    <div className="px-1 pb-1 flex">
      <GhostButton size="small" onClick={onEdit} className="flex items-center gap-2">
        <PencilIcon className="w-[18px] h-[18px]" />
        Edit
      </GhostButton>
      <GhostButton
        size="small"
        autoFocus={asking === false}
        onClick={() => setAsking(true)}
        className="flex items-center gap-2"
      >
        <TrashIcon className="w-[18px] h-[18px]" />
        Delete
      </GhostButton>
    </div>
  );
}

interface WordRowsProps {
  words: Word[];
  /** Names each word's level, where words of every level are mixed. */
  showLevel?: boolean;
  onOpen: (id: string) => void;
  onEdit: (word: Word) => void;
  onDelete: (id: string) => void;
}

/** Words in a panel, one row each. Memoized so typing in the add form doesn't redraw hundreds of them. */
const WordRows = memo(function WordRows({ words, showLevel = false, onOpen, onEdit, onDelete }: WordRowsProps) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  // A level can hold 500 words: draw a screenful at once and the rest right after, so opening it feels instant.
  const shown = useDeferredValue(words.length, 12);

  return (
    <ul className={PANEL}>
      {words.slice(0, shown).map((word) => {
        const level = levelOf(word);
        return (
          <li key={word.id} className="[content-visibility:auto] [contain-intrinsic-size:auto_6.125rem]">
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => onOpen(word.id)}
                className="flex-1 min-w-0 pl-4 pr-3 pt-[7px] pb-2.5 rounded-lg text-left -outline-offset-2! active:opacity-60 transition-opacity"
              >
                <span className={`block ${singleThaiFontClass(fontStyle)} text-[27px] leading-10 font-medium wrap-anywhere`}>
                  <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
                </span>
                {word.pronunciation ? (
                  <span className="block leading-5">
                    <TonedRomanization size="sm" text={word.thai} pronunciation={word.pronunciation} />
                  </span>
                ) : (
                  <span className="block leading-5 wrap-anywhere">{word.romanization}</span>
                )}
                <span className="flex gap-3 text-[15px] leading-5 text-txt-secondary">
                  <span className="min-w-0 truncate">{word.english}</span>
                  {showLevel && (
                    <span className="shrink-0 ml-auto text-sm">{level ? `Level ${level}` : groupWords([word])[0].name}</span>
                  )}
                </span>
              </button>
              <AudioButton text={word.thai} className="mr-3" />
            </div>
            {word.custom && <OwnWordActions onEdit={() => onEdit(word)} onDelete={() => onDelete(word.id)} />}
          </li>
        );
      })}
    </ul>
  );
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
  const setBusy = useNavigationStore((s) => s.setBusy);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [activeBook, setActiveBook] = useState<WordBook | null>(null);
  /** The deck just left, so its row gets the focus back. */
  const leftBook = useRef<string | null>(null);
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

  const busy = showAddWord || openWordId !== null || query !== '';
  useEffect(() => {
    setBusy(busy);
    return () => setBusy(false);
  }, [busy, setBusy]);

  useEffect(() => {
    if (activeBook || !leftBook.current) return;
    document.getElementById(leftBook.current)?.focus();
    leftBook.current = null;
  }, [activeBook]);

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

  function closeBook() {
    leftBook.current = activeBook && `deck-${activeBook.id}`;
    setActiveBook(null);
  }

  function closeForm() {
    setShowAddWord(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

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
      // An old search would hide it.
      setQuery('');
    }
    closeForm();
  }

  const removeWord = useCallback(
    (id: string) => {
      deleteWord(id);
      if (id === editingId) closeForm();
    },
    [deleteWord, editingId]
  );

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
    return <FlashcardDeck words={activeBook.words} bookName={activeBook.name} onExit={closeBook} />;
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <header className="relative z-[15] isolate top-fade shrink-0 px-5">
        <h1 className="h-13 flex items-center text-[26px] font-semibold tracking-[-0.02em]">Words</h1>
        {viewMode === 'list' && (
          <div className="relative mt-1 mb-2">
            <SearchIcon className="absolute left-3 top-3.5 w-5 h-5 text-txt-secondary pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Thai, romanization or English"
              aria-label="Search words"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              className={`${FIELD} pl-10! ${query ? 'pr-12!' : 'pr-2!'} tracking-[-0.02em] ${singleThaiFontClass(fontStyle)} [&::-webkit-search-cancel-button]:hidden`}
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear search"
                className="absolute right-0.5 top-0.5 w-11 h-11 rounded-full flex items-center justify-center text-txt-secondary"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            )}
          </div>
        )}
      </header>

      {/* With the search box, the header is taller. */}
      <div className={`under-top flex-1 min-h-0 overflow-y-auto px-5 pb-5 ${viewMode === 'list' ? '[--top:7rem]' : ''}`}>
        {viewMode === 'flashcards' && (
          <ul className={`mt-1 ${PANEL}`}>
            {wordBooks.map((book) => {
              const { known, total } = bookMasteryCount(book, reviewStates);
              const Icon = GROUP_ICONS[book.icon];
              const [group, part] = book.name.split(' — ');
              return (
                <li key={book.id}>
                  <button
                    type="button"
                    id={`deck-${book.id}`}
                    onClick={() => setActiveBook(book)}
                    className="w-full min-h-16 px-4 py-2.5 flex items-center gap-3 text-left -outline-offset-2! active:opacity-60 transition-opacity"
                  >
                    <Icon className="w-[22px] h-[22px] shrink-0 text-txt-secondary" />
                    <span className="flex-1 min-w-0">
                      <span className="block leading-5 truncate font-medium">{group}</span>
                      <span className="block mt-0.5 text-[15px] leading-5 text-txt-secondary">
                        {part && <span className="font-medium text-txt-primary">{part} · </span>}
                        {total} words · {known} known
                      </span>
                    </span>
                    <ChevronDownIcon className="w-5 h-5 shrink-0 -rotate-90 text-txt-secondary" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {viewMode === 'list' && searching && (
          <>
            <p className="mb-2 text-sm text-txt-secondary">
              {found.length === 0
                ? `No words match “${query.trim()}”.`
                : `${found.length} ${found.length === 1 ? 'word' : 'words'} found in all words`}
            </p>
            {found.length > 0 && (
              <WordRows words={found} showLevel onOpen={setOpenWordId} onEdit={startEdit} onDelete={removeWord} />
            )}
          </>
        )}

        {viewMode === 'list' &&
          !searching &&
          groups.map((group) => {
            const open = openGroups.has(group.id);
            return (
              <section key={group.id} className="not-first:border-t border-border">
                <h2>
                  <button
                    type="button"
                    onClick={() => toggleGroup(group.id)}
                    aria-expanded={open}
                    className="w-full h-12 flex items-center gap-3 text-left -outline-offset-2! active:opacity-60 transition-opacity"
                  >
                    <span className="flex-1 min-w-0 truncate font-semibold">{group.name}</span>
                    <span className="shrink-0 text-sm text-txt-secondary">
                      {knownCount(group.words, reviewStates)}/{group.words.length}
                    </span>
                    <ChevronDownIcon
                      className={`w-5 h-5 shrink-0 text-txt-secondary transition-transform ${open ? 'rotate-180' : ''}`}
                    />
                  </button>
                </h2>
                {open && (
                  <div className="pb-3">
                    <WordRows words={group.words} onOpen={setOpenWordId} onEdit={startEdit} onDelete={removeWord} />
                  </div>
                )}
              </section>
            );
          })}
      </div>

      <footer className="shrink-0 max-h-[75%] overflow-y-auto px-5 pt-3 pb-[max(0.75rem,var(--menu-room))] border-t border-border">
        {showAddWord ? (
          <div role="group" aria-label={editingId ? 'Edit word' : 'Add a word'} className="flex flex-col gap-2.5">
            <h2 className="font-semibold leading-6">{editingId ? 'Edit word' : 'Add a word'}</h2>
            <input
              value={form.thai}
              onChange={(e) => setForm((f) => ({ ...f, thai: e.target.value }))}
              placeholder="Thai script (e.g. สวัสดี)"
              aria-label="Thai script"
              className={`${FIELD} ${singleThaiFontClass(fontStyle)}`}
            />
            <input
              value={form.romanization}
              onChange={(e) => setForm((f) => ({ ...f, romanization: e.target.value }))}
              placeholder="Romanization (e.g. sawatdee)"
              aria-label="Romanization"
              className={FIELD}
            />
            <input
              value={form.english}
              onChange={(e) => setForm((f) => ({ ...f, english: e.target.value }))}
              placeholder="English meaning"
              aria-label="English meaning"
              className={FIELD}
            />
            <div className="relative">
              <select
                value={form.level}
                onChange={(e) => setForm((f) => ({ ...f, level: Number(e.target.value) as WordLevel }))}
                aria-label="Level"
                className={`${FIELD} appearance-none`}
              >
                {WORD_LEVELS.map((l) => (
                  <option key={l.level} value={l.level}>
                    Level {l.level} · {l.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="absolute right-3 top-3.5 w-5 h-5 text-txt-secondary pointer-events-none" />
            </div>
            <div className="mt-1 flex gap-3">
              <SecondaryButton onClick={closeForm}>Cancel</SecondaryButton>
              <AccentButton size="medium" className="flex-1" onClick={submitWord}>
                {editingId ? 'Save' : 'Add word'}
              </AccentButton>
            </div>
          </div>
        ) : (
          <div className="flex gap-3">
            <Segmented label="Show words as" value={viewMode} options={VIEW_MODES} onChange={setViewMode} />
            <AccentButton
              className="flex-1 min-w-0 text-base! whitespace-nowrap flex items-center justify-center gap-1.5"
              onClick={() => {
                setForm(EMPTY_FORM);
                setShowAddWord(true);
                // The list is where the new word shows up.
                setViewMode('list');
              }}
            >
              <PlusIcon className="w-[22px] h-[22px]" />
              Add word
            </AccentButton>
          </div>
        )}
      </footer>
      {openWord && <WordSheet word={openWord} onClose={closeWord} />}
    </div>
  );
}
