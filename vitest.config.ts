import { defineConfig } from 'vitest/config';

// Separate from vite.config.ts so the PWA plugin doesn't load in tests.
export default defineConfig({
  // Some tests build hundreds of rounds from the whole deck, which takes a while on a busy machine.
  test: { testTimeout: 30_000, environment: 'node', include: ['src/**/*.test.ts'], setupFiles: ['src/test-setup.ts'] },
});
