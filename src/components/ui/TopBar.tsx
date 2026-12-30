import type { ReactNode } from 'react';

/**
 * A screen's header, with the page fading out behind it. Fixed to the screen, and while typing with a ground of its own
 * from the very top: an iPhone blurs whatever isn't fixed near its clock, and its keyboard scrolls the page.
 * `--view-offset` is from lib/keyboard.ts.
 */
export function TopBar({ className = '', children }: { className?: string; children: ReactNode }) {
  return (
    <header className="shrink-0 h-[calc(3.25rem+var(--head-room))]">
      <div className="fixed top-0 in-data-keyboard:top-(--view-offset) inset-x-0 mx-auto max-w-[480px] pt-[calc(env(safe-area-inset-top)+var(--head-room))] z-[15] isolate top-fade in-data-keyboard:bg-app-bg">
        <div className={`h-13 flex items-center ${className}`}>{children}</div>
      </div>
    </header>
  );
}
