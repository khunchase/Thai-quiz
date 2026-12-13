import { useCallback, useEffect, useRef, useState } from 'react';
import { detectPitch, rms, SILENCE_RMS, type PitchPoint } from './pitch';

export type RecorderState = 'idle' | 'starting' | 'recording' | 'denied' | 'unsupported';

export interface Recording {
  /** Pitch and loudness, frame by frame. */
  track: PitchPoint[];
  /** The recording itself, to play back; missing where the browser can't record audio. */
  audioUrl?: string;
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
 * The microphone, for one short utterance at a time. `record()` listens until
 * the voice has come and gone (or `stop()` is called) and resolves with the
 * pitch track and a playable recording. The microphone stays open while the
 * component is on screen, so the permission prompt comes once.
 */
export function useVoiceRecorder() {
  const [state, setState] = useState<RecorderState>(supported() ? 'idle' : 'unsupported');
  /** Live pitch track while recording, for drawing as you speak. */
  const [live, setLive] = useState<PitchPoint[]>([]);
  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const stopRef = useRef<(() => void) | null>(null);
  const urlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      stopRef.current?.();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      void ctxRef.current?.close();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    []
  );

  const record = useCallback(async (): Promise<Recording | null> => {
    if (!supported()) {
      setState('unsupported');
      return null;
    }
    setState('starting');
    // Create and resume the audio context inside the tap, before any await, or iOS keeps it suspended.
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctxRef.current = new Ctx();
    }
    const ctx = ctxRef.current;
    void ctx.resume();
    try {
      if (!streamRef.current) {
        streamRef.current = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true },
        });
        const source = ctx.createMediaStreamSource(streamRef.current);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 2048;
        source.connect(analyser);
        analyserRef.current = analyser;
      }
    } catch {
      setState('denied');
      return null;
    }
    await ctx.resume();
    const analyser = analyserRef.current!;
    const stream = streamRef.current!;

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

    return new Promise<Recording>((resolve) => {
      let raf = 0;
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        cancelAnimationFrame(raf);
        stopRef.current = null;
        setState('idle');
        const settle = (audioUrl?: string) => resolve({ track, audioUrl });
        if (recorder && recorder.state !== 'inactive') {
          recorder.onstop = () => {
            if (urlRef.current) URL.revokeObjectURL(urlRef.current);
            urlRef.current = chunks.length ? URL.createObjectURL(new Blob(chunks, { type: recorder!.mimeType })) : null;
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
        const hz = detectPitch(frame, ctx.sampleRate);
        track.push({ t: now / 1000, hz, rms: level });
        if (hz !== null && level > SILENCE_RMS * 1.5) {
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

  return { state, live, record, stop };
}
