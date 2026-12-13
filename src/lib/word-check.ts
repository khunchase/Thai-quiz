/**
 * Checks which word was said, using the browser's own speech recognition
 * (Thai), alongside the pitch tracking. Best effort: where the browser has no
 * recognition, or it fails, the result is simply null.
 */

interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionEvent {
  results: ArrayLike<ArrayLike<RecognitionAlternative> & { isFinal: boolean }>;
}
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: RecognitionEvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function recognitionCtor(): RecognitionCtor | null {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function wordCheckSupported(): boolean {
  return typeof window !== 'undefined' && recognitionCtor() !== null;
}

/** What was heard: the recognizer's guesses, best first. Empty when it heard nothing it could name. */
export type Heard = string[];

export interface WordCheck {
  /** Stop listening and get what was heard (null when recognition wasn't available or failed). */
  finish(): Promise<Heard | null>;
  /** Wait until the word has been said (recognition stops by itself after speech), then get what was heard. */
  result(): Promise<Heard | null>;
  cancel(): void;
}

/** How long to wait for the last result after stopping. */
const FINISH_WAIT_MS = 2500;
/** Longest to listen for the word before stopping. */
const LISTEN_MS = 6000;

export function startWordCheck(): WordCheck | null {
  const Ctor = recognitionCtor();
  if (!Ctor) return null;
  let rec: Recognition;
  try {
    rec = new Ctor();
  } catch {
    return null;
  }
  rec.lang = 'th-TH';
  rec.continuous = false;
  rec.interimResults = false;
  rec.maxAlternatives = 5;

  const heard: string[] = [];
  let failed = false;
  let ended = false;
  let onEnded: (() => void) | null = null;

  rec.onresult = (e) => {
    for (let i = 0; i < e.results.length; i++) {
      const r = e.results[i];
      for (let j = 0; j < r.length; j++) {
        const t = r[j].transcript.trim();
        if (t && !heard.includes(t)) heard.push(t);
      }
    }
  };
  rec.onerror = (e) => {
    // "no-speech" just means it heard nothing it could name.
    if (e.error !== 'no-speech' && e.error !== 'aborted') failed = true;
  };
  rec.onend = () => {
    ended = true;
    onEnded?.();
  };
  try {
    rec.start();
  } catch {
    return null;
  }

  return {
    finish() {
      return new Promise((resolve) => {
        const done = () => resolve(failed && heard.length === 0 ? null : heard);
        if (ended) return done();
        const timer = setTimeout(() => {
          rec.abort();
          done();
        }, FINISH_WAIT_MS);
        onEnded = () => {
          clearTimeout(timer);
          done();
        };
        try {
          rec.stop();
        } catch {
          clearTimeout(timer);
          done();
        }
      });
    },
    result() {
      return new Promise((resolve) => {
        const done = () => resolve(failed && heard.length === 0 ? null : heard);
        if (ended) return done();
        const timer = setTimeout(() => {
          onEnded = null;
          void this.finish().then(resolve);
        }, LISTEN_MS);
        onEnded = () => {
          clearTimeout(timer);
          done();
        };
      });
    },
    cancel() {
      try {
        rec.abort();
      } catch {
        /* already stopped */
      }
    },
  };
}

/** Thai letters only, so spacing and punctuation don't matter. */
function letters(s: string): string {
  return s.replace(/[^฀-๿]/g, '').replace(/[ฯๆ]/g, '');
}

/** Did any of the recognizer's guesses come out as the target word? Returns the matching or best guess. */
export function matchWord(heard: Heard, thai: string): { ok: boolean; best: string | null; sameSounds: boolean } {
  const target = letters(thai);
  const close = (l: string, t: string) => l === t || (l.includes(t) && l.length <= t.length * 2 + 2);
  for (const h of heard) {
    // Exact, or the word said twice / with a short particle around it.
    if (close(letters(h), target)) return { ok: true, best: h, sameSounds: true };
  }
  // Same letters once tone marks are dropped: the sounds were right, the tone heard was different.
  const bare = (s: string) => letters(s).replace(/[\u0E48-\u0E4B]/g, '');
  const near = heard.find((h) => close(bare(h), bare(thai)));
  return { ok: false, best: near ?? heard[0] ?? null, sameSounds: near !== undefined };
}
