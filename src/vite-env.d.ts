/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/react" />

declare const __APP_VERSION__: string;
declare const __APP_BUILT_AT__: string;

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_ANON_KEY?: string;
  /** Set when building the claude.ai artifact copy, where the microphone is blocked. */
  readonly VITE_NO_MIC?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
