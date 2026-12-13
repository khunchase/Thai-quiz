import { useCallback, useEffect, useRef, useState } from 'react';
import { detectPitch, NOISE_MARGIN, rms, SILENCE_RMS, trackFromSamples, type PitchPoint } from './pitch';

export type RecorderState = 'idle' | 'starting' | 'recording' | 'denied' | 'unsupported';

export interface Recording {
  /** Pitch and loudness, frame by frame. */
  track: PitchPoint[];
  /** The recording itself, to play back; missing where the browser can't record audio. */
  audioUrl?: string;
  /** The loudest frame (RMS), for telling "too quiet" from "no microphone signal at all". */
  peak: number;
}

/** Stop this long after the voice stops. */
const SILENCE_AFTER_VOICE_MS = 550;
/** Give up waiting for a voice after this long. */
const MAX_WAIT_MS = 4000;
/** Never record longer than this. */
const MAX_MS = 4000;

const supported = () =>
  typeof navigator !== 'undefined' &&
  !!navigator.mediaDevices?.getUserMedia &&
  typeof window !== 'undefined' &&
  !!(window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext);

/**
 * The microphone is opened for each try and closed straight after, so it's
 * never left on between words, while sounds play, or after leaving. Once it
 * has been allowed in this visit, later tries can start without a tap.
 */
let micAllowed = false;

/** Whether the microphone has already been allowed in this visit (so listening can start without a tap). */
export function micIsOpen(): boolean {
  return micAllowed;
}

/**
 * The microphone, for one short utterance at a time. `record()` listens until
 * the voice has come and gone (or `stop()` is called) and resolves with the
 * pitch track and a playable recording.
 */
export function useVoiceRecorder() {
  const [state, setState] = useState<RecorderState>(supported() ? 'idle' : 'unsupported');
  /** Live pitch track while recording, for drawing as you speak. */
  const [live, setLive] = useState<PitchPoint[]>([]);
  const stopRef = useRef<(() => void) | null>(null);
  const urlRef = useRef<string | null>(null);

  const cancelRef = useRef<(() => void) | null>(null);
  useEffect(
    () => () => {
      cancelRef.current?.();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  const record = useCallback(async (): Promise<Recording | null> => {
    if (!supported()) {
      setState('unsupported');
      return null;
    }
    setState('starting');
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micAllowed = true;
    } catch {
      setState('denied');
      return null;
    }
    // Make the audio context only now: on iOS a context made before the microphone opens can run at
    // the wrong sample rate and hear nothing.
    const ctx = new Ctx();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    ctx.createMediaStreamSource(stream).connect(analyser);
    try {
      await ctx.resume();
    } catch {
      // Still recorded below; the recording is analysed afterwards if the live audio stays silent.
    }
    /** Turn the microphone off (the recording, if any, is already captured). */
    const closeMic = () => {
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close().catch(() => {});
    };

    let recorder: MediaRecorder | null = null;
    const chunks: Blob[] = [];
    if (typeof MediaRecorder !== 'undefined') {
      try {
        recorder = new MediaRecorder(stream);
        recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
        recorder.start();
      } catch {
        recorder = null;
      }
    }

    setState('recording');
    setLive([]);
    const frame = new Float32Array(analyser.fftSize);
    const track: PitchPoint[] = [];
    const t0 = performance.now();
    let heardVoice = false;
    let lastVoice = 0;
    let peak = 0;
    /**
     * Background level: the quietest moment so far (smoothed), so the voice threshold suits this mic.
     * The quietest, not the first frames: those can hold a click as the mic opens, or the voice itself.
     */
    let noise = Infinity;
    let smooth = 0;

    return new Promise<Recording | null>((resolve) => {
      let raf = 0;
      let done = false;
      const end = () => {
        done = true;
        cancelAnimationFrame(raf);
        stopRef.current = null;
        cancelRef.current = null;
        setState('idle');
      };
      // Throw the try away (leaving, or starting over): no result.
      cancelRef.current = () => {
        if (done) return;
        end();
        if (recorder && recorder.state !== 'inactive') {
          recorder.onstop = null;
          recorder.stop();
        }
        closeMic();
        resolve(null);
      };
      const finish = () => {
        if (done) return;
        end();
        const settle = (audioUrl?: string) => {
          closeMic();
          resolve({ track, audioUrl, peak });
        };
        if (recorder && recorder.state !== 'inactive') {
          recorder.onstop = async () => {
            if (urlRef.current) URL.revokeObjectURL(urlRef.current);
            const blob = chunks.length ? new Blob(chunks, { type: recorder!.mimeType }) : null;
            urlRef.current = blob ? URL.createObjectURL(blob) : null;
            // When the live audio caught too little voice (some phones give the live analyser silence),
            // analyse the recording itself instead.
            if (blob && track.filter((p) => p.hz !== null).length < 8) {
              try {
                const audio = await ctx.decodeAudioData(await blob.arrayBuffer());
                const samples = audio.getChannelData(0);
                const offline = trackFromSamples(samples, audio.sampleRate);
                if (offline.filter((p) => p.hz !== null).length > track.filter((p) => p.hz !== null).length) {
                  track.splice(0, track.length, ...offline);
                  peak = Math.max(peak, ...offline.map((p) => p.rms));
                }
              } catch {
                // Couldn't decode it; keep the live track.
              }
            }
            settle(urlRef.current ?? undefined);
          };
          recorder.stop();
        } else settle();
      };
      stopRef.current = finish;

      const tick = () => {
        const now = performance.now() - t0;
        analyser.getFloatTimeDomainData(frame);
        const level = rms(frame);
        peak = Math.max(peak, level);
        smooth = track.length === 0 ? level : smooth * 0.6 + level * 0.4;
        // Skip exact silence (some phones give a few empty frames while the mic starts).
        if (track.length >= 2 && smooth > 0) noise = Math.min(noise, smooth);
        const minRms = Math.max(SILENCE_RMS, (Number.isFinite(noise) ? noise : 0) * NOISE_MARGIN);
        const hz = track.length < 2 ? null : detectPitch(frame, ctx.sampleRate, minRms);
        track.push({ t: now / 1000, hz, rms: level });
        if (hz !== null) {
          heardVoice = true;
          lastVoice = now;
        }
        if (track.length % 3 === 0) setLive([...track]);
        if (
          now > MAX_MS ||
          (!heardVoice && now > MAX_WAIT_MS) ||
          (heardVoice && now - lastVoice > SILENCE_AFTER_VOICE_MS)
        ) {
          finish();
          return;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    });
  }, []);

  const stop = useCallback(() => stopRef.current?.(), []);
  /** Stop listening and drop this try. */
  const cancel = useCallback(() => cancelRef.current?.(), []);

  return { state, live, record, stop, cancel };
}
