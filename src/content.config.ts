import { defineCollection, type SchemaContext } from 'astro:content';
import { z } from 'zod';
import { glob } from 'astro/loaders';
import { endOfZonedDay, endOfZonedMonth, isAllDayValue, zonedToInstant } from './lib/datetime';

/* Who an event is for. A typo fails the build instead of quietly creating a
   new audience. */
const AUDIENCES = ['survivor-family', 'clinician-researcher', 'donor-supporter', 'all'] as const;

/* The five resource types the client asked the Resources page to be grouped
   by. The page's group headings and order live in src/pages/resources.astro;
   the card's labels live in ResourceCard.astro. */
const RESOURCE_TYPES = [
  'research-article',
  'brochure-guide',
  'book',
  'video',
  'research-participation'
] as const;

const resources = defineCollection({
  loader: glob({ base: './src/content/resources', pattern: '**/*.md' }),
  schema: z
    .object({
      title: z.string(),
      summary: z.string(),
      type: z.enum(RESOURCE_TYPES),
      source: z.string(),
      // Written by Right GARDians. Shown as a tag on the card.
      gardianAuthored: z.boolean().default(false),

      publishedDate: z.coerce.date().optional(),
      reviewedDate: z.coerce.date().optional(),

      // Exactly one of these two decides how the resource is reached.
      externalUrl: z.url().optional(),
      downloadFile: z.string().optional(),

      fileType: z.string().optional(),
      fileSize: z.string().optional(),

      accessibilityNote: z.string().optional(),

      // Display order within its type group. Lower sorts first.
      order: z.number().int().default(100),

      // Brief, Governance Rules: permission/licence must be recorded before a
      // third-party document is hosted.
      rightsStatus: z.string(),

      // Set while a record is still awaiting client-supplied file or metadata.
      // Rendered as visible pending copy and caught by check-placeholders.
      pending: z.string().optional()
    })
    .refine((d) => (d.pending ? true : Boolean(d.externalUrl) !== Boolean(d.downloadFile)), {
      message:
        'A resource needs exactly one of externalUrl or downloadFile — unless `pending` explains why neither exists yet.',
      path: ['externalUrl']
    })
    .refine((d) => !d.downloadFile || (d.fileType && d.fileSize), {
      message:
        'Downloads must declare fileType and fileSize — the brief requires showing both before selection.',
      path: ['fileSize']
    })
});

/* Where an event happens. Drives what else the schema demands: an in-person
   event without a venue, or an online one without a joining route, is a dead
   end for whoever is trying to attend. */
const EVENT_FORMATS = ['in-person', 'online', 'hybrid'] as const;

/* Anything other than `scheduled` is announced in words on the card — never by
   colour or styling alone. */
const EVENT_STATUS = ['scheduled', 'cancelled', 'postponed'] as const;

/* How precisely the date is known. `month` is for an event announced for a
   month but not yet scheduled to a day: author it as a bare year-month
   (`start: 2027-05`) and the card says "May 2027" rather than inventing a
   first-of-the-month date that nobody agreed to. */
const DATE_PRECISION = ['day', 'month'] as const;

const events = defineCollection({
  // `[^_]*` so `_template.md` documents the format without being published.
  loader: glob({ base: './src/content/events', pattern: '**/[^_]*.md' }),
  /* Function form so `image()` is in scope. It resolves the path, fails the
     build if the file is missing, and gives the card real dimensions so the
     layout does not shift once the image loads. */
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),

      // Machine-readable, so the page can render <time datetime> and sort
      // reliably. A date alone means midnight UTC; add a time for timed events.
      start: z.coerce.date(),
      end: z.coerce.date().optional(),

      // IANA zone, shown to visitors so "2pm" is unambiguous. Events are not
      // all local to one place and the site has no single timezone of record.
      timezone: z.string().default('America/New_York'),

      // day | month — see DATE_PRECISION above.
      datePrecision: z.enum(DATE_PRECISION).default('day'),

      format: z.enum(EVENT_FORMATS),
      venue: z.string().optional(),
      joinUrl: z.url().optional(),
      registrationUrl: z.url().optional(),
      // Overrides the button wording. The default reads "Register", which is
      // wrong for a link that is really a fundraising or information page.
      ctaLabel: z.string().optional(),

      audiences: z.array(z.enum(AUDIENCES)).nonempty(),

      status: z.enum(EVENT_STATUS).default('scheduled'),
      // Required when status is not `scheduled`: a cancelled event with no
      // explanation is worse than no listing at all.
      statusNote: z.string().optional(),

      /* An event flyer or poster. Optional, but if there is one it must carry
         alt text and a rights record: an image with no alt is unusable to
         anyone who cannot see it, and the brief requires permission to be on
         file before third-party material is hosted — a flyer is someone
         else's artwork, usually with someone else's photographs in it. */
      flyer: image().optional(),
      flyerAlt: z.string().optional(),
      flyerCredit: z.string().optional(),
      // Not rendered: records who owns the flyer and whether we may use it.
      flyerRights: z.string().optional(),

      // Same convention as resources: visible pending copy, and picked up by
      // check-placeholders so it cannot ship unnoticed.
      pending: z.string().optional()
    })
    .refine((d) => !d.flyer || (d.flyerAlt && d.flyerCredit && d.flyerRights), {
      message:
        'A flyer needs `flyerAlt`, `flyerCredit` and `flyerRights` — alt text so it is not lost on anyone who cannot see it, and a rights record because the brief requires permission before third-party material is hosted.',
      path: ['flyerAlt']
    })
    .refine((d) => d.datePrecision === 'day' || (isAllDayValue(d.start) && d.start.getUTCDate() === 1), {
      message:
        'A month-precision event must be authored as a bare year-month (start: 2027-05), so no specific day is implied.',
      path: ['start']
    })
    .refine((d) => d.datePrecision === 'day' || !d.end, {
      message: 'A month-precision event cannot carry an `end` — its days are not known yet.',
      path: ['end']
    })
    .refine((d) => !d.end || d.end >= d.start, {
      message: 'An event cannot end before it starts.',
      path: ['end']
    })
    .refine((d) => d.format === 'online' || d.pending || d.venue, {
      message: 'In-person and hybrid events need a `venue` — otherwise nobody can attend.',
      path: ['venue']
    })
    .refine((d) => d.format === 'in-person' || d.pending || d.joinUrl || d.registrationUrl, {
      message:
        'Online and hybrid events need a `joinUrl` or `registrationUrl` — otherwise there is no way in.',
      path: ['joinUrl']
    })
    .refine((d) => d.status === 'scheduled' || Boolean(d.statusNote), {
      message: 'A cancelled or postponed event must carry a `statusNote` explaining what happened.',
      path: ['statusNote']
    })
    /* Resolve authored wall-clock times to real instants here, at the data
       boundary, so every consumer — the card, the page's upcoming/past split,
       and the client-side freshness check — agrees. Doing it per-consumer is
       how the three drift apart. */
    .transform((d) => {
      const allDay = isAllDayValue(d.start);
      const start = allDay ? d.start : zonedToInstant(d.start, d.timezone);
      const end = d.end
        ? isAllDayValue(d.end)
          ? endOfZonedDay(d.end, d.timezone)
          : zonedToInstant(d.end, d.timezone)
        : undefined;

      /* When the event stops being upcoming. Derived once, here, so the card,
         the page's upcoming/past split, and the client-side freshness check
         cannot disagree — and so a date-only event stays listed for the whole
         of the day it actually runs on, rather than going stale at midnight. */
      const endsAt =
        end ??
        (d.datePrecision === 'month'
          ? endOfZonedMonth(d.start, d.timezone)
          : allDay
            ? endOfZonedDay(d.start, d.timezone)
            : start);

      return { ...d, allDay, start, end, endsAt };
    })
});

/* --- people and stories -------------------------------------------------

   Both collections carry portraits, and the choice to publish full names and
   portraits means the brief's governance rules bite hard: a portrait needs a
   documented release, and a story needs documented informed consent. Both are
   enforced below rather than left to a checklist. */

/* Shared portrait fields. Identical rule to `flyer` on events: an image with no
   alt is unusable to anyone who cannot see it, and the brief requires
   permission on file before a likeness is published. */
const portraitFields = (image: SchemaContext['image']) => ({
  portrait: image().optional(),
  portraitAlt: z.string().optional(),
  // Not rendered. Who is pictured, and whether a signed release exists.
  portraitRights: z.string().optional()
});

const hasPortraitPaperwork = (d: {
  portrait?: unknown;
  portraitAlt?: string;
  portraitRights?: string;
}) => !d.portrait || Boolean(d.portraitAlt && d.portraitRights);

const PORTRAIT_MESSAGE =
  'A portrait needs `portraitAlt` and `portraitRights` — alt text so it is not lost on anyone who cannot see it, and a signed release on file, which the brief requires before publishing a likeness.';

const gardians = defineCollection({
  loader: glob({ base: './src/content/gardians', pattern: '**/[^_]*.md' }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        // Both optional while the client confirms them. Use `pending` to say
        // what is outstanding.
        roleTitle: z.string().optional(),
        bio: z.string().optional(),

        ...portraitFields(image),

        order: z.number().int().default(100),
        pending: z.string().optional()
      })
      .refine(hasPortraitPaperwork, { message: PORTRAIT_MESSAGE, path: ['portraitAlt'] })
});

/* A survivor's contribution.

   NOTE ON PROMPTS: contributors were given question prompts, but the content
   the client sends may not keep that shape. So `prompt` is a plain string on
   each response — no shared vocabulary, no enum, nothing else referencing it.
   Anything that does not fit a question-and-answer form goes in the Markdown
   body instead, which renders as prose. If the prompts turn out not to apply,
   delete `responses` here and its branch in StoryEntry.astro; nothing else
   knows about them. */
const stories = defineCollection({
  loader: glob({ base: './src/content/stories', pattern: '**/[^_]*.md' }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        // When they gave it to us. Shown, so a reader knows how current it is.
        sharedDate: z.coerce.date(),
        intro: z.string().optional(),
        // Pulled out large. Must be their words, never an editor's summary.
        pullQuote: z.string().optional(),
        category: z.string().optional(),

        responses: z
          .array(
            z.object({
              prompt: z.string(),
              response: z.string(),
              // The page shows only featured answers (pick two, from different
              // questions). With none featured it falls back to the first two.
              featured: z.boolean().default(false)
            })
          )
          .nonempty()
          .optional(),

        /* Brief, Content Safeguards: "Do not publish personal medical details
           without documented informed permission" and "establish a consent,
           review, and withdrawal process before publishing stories." */
        consentOnFile: z.boolean(),
        consentNote: z.string(),

        ...portraitFields(image),

        order: z.number().int().default(100),
        pending: z.string().optional()
      })
      .refine(hasPortraitPaperwork, { message: PORTRAIT_MESSAGE, path: ['portraitAlt'] })
      .refine((d) => d.consentOnFile || d.pending, {
        message:
          'A story cannot be published without documented consent. Set `consentOnFile: true` once the release is signed, or use `pending` to say why it is not yet.',
        path: ['consentOnFile']
      })
});

export const collections = { resources, events, gardians, stories };
