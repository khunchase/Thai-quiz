import type { ReactNode } from 'react';

// Line icons, drawn from Lucide's paths (https://lucide.dev, ISC License, © Lucide Icons and Contributors; some are
// from Feather, MIT License, © Cole Bemis). ToneIcon, LetterIcon, PlayIcon and BlankIcon, CountIcon are our own.

interface IconProps {
  /** Size and anything else, e.g. [stroke-width:2.3] for a heavier line. */
  className?: string;
}

function LineIcon({ className = 'w-6 h-6', children }: IconProps & { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function StopIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <rect x="5" y="5" width="14" height="14" rx="2.5" />
    </svg>
  );
}

export function PlayIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10.3-6.4a.8.8 0 0 0 0-1.4L9.2 4.9a.8.8 0 0 0-1.2.7z" />
    </svg>
  );
}

/** The letter ก, as an outline so it needs no font. */
export function LetterIcon({ className = 'w-6 h-6' }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d="M6.87 11.36 4.36 10.33Q4.47 8.93 5.08 7.76Q5.7 6.6 6.72 5.75Q7.75 4.91 9.16 4.46Q10.57 4 12.26 4Q13.97 4 15.32 4.44Q16.68 4.88 17.65 5.73Q18.62 6.57 19.13 7.75Q19.64 8.93 19.64 10.39V20H16.53V10.79Q16.53 8.71 15.34 7.48Q14.14 6.25 12 6.25Q10.26 6.25 8.98 7.04Q7.69 7.82 7.24 9.11L8.55 9.59Q9.32 9.9 9.65 10.32Q9.98 10.73 9.98 11.53V20H6.87Z" />
    </svg>
  );
}

export function BackIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m15 18-6-6 6-6" />
    </LineIcon>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m21 21-4.34-4.34" />
      <circle cx="11" cy="11" r="8" />
    </LineIcon>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" />
      <circle cx="12" cy="12" r="3" />
    </LineIcon>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m6 9 6 6 6-6" />
    </LineIcon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M13 21h8" />
      <path d="m15 5 4 4" />
      <path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" />
    </LineIcon>
  );
}

export function BookIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 5v16" />
      <path d="M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z" />
    </LineIcon>
  );
}

export function PageIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <rect x="4" y="3" width="16" height="18" rx="2.5" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </LineIcon>
  );
}

export function ChartIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 21v-6" />
      <path d="M12 21V3" />
      <path d="M19 21V9" />
    </LineIcon>
  );
}

export function FlameIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" />
    </LineIcon>
  );
}

export function CardsIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M7 2h10" />
      <path d="M5 6h14" />
      <rect width="18" height="12" x="3" y="10" rx="2" />
    </LineIcon>
  );
}

export function EarIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" />
      <path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" />
    </LineIcon>
  );
}

export function MessageIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" />
      <path d="M7 11h10" />
      <path d="M7 15h6" />
      <path d="M7 7h8" />
    </LineIcon>
  );
}

/** A line of text with a gap in it. */
export function BlankIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 6h18" />
      <path d="M3 12h2" />
      <rect x="8" y="9.5" width="8" height="5" rx="1.5" />
      <path d="M19 12h2" />
      <path d="M3 18h11" />
    </LineIcon>
  );
}

export function KeyboardIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M10 8h.01" />
      <path d="M12 12h.01" />
      <path d="M14 8h.01" />
      <path d="M16 12h.01" />
      <path d="M18 8h.01" />
      <path d="M6 8h.01" />
      <path d="M7 16h10" />
      <path d="M8 12h.01" />
      <rect width="20" height="16" x="2" y="4" rx="2" />
    </LineIcon>
  );
}

export function SwapIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M8 3 4 7l4 4" />
      <path d="M4 7h16" />
      <path d="m16 21 4-4-4-4" />
      <path d="M20 17H4" />
    </LineIcon>
  );
}

export function MicIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 19v3" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <rect x="9" y="2" width="6" height="13" rx="3" />
    </LineIcon>
  );
}

/** Three of something, and what they're counted by. */
export function CountIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <circle cx="6" cy="7" r="2.5" />
      <circle cx="18" cy="7" r="2.5" />
      <circle cx="12" cy="7" r="2.5" />
      <path d="M3 14v2a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-2" />
      <path d="M12 18v3" />
    </LineIcon>
  );
}

export function RulerIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z" />
      <path d="m14.5 12.5 2-2" />
      <path d="m11.5 9.5 2-2" />
      <path d="m8.5 6.5 2-2" />
      <path d="m17.5 15.5 2-2" />
    </LineIcon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M20 6 9 17l-5-5" />
    </LineIcon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </LineIcon>
  );
}

export function ArrowUpIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 19V5" />
      <path d="m6 11 6-6 6 6" />
    </LineIcon>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M5 12h14" />
      <path d="M12 5v14" />
    </LineIcon>
  );
}

export function BoltIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
    </LineIcon>
  );
}

export function LightbulbIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
      <path d="M9 18h6" />
      <path d="M10 22h4" />
    </LineIcon>
  );
}

export function TrashIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M10 11v6" />
      <path d="M14 11v6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
      <path d="M3 6h18" />
      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </LineIcon>
  );
}

/** The space bar's mark. */
export function SpaceIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 10v5h18v-5" />
    </LineIcon>
  );
}

export function BookmarkIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z" />
    </LineIcon>
  );
}

export function TurtleIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="m12 10 2 4v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3a8 8 0 1 0-16 0v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1v-3l2-4z" />
      <path d="M4.82 7.9 8 10" />
      <path d="M15.18 7.9 12 10" />
      <path d="M16.93 10H20a2 2 0 0 1 0 4H2" />
    </LineIcon>
  );
}

export function ToneIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M3 9c3-5 5-4 6 1s3 8 6 7 4-6 6-11" />
    </LineIcon>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M21 12a9 9 0 1 1-2.64-6.36" />
      <path d="M21 3v6h-6" />
    </LineIcon>
  );
}

export function DownloadIcon(props: IconProps) {
  return (
    <LineIcon {...props}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M5 21h14" />
    </LineIcon>
  );
}
