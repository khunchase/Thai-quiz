import { useContext, useMemo, useState, type ReactNode } from 'react';
import type { Word } from '../../types/word';
import { explainTones, TONE_MARK_NAMES, type SyllableTone, type Tone } from '../../lib/tone';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { ToneContour } from './ToneContour';
import { TONE_STYLE } from './tone-style';
import { TonesHidden } from './tones-hidden';
import { SectionRow, WordSection } from './WordSection';

/** A tone's name with its pitch line, which can be left out. */
export function ToneChip({ tone, line = true }: { tone: Tone; line?: boolean }) {
  return (
    <span data-tone-mark className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-sm font-medium ${TONE_STYLE[tone].chip}`}>
      {line && <ToneContour tone={tone} className="w-7 h-3" />}
      {tone}
    </span>
  );
}

/** "ข is high class" — or what overrides the letter's own class. */
function ClassReason({ s, thaiFont, short = false }: { s: SyllableTone; thaiFont: string; short?: boolean }) {
  const t = (text: string) => <span className={`${thaiFont} text-txt-primary font-semibold`}>{text}</span>;
  if (s.leader === 'ห')
    return <>silent {t('ห')} makes {t(s.initial)} high class</>;
  if (s.leader === 'อ')
    return <>silent {t('อ')} makes {t(s.initial)} mid class</>;
  if (s.ledBy)
    return (
      <>
        {t(s.ledBy)} in front leads {t(s.initial)}: {s.cls} class
      </>
    );
  if (s.clusterWith)
    return (
      <>
        {t(s.initial + s.clusterWith)}: first letter {t(s.initial)} is {s.cls} class
      </>
    );
  if (s.silentR && s.initial === 'ท')
    return (
      <>
        {t('ทร')} is said s, and {t('ท')} is {s.cls} class
      </>
    );
  return (
    <>
      {t(s.initial)} {short ? '' : 'is '}
      {s.cls} class
      {s.silentR && <>, {t('ร')} is silent</>}
    </>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <span className="flex gap-1.5">
      <span className="shrink-0 w-3.5">{n}.</span>
      <span>{children}</span>
    </span>
  );
}

/** Step ③ of the chart: what the syllable ends with, and so whether it's live or dead. */
function EndingReason({ s, thaiFont }: { s: SyllableTone; thaiFont: string }) {
  const t = (text: string) => <span className={`${thaiFont} text-txt-primary`}>{text}</span>;
  const live = <span className="text-txt-primary">live</span>;
  const dead = <span className="text-txt-primary">dead</span>;
  if (s.final) {
    if (s.live)
      return s.thai.includes('ำ') ? (
        <>{t('ำ')} is short but counts as {live}</>
      ) : (
        <>ends in -{s.final}: a {live} ending</>
      );
    return (
      <>
        ends in -{s.final}: a {dead} ending
        {s.cls === 'low' && <>, {s.longVowel ? 'long' : 'short'} vowel</>}
      </>
    );
  }
  if (s.live && !s.longVowel) return <>no ending; {t('ไ ใ เา')} are short but count as {live}</>;
  return s.live ? <>no ending, long vowel: {live}</> : <>no ending, short vowel: {dead}</>;
}

/** Why a syllable has its tone. */
function ToneReason({ s, thaiFont }: { s: SyllableTone; thaiFont: string }) {
  if (!s.regular)
    return (
      <span className="block text-txt-secondary text-sm leading-relaxed">
        <span className="text-txt-primary font-semibold">Exception.</span> The spelling rules give {s.ruleTone}, but
        it's said {s.tone}. Loanwords and a few everyday words (like ก็) do this.
      </span>
    );
  if (s.mark)
    // A tone mark settles it: the class and the mark are all there is to say.
    return (
      <span className="block text-txt-secondary text-sm leading-relaxed">
        <ClassReason s={s} thaiFont={thaiFont} short /> + <span className={`${thaiFont} text-txt-primary text-base`}>◌{s.mark}</span>{' '}
        {TONE_MARK_NAMES[s.mark]} →{' '}
        <span className={`font-semibold ${TONE_STYLE[s.tone].text}`}>{s.tone}</span>
        {s.cls === 'low' && (s.mark === '่' || s.mark === '้') && (
          <span className="block">
            Low class shifts the mark up one: <span className={`${thaiFont} text-base`}>◌่</span> → falling,{' '}
            <span className={`${thaiFont} text-base`}>◌้</span> → high.
          </span>
        )}
      </span>
    );
  return (
    <span className="flex flex-col gap-0.5 text-txt-secondary text-sm leading-relaxed">
      <Step n={1}>
        <ClassReason s={s} thaiFont={thaiFont} />
      </Step>
      <Step n={2}>no tone mark</Step>
      <Step n={3}>
        <EndingReason s={s} thaiFont={thaiFont} />
      </Step>
      <span className="pl-5">
        → <span className={`font-semibold ${TONE_STYLE[s.tone].text}`}>{s.tone} tone</span>
      </span>
    </span>
  );
}

/** One syllable's tone and the reason for it, with its vowel too when that's given. */
export function SyllableRow({ s, thaiFont, vowel }: { s: SyllableTone; thaiFont: string; vowel?: string }) {
  return (
    <span className="flex items-start gap-3 py-3 border-t border-border first:border-t-0">
      <span className={`${thaiFont} shrink-0 min-w-12 text-[27px] font-medium leading-10 ${TONE_STYLE[s.tone].text}`}>
        {s.thai}
      </span>
      <span className="flex-1 min-w-0 flex flex-col gap-1.5 text-left">
        <span className="flex items-center gap-2 flex-wrap">
          <span className="text-txt-primary font-medium">{s.pronunciation}</span>
          <ToneChip tone={s.tone} />
        </span>
        {vowel && <span className="text-txt-secondary text-sm leading-relaxed">Vowel: {vowel}</span>}
        <ToneReason s={s} thaiFont={thaiFont} />
      </span>
    </span>
  );
}

/**
 * "Tones": each syllable with its tone. Tapping one shows why it has that tone (consonant class + live/dead + tone
 * mark). Renders nothing when the word can't be explained, or while its tones are the question.
 */
export function ToneExplanation({ word }: { word: Word }) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const hidden = useContext(TonesHidden);
  const [open, setOpen] = useState<number[]>([]);
  const syllables = useMemo(() => explainTones(word.thai, word.pronunciation), [word.thai, word.pronunciation]);
  if (!syllables || hidden) return null;
  const thaiFont = singleThaiFontClass(fontStyle);

  return (
    <WordSection title="Tones">
      {syllables.map((s, i) => (
        <SectionRow
          key={i}
          thai={s.thai}
          colored={<span className={TONE_STYLE[s.tone].text}>{s.thai}</span>}
          sound={
            <>
              <span className={TONE_STYLE[s.tone].text}>{s.pronunciation}</span>
              <ToneChip tone={s.tone} />
            </>
          }
          expanded={open.includes(i)}
          onClick={() => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))}
        >
          {open.includes(i) && (
            <span className="block px-3 pb-3">
              <ToneReason s={s} thaiFont={thaiFont} />
            </span>
          )}
        </SectionRow>
      ))}
      {open.length > 0 && (
        <li className="px-3 py-3 text-txt-secondary text-sm leading-relaxed">
          Live: long vowel, or ends in <span className="whitespace-nowrap">-m -n -ŋ -y -w</span>. Dead: short vowel, or
          ends in <span className="whitespace-nowrap">-p -t -k</span>. With a tone mark, live/dead doesn't matter:{' '}
          <span className={`${thaiFont} text-base`}>◌่</span> gives low (falling on low class),{' '}
          <span className={`${thaiFont} text-base`}>◌้</span> gives falling (high on low class).
        </li>
      )}
    </WordSection>
  );
}
