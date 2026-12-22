import { useState, type ReactNode } from 'react';
import type { Word } from '../../types/word';
import { ThaiWord } from '../quiz/ThaiWord';
import { WordPopup } from '../quiz/WordBreakdown';
import { ChevronDownIcon } from '../ui/icons';

interface Props {
  title: ReactNode;
  correct: number;
  total: number;
  /** The line under the score. */
  detail: ReactNode;
  /** Words answered wrong; tapping one opens its card. */
  missed: Word[];
  /** What to do next, kept at the bottom in thumb reach. */
  children: ReactNode;
}

/** How a round or today's set went: the score, then the words that were missed. */
export function Results({ title, correct, total, detail, missed, children }: Props) {
  const [peek, setPeek] = useState<Word | null>(null);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <div className="flex-1 min-h-0 overflow-y-auto px-5 pb-4 flex flex-col">
        <div className={missed.length ? 'pt-6' : 'my-auto py-6'}>
          <h1 className="text-[26px] leading-8 font-semibold tracking-[-0.02em]">{title}</h1>
          <p className="mt-3 text-[28px] leading-none text-txt-secondary">
            <span className="text-[72px] font-semibold tracking-[-0.03em] text-txt-primary">{correct}</span>/{total}
          </p>
          <div className="mt-3 text-txt-secondary text-base">{detail}</div>
        </div>

        {missed.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-base leading-5 font-semibold">Words to remember</h2>
            <ul className="rounded-lg bg-app-card border border-transparent light:border-border divide-y divide-border">
              {missed.map((w) => (
                <li key={w.id}>
                  <button
                    type="button"
                    onClick={() => setPeek(w)}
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
          </section>
        )}
      </div>

      <div className={`shrink-0 px-5 py-3 flex flex-col gap-1 ${missed.length ? 'border-t border-border' : ''}`}>{children}</div>
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </div>
  );
}
