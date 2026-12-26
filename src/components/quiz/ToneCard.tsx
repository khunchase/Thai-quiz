import { createPortal } from 'react-dom';
import type { SyllableTone } from '../../lib/tone';
import { ruleFor } from '../../lib/tone-rules';
import { useCardFocus } from '../../lib/use-card-focus';
import { CloseIcon } from '../ui/icons';
import { StringBox } from './StringBox';
import { SyllableRow } from './ToneExplanation';

/** Why a syllable has its tone, with its string picture, in a card over everything. */
export function ToneCard({ syllable, thaiFont, onClose }: { syllable: SyllableTone; thaiFont: string; onClose: () => void }) {
  const cardRef = useCardFocus(syllable.thai, onClose);
  const rule = syllable.regular ? ruleFor(syllable) : undefined;
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 px-4 pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]"
      onClick={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <div
        ref={cardRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={`Why ${syllable.thai} has a ${syllable.tone} tone`}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-sm max-h-full overflow-y-auto rounded-3xl border border-border bg-app-card px-5 pt-3 pb-5 outline-none!"
      >
        <SyllableRow s={syllable} thaiFont={thaiFont} />
        {rule && <StringBox rule={rule} answered thaiFont={thaiFont} inCard />}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-2 right-2 w-11 h-11 flex items-center justify-center rounded-full text-txt-secondary active:scale-90 transition-transform"
        >
          <CloseIcon />
        </button>
      </div>
    </div>,
    document.body
  );
}
