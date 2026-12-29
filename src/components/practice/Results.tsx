import { useState, type ReactNode } from 'react';
import type { Word } from '../../types/word';
import { WordPopup } from '../quiz/WordBreakdown';
import { MissedWords } from './MissedWords';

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
            <MissedWords words={missed} onOpen={setPeek} />
          </section>
        )}
      </div>

      <div className={`shrink-0 px-5 pt-3 pb-(--menu-room) flex flex-col gap-1 ${missed.length ? 'border-t border-border' : ''}`}>{children}</div>
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </div>
  );
}
