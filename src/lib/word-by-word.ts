import { JOINED_WORDS } from '../data/joined-words';
import type { Word } from '../types/word';
import { withoutTones } from './tone';
import type { TappablePiece } from './word-lookup';

/** A line of "Word by word". */
export interface WordRow {
  thai: string;
  pronunciation?: string;
  repeated?: boolean;
  /** What it means in this sentence. */
  english: string;
  /** The card a tap opens. */
  word: Word;
  /** The words it's joined from, if any. */
  parts?: Word[];
}

/** What to show for the piece or pieces a fix names. */
interface Fix {
  pieces: string[];
  /** Only the nth place they stand in, from 1; every one if not given. */
  nth?: number;
  english: string;
}

/** Reads the fixes of a sentence: see sentence-meanings. */
export function parseFixes(fixes: string): Fix[] {
  return fixes
    .split(' | ')
    .filter(Boolean)
    .map((fix) => {
      const [, thai, nth, english] = /^([^=#]+)(?:#(\d+))?=(.+)$/.exec(fix)!;
      return { pieces: thai.normalize('NFC').split('+'), nth: nth ? Number(nth) : undefined, english };
    });
}

const standsAt = (pieces: TappablePiece[], start: number, thai: string[]) => thai.every((t, i) => pieces[start + i]?.thai === t);

/** Where each fix goes, by the piece it starts at. */
export function placeFixes(pieces: TappablePiece[], fixes: Fix[]): Map<number, Fix> {
  const placed = new Map<number, Fix>();
  for (const fix of fixes) {
    const starts = pieces.map((_, i) => i).filter((i) => standsAt(pieces, i, fix.pieces));
    for (const [n, start] of starts.entries()) if (!fix.nth || fix.nth === n + 1) placed.set(start, fix);
  }
  return placed;
}

const JOINS = Object.entries(JOINED_WORDS)
  .map(([thai, english]): Fix => ({ pieces: thai.normalize('NFC').split('+'), english }))
  // The longest first: ผู้ + เข้า + ประชุม before ผู้ + เข้า.
  .sort((a, b) => b.pieces.length - a.pieces.length);

/** One word made of several, whose card shows what it's made of. */
function joined(pieces: TappablePiece[], english: string): WordRow {
  const parts = pieces.map((p) => p.word ?? standIn(p, ''));
  const thai = pieces.map((p) => p.thai).join('');
  const sounds = pieces.map((p) => p.pronunciation ?? p.word?.pronunciation);
  const pronunciation = sounds.every(Boolean) ? sounds.join(' ') : undefined;
  return {
    thai,
    pronunciation,
    repeated: pieces.at(-1)!.repeated,
    english,
    parts,
    word: {
      id: `block:${thai}`,
      thai,
      romanization: withoutTones(pronunciation ?? ''),
      pronunciation,
      english,
      categoryId: '',
      breakdown: parts.map((w) => ({ thai: w.thai, romanization: w.romanization, english: w.english })),
    },
  };
}

function standIn({ thai, pronunciation }: TappablePiece, english: string): Word {
  return { id: `part:${thai}`, thai, romanization: withoutTones(pronunciation ?? ''), pronunciation, english, categoryId: '' };
}

/** A sentence's words in order, each with its meaning here. Words that mean something only together share a line. */
export function wordRows(pieces: TappablePiece[], fixes = ''): WordRow[] {
  const placed = placeFixes(pieces, parseFixes(fixes));
  const rows: WordRow[] = [];
  for (let i = 0; i < pieces.length; ) {
    const fix =
      placed.get(i) ??
      // Not over a word whose meaning is given for this sentence.
      JOINS.find((join) => standsAt(pieces, i, join.pieces) && !join.pieces.some((_, n) => placed.has(i + n)));
    const run = pieces.slice(i, i + (fix?.pieces.length ?? 1));
    i += run.length;
    if (run.length > 1) {
      rows.push(joined(run, fix!.english));
      continue;
    }
    const [piece] = run;
    const word = piece.word ?? (fix && standIn(piece, fix.english));
    if (!word) continue;
    const { thai, pronunciation, repeated } = piece;
    const english = fix?.english ?? word.english;
    rows.push({ thai, pronunciation, repeated, english, word: english === word.english ? word : { ...word, here: english } });
  }
  return rows;
}
