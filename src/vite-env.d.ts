/// <reference types="vite/client" />

declare module 'virtual:asset-manifest' {
  const manifest: Record<string, { w?: number; h?: number; v?: string }>;
  export default manifest;
}

interface ImportMetaEnv {
  readonly VITE_TURNSTILE_SITE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
