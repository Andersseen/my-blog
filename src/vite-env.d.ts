/// <reference types="vite/client" />

interface ImportMeta {
  /** True only under the Vite dev server; Nitro replaces it with `false` in every build. */
  readonly dev?: boolean;
}

declare module 'virtual:glossa/*' {
  const catalog: Record<string, never>;
  export default catalog;
}
