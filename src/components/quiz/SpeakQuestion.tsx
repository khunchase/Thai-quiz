import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Tone } from '../../lib/tone';
import { toneQuizSyllables } from '../../lib/tone';
import { classifyTone, TONE_TEMPLATES, voicedContour, voicedSpan, type ToneGuess } from '../../lib/pitch';
import { RECORD_MS, useVoiceRecorder, type Recording } from '../../lib/use-voice-recorder';
import { matchWord, startWordCheck, wordCheckSupported, type Heard, type WordCheck } from '../../lib/word-check';
import { takeCalibrationOffer } from '../../lib/speak-calibration';
import { GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton, SecondaryButton } from '../ui/Button';
import { CheckIcon, CloseIcon, EarIcon, MicIcon, PlayIcon } from '../ui/icons';
import { SolvedButton } from './SolvedButton';
import { RESULT_PILL } from './answer-style';
import { ExerciseLayout, StageWord, WordStage, type ExerciseFrame } from './ExerciseLayout';
import { Romanization } from './Romanization';
import { ToneChip } from './ToneExplanation';
import { ToneContour } from './ToneContour';
import { ThaiRun } from './ThaiWord';
import { WordPopup } from './WordBreakdown';
import type { Word } from '../../types/word';
import { WordDetailsRow } from './ItemSheet';
import { PITCH_LEVELS, TONE_LABEL, TONE_STYLE } from './tone-style';

interface Props extends ExerciseFrame {
  question: QuizQuestion;
  onAnswered: (grade: Grade, correct: boolean, userAnswer?: string, options?: ScheduleOptions) => void;
}

/** How to say each tone, as a hint after a miss. */
const HOW_TO: Record<Tone, string> = {
  mid: 'Keep it level, right in the middle of your normal voice, maybe sinking a touch at the end.',
  low: 'Start a little below your normal pitch and let it sink lower, calm and steady.',
  falling: 'Start high, lift a little, then drop sharply, like a firm "uh-oh!" or "Oh no!".',
  high: 'Start above your normal pitch and push it up higher at the end, a bit tense.',
  rising: 'Dip low first, then sweep up, like asking a surprised "Really?"',
};

/** The calibration word: มา, a plain mid tone. */
const CALIBRATION = 'มา';

/** The sound check: not run, listening, didn't work, or what it heard. */
type HeardState = null | 'listening' | 'failed' | Heard;
/** One try: the tone heard, the recording, and where the word is in it (seconds). */
type Attempt = { guess: ToneGuess; audioUrl?: string; span?: { start: number; end: number } } | { error: string };

function analyse(recording: Recording, baselineHz: number | null): Attempt {
  const contour = voicedContour(recording.track);
  if (!contour)
    return {
      error:
        recording.peak < 0.0005
          ? "The microphone isn't sending any sound. Check that no other app is using it, then try again."
          : "Didn't catch that. Tap the mic, then say the word once, clearly.",
    };
  return {
    guess: classifyTone(contour, baselineHz),
    audioUrl: recording.audioUrl,
    span: voicedSpan(recording.track) ?? undefined,
  };
}

/**
 * Say a one-syllable word with the right tone. The microphone tracks your
 * pitch, the shape is matched against the five tones, and your pitch is
 * drawn over the target's.
 */
export function SpeakQuestion({ question, onAnswered, ...frame }: Props) {
  const fontStyle = useSettingsStore((s) => s.settings.thaiFontStyle);
  const baselineHz = useSettingsStore((s) => s.settings.voiceBaselineHz);
  const wordCheckOn = useSettingsStore((s) => s.settings.speakWordCheck);
  const updateSettings = useSettingsStore((s) => s.updateSettings);
  const { word } = question;
  const syllable = useMemo(() => toneQuizSyllables(word.thai, word.pronunciation)?.[0] ?? null, [word]);
  const target = syllable?.tone ?? 'mid';
  const recorder = useVoiceRecorder();
  const [peek, setPeek] = useState<Word | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [gaveUp, setGaveUp] = useState(false);
  const [calibrating, setCalibrating] = useState(() => {
    if (baselineHz !== null) return false;
    return takeCalibrationOffer();
  });
  const [calibrationNote, setCalibrationNote] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const thaiFont = singleThaiFontClass(fontStyle);

  const guesses = attempts.flatMap((a) => ('guess' in a ? [a.guess] : []));
  const firstRight = guesses.findIndex((g) => g.tone === target);
  const done = gaveUp || guesses.length > 0;
  const gotIt = firstRight !== -1;
  // Right first time is a strong pass; right after a retry or two still passes; never right fails.
  const grade: Grade | null = !done
    ? null
    : gaveUp && !gotIt
      ? GRADE_GIVE_UP
      : firstRight === 0
        ? 4
        : gotIt && firstRight <= 2
          ? 3
          : 1;
  // Another try can change the result, so each one is saved in place of the one before.
  const save = useEffectEvent(() => {
    if (grade !== null) onAnswered(grade, gotIt, guesses.map((g) => g.tone).join(' '));
  });
  useEffect(() => save(), [guesses.length, gaveUp]);
  const last = attempts[attempts.length - 1];
  const needsCalibration = baselineHz === null && calibrating;

  // The sound check (speech recognition) is its own step after the tone: phones can't give the
  // microphone to it and to the pitch recording at the same time.
  const checkRef = useRef<WordCheck | null>(null);
  const [heard, setHeard] = useState<HeardState>(null);
  useEffect(() => () => checkRef.current?.cancel(), []);
  const canCheckSounds = wordCheckOn && wordCheckSupported();

  /** Tap to say the word for the sound check: it listens for a couple of seconds (tap again to stop sooner). */
  async function soundCheck() {
    if (checkRef.current) {
      const check = checkRef.current;
      checkRef.current = null;
      setHeard((await check.finish()) ?? 'failed');
      return;
    }
    recorder.cancel();
    audioRef.current?.pause();
    const check = startWordCheck();
    if (!check) return setHeard('failed');
    checkRef.current = check;
    setHeard('listening');
    await new Promise((r) => setTimeout(r, RECORD_MS));
    if (checkRef.current !== check) return;
    checkRef.current = null;
    setHeard((await check.finish()) ?? 'failed');
  }

  function stopSoundCheck() {
    checkRef.current?.cancel();
    checkRef.current = null;
  }

  /** Record one try at the word's tone. */
  async function recordWord(hz: number | null) {
    stopSoundCheck();
    setHeard(null);
    const recording = await recorder.record();
    if (recording) setAttempts((a) => [...a, analyse(recording, hz)]);
  }

  const busy = recorder.state === 'starting' || recorder.state === 'recording';

  /** Tap the mic to say the word (tap again to stop sooner). */
  function say() {
    if (busy) return recorder.stop();
    void recordWord(baselineHz);
  }

  async function calibrate() {
    if (busy) return recorder.stop();
    const recording = await recorder.record();
    if (!recording) return;
    const contour = voicedContour(recording.track);
    if (!contour) {
      setCalibrationNote("Didn't catch that. Tap the mic and say มา once, a little louder.");
      return;
    }
    const sorted = [...contour].sort((a, b) => a - b);
    const hz = Math.round(sorted[Math.floor(sorted.length / 2)]);
    updateSettings({ voiceBaselineHz: hz });
    setCalibrating(false);
    setCalibrationNote(null);
  }

  const spoken = !last
    ? ''
    : 'error' in last
      ? last.error
      : last.guess.tone === target
        ? 'Correct'
        : `Wrong. That was ${last.guess.tone} tone, aim for ${target}`;

  function resetPitch() {
    // Stop any listening already under way, so the mic is free for the pitch step.
    stopSoundCheck();
    setHeard(null);
    recorder.cancel();
    updateSettings({ voiceBaselineHz: null });
    setCalibrationNote(null);
    setCalibrating(true);
  }

  /** Play back the try, just the word (a little either side), not the whole recording. */
  function playBack(url: string, span?: { start: number; end: number }) {
    stopSoundCheck();
    recorder.cancel();
    audioRef.current?.pause();
    const audio = new Audio(url);
    audioRef.current = audio;
    if (span) {
      const from = Math.max(0, span.start - 0.15);
      const length = span.end + 0.25 - from;
      audio.currentTime = from;
      audio.addEventListener(
        'playing',
        () => {
          if (Math.abs(audio.currentTime - from) > 0.3) audio.currentTime = from;
          setTimeout(() => audio.pause(), length * 1000);
        },
        { once: true },
      );
    }
    void audio.play();
  }

  if (!syllable) return null;

  const blocked =
    recorder.state === 'denied'
      ? 'Microphone access is off. Allow it for this site in your browser settings, then try again.'
      : recorder.state === 'unsupported'
        ? "This browser can't use the microphone here."
        : null;

  return (
    <ExerciseLayout
      {...frame}
      word={word}
      answered={done}
      spoken={spoken}
      playText={word.thai}
    >
      <WordStage label="Say it with the right tone">
        <StageWord text={word.thai} pronunciation={word.pronunciation} />
        {/* Its room is kept until it's shown, so nothing moves. */}
        <Romanization word={word} className={done ? '' : 'invisible'} />
        {/* Left out while finding the pitch, so the mic and Not now fit on a small phone. */}
        {!needsCalibration && (
          <>
            <div className={`mt-1 text-sm font-semibold ${TONE_STYLE[target].text}`}>{TONE_LABEL[target]} tone</div>
            <div className="mt-1 text-base text-txt-secondary">{word.english}</div>
          </>
        )}
      </WordStage>

      {baselineHz === null && !calibrating && attempts.length === 0 && (
        <div className="rounded-lg border border-transparent light:border-border bg-app-card pl-4 pr-2 py-1.5 flex items-center gap-2 text-sm text-txt-secondary">
          <span className="flex-1">Setting your normal pitch first (5 seconds) helps tell low from mid.</span>
          <button
            type="button"
            className="shrink-0 min-h-11 px-3 text-txt-primary text-base font-semibold underline underline-offset-4"
            onClick={() => setCalibrating(true)}
          >
            Set it
          </button>
        </div>
      )}

      {needsCalibration ? (
        <div className="rounded-lg border border-edge px-4 pt-4 pb-1 flex flex-col items-center gap-2 text-center">
          <div className="text-lg font-semibold">Find your normal pitch</div>
          <div className="text-txt-secondary text-base leading-snug">
            Tap the mic and say <span className={`${thaiFont} text-txt-primary text-xl font-medium`}><ThaiRun text={CALIBRATION} onOpen={setPeek} /></span> once,
            in your relaxed everyday voice.
          </div>
          <MicButton recording={busy} main={!done} live={recorder.live} onClick={() => void calibrate()} />
          {recorder.state === 'recording' && <LevelMeter live={recorder.live} />}
          {calibrationNote && <div className="text-base">{calibrationNote}</div>}
          <GhostButton onClick={() => setCalibrating(false)}>Not now</GhostButton>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          {blocked ? (
            <div className="text-base text-center">{blocked}</div>
          ) : (
            <>
              <MicButton recording={busy} main={!done} live={recorder.live} onClick={say} />
              {recorder.state === 'recording' && <LevelMeter live={recorder.live} />}
              <div className="text-txt-secondary text-sm h-5">
                {recorder.state === 'recording'
                  ? 'Listening… say the word once'
                  : attempts.length
                    ? 'Tap to try again'
                    : 'Tap the mic and say the word'}
              </div>
            </>
          )}
        </div>
      )}

      {!busy && last && 'error' in last && <div className="text-center text-base">{last.error}</div>}

      {last && 'guess' in last && (
        <div className="rounded-lg border border-transparent light:border-border bg-app-card px-4 py-3 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-txt-secondary text-base">You said</span>
            <ToneChip tone={last.guess.tone} />
            {last.guess.tone === target ? (
              <span className={`ml-auto h-8 px-3 gap-1.5 ${RESULT_PILL.right}`}>
                <CheckIcon className="w-4 h-4 [stroke-width:2.8]" /> Nice!
              </span>
            ) : (
              <span className={`ml-auto h-8 px-3 gap-1.5 ${RESULT_PILL.wrong}`}>
                <CloseIcon className="w-4 h-4 [stroke-width:2.6]" /> Aim for {TONE_LABEL[target].toLowerCase()}
              </span>
            )}
          </div>
          <PitchChart guess={last.guess} target={target} calibrated={baselineHz !== null && !last.guess.offLevel} />
          {(last.guess.offLevel || last.guess.octaveSlip) && (
            <div className="text-txt-secondary text-sm leading-relaxed">
              {last.guess.offLevel
                ? `Your voice was much ${last.guess.offLevel === 'high' ? 'higher' : 'lower'} than your saved normal pitch (${baselineHz} Hz), so only the shape was compared.`
                : `Your saved normal pitch (${baselineHz} Hz) looks an octave off from your voice.`}{' '}
              <button type="button" className="block min-h-11 text-txt-primary font-semibold underline underline-offset-4" onClick={resetPitch}>
                Set it again
              </button>
            </div>
          )}
          {last.guess.tone !== target && <div className="text-txt-secondary text-[15px] leading-relaxed">{HOW_TO[target]}</div>}
          {last.audioUrl && (
            <SecondaryButton
              onClick={() => playBack(last.audioUrl!, last.span)}
              className="flex items-center justify-center gap-2"
            >
              <PlayIcon className="w-5 h-5" /> Hear yourself
            </SecondaryButton>
          )}
          {canCheckSounds && (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              {heard !== null && heard !== 'listening' && <WordHeard heard={heard} thai={word.thai} thaiFont={thaiFont} onOpen={setPeek} />}
              <button
                type="button"
                onClick={() => void soundCheck()}
                className={`w-full min-h-11 rounded-lg px-4 flex items-center justify-center gap-2 font-semibold transition-colors ${
                  heard === 'listening' ? 'bg-picked text-on-picked' : 'bg-app-surface text-txt-primary'
                }`}
              >
                <EarIcon className="w-5 h-5" />
                {heard === 'listening'
                  ? `Listening… say ${word.thai} once`
                  : heard === null
                    ? 'Check the sounds'
                    : 'Check the sounds again'}
              </button>
            </div>
          )}
        </div>
      )}

      {!done && (
        <div className="flex flex-wrap justify-center gap-x-2">
          <GhostButton onClick={() => setGaveUp(true)}>Can't speak now</GhostButton>
          <SolvedButton />
        </div>
      )}

      {done && guesses.length > 1 && (
        <div className="text-center text-txt-secondary text-sm">
          Tries: {guesses.map((g) => TONE_LABEL[g.tone]).join(' → ')}
        </div>
      )}

      {baselineHz !== null && (
        <div className="flex justify-center">
          <GhostButton size="small" onClick={resetPitch}>
            Reset my normal pitch ({baselineHz} Hz)
          </GhostButton>
        </div>
      )}

      {done && (
        <div className="pb-3">
          <WordDetailsRow word={word} />
        </div>
      )}
      {peek && <WordPopup word={peek} onClose={() => setPeek(null)} />}
    </ExerciseLayout>
  );
}

/** How loud the mic hears you right now (brighter once it's picking up your voice). */
function LevelMeter({ live }: { live: { hz: number | null; rms: number }[] }) {
  const recent = live.slice(-3);
  const level = recent.length ? Math.max(...recent.map((p) => p.rms)) : 0;
  const voiced = recent.some((p) => p.hz !== null);
  // -60 dB (silence) to -12 dB (loud) across the bar.
  const db = level > 0 ? 20 * Math.log10(level) : -60;
  const width = Math.max(0, Math.min(1, (db + 60) / 48));
  return (
    <div className="relative w-40 h-2 rounded-full bg-track light:border light:border-edge overflow-hidden" aria-hidden>
      <div
        className={`h-full rounded-full transition-[width] duration-75 ${voiced ? 'bg-bar' : 'bg-edge'}`}
        style={{ width: `${width * 100}%` }}
      />
    </div>
  );
}

function MicButton({
  recording,
  main,
  live,
  onClick,
}: {
  recording: boolean;
  /** Gold: saying the word is what to do next. */
  main: boolean;
  live: { t: number }[];
  onClick: () => void;
}) {
  // A ring that fills over the recording time.
  const elapsed = recording && live.length ? Math.min(1, (live[live.length - 1].t * 1000) / RECORD_MS) : 0;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={recording ? 'Stop recording' : 'Record'}
      className={`relative w-20 h-20 rounded-full flex items-center justify-center transition active:scale-95 ${
        recording
          ? 'bg-picked text-on-picked'
          : main
            ? 'bg-accent text-on-accent border border-accent-edge'
            : 'bg-app-surface text-txt-primary'
      }`}
    >
      {recording && (
        <svg viewBox="0 0 40 40" className="absolute -inset-2 -rotate-90" aria-hidden>
          <circle
            cx="20"
            cy="20"
            r="19"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-txt-primary"
            pathLength={1}
            strokeDasharray={`${elapsed} 1`}
          />
        </svg>
      )}
      <MicIcon className="relative w-8 h-8" />
    </button>
  );
}

/** Semitones to chart y (12 tall), ±7 semitones across the five-line staff. */
const toY = (st: number) => Math.max(0.5, Math.min(11.5, 6 - (st * 5) / 7));
const path = (values: number[]) =>
  values.map((v, i) => `${i ? 'L' : 'M'}${(1 + (i / (values.length - 1)) * 18).toFixed(2)} ${toY(v).toFixed(2)}`).join(' ');

/** Your pitch (solid) over the target tone's (dashed), on the tone chart's staff. */
function PitchChart({ guess, target, calibrated }: { guess: ToneGuess; target: Tone; calibrated: boolean }) {
  const template = TONE_TEMPLATES[target];
  // Uncalibrated, both shapes are centred on their own average, so only the shape is compared.
  const tMean = template.reduce((a, b) => a + b, 0) / template.length;
  const shown = calibrated ? template : template.map((v) => v - tMean);
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 20 12" preserveAspectRatio="none" className="flex-1 h-28 overflow-visible" aria-label="Your pitch compared with the target">
        {PITCH_LEVELS.map((y) => (
          <line key={y} x1="0.5" x2="19.5" y1={y} y2={y} stroke="currentColor" className="text-txt-secondary" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" />
        ))}
        <path
          d={path(shown)}
          fill="none"
          stroke="currentColor"
          className={TONE_STYLE[target].text}
          strokeWidth="2.5"
          strokeDasharray="6 5"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        <path d={path(guess.contour)} fill="none" stroke="currentColor" className="text-txt-primary" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex flex-col gap-2 text-sm text-txt-secondary shrink-0">
        <span className="flex items-center gap-1.5">
          <span className="w-8 border-t-4 rounded-full border-txt-primary" /> you
        </span>
        <span className={`flex items-center gap-1.5 ${TONE_STYLE[target].text}`}>
          <ToneContour tone={target} className="w-8 h-3.5" /> target
        </span>
      </div>
    </div>
  );
}

/** The sound check: did the recognizer hear the right word? */
function WordHeard({ heard, thai, thaiFont, onOpen }: { heard: Heard | 'failed'; thai: string; thaiFont: string; onOpen: (word: Word) => void }) {
  if (heard === 'failed')
    return (
      <div className="text-txt-secondary text-sm">
        The sound check couldn't run. It needs an internet connection, and speech recognition allowed for this site.
      </div>
    );
  if (heard.length === 0)
    return (
      <div className="text-txt-secondary text-sm">
        Sounds: <span className="text-txt-primary font-semibold">couldn't make out a word</span>. Try it a little clearer.
      </div>
    );
  const { ok, best, sameSounds } = matchWord(heard, thai);
  return (
    <div className="flex items-baseline gap-2 text-sm flex-wrap">
      <span className="text-txt-secondary">Sounds:</span>
      {ok ? (
        <span className="inline-flex items-baseline gap-1 font-semibold">
          <CheckIcon className="self-center w-4 h-4 [stroke-width:2.8]" /> heard <span className={`${thaiFont} text-lg`}><ThaiRun text={thai} onOpen={onOpen} /></span>
        </span>
      ) : (
        <>
          <span className="inline-flex items-baseline gap-1 font-semibold">
            <CloseIcon className="self-center w-4 h-4 [stroke-width:2.6]" /> heard <span className={`${thaiFont} text-lg`}><ThaiRun text={best ?? ''} onOpen={onOpen} /></span>
          </span>
          <span className="text-txt-secondary text-sm">
            {sameSounds ? 'right sounds, but it heard a different tone' : 'check the consonant and vowel'}
          </span>
        </>
      )}
    </div>
  );
}
