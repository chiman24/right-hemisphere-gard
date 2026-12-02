import { defineConfig } from 'astro/config';
import { SITE } from './src/site.config.mjs';

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'ignore',
  // Astro 7 changed the default to 'jsx', which DELETES newlines adjacent to
  // tags rather than collapsing them to a space. That silently glues inline
  // content together ("...555-0100or email...", buttons with no gap) whenever
  // prose wraps around an <a> across lines. Keep the pre-v7 behaviour so
  // whoever writes the client copy doesn't have to think in JSX whitespace rules.
  compressHTML: true,
  build: {
    format: 'directory'
  }
});
