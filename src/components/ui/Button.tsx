import type { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
}

const PRESS =
  'active:scale-[0.98] transition-transform duration-150 disabled:opacity-40 disabled:pointer-events-none';

const ACCENT_SIZES = {
  large: 'h-14 text-lg',
  medium: 'h-12 text-base',
  small: 'h-11 text-base',
};

/** The screen's one main action. Full width unless told otherwise. */
export function AccentButton({
  children,
  size = 'large',
  className = '',
  ...props
}: ButtonProps & { size?: keyof typeof ACCENT_SIZES }) {
  return (
    <button
      className={`w-full ${ACCENT_SIZES[size]} rounded-lg border border-accent-edge bg-accent text-on-accent font-semibold ${PRESS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function SecondaryButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`min-h-11 px-4 rounded-lg bg-app-surface text-txt-primary text-base font-semibold ${PRESS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function GhostButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      className={`min-h-11 min-w-11 px-3 rounded-lg text-txt-secondary text-base font-medium ${PRESS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
