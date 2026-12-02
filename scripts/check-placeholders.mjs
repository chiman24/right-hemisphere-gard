#!/usr/bin/env node
/**
 * Reports unresolved placeholders in the build output.
 *
 * The brief requires that production builds "fail or flag unresolved required
 * placeholders", and that no placeholder biographies, affiliations, donation
 * claims, or resource metadata reach production.
 *
 * Default: report and exit 0 — placeholders are expected while the site is
 * pre-launch, and the list belongs in the deploy log where reviewers see it.
 * With --strict: exit 1 if anything is found. Flip CI to --strict on domain day.
 */
import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIST = fileURLToPath(new URL('../dist/', import.meta.url));
const strict = process.argv.includes('--strict');

const PATTERNS = [
  { label: 'Unfilled config value', re: /\bTODO\b/g },
  { label: 'Placeholder domain', re: /right-hemisphere-gard\.invalid/g },
  { label: 'Bracketed placeholder', re: /\[[^\]\n]{0,80}placeholder[^\]\n]{0,80}\]/gi },
  { label: 'Awaiting content', re: /\[Awaiting approved copy[^\]\n]*\]/g },
  { label: 'Missing metadata', re: /\[(?:date|file type|≈ size)\]/g },
  { label: 'Pending record', re: /Placeholder: /g },
  /* Placeholder biographies and survivor accounts. The brief forbids either
     reaching production. Every placeholder record also carries a `pending`
     note caught above, so this is the second net: it fires on lorem text whose
     `pending` was removed. Matching only the literal words "lorem ipsum" would
     miss most of a lorem passage, hence the wider marker set. */
  {
    label: 'Lorem ipsum',
    re: /\b(lorem ipsum|dolor sit amet|consectetur|adipiscing|eiusmod|incididunt|quis nostrud|excepteur|perspiciatis|accusantium|doloremque|voluptatem)\b/gi
  }
];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else if (entry.name.endsWith('.html')) yield path;
  }
}

const findings = [];
let total = 0;

for await (const file of walk(DIST)) {
  const text = await readFile(file, 'utf8');
  for (const { label, re } of PATTERNS) {
    const matches = text.match(re);
    if (!matches) continue;
    findings.push({ label, file: relative(DIST, file), count: matches.length });
    total += matches.length;
  }
}

if (total === 0) {
  console.log('check-placeholders: no unresolved placeholders in dist/.');
  process.exit(0);
}

console.log(`\ncheck-placeholders: ${total} unresolved placeholder(s) in dist/\n`);

const byLabel = new Map();
for (const row of findings) {
  if (!byLabel.has(row.label)) byLabel.set(row.label, []);
  byLabel.get(row.label).push(row);
}

for (const [label, rows] of byLabel) {
  console.log(`  ${label}`);
  for (const { file, count } of rows.sort((a, b) => a.file.localeCompare(b.file))) {
    console.log(`    ${String(count).padStart(3)} x  ${file}`);
  }
  console.log('');
}

if (strict) {
  console.error('check-placeholders: failing because --strict was passed.\n');
  process.exit(1);
}
console.log('These are expected before launch. Run with --strict to fail on them.\n');
