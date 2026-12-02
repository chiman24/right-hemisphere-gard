# Developer notes

Technical notes on the site's content and code. For running the site locally,
see [README.md](README.md). For infrastructure and deploys, see
[DEPLOY.md](DEPLOY.md).

The site is built with [Astro](https://astro.build) and is fully static.

```bash
npm install
npm run dev                    # local preview at localhost:4321
npm run check                  # astro check (TypeScript strict)
npm run build
npm run check:placeholders     # what content is still outstanding
npm run check:links            # internal and external links
```

Outstanding content is deliberately visible on the page so reviewers can see
what is missing. `check:placeholders` lists all of it from the build output.

## Source material

- `docs/The-Right-Hemisphere-GARD-Website-Design-Brief.docx`: strategy, copy
  direction and accessibility targets. The client has since changed the site
  structure to five top-level pages, so the brief's sitemap is out of date.
- `docs/mockup-3-commons.html`: "Direction C: The Commons", the approved visual
  direction. `src/styles/global.css` is a port of it.
- `docs/upcoming-events.pdf`: client-supplied source for `src/content/events/`.

`docs/` is source material only and nothing in it is served. Files that visitors
download live in `public/resources/` and are referenced from a resource record's
`downloadFile` as a root-absolute path (`/resources/Name.pdf`).

## Scope rules from the client

- No more than five top-level pages in the navigation.
- The site is informational only. No forms, story submission or contact capture
  until someone is available to monitor them.

## Notes

- **Adding a page**: create `src/pages/whatever.astro` and add it to `nav` in
  `src/site.config.mjs`. If it goes in the About dropdown, add it to
  `ABOUT_PAGES` instead; the header renders `children` automatically.
  **Re-measure the nav breakpoint afterwards**: it is a hard number in two
  places in `Header.astro`, and every added label pushes the masthead row wider.
- **Adding an event**: copy `src/content/events/_template.md` to a real slug and
  fill it in. Files starting with `_` are excluded from the collection. Times
  are authored as **local wall-clock plus an IANA `timezone`**
  (`start: 2027-06-02T09:00:00`, `timezone: America/Chicago` means 9am in
  Chicago). `src/lib/datetime.ts` resolves that to a real instant and handles
  DST, so do not hand-write UTC offsets. The schema rejects an in-person event
  with no venue, an online one with no way to join, an end before its start, and
  a cancellation with no explanation. For an event announced for a month but not
  yet scheduled to a day, write a bare year-month (`start: 2027-05`) with
  `datePrecision: 'month'`. `ctaLabel` overrides the button wording, which
  otherwise reads "Register". An event can carry a flyer: put the image in
  `src/assets/events/` and set `flyer`, which then requires `flyerAlt`,
  `flyerCredit` and `flyerRights`.
- **Events and staleness**: "upcoming" is computed at build time, so on a static
  site it is only accurate as of the last deploy. `src/pages/events.astro` ships
  a small script that re-checks against the visitor's clock and moves anything
  that has since passed. To keep the HTML itself fresh, add a `schedule:`
  trigger to `.github/workflows/deploy.yml`. This is deliberately not enabled,
  since it means a deploy every day.
- **Adding a resource**: drop a Markdown file in `src/content/resources/`. The
  schema in `src/content.config.ts` is validated at build time: a download
  without `fileType`/`fileSize`, or a record with both `externalUrl` and
  `downloadFile`, fails the build. `order` sets position in listings. If it is a
  download, put the file in `public/resources/` and point `downloadFile` at
  `/resources/<filename>`. `rightsStatus` must record the permission **before**
  a third-party document is hosted.
- **Adding a GARDian or a story**: copy the `_template.md` in
  `src/content/gardians/` or `src/content/stories/`. Two build-time guards
  apply: a story fails to build unless `consentOnFile` is true or `pending`
  explains why not, and a portrait fails unless it carries alt text and a rights
  record. The `add-gardian-headshot` skill in `.claude/skills/` walks through
  adding a portrait.
- **Stories show curated answers.** `StoryEntry.astro` renders only the
  responses marked `featured: true`, and falls back to the first two when none
  are marked. To change the picks, move the flag in the story's Markdown file.
- **The story prompts are deliberately not modelled.** `prompt` is a plain
  string on each response with no shared vocabulary and nothing else referencing
  it. To drop the prompt shape entirely, delete `responses` from the schema and
  its branch in `StoryEntry.astro`.
- **Design tokens**: `src/styles/global.css`. Cross-page utilities live there
  too; anything used by one component belongs in that component's scoped
  `<style>`.
- **Fonts**: self-hosted, vendored in `src/assets/fonts/`. See the README there
  for provenance and how to refresh them. No third-party font CDN.
- **The Adapted Sports Day flyer is cleared.** The client confirmed on
  2026-09-02 that it is already publicly distributed and that every subject has
  signed a release; `flyerRights` in the event's Markdown records that.
- **The Heart Walk link is not the donate button.** It links to a third-party
  American Heart Association fundraising page and is unrelated to
  `donate.enabled`, which governs the GARD's own platform.
- **Activating the donation link**: set `donate.enabled` and `donate.url` in
  `src/site.config.mjs`. Do not publish a "coming soon" payment link.
- **No sitemap yet**: deferred to domain day, see [DEPLOY.md](DEPLOY.md).
