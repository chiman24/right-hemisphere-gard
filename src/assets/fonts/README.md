# Vendored webfonts

Three woff2 files, self-hosted per the design brief ("Use self-hosted font files when
licensing permits, subset only as needed"). Both families are SIL Open Font License 1.1.

| File | Family | Provenance |
|---|---|---|
| `source-serif-4-latin-standard-normal.woff2` | Source Serif 4 | `@fontsource-variable/source-serif-4` |
| `source-sans-3-latin-wght-normal.woff2` | Source Sans 3 | `@fontsource-variable/source-sans-3` |
| `source-sans-3-latin-wght-italic.woff2` | Source Sans 3 | `@fontsource-variable/source-sans-3` |

All are the **latin** subset; the cyrillic/greek/vietnamese subsets are dead weight for
English-only copy, and a latin-ext character (Ō, ł) falls back per-glyph to
Georgia/Arial, which is acceptable.

Source Sans 3 uses the **`wght`** build (weight axis only). Source Serif 4 must use the
**`standard`** build (122KB, byte-identical to the `opsz` build), NOT the smaller 50KB
`wght` build: `standard` carries the **optical size axis**, and browsers default to
`font-optical-sizing: auto`. At the hero's 67px the browser requests `opsz` ~60, where
Source Serif 4 thins its strokes and raises stroke contrast. The `wght`-only build has
no such axis, so it stays frozen at the text-size design and renders visibly heavier
than the approved mockup. The extra 72KB buys that.

Serif italic is deliberately absent — nothing in the design sets a serif italic.

Declared in `src/styles/fonts.css`, which Astro fingerprints into `_astro/` so the
deploy workflow's `immutable` cache header is safe.

## Refreshing

```bash
npm i -D @fontsource-variable/source-serif-4 @fontsource-variable/source-sans-3
cp node_modules/@fontsource-variable/source-serif-4/files/source-serif-4-latin-standard-normal.woff2 src/assets/fonts/
cp node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-{normal,italic}.woff2 src/assets/fonts/
npm uninstall @fontsource-variable/source-serif-4 @fontsource-variable/source-sans-3
```

The packages are not kept as dependencies: nothing imports them at build time, and the
brief asks for unused packages to be removed before launch.
