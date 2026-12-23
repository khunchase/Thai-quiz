import type { ClozeSentence, Word } from '../types/word';
import type { MultipleChoiceOption } from '../types/quiz';
import { CONNECTOR_INFO } from '../data/conjunctions';
import { examplesOf } from '../data/example-sentences';
import { answerAlternatives, normalizeAnswer } from './answer';
import { partOfSpeech } from './part-of-speech';
import { shuffle } from './shuffle';

// Fill-in and typed questions: which words can be asked, and with what.

/** Words whose first example has the word only as part of a longer one (ใจ in ใจดี), where blanking it makes no sense. */
const NO_CONTEXT_IDS = new Set([
  'body-chest',
  'fam-kid',
  'transport-to-ride',
  'maimuan-fai',
  'maimuan-jai',
  'maimuan-bai',
  'maimuan-yai-fiber',
  'maimuan-lai',
]);

const STOP_WORDS = new Set(
  'a an the to of in on at for be is it or and with by up out very some something someone one not formal polite informal'.split(' ')
);

/** Words that say (nearly) the same in the deck's meanings, one set per line: "summer" and "hot season" are one answer. */
const SAME_SENSE = new Map(
  [
    'summer hot',
    'winter cool',
    'pain hurt ache achy sore',
    'broken break shatter damaged wrecked',
    'spoiled gone',
    'highway expressway',
    'always time',
    'now nowadays present lately immediately these',
    'soon moment',
    'often usually tend',
    'normal ordinary',
    'eat consume',
    'bargain haggle negotiate',
    'withdraw atm',
    'receipt slip',
    'property estate',
    'official staff employee servant',
    'beach seaside',
    'sun sunny sunshine',
    'bathroom toilet',
    'slowly gradually',
    'really actually',
    'must dont',
    'sleep asleep',
    'speak talk',
    'stop quit resign',
    'save economize',
    'actor star',
    'worries problem',
    'worried worry anxious',
    'kind helpful',
    'relaxed relieved comfortable reassured ease',
    'honest sincere',
    'believe trust',
    'same alike similar',
    'difficult hard tough',
    'how hows',
    'depend depends',
    'telephone phone smartphone',
    'neighbor neighbours',
  ].flatMap((line) => line.split(' ').map((token, _, set) => [token, set[0]] as const))
);

/** The words of an English meaning that carry it, e.g. "to eat (formal)" → eat. */
function meaningTokens(english: string): string[] {
  const all = normalizeAnswer(english.replace(/[/(),-]/g, ' ')).split(' ').filter(Boolean);
  const content = all.filter((t) => !STOP_WORDS.has(t));
  return (content.length ? content : all).map((t) => SAME_SENSE.get(t) ?? t);
}

/** Whether two words could pass for each other, so they're never offered against each other. */
export function tooClose(a: Word, b: Word): boolean {
  if (a.thai.includes(b.thai) || b.thai.includes(a.thai)) return true;
  const tokens = new Set(meaningTokens(a.english));
  return meaningTokens(b.english).some((t) => tokens.has(t));
}

/** The word's example sentences with the word blanked out, leaving out any it can't be cleanly cut from. */
export function contextSentences(word: Word): ClozeSentence[] {
  return examplesOf(word).flatMap(({ thai, english }, i) => {
    if (thai === word.thai || (i === 0 && NO_CONTEXT_IDS.has(word.id))) return [];
    const pieces = thai.split(word.thai);
    return pieces.length === 2 ? [{ thai: pieces.join('___'), english }] : [];
  });
}

/** Four Thai choices for a context blank, the same part of speech as the answer where possible. */
export function buildContextOptions(word: Word, words: Word[]): MultipleChoiceOption[] {
  const pos = partOfSpeech(word.thai, word.english);
  const samePos: Word[] = [];
  const others: Word[] = [];
  for (const w of shuffle(words)) {
    if (w.id === word.id || CONNECTOR_INFO[w.id]) continue;
    (pos && partOfSpeech(w.thai, w.english) === pos ? samePos : others).push(w);
  }
  const picked = [word];
  for (const w of [...samePos, ...others]) {
    if (picked.length >= 4) break;
    if (!picked.some((p) => tooClose(p, w))) picked.push(w);
  }
  return shuffle(picked.map((w) => ({ text: w.thai, word: w })));
}

/** Ids of words that can be typed in Thai fairly: one Thai word, with a short meaning no other word in the deck shares. */
export function typeableIds(words: Word[]): Set<string> {
  const meanings = (w: Word) => [...new Set(answerAlternatives(w.english).map((a) => normalizeAnswer(a).replace(/^to /, '')))];
  const meaningCount = new Map<string, number>();
  const thaiCount = new Map<string, number>();
  for (const w of words) {
    for (const m of meanings(w)) meaningCount.set(m, (meaningCount.get(m) ?? 0) + 1);
    thaiCount.set(w.thai, (thaiCount.get(w.thai) ?? 0) + 1);
  }
  return new Set(
    words
      .filter(
        (w) =>
          !CONNECTOR_INFO[w.id] &&
          /^[\u0E01-\u0E4E]+$/.test(w.thai) &&
          thaiCount.get(w.thai) === 1 &&
          meanings(w).every((m) => meaningCount.get(m) === 1) &&
          answerAlternatives(w.english).some((a) => normalizeAnswer(a).split(' ').length <= 2)
      )
      .map((w) => w.id)
  );
}
