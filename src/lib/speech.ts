let cachedThaiVoice: SpeechSynthesisVoice | null | undefined;

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

function getThaiVoice(): SpeechSynthesisVoice | null {
  if (!isSpeechSupported()) return null;
  if (cachedThaiVoice !== undefined) return cachedThaiVoice;
  const voices = window.speechSynthesis.getVoices();
  cachedThaiVoice = voices.find((v) => v.lang?.toLowerCase().startsWith('th')) ?? null;
  return cachedThaiVoice;
}

/** Whether the device can read Thai aloud; null while its voices aren't known (some browsers never list them). */
export function hasThaiVoice(): boolean | null {
  if (!isSpeechSupported() || window.speechSynthesis.getVoices().length === 0) return null;
  return getThaiVoice() !== null;
}

/** What's being read out. Kept until it ends: some browsers drop an utterance nobody holds, and never say it ended. */
let current: SpeechSynthesisUtterance | null = null;
const listeners = new Set<() => void>();

function setCurrent(utterance: SpeechSynthesisUtterance | null): void {
  current = utterance;
  listeners.forEach((listener) => listener());
}

export function subscribeSpeaking(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The text being read out, if any. */
export const speakingText = (): string | null => current?.text ?? null;

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
  setCurrent(null);
}

/** `speed` scales the default rate, so 0.5 is half the normal reading speed. */
export function speakThai(text: string, speed = 1): void {
  if (!isSpeechSupported()) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'th-TH';
  utterance.rate = 0.9 * speed;
  const voice = getThaiVoice();
  if (voice) utterance.voice = voice;
  // One cut off by the next reports its end after that one has begun.
  utterance.onend = utterance.onerror = () => {
    if (current === utterance) setCurrent(null);
  };
  setCurrent(utterance);
  window.speechSynthesis.speak(utterance);
}

if (isSpeechSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedThaiVoice = undefined;
  };
}
