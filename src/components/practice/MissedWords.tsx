import type { Word } from '../../types/word';
import { ThaiWord } from '../quiz/ThaiWord';
import { ChevronDownIcon } from '../ui/icons';

/** Missed words in a panel; tapping one opens its card. */
export function MissedWords({ words, onOpen }: { words: Word[]; onOpen: (word: Word) => void }) {
  return (
    <ul className="rounded-lg bg-app-card border border-transparent light:border-border divide-y divide-border">
      {words.map((w) => (
        <li key={w.id}>
          <button
            type="button"
            onClick={() => onOpen(w)}
            className="w-full px-4 pt-2 pb-2.5 flex items-center gap-3 text-left -outline-offset-2! active:opacity-70"
          >
            <span className="flex-1 min-w-0">
              <ThaiWord
                text={w.thai}
                pronunciation={w.pronunciation}
                size="sm"
                align="left"
                className="text-[27px]! leading-10! wrap-anywhere"
              />
              <span className="block text-txt-secondary text-[15px] leading-5">{w.english}</span>
            </span>
            <ChevronDownIcon className="w-5 h-5 shrink-0 -rotate-90 text-txt-secondary" />
          </button>
        </li>
      ))}
    </ul>
  );
}
