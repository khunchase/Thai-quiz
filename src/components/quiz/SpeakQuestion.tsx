import { useEffect, useMemo, useRef, useState } from 'react';
import type { QuizQuestion, Grade } from '../../types/quiz';
import type { Tone } from '../../lib/tone';
import { toneQuizSyllables } from '../../lib/tone';
import { classifyTone, TONE_TEMPLATES, voicedContour, type ToneGuess } from '../../lib/pitch';
import { useVoiceRecorder, type Recording } from '../../lib/use-voice-recorder';
import { matchWord, startWordCheck, wordCheckSupported, type Heard, type WordCheck } from '../../lib/word-check';
import { takeCalibrationOffer } from '../../lib/speak-calibration';
import { GRADE_GIVE_UP, type ScheduleOptions } from '../../lib/srs';
import { useSettingsStore, singleThaiFontClass } from '../../stores/settings-store';
import { GhostButton, SecondaryButton } from '../ui/Button';
import { ExerciseLayout, type ExerciseFrame } from './ExerciseLayout';
import { AudioButton } from './AudioButton';
import { ToneChip } from './ToneExplanation';
import { ToneContour } from './ToneContour';
import { ToneColoredThai } from './ThaiWord';
import { WordDetails } from './ItemSheet';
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
const CALIBRATION = { thai: 'มา', pronunciation: 'maa' };


/** The sound check: not run, listening, didn't work, or what it heard. */
type HeardState = null | 'listening' | 'failed' | Heard;
type Attempt = { guess: ToneGuess; audioUrl?: string } | { error: string };

function analyse(recording: Recording, baselineHz: number | null): Attempt {
  const length = recording.track.length ? recording.track[recording.track.length - 1].t : 0;
  if (length < 0.35) return { error: 'Keep holding the mic down while you say the word, then let go.' };
  const contour = voicedContour(recording.track);
  if (!contour)
    return {
      error:
        recording.peak < 0.0005
          ? "The microphone isn't sending any sound. Check that no other app is using it, then try again."
          : "Didn't catch that. Hold the mic while you say the word, and let go when you're done.",
    };
  return { guess: classifyTone(contour, baselineHz), audioUrl: recording.audioUrl };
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
  const last = attempts[attempts.length - 1];
  const needsCalibration = baselineHz === null && calibrating;

  // The sound check (speech recognition) is its own step after the tone: phones can't give the
  // microphone to it and to the pitch recording at the same time.
  const checkRef = useRef<WordCheck | null>(null);
  const [heard, setHeard] = useState<HeardState>(null);
  useEffect(() => () => checkRef.current?.cancel(), []);
  const canCheckSounds = wordCheckOn && wordCheckSupported();

  /** Hold to say the word for the sound check; it listens until let go. */
  function startSoundCheck() {
    if (checkRef.current) return;
    recorder.cancel();
    audioRef.current?.pause();
    const check = startWordCheck();
    if (!check) return setHeard('failed');
    checkRef.current = check;
    setHeard('listening');
  }

  async function endSoundCheck() {
    const check = checkRef.current;
    if (!check) return;
    checkRef.current = null;
    const result = await check.finish();
    setHeard(result ?? 'failed');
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

  /** Hold the mic to say the word; it records until let go. */
  function startSay() {
    if (busy) return;
    void recordWord(baselineHz);
  }

  async function calibrate() {
    if (busy) return;
    const recording = await recorder.record();
    if (!recording) return;
    const contour = voicedContour(recording.track);
    if (!contour) {
      setCalibrationNote("Didn't catch that. Hold the mic down while you say มา, then let go.");
      return;
    }
    const sorted = [...contour].sort((a, b) => a - b);
    const hz = Math.round(sorted[Math.floor(sorted.length / 2)]);
    updateSettings({ voiceBaselineHz: hz });
    setCalibrating(false);
    setCalibrationNote(null);
  }

  function next() {
    if (grade === null) return;
    onAnswered(grade, gotIt, guesses.map((g) => TONE_LABEL[g.tone]).join(', '));
  }

  function resetPitch() {
    // Stop any listening already under way, so the mic is free for the pitch step.
    stopSoundCheck();
    setHeard(null);
    recorder.cancel();
    updateSettings({ voiceBaselineHz: null });
    setCalibrationNote(null);
    setCalibrating(true);
  }

  function playBack(url: string) {
    stopSoundCheck();
    recorder.cancel();
    audioRef.current?.pause();
    audioRef.current = new Audio(url);
    void audioRef.current.play();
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
      pendingGrade={grade}
      onNext={next}
      playText={word.thai}
    >
      <div className="flex flex-col gap-1 py-2">
        <div className="text-txt-secondary font-semibold">Say it with the right tone</div>
        <div className="text-txt-tertiary text-sm">{word.english}</div>
      </div>

      <div className="flex flex-col items-center gap-2">
        <div className={`${thaiFont} text-6xl font-semibold leading-tight`}>
          <ToneColoredThai text={word.thai} pronunciation={word.pronunciation} />
        </div>
        <div className="text-txt-secondary text-lg">{word.pronunciation}</div>
        <div className="flex items-center gap-3">
          <ToneChip tone={target} />
          <AudioButton text={word.thai} />
        </div>
      </div>

      {baselineHz === null && !calibrating && attempts.length === 0 && (
        <div className="rounded-xl border border-border bg-app-surface/60 px-4 py-3 text-sm text-txt-secondary">
          Tip: <button type="button" className="text-accent font-semibold" onClick={() => setCalibrating(true)}>
            set your normal pitch
          </button>{' '}
          first (5 seconds). It helps tell low from mid.
        </div>
      )}

      {needsCalibration ? (
        <div className="rounded-xl border border-accent/50 bg-accent/5 px-4 py-4 flex flex-col items-center gap-3 text-center">
          <div className="text-txt-primary font-bold">Find your normal pitch</div>
          <div className="text-txt-secondary text-sm">
            Hold the mic and say <span className={`${thaiFont} text-txt-primary text-xl font-semibold`}>{CALIBRATION.thai}</span> (
            {CALIBRATION.pronunciation}, a mid tone) once, in your relaxed everyday voice. That's all: it takes about
            5 seconds and is saved for next time. Then say the word above.
          </div>
          <MicButton recording={busy} onPress={() => void calibrate()} onRelease={recorder.stop} />
          {recorder.state === 'recording' && <LevelMeter live={recorder.live} />}
          {calibrationNote && <div className="text-danger text-sm">{calibrationNote}</div>}
          <GhostButton onClick={() => setCalibrating(false)}>Not now</GhostButton>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2">
          {blocked ? (
            <div className="text-danger text-sm text-center">{blocked}</div>
          ) : (
            <>
              <MicButton recording={busy} onPress={startSay} onRelease={recorder.stop} />
              {recorder.state === 'recording' && <LevelMeter live={recorder.live} />}
              <div className="text-txt-tertiary text-xs h-4">
                {recorder.state === 'recording'
                  ? 'Listening… let go when you’re done'
                  : attempts.length
                    ? 'Hold to try again'
                    : 'Hold the mic and say the word'}
              </div>
            </>
          )}
        </div>
      )}

      {!busy && last && 'error' in last && <div className="text-center text-danger text-sm">{last.error}</div>}

      {last && 'guess' in last && (
        <div className="rounded-xl border border-border bg-app-surface/60 px-4 py-3 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="text-txt-secondary text-sm">You said</span>
            <ToneChip tone={last.guess.tone} />
            <span className={`ml-auto font-bold ${last.guess.tone === target ? 'text-success' : 'text-danger'}`}>
              {last.guess.tone === target ? '✓ Nice!' : `aim for ${TONE_LABEL[target].toLowerCase()}`}
            </span>
          </div>
          <PitchChart guess={last.guess} target={target} calibrated={baselineHz !== null && !last.guess.offLevel} />
          {(last.guess.offLevel || last.guess.octaveSlip) && (
            <div className="text-txt-tertiary text-xs leading-relaxed">
              {last.guess.offLevel
                ? `Your voice was much ${last.guess.offLevel === 'high' ? 'higher' : 'lower'} than your saved normal pitch (${baselineHz} Hz), so only the shape was compared.`
                : `Your saved normal pitch (${baselineHz} Hz) looks an octave off from your voice.`}{' '}
              <button type="button" className="text-accent underline" onClick={resetPitch}>
                Set it again
              </button>
            </div>
          )}
          {last.guess.tone !== target && <div className="text-txt-secondary text-sm leading-relaxed">{HOW_TO[target]}</div>}
          {last.audioUrl && (
            <SecondaryButton onClick={() => playBack(last.audioUrl!)}>▶ Hear yourself</SecondaryButton>
          )}
          {canCheckSounds && (
            <div className="flex flex-col gap-2 border-t border-border pt-3">
              {heard !== null && heard !== 'listening' && <WordHeard heard={heard} thai={word.thai} thaiFont={thaiFont} />}
              <HoldButton
                onPress={startSoundCheck}
                onRelease={() => void endSoundCheck()}
                className={`w-full rounded-xl px-4 py-3 font-semibold transition ${
                  heard === 'listening' ? 'bg-danger text-white' : 'bg-accent/15 text-accent'
                }`}
              >
                {heard === 'listening'
                  ? `Listening… say ${word.thai}, then let go`
                  : heard === null
                    ? '🔤 Hold to check the sounds'
                    : '🔤 Hold to check the sounds again'}
              </HoldButton>
            </div>
          )}
        </div>
      )}

      {!done && (
        <div className="flex justify-center">
          <GhostButton onClick={() => setGaveUp(true)}>Can't speak now</GhostButton>
        </div>
      )}

      {done && guesses.length > 1 && (
        <div className="text-center text-txt-tertiary text-xs">
          Tries: {guesses.map((g) => TONE_LABEL[g.tone]).join(' → ')}
        </div>
      )}

      {baselineHz !== null && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={resetPitch}
            className="text-txt-tertiary text-xs underline"
          >
            Reset my normal pitch ({baselineHz} Hz)
          </button>
        </div>
      )}

      {done && (
        <div className="rounded-xl border border-border bg-app-card px-4">
          <WordDetails word={word} />
        </div>
      )}
    </ExerciseLayout>
  );
}

/** How loud the mic hears you right now (green once it's picking up your voice). */
function LevelMeter({ live }: { live: { hz: number | null; rms: number }[] }) {
  const recent = live.slice(-3);
  const level = recent.length ? Math.max(...recent.map((p) => p.rms)) : 0;
  const voiced = recent.some((p) => p.hz !== null);
  // -60 dB (silence) to -12 dB (loud) across the bar.
  const db = level > 0 ? 20 * Math.log10(level) : -60;
  const width = Math.max(0, Math.min(1, (db + 60) / 48));
  return (
    <div className="relative w-40 h-2 rounded-full bg-border overflow-hidden" aria-hidden>
      <div
        className={`h-full rounded-full transition-[width] duration-75 ${voiced ? 'bg-success' : 'bg-txt-tertiary'}`}
        style={{ width: `${width * 100}%` }}
      />
    </div>
  );
}

/**
 * A button that acts while it's held down: press to start, let go to stop.
 * Works with touch, mouse and the keyboard (Space or Enter).
 */
function HoldButton({
  onPress,
  onRelease,
  className,
  children,
  label,
}: {
  onPress: () => void;
  onRelease: () => void;
  className: string;
  children: React.ReactNode;
  label?: string;
}) {
  const held = useRef(false);
  const press = () => {
    if (held.current) return;
    held.current = true;
    onPress();
  };
  const release = () => {
    if (!held.current) return;
    held.current = false;
    onRelease();
  };
  return (
    <button
      type="button"
      aria-label={label}
      className={`select-none touch-none [-webkit-touch-callout:none] ${className}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        press();
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
          e.preventDefault();
          press();
        }
      }}
      onKeyUp={(e) => {
        if (e.key === ' ' || e.key === 'Enter') release();
      }}
      onBlur={release}
    >
      {children}
    </button>
  );
}

function MicButton({ recording, onPress, onRelease }: { recording: boolean; onPress: () => void; onRelease: () => void }) {
  return (
    <HoldButton
      onPress={onPress}
      onRelease={onRelease}
      label={recording ? 'Recording, let go to stop' : 'Hold to record'}
      className={`relative w-20 h-20 rounded-full flex items-center justify-center text-3xl transition ${
        recording ? 'bg-danger text-white scale-110' : 'bg-accent text-app-bg'
      }`}
    >
      {recording && <span className="absolute inset-0 rounded-full bg-danger/40 animate-ping" />}
      <span className="relative">🎤</span>
    </HoldButton>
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
          <line key={y} x1="0.5" x2="19.5" y1={y} y2={y} stroke="currentColor" className="text-txt-tertiary" strokeOpacity="0.25" strokeWidth="1" vectorEffect="non-scaling-stroke" />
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
        <path d={path(guess.contour)} fill="none" stroke="currentColor" className="text-accent" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="flex flex-col gap-1 text-[11px] text-txt-tertiary shrink-0">
        <span className="flex items-center gap-1">
          <span className="w-4 border-t-2 border-accent" /> you
        </span>
        <span className={`flex items-center gap-1 ${TONE_STYLE[target].text}`}>
          <ToneContour tone={target} className="w-4 h-3" /> target
        </span>
      </div>
    </div>
  );
}

/** The sound check: did the recognizer hear the right word? */
function WordHeard({ heard, thai, thaiFont }: { heard: Heard | 'failed'; thai: string; thaiFont: string }) {
  if (heard === 'failed')
    return (
      <div className="text-txt-tertiary text-sm">
        The sound check couldn't run. It needs an internet connection, and speech recognition allowed for this site.
      </div>
    );
  if (heard.length === 0)
    return (
      <div className="text-txt-secondary text-sm">
        Sounds: <span className="text-danger font-semibold">couldn't make out a word</span>. Try it a little clearer.
      </div>
    );
  const { ok, best, sameSounds } = matchWord(heard, thai);
  return (
    <div className="flex items-baseline gap-2 text-sm flex-wrap">
      <span className="text-txt-secondary">Sounds:</span>
      {ok ? (
        <span className="text-success font-semibold">✓ heard <span className={`${thaiFont} text-lg`}>{thai}</span></span>
      ) : (
        <>
          <span className="text-danger font-semibold">
            heard <span className={`${thaiFont} text-lg`}>{best}</span>
          </span>
          <span className="text-txt-tertiary text-xs">
            {sameSounds ? 'right sounds, but it heard a different tone' : 'check the consonant and vowel'}
          </span>
        </>
      )}
    </div>
  );
}
