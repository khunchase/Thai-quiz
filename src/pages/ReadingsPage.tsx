import { useEffect, useState } from 'react';
import { ReadingSession } from '../components/practice/ReadingSession';
import { ChevronDownIcon } from '../components/ui/icons';
import { READINGS } from '../data/readings';
import { readingScore } from '../lib/readings';
import { useNavigationStore } from '../stores/navigation-store';
import { useProgressStore } from '../stores/progress-store';
import { singleThaiFontClass, useSettingsStore } from '../stores/settings-store';
import type { Reading } from '../types/reading';

/** Every story, to choose one: those not finished first. */
export function ReadingsPage() {
  const [open, setOpen] = useState<Reading | null>(null);
  const reviewStates = useProgressStore((s) => s.reviewStates);
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const setBusy = useNavigationStore((s) => s.setBusy);
  const busy = open !== null;
  useEffect(() => {
    setBusy(busy);
    return () => setBusy(false);
  }, [busy, setBusy]);

  if (open) return <ReadingSession first={open} onExit={() => setOpen(null)} />;

  const stories = READINGS.map((reading) => ({ reading, score: readingScore(reading, reviewStates) }));
  const groups = [
    { name: 'To read', stories: stories.filter((s) => s.score === null) },
    { name: 'Read', stories: stories.filter((s) => s.score !== null) },
  ].filter((g) => g.stories.length > 0);

  return (
    <div className="flex-1 min-h-0 flex flex-col">
      <header className="relative z-[15] isolate top-fade shrink-0 px-5">
        <h1 className="h-13 flex items-center text-[26px] font-semibold tracking-[-0.02em]">Stories</h1>
      </header>
      <div className="under-top flex-1 min-h-0 overflow-y-auto px-5 pb-(--menu-room)">
        {groups.map((group) => (
          <section key={group.name} className="not-first:mt-6">
            <h2 className="mt-1 mb-2 text-[15px] leading-5 text-txt-secondary">
              {group.name} · {group.stories.length}
            </h2>
            <ul className="rounded-lg border border-transparent light:border-border bg-app-card divide-y divide-border overflow-hidden">
              {group.stories.map(({ reading, score }) => (
                <li key={reading.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(reading)}
                    className="w-full px-4 py-2.5 flex items-center gap-3 text-left -outline-offset-2! active:opacity-60 transition-opacity"
                  >
                    <span className="flex-1 min-w-0">
                      <span lang="th" className={`${thaiFont} block text-xl leading-normal font-medium`}>
                        {reading.title.thai}
                      </span>
                      <span className="block text-[15px] leading-5 text-txt-secondary">
                        Level {reading.level} · {reading.title.english}
                      </span>
                    </span>
                    {score !== null && (
                      <span className="shrink-0 text-[15px] font-medium">
                        {score}/{reading.questions.length}
                      </span>
                    )}
                    <ChevronDownIcon className="w-5 h-5 shrink-0 -rotate-90 text-txt-secondary" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
