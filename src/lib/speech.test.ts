import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => vi.unstubAllGlobals());

it('knows what is being read out, even when the text before it reports its end late', async () => {
  const spoken: { text: string; onend: () => void }[] = [];
  vi.stubGlobal('window', { speechSynthesis: { getVoices: () => [], cancel: () => {}, speak: (u: (typeof spoken)[number]) => spoken.push(u) } });
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    text: string;
    constructor(text: string) {
      this.text = text;
    }
  });
  vi.resetModules();
  const { speakThai, speakingText, stopSpeaking } = await import('./speech');

  speakThai('หนึ่ง');
  speakThai('สอง');
  spoken[0].onend();
  expect(speakingText()).toBe('สอง');
  spoken[1].onend();
  expect(speakingText()).toBeNull();
  speakThai('สาม');
  stopSpeaking();
  expect(speakingText()).toBeNull();
});
