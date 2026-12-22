import { afterEach, describe, expect, it, vi } from 'vitest';
import indexHtml from '../../index.html?raw';
import { applyLook, resolveLook } from './look';

const CASES = [
  { look: 'dark', phoneIsLight: true, shown: 'dark' },
  { look: 'light', phoneIsLight: false, shown: 'light' },
  { look: 'auto', phoneIsLight: true, shown: 'light' },
  { look: 'auto', phoneIsLight: false, shown: 'dark' },
] as const;

/** The little of a page that choosing a look touches. */
function stubPage() {
  const themeColor = { content: '' };
  const root = { dataset: {} as Record<string, string> };
  return { root, themeColor, documentElement: root, querySelector: () => themeColor };
}

/** Runs the script in index.html's head as the browser would, before anything is drawn. */
function firstPaint(saved: string | null, phoneIsLight: boolean) {
  const script = /<script>([\s\S]*?)<\/script>/.exec(indexHtml)![1];
  const page = stubPage();
  new Function('document', 'localStorage', 'matchMedia', script)(
    page,
    { getItem: (key: string) => (key === 'thai-quiz-settings' ? saved : null) },
    (query: string) => ({ matches: query === '(prefers-color-scheme: light)' && phoneIsLight })
  );
  return page;
}

const savedLook = (look: unknown) => JSON.stringify({ state: { settings: { look } }, version: 1 });

describe('resolveLook', () => {
  it.each(CASES)('$look on a phone set to light=$phoneIsLight shows $shown', ({ look, phoneIsLight, shown }) => {
    expect(resolveLook(look, phoneIsLight)).toBe(shown);
  });
});

describe('the first paint, from index.html', () => {
  afterEach(() => vi.unstubAllGlobals());

  it.each(CASES)('$look on a phone set to light=$phoneIsLight shows $shown', ({ look, phoneIsLight, shown }) => {
    const page = firstPaint(savedLook(look), phoneIsLight);
    expect(page.root.dataset.look).toBe(shown);

    // The app must not change anything when it takes over.
    const app = stubPage();
    vi.stubGlobal('document', app);
    applyLook(shown);
    expect(app.root.dataset).toEqual(page.root.dataset);
    expect(app.themeColor.content).toBe(page.themeColor.content);
  });

  it.each([
    ['nothing saved', null],
    ['settings saved before looks existed', JSON.stringify({ state: { settings: { audioEnabled: true } }, version: 1 })],
    ['an unknown look', savedLook('bold')],
    ['broken settings', '{"state":'],
    ['empty settings', 'null'],
  ])('is dark with %s', (_, saved) => {
    expect(firstPaint(saved, true).root.dataset.look).toBe('dark');
  });

  it('is chosen before the app and its styles load', () => {
    expect(indexHtml.indexOf('<script>')).toBeGreaterThan(indexHtml.indexOf('name="theme-color"'));
    expect(indexHtml.indexOf('<script>')).toBeLessThan(indexHtml.indexOf('type="module"'));
  });
});
