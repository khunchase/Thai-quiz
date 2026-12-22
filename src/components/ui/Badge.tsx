import type { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
}

export function Badge({ children, active, onClick }: BadgeProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-11 px-4 rounded-full text-sm font-semibold whitespace-nowrap transition-colors ${
        active ? 'bg-right text-on-right' : 'bg-app-surface text-txt-secondary'
      }`}
    >
      {children}
    </button>
  );
}
