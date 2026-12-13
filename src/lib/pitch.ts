import type { Tone } from './tone';

/**
 * Pitch tracking and tone recognition for speaking practice.
 *
 * The microphone gives short frames of samples; `detectPitch` finds each
 * frame's fundamental frequency (or null when it isn't voiced), the frames
 * make a pitch track, and `classifyTone` compares the track's shape (and,
 * once the voice is calibrated, its level) with the five Thai tones.
 */

/** Lowest and highest voice pitch looked for, in Hz. */
const MIN_HZ = 70;
const MAX_HZ = 500;
/** Frames quieter than this (RMS) are never treated as voice. Phone mics can be quiet, so it's low. */
export const SILENCE_RMS = 0.001;

export function rms(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / frame.length);
}

/**
 * The fundamental frequency of one frame, in Hz, or null when the frame is
 * quiet or not clearly periodic. Uses the normalized square difference
 * function (McLeod's method) on the frame halved in sample rate, which is
 * plenty for voice pitch and four times cheaper.
 */
export function detectPitch(frame: Float32Array, sampleRate: number, minRms = SILENCE_RMS): number | null {
  if (rms(frame) < minRms) return null;
  const n = Math.floor(frame.length / 2);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = (frame[2 * i] + frame[2 * i + 1]) / 2;
  const sr = sampleRate / 2;
  const minLag = Math.floor(sr / MAX_HZ);
  const maxLag = Math.min(n - 1, Math.ceil(sr / MIN_HZ));

  const nsdf = new Float32Array(maxLag + 1);
  for (let lag = minLag; lag <= maxLag; lag++) {
    let acf = 0;
    let energy = 0;
    for (let i = 0; i + lag < n; i++) {
      acf += x[i] * x[i + lag];
      energy += x[i] * x[i] + x[i + lag] * x[i + lag];
    }
    nsdf[lag] = energy > 0 ? (2 * acf) / energy : 0;
  }

  // The first peak that comes close to the highest one is the period
  // (later peaks are its multiples).
  let best = 0;
  for (let lag = minLag; lag <= maxLag; lag++) best = Math.max(best, nsdf[lag]);
  if (best < 0.5) return null;
  for (let lag = minLag + 1; lag < maxLag; lag++) {
    const v = nsdf[lag];
    if (v >= 0.9 * best && v >= nsdf[lag - 1] && v >= nsdf[lag + 1]) {
      // Parabolic interpolation for a sub-sample period.
      const a = nsdf[lag - 1];
      const c = nsdf[lag + 1];
      const shift = (a - c) / (2 * (a - 2 * v + c) || 1);
      return sr / (lag + (Number.isFinite(shift) ? shift : 0));
    }
  }
  return null;
}

/** One analysed frame: when, its pitch (null when unvoiced) and loudness. */
export interface PitchPoint {
  t: number;
  hz: number | null;
  rms: number;
}

/** A voice must be this many times louder than the background noise. */
export const NOISE_MARGIN = 2;

/** Frame size and step for analysing a whole recording at once. */
const FRAME = 2048;
const HOP = 512;

/**
 * The pitch track of a whole recording. The voice threshold adapts to the
 * recording's own background noise, so quiet microphones still work.
 */
export function trackFromSamples(samples: Float32Array, sampleRate: number): PitchPoint[] {
  const levels: number[] = [];
  for (let s = 0; s + FRAME <= samples.length; s += HOP) levels.push(rms(samples.subarray(s, s + FRAME)));
  if (!levels.length) return [];
  const floor = [...levels].sort((a, b) => a - b)[Math.floor(levels.length * 0.1)];
  const minRms = Math.max(SILENCE_RMS, floor * NOISE_MARGIN);
  return levels.map((level, i) => {
    const s = i * HOP;
    return { t: s / sampleRate, hz: detectPitch(samples.subarray(s, s + FRAME), sampleRate, minRms), rms: level };
  });
}

const semitones = (hz: number, ref: number) => 12 * Math.log2(hz / ref);

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * The spoken syllable's pitch, in Hz: the longest stretch of voiced frames
 * (short gaps bridged), with octave jumps folded back and a median filter to
 * steady it. Null when there's too little voice to judge.
 */
/**
 * Where the word is in a recording (seconds): the longest voiced stretch,
 * the same one `voicedContour` reads. Null when nothing was voiced.
 */
export function voicedSpan(track: PitchPoint[]): { start: number; end: number } | null {
  const run = longestVoicedRun(track);
  return run ? { start: track[run[0]].t, end: track[run[1]].t } : null;
}

/** First and last frame index of the longest voiced run, allowing gaps of up to 3 frames. */
function longestVoicedRun(track: PitchPoint[]): [number, number] | null {
  let bestStart = -1;
  let bestEnd = -1;
  let start = -1;
  let lastVoiced = -1;
  for (let i = 0; i < track.length; i++) {
    if (track[i].hz === null) continue;
    if (start === -1 || i - lastVoiced > 4) start = i;
    lastVoiced = i;
    if (lastVoiced - start > bestEnd - bestStart) {
      bestStart = start;
      bestEnd = lastVoiced;
    }
  }
  return bestStart === -1 ? null : [bestStart, bestEnd];
}

export function voicedContour(track: PitchPoint[]): number[] | null {
  const run = longestVoicedRun(track);
  if (!run) return null;
  const [bestStart, bestEnd] = run;
  let hz = track
    .slice(bestStart, bestEnd + 1)
    .map((p) => p.hz)
    .filter((h): h is number => h !== null);
  if (hz.length < 6) return null;

  // Fold octave errors back towards the median.
  const mid = median(hz);
  hz = hz.map((h) => {
    let v = h;
    while (v > mid * 1.7) v /= 2;
    while (v < mid / 1.7) v *= 2;
    return v;
  });
  // Median filter (5 frames), then drop the first and last few frames, where
  // the voice is starting and stopping and the pitch is least reliable.
  const smooth = hz.map((_, i) => median(hz.slice(Math.max(0, i - 2), i + 3)));
  const trim = Math.floor(smooth.length * 0.08);
  return smooth.slice(trim, smooth.length - trim);
}

/** Resample a contour to `n` evenly spaced points. */
export function resample(values: number[], n: number): number[] {
  if (values.length === 1) return Array(n).fill(values[0]);
  return Array.from({ length: n }, (_, i) => {
    const pos = (i / (n - 1)) * (values.length - 1);
    const lo = Math.floor(pos);
    const hi = Math.min(values.length - 1, lo + 1);
    return values[lo] + (values[hi] - values[lo]) * (pos - lo);
  });
}

const POINTS = 12;

/**
 * Each tone's typical pitch over the syllable, in semitones from the
 * speaker's mid level (Bangkok Thai, after Abramson's tone chart).
 */
export const TONE_TEMPLATES: Record<Tone, number[]> = {
  mid: resample([0.3, 0, -0.3, -0.6, -1], POINTS),
  low: resample([-1.5, -2.5, -3.5, -4.5, -5.5], POINTS),
  falling: resample([2.5, 3.8, 3.5, 1, -2.5, -6], POINTS),
  high: resample([1.5, 1.2, 1.4, 2.4, 3.8, 5], POINTS),
  rising: resample([-2, -3.8, -4.2, -3, 0, 3.5], POINTS),
};

const TONES: Tone[] = ['mid', 'low', 'falling', 'high', 'rising'];

export interface ToneGuess {
  /** The tone that fits best. */
  tone: Tone;
  /** Each tone's misfit; lower is better. */
  scores: Record<Tone, number>;
  /** The contour in semitones from the speaker's mid (or from its own average, uncalibrated), POINTS long. */
  contour: number[];
  /**
   * Set when the voice was far from the saved normal pitch (it was likely measured wrong, or an octave
   * off): the level was then ignored and only the shape compared.
   */
  offLevel?: 'high' | 'low';
  /** Set when the voice was about an octave from the saved normal pitch and was folded back. */
  octaveSlip?: boolean;
}

/** Beyond this far from the saved normal pitch (semitones), the level isn't trusted. */
const LEVEL_TRUST_ST = 5;

/**
 * Which tone a pitch contour (Hz) sounds like. Compares its shape with each
 * tone's, letting the pitch range stretch a little since voices differ. With
 * `baselineHz` (the speaker's relaxed mid pitch) the level counts as well,
 * which is what tells low from mid.
 */
export function classifyTone(contourHz: number[], baselineHz: number | null): ToneGuess {
  let octaveSlip = false;
  // An octave slip (in this try or in the saved pitch) puts the voice ~12 semitones away: fold it back.
  if (baselineHz) {
    const m = median(contourHz);
    // Real tones stay well within ±9.5 semitones of the speaker's normal pitch; an octave is 12.
    const away = semitones(m, baselineHz);
    const factor = away > 9.5 ? 0.5 : away < -9.5 ? 2 : 1;
    if (factor !== 1) {
      contourHz = contourHz.map((h) => h * factor);
      octaveSlip = true;
    }
  }
  const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
  const base = baselineHz;
  const offset = base ? mean(contourHz.map((h) => semitones(h, base))) : 0;
  const offLevel = Math.abs(offset) > LEVEL_TRUST_ST ? (offset > 0 ? 'high' : 'low') : undefined;
  if (offLevel) baselineHz = null;

  const ref = baselineHz ?? median(contourHz);
  const c = resample(
    contourHz.map((h) => semitones(h, ref)),
    POINTS
  );
  const cMean = mean(c);
  const cc = c.map((v) => v - cMean);

  const scores = {} as Record<Tone, number>;
  for (const tone of TONES) {
    const t = TONE_TEMPLATES[tone];
    const tMean = mean(t);
    const tc = t.map((v) => v - tMean);
    const dot = cc.reduce((s, v, i) => s + v * tc[i], 0);
    const tt = tc.reduce((s, v) => s + v * v, 0);
    // How much this voice stretches the tone's movement: some, not unlimited.
    const scale = Math.min(1.6, Math.max(0.5, dot / tt));
    let misfit = mean(cc.map((v, i) => (v - scale * tc[i]) ** 2));
    if (baselineHz) misfit += 0.25 * (cMean - scale * tMean) ** 2;
    scores[tone] = misfit;
  }
  const tone = TONES.reduce((a, b) => (scores[b] < scores[a] ? b : a));
  return { tone, scores, contour: baselineHz ? c : cc, offLevel, octaveSlip: octaveSlip || undefined };
}
