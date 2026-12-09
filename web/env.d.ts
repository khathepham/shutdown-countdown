/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** "true" to serve sample data from src/mocks instead of calling the API. */
  readonly VITE_USE_MOCKS?: string
  /** Base path for API calls in the browser. Defaults to "/api". */
  readonly VITE_API_BASE?: string
  /** Dev server only: where /api is proxied. Defaults to http://localhost:8000. */
  readonly VITE_API_TARGET?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
