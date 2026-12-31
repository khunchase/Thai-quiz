import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'
import { defineConfig, type Plugin } from 'vite'
import { execSync } from 'node:child_process'

// Identifies this build: short git commit + build time. Baked into the app
// (shown in Settings) and also written to /version.json, which is never
// precached, so the app can ask the server what the latest build is.
function gitCommit(): string {
  try {
    return execSync('git rev-parse --short HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
  } catch {
    const sha = process.env.VERCEL_GIT_COMMIT_SHA ?? process.env.COMMIT_REF ?? process.env.GITHUB_SHA ?? ''
    return sha.slice(0, 7) || 'dev'
  }
}
const BUILD_INFO = { version: gitCommit(), builtAt: new Date().toISOString() }

function versionJson(): Plugin {
  return {
    name: 'version-json',
    apply: 'build',
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify(BUILD_INFO) })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(BUILD_INFO.version),
    __APP_BUILT_AT__: JSON.stringify(BUILD_INFO.builtAt),
  },
  build: {
    rolldownOptions: {
      output: {
        // The words, their example sentences and the sentence quizzes get files of their own: in one file with the code they pass the 2 MB that the
        // service worker will save for offline use. Every file stays near 1 MB, which leaves room for
        // more words. A group takes what it imports along, so the files example-sentences.ts imports go first.
        codeSplitting: {
          groups: [
            { name: 'examples', test: /src[\\/]data[\\/](example-sentences|second-examples)/, priority: 2 },
            { name: 'more-examples', test: /src[\\/]data[\\/]more-examples/, priority: 3 },
            { name: 'added-examples', test: /src[\\/]data[\\/]added-examples/, priority: 3 },
            { name: 'sentence-quizzes', test: /src[\\/]data[\\/](word-order|replies|connector-usage|conjunctions)/, priority: 2 },
            { name: 'sentence-meanings', test: /src[\\/]data[\\/](sentence-meanings|joined-words)/, priority: 2 },
            { name: 'words', test: /src[\\/]data[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  plugins: [
    versionJson(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'icons.svg'],
      manifest: {
        name: 'Thai Word Quiz',
        short_name: 'Thai Quiz',
        description: 'Learn Thai vocabulary, tones and sentences — works offline.',
        theme_color: '#0F1A14',
        background_color: '#0F1A14',
        display: 'standalone',
        start_url: '/',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
      },
    }),
  ],
})
