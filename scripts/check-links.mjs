#!/usr/bin/env node
/**
 * Checks every internal link in the build output.
 *
 * Walks dist/**\/*.html, collects root-relative `href` and `src` values, and
 * confirms each one maps to a file in dist/. `#fragment` targets are checked
 * against the ids on the destination page. External links are not checked
 * here: they need the network, and some sites refuse automated requests.
 *
 * Run after `npm run build`. Exits 1 if anything is broken.
 */
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const exists = async (path) => {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
};

/* Map a URL path to the file a static host would serve for it. */
async function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath);
  const candidates = clean.endsWith('/')
    ? [join(DIST, clean, 'index.html')]
    : [join(DIST, clean), join(DIST, clean, 'index.html'), join(DIST, `${clean}.html`)];
  for (const file of candidates) if (await exists(file)) return file;
  return null;
}

const pages = new Map();
for await (const file of walk(DIST)) pages.set(file, await readFile(file, 'utf8'));

const idsOf = (html) => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

const broken = [];
let checked = 0;

for (const [file, html] of pages) {
  const page = '/' + relative(DIST, file).replace(/index\.html$/, '');
  for (const [, attr, value] of html.matchAll(/\s(href|src|srcset)="([^"]+)"/g)) {
    // srcset lists "url width" pairs; take each url.
    const urls = attr === 'srcset' ? value.split(',').map((part) => part.trim().split(/\s+/)[0]) : [value];
    for (const url of urls) {
      if (url.startsWith('#')) {
        checked++;
        if (url.length > 1 && !idsOf(html).has(url.slice(1))) broken.push({ page, url, why: 'no such id on this page' });
        continue;
      }
      if (!url.startsWith('/') || url.startsWith('//')) continue;
      checked++;
      const [pathAndQuery, fragment] = url.split('#');
      const path = pathAndQuery.split('?')[0];
      const target = await resolve(path);
      if (!target) {
        broken.push({ page, url, why: 'no file in dist/' });
      } else if (fragment && target.endsWith('.html') && !idsOf(pages.get(target) ?? '').has(fragment)) {
        broken.push({ page, url, why: `no id "${fragment}" on target page` });
      }
    }
  }
}

if (broken.length === 0) {
  console.log(`check-links: ${checked} internal links across ${pages.size} pages, none broken.`);
  process.exit(0);
}

console.error(`\ncheck-links: ${broken.length} broken internal link(s)\n`);
for (const { page, url, why } of broken) console.error(`  ${page}  ->  ${url}  (${why})`);
console.error('');
process.exit(1);
