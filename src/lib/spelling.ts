/**
 * Compares typed Thai with the right spelling, letter by letter, and says what differs. A letter's sound is only
 * given where the word's pronunciation confirms it; everywhere else the letter is just named.
 */
import type { Word } from '../types/word';
import { normalizeThai } from './answer';
import { consonantClass, explainTones, ONSET_LETTERS, TONE_MARK_NAMES, withoutTones, type SyllableTone } from './tone';

/** One place in the word: what was typed there and what belongs there. One of them is missing when a letter was left out or added. */
export interface LetterPair {
  typed?: string;
  correct?: string;
  ok: boolean;
}

export interface SpellingComparison {
  letters: LetterPair[];
  /** One line per difference. */
  notes: string[];
}

const swap = (bySound: Record<string, string>) =>
  Object.fromEntries(Object.entries(bySound).flatMap(([sound, letters]) => [...letters].map((l) => [l, sound])));

/** Each consonant's sound at the start of a syllable, and at the end of one. */
const START_SOUND: Record<string, string> = swap(ONSET_LETTERS);
const END_SOUND: Record<string, string> = swap({
  k: 'กขคฆ',
  p: 'บปพฟภ',
  t: 'จชซฎฏฐฑฒดตถทธศษส',
  n: 'นณญรลฬ',
  m: 'ม',
  ŋ: 'ง',
  y: 'ย',
  w: 'ว',
});
/** What a vowel sign says when it's the syllable's only one. */
const VOWEL_SOUND: Record<string, string> = {
  'ะ': 'a', 'ั': 'a', 'า': 'aa', 'ำ': 'am', 'ิ': 'i', 'ี': 'ii', 'ึ': 'ɯ', 'ื': 'ɯɯ', 'ุ': 'u', 'ู': 'uu',
  'เ': 'ee', 'แ': 'ɛɛ', 'โ': 'oo', 'ใ': 'ai', 'ไ': 'ai',
};
/** Vowels written in the same place, so one typed for another reads as its own sound. */
const VOWEL_PLACES = ['ิีึืุู', 'เแโ', 'ใไ', 'าะ'];
const MARK_NAMES: Record<string, string> = { ...TONE_MARK_NAMES, '็': 'mai tai khu', '์': 'silent mark', 'ๆ': 'repeat sign' };

const isConsonant = (ch = '') => /[ก-ฮ]/.test(ch);
const isVowelLetter = (ch = '') => /[ะ-ฺเ-ๅ็อวย]/.test(ch);
const kind = (ch: string) => (isConsonant(ch) ? 'consonant' : ch in TONE_MARK_NAMES || ch === '์' ? 'mark' : 'vowel');

/** The vowel a syllable is said with, without a closing i or u that's a consonant in Thai (ย or ว). */
function splitVowel(s: SyllableTone): { vowel: string; glide: string } {
  const run = withoutTones(s.pronunciation).match(/[aeiouɔɛɯə]+/)?.[0] ?? '';
  const [, vowel, glide] = run.match(/^(aa|i?ia)([iu])$/) ?? [];
  return vowel ? { vowel, glide } : { vowel: run, glide: '' };
}

/** A syllable's vowel in words, e.g. "uu (long)", or nothing where it isn't said the way it's written (ก็, or the แ of แสดง). */
export function vowelNote(s: SyllableTone): string | undefined {
  const { vowel } = splitVowel(s);
  const long = /^(.)\1$/.test(vowel);
  const asWritten = /^[เแ]/.test(s.thai) ? !/^aa?$/.test(vowel) : !/^[eɛə]/.test(vowel);
  const lengthAsWritten = long ? !s.thai.includes('็') : vowel !== 'ɔ' || /[ะ็]/.test(s.thai);
  if (!asWritten || !lengthAsWritten) return undefined;
  const unwritten = /^[ก-ฮ่-๋์]+$/.test(s.thai) && (s.hiddenA || vowel === 'o');
  const length = long ? 'long' : vowel.length === 1 ? 'short' : '';
  const about = [length, unwritten ? 'not written' : ''].filter(Boolean).join(', ');
  return about ? `${vowel} (${about})` : vowel;
}

/** What a letter does where it stands in the right spelling. */
interface Role {
  sound: string;
  place: 'start' | 'cluster' | 'end' | 'vowel' | 'silent';
  /** Its class sets the tone. */
  setsClass?: boolean;
  /** Index of its syllable, and where that starts and ends. */
  from: number;
  to: number;
}

/** The role of each letter that's sure to have it; the rest stay empty. */
function letterRoles(correct: string, pronunciation: string | undefined): (Role | undefined)[] {
  const roles: (Role | undefined)[] = [];
  const syllables = explainTones(correct, pronunciation);
  if (!syllables || syllables.map((s) => s.thai).join('') !== correct) return roles;
  let from = 0;
  // A letter can end one syllable and start the next (ล in ผลไม้): it has two sounds, so neither is given.
  let shared = false;
  for (const s of syllables) {
    const to = from + s.thai.length;
    const at = (i: number, sound: string | undefined, place: Role['place'], setsClass?: boolean) => {
      if (sound) roles[i] = { sound, place, setsClass, from, to };
    };
    let i = /[เแโใไ]/.test(s.thai[0]) ? from + 1 : from;
    if (s.leader) at(i++, 'silent', 'silent');
    if (correct[i] === s.initial) {
      if (!shared) at(i, s.silentR && s.initial === 'ท' ? 's' : START_SOUND[s.initial], 'start', !s.leader && !s.ledBy);
      if (s.clusterWith) at(++i, START_SOUND[s.clusterWith], 'cluster');
      const { vowel, glide } = splitVowel(s);
      const end = s.final || { i: 'y', u: 'w' }[glide];
      shared = !!end && !s.thai.includes('ำ');
      for (let k = from; k < to; k++) {
        const ch = correct[k];
        if (k > i && isConsonant(ch)) {
          if (/^[ก-ฮ][ิุ]?์/.test(correct.slice(k, to))) at(k, 'silent', 'silent');
          else if (ch === 'ร' && s.thai.includes('รร')) {
            // รร is one vowel, with an n of its own when nothing else ends the syllable.
            if (end === 'n') shared = false;
          } else if (shared && END_SOUND[ch] === end) {
            at(k, s.final || glide, 'end');
            shared = false;
          }
        } else if (ch === 'ำ') {
          if (vowel === 'a' && end === 'm') at(k, 'am', 'vowel');
        } else if (VOWEL_SOUND[ch] === vowel && !(ch === 'า' && s.thai[0] === 'เ')) {
          // The า of เ-า is only part of that vowel, however it's said.
          at(k, vowel, 'vowel');
        }
      }
    } else shared = false;
    from = to;
  }
  return roles;
}

/** A typed letter set against a right one, by index. */
type Edit = { typed?: number; correct?: number; swapped?: 'first' | 'second' };

/** The fewest changes that turn one spelling into the other; two neighbours in the wrong order are one change. */
function align(typed: string, correct: string): Edit[] {
  // Between equally short ways, the one that keeps the most letters wins (จัย for ใจ has its จ right), then one that sets
  // letters against others that can sound the same, or at least a vowel against a vowel.
  const soundsLike = (t: string, c: string) => [START_SOUND, END_SOUND].some((sounds) => sounds[t] && sounds[t] === sounds[c]);
  const replace = (t: string, c: string) => (t === c ? 0 : soundsLike(t, c) ? 1010 : kind(t) === kind(c) ? 1011 : 1012);
  const swapped = (i: number, j: number) =>
    i > 1 && j > 1 && typed[i - 1] !== typed[i - 2] && typed[i - 1] === correct[j - 2] && typed[i - 2] === correct[j - 1];
  const cost: number[][] = [];
  for (let i = 0; i <= typed.length; i++) {
    cost.push([]);
    for (let j = 0; j <= correct.length; j++) {
      const ways = [i || j ? Infinity : 0];
      if (i) ways.push(cost[i - 1][j] + 1000);
      if (j) ways.push(cost[i][j - 1] + 1000);
      if (i && j) ways.push(cost[i - 1][j - 1] + replace(typed[i - 1], correct[j - 1]));
      if (swapped(i, j)) ways.push(cost[i - 2][j - 2] + 1000);
      cost[i].push(Math.min(...ways));
    }
  }
  const edits: Edit[] = [];
  let i = typed.length;
  let j = correct.length;
  while (i || j) {
    if (i && j && cost[i][j] === cost[i - 1][j - 1] + replace(typed[i - 1], correct[j - 1])) edits.push({ typed: --i, correct: --j });
    else if (swapped(i, j) && cost[i][j] === cost[i - 2][j - 2] + 1000)
      edits.push({ typed: --i, correct: --j, swapped: 'second' }, { typed: --i, correct: --j, swapped: 'first' });
    else if (j && cost[i][j] === cost[i][j - 1] + 1000) edits.push({ correct: --j });
    else edits.push({ typed: --i });
  }
  return edits.reverse();
}

/** A letter that can be read on its own: marks sit on a dotted circle. */
export function showLetter(ch: string): string {
  return /[ัิ-ฺ็-๎]/.test(ch) ? `◌${ch}` : ch;
}

function nameLetter(ch: string, role?: Pick<Role, 'sound' | 'place'>): string {
  const about = MARK_NAMES[ch] ?? (role && role.sound + (role.place === 'end' && START_SOUND[ch] !== role.sound ? ' here' : ''));
  return about ? `${showLetter(ch)} (${about})` : showLetter(ch);
}

/**
 * Sets typed Thai against the word's spelling, or null when that wouldn't help: nothing typed, not Thai, or too little
 * in common.
 */
export function compareSpelling(typedRaw: string, word: Pick<Word, 'thai' | 'pronunciation'>): SpellingComparison | null {
  const typed = normalizeThai(typedRaw);
  const correct = normalizeThai(word.thai);
  if (![typed, correct].every((t) => /^[ก-๛]+$/.test(t))) return null;

  const edits = align(typed, correct);
  const isOk = (e: Edit) => e.typed !== undefined && e.correct !== undefined && typed[e.typed] === correct[e.correct];
  const shared = edits.filter((e) => isOk(e) || e.swapped).length;
  if (!shared || shared * 2 < Math.max(typed.length, correct.length) - 1) return null;

  const roles = letterRoles(correct, word.pronunciation);

  /** The sound of a letter typed in another's place, when it's sure to be read that way there. */
  function typedSound(n: number, role: Role): string | undefined {
    const t = typed[edits[n].typed!];
    const c = correct[edits[n].correct!];
    const after = typed[edits[n].typed! + 1] ?? '';
    if (after === '์') return undefined;
    if (role.place === 'start' || role.place === 'cluster') {
      // ห goes silent before some letters, and ทร can be an s.
      if ((t === 'ห' && /[งญณนมยรลวฬ]/.test(after)) || (t === 'ท' && after === 'ร')) return undefined;
      return START_SOUND[t];
    }
    if (role.place === 'end') {
      // ย and ว can join the vowel, and unless the next letter typed is as it should be, this one may start a syllable instead.
      const next = edits.slice(n + 1).find((e) => e.typed !== undefined);
      const ends = !next || (isOk(next) && (next === edits[n + 1] || next.correct! >= role.to));
      return ends && !'ยว'.includes(t) ? END_SOUND[t] : undefined;
    }
    const syllable = edits.slice(
      edits.findIndex((e) => e.correct === role.from),
      edits.findLastIndex((e) => e.correct === role.to - 1) + 2
    );
    const vowelChanged = syllable.some((e) => e !== edits[n] && !isOk(e) && (isVowelLetter(typed[e.typed!]) || isVowelLetter(correct[e.correct!])));
    const closed = roles.slice(role.from, role.to).some((r) => r?.place === 'end');
    if (vowelChanged || (t === 'ะ' && closed) || (t === 'เ' && correct.slice(role.from, role.to).includes('ย'))) return undefined;
    return VOWEL_PLACES.some((p) => p.includes(t) && p.includes(c)) ? VOWEL_SOUND[t] : undefined;
  }

  const notes = edits.flatMap((e, n): string[] => {
    if (isOk(e)) return [];
    // Told once for the pair.
    if (e.swapped === 'second') return [];
    if (e.swapped) return [`Wrong order: ${nameLetter(correct[e.correct!])} goes before ${nameLetter(correct[e.correct! + 1])}`];
    if (e.typed === undefined) return [`Missing ${nameLetter(correct[e.correct!], roles[e.correct!])}`];
    const t = typed[e.typed];
    if (e.correct === undefined) {
      // These sound the same wherever they stand.
      const sound = 'กงนณม'.includes(t) && typed[e.typed + 1] !== '์' ? START_SOUND[t] : undefined;
      return [`Extra ${nameLetter(t, sound ? { sound, place: 'start' } : undefined)}`];
    }
    const c = correct[e.correct];
    const role = roles[e.correct];
    const sound = role && role.place !== 'silent' ? typedSound(n, role) : undefined;
    if (role && sound === role.sound) {
      const otherClass = role.setsClass && consonantClass(t) !== consonantClass(c);
      return [`${showLetter(c)}, not ${showLetter(t)}: same sound${role.place === 'end' ? ' here' : ''} (${sound}), different letter${otherClass ? ' and class' : ''}`];
    }
    // Without a sure role, two letters still sound the same if they do both at the start and at the end.
    if (!role && isConsonant(c) && START_SOUND[c] && START_SOUND[c] === START_SOUND[t] && END_SOUND[c] === END_SOUND[t])
      return [`${c}, not ${t}: same sound, different letter`];
    return [`${nameLetter(c, role)}, not ${nameLetter(t, sound ? { sound, place: role!.place } : undefined)}`];
  });

  return {
    letters: edits.map((e) => ({
      typed: e.typed === undefined ? undefined : typed[e.typed],
      correct: e.correct === undefined ? undefined : correct[e.correct],
      ok: isOk(e),
    })),
    notes,
  };
}

/** Says what the typed word means when it's a word too, e.g. "ขาว means white." */
export function meaningNote(thai: string, english: string, sameAsAsked: boolean): string {
  const uses = english.match(/^classifier: (.*)$/)?.[1];
  // A word like ครับ has no meaning to give, only a job.
  const job = uses ? `classifier for ${uses}` : /(particle|polite word|softening word)( \(|$)/.test(english) && english;
  const says = job ? `is a ${job}` : `${sameAsAsked ? 'also ' : ''}means ${english}`;
  return `${thai} ${says}${/[.?!]$/.test(english) ? '' : '.'}`;
}
