import { useContext } from 'react';
import type { Word } from '../../types/word';
import { TonedRomanization } from './TonedRomanization';
import { TonesHidden } from './tones-hidden';

/** A word's romanization with a pitch line under each syllable; smaller when there are many syllables. */
export function Romanization({ word, className = '' }: { word: Word; className?: string }) {
  const hidden = useContext(TonesHidden);
  const many = (word.pronunciation ?? word.romanization).split(' ').length > 4;
  return (
    <div className={`max-w-full text-txt-secondary text-center wrap-anywhere ${className}`}>
      {word.pronunciation ? (
        <TonedRomanization text={word.thai} pronunciation={word.pronunciation} lines={!hidden} size={many ? 'sm' : 'lg'} />
      ) : (
        <span className="text-[22px] leading-7 font-medium">{word.romanization}</span>
      )}
    </div>
  );
}
