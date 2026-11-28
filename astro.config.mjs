// Dépôt : Leonessa2/gazette — fichier : astro.config.mjs (28/11/2026)
import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://vevefrance.fr',
  trailingSlash: 'always',          // même barre finale que le WordPress (A.1)
  build: { format: 'directory', inlineStylesheets: 'never' },
  compressHTML: true,
});
