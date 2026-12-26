import { Fragment, useState } from 'react';
import type { Reading } from '../../types/reading';
import type { Word } from '../../types/word';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { SecondaryButton } from '../ui/Button';
import { AudioButton } from './AudioButton';
import { TappableSentence } from './ThaiWord';
import { WordPopup } from './WordBreakdown';

/** A story whose words open their cards, with its English a tap away. */
export function StoryText({ reading }: { reading: Reading }) {
  const thaiFont = singleThaiFontClass(useSettingsStore((s) => s.settings.thaiFontStyle));
  const [english, setEnglish] = useState(false);
  const [peek, setPeek] = useState<Word | null>(null);

  return (
    <>
      <h2 className={`${thaiFont} text-[28px] font-semibold leading-normal`}>
        <TappableSentence text={reading.title.thai} english={reading.title.english} onOpen={setPeek} />
      </h2>
      {english && <p className="text-[15px] leading-6 text-txt-secondary">{reading.title.english}</p>}
      <SecondaryButton size="small" className="mt-2" onClick={() => setEnglish(!english)}>
        {english ? 'Hide English' : 'Show English'}
      </SecondaryButton>
      {reading.paragraphs.map((sentences, i) => (
        <div key={i} className="mt-5 flex items-start gap-2">
          <div className="flex-1 min-w-0">
            <p lang="th" className={`${thaiFont} text-[22px] leading-[1.8]`}>
              {sentences.map((s, j) => (
                <Fragment key={j}>
                  {j > 0 && <span className="[word-spacing:0.4em]"> </span>}
                  <TappableSentence text={s.thai} english={s.english} onOpen={setPeek} />
                </Fragment>
              ))}
            </p>
            {english && <p className="mt-1 text-[15px] leading-6 text-txt-secondary">{sentences.map((s) => s.english).join(' ')}</p>}
          </div>
          <AudioButton text={sentences.map((s) => s.thai).join(' ')} variant="bare" stoppable className="-mr-3 text-txt-secondary!" />
        </div>
      ))}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </>
  );
}
