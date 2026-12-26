import { useId, useRef } from 'react';
import { motion, useInView, useReducedMotion } from 'framer-motion';
import type { ConsonantClass } from '../../lib/tone';
import type { ToneRule } from '../../lib/tone-rules';
import { flat, startY, stringPicture } from '../../lib/tone-strings';
import { TONE_LABEL, TONE_STYLE } from './tone-style';

const ROWS: { cls: ConsonantClass; label: string }[] = [
  { cls: 'high', label: 'High class' },
  { cls: 'mid', label: 'Mid class' },
  { cls: 'low', label: 'Low class' },
];

const PIECE = 'fill-app-surface stroke-edge';
const PUSH = { duration: 0.7, delay: 0.35, ease: 'easeOut' } as const;

/** The rule's strings, flat until the piece pushes in. Once answered, the class's own is lit in its tone's color. */
export function StringBox({ rule, answered, thaiFont, inCard }: { rule: ToneRule; answered: boolean; thaiFont: string; inCard?: boolean }) {
  const clip = useId();
  const still = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // On a small screen the box may be below the fold or, outside a card, behind the bar with Next: it waits, so that the push is seen.
  const seen = useInView(ref, { once: true, amount: 0.6, margin: inCard ? '0px' : '0px 0px -114px 0px' });
  const picture = stringPicture(rule);
  if (!picture) return null;
  const { shape, half, strings, move } = picture;
  const width = half ? 120 : 240;
  const bent = still || seen;
  const away = shape === 'bottom' ? 80 : -95;
  const tone = TONE_STYLE[rule.tone].text;

  return (
    <div ref={ref}>
      <svg
        viewBox="-76 0 320 150"
        className="w-full"
        role="img"
        aria-label={
          answered
            ? 'Three strings, one for each class, bent by the syllable.'
            : `Three strings, one for each class. The ${rule.cls}-class string ${move}.`
        }
      >
        <clipPath id={clip}>
          <rect x="-8" y="4" width={half ? 128 : 256} height="142" />
        </clipPath>
        {half && <rect x="120" y="4" width="120" height="142" rx="8" className="fill-none stroke-border" strokeDasharray="4 5" strokeWidth="1.5" />}
        <g clipPath={`url(#${clip})`}>
          <motion.g initial={still ? false : { y: away }} animate={{ y: bent ? 0 : away }} transition={PUSH}>
            {shape === 'live' && <path d="M82 4A38 38 0 0 0 158 4Z" className={PIECE} strokeWidth="1.5" />}
            {shape === 'bottom' && <path d="M80 146A40 40 0 0 1 160 146Z" className={PIECE} strokeWidth="1.5" />}
            {shape === 'top' && <circle cx="120" cy="60" r="29" className={PIECE} strokeWidth="1.5" />}
            {rule.mark ? (
              <text x="120" y={shape === 'top' ? 72 : 141} textAnchor="middle" className={`${thaiFont} fill-txt-primary text-[26px]`}>
                ◌{rule.mark}
              </text>
            ) : (
              <text
                x={half ? 101 : 120}
                y={shape === 'live' ? 23 : 136}
                textAnchor="middle"
                className={`fill-txt-primary font-semibold ${half ? 'text-[11px]' : 'text-[13px]'}`}
              >
                {rule.live ? 'LIVE' : 'DEAD'}
              </text>
            )}
          </motion.g>
          {ROWS.map(({ cls }) => {
            const lit = answered && cls === rule.cls;
            return (
              <motion.path
                key={cls}
                initial={still ? false : { d: flat(strings[cls]) }}
                animate={{ d: bent ? strings[cls] : flat(strings[cls]) }}
                transition={PUSH}
                strokeWidth={lit ? 5 : 2}
                strokeLinecap="round"
                stroke="currentColor"
                strokeOpacity={lit || !answered ? 1 : 0.45}
                className={`fill-none ${lit ? tone : 'text-edge'}`}
              />
            );
          })}
        </g>
        <rect x="0" y="4" width={width} height="142" rx={half ? 0 : 8} className="fill-none stroke-edge" strokeWidth="1.5" />
        {ROWS.map(({ cls, label }) => {
          const own = cls === rule.cls;
          const y = startY(strings[cls]);
          return (
            <g key={cls}>
              <circle cx="0" cy={y} r={own ? 5 : 3.5} className={own && answered ? tone : 'text-edge'} fill="currentColor" />
              <text x="-12" y={y + 4.5} textAnchor="end" className={`text-[13px] ${own ? 'fill-txt-primary font-semibold' : 'fill-txt-secondary'}`}>
                {label}
              </text>
            </g>
          );
        })}
      </svg>
      {answered && (
        <p className="mt-3 text-[15px] leading-5">
          The {rule.cls}-class string {move}: <span className={`font-semibold ${tone}`}>{TONE_LABEL[rule.tone].toLowerCase()}</span>.
        </p>
      )}
    </div>
  );
}
