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

/** The main button at the bottom of a question. Gold only once there's something to press. */
export function NextButton({ wide = false, className = '', ...props }: ButtonProps & { wide?: boolean }) {
  return (
    <AccentButton
      type="button"
      className={`disabled:opacity-100! disabled:bg-app-surface disabled:border-transparent disabled:text-txt-secondary ${
        wide ? 'flex-1' : 'w-[clamp(108px,30vw,132px)]! shrink-0'
      } ${className}`}
      {...props}
    />
  );
}

/*
 * The quieter buttons. `className` is for layout only: a color or text size there loses to the ones here, so those are
 * props.
 */
interface QuietButtonProps extends ButtonProps {
  size?: 'medium' | 'small';
}

export function SecondaryButton({ children, size = 'medium', className = '', ...props }: QuietButtonProps) {
  return (
    <button
      className={`min-h-11 rounded-lg bg-app-surface text-txt-primary font-semibold ${
        size === 'small' ? 'px-3 text-[15px]' : 'px-4 text-base'
      } ${PRESS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function GhostButton({
  children,
  size = 'medium',
  outline = false,
  className = '',
  ...props
}: QuietButtonProps & { outline?: boolean }) {
  return (
    <button
      className={`min-h-11 min-w-11 px-3 rounded-lg font-medium ${size === 'small' ? 'text-[15px]' : 'text-base'} ${
        outline ? 'border border-edge text-txt-primary' : 'text-txt-secondary'
      } ${PRESS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** A small rounded button for the ways out under a question, e.g. "I don't know". */
export function ChipButton({ children, className = '', ...props }: ButtonProps) {
  return (
    <button
      type="button"
      className={`h-11 px-3 max-[374px]:px-2.5 max-[374px]:text-sm rounded-full border border-border bg-app-card text-txt-primary text-[15px] font-medium whitespace-nowrap ${PRESS} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
