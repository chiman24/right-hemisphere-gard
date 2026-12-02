/**
 * Event times are authored as naive wall-clock values — `2027-06-02T09:00:00`
 * with `timezone: America/Chicago` means nine in the morning in Chicago.
 *
 * YAML parses a value with no offset as UTC, so without this the site would
 * render that as 4:00 AM CDT. Asking authors to write explicit offsets instead
 * would push DST arithmetic onto whoever maintains the content, and a wrong
 * offset fails silently — so the conversion lives here.
 */

/** A date-only value parses as exactly midnight UTC: treat it as all-day. */
export function isAllDayValue(d: Date): boolean {
  return d.getUTCHours() === 0 && d.getUTCMinutes() === 0 && d.getUTCSeconds() === 0;
}

/**
 * Reinterpret a naive datetime — one whose UTC fields hold the intended
 * wall-clock reading — as that reading in `timeZone`, and return the real
 * instant.
 *
 * Works by formatting the naive value in the target zone, measuring how far
 * the result drifted, and subtracting that drift. Because the offset is
 * resolved for that specific date, DST is handled without a lookup table.
 */
export function zonedToInstant(naive: Date, timeZone: string): Date {
  const guess = naive.getTime();

  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
    .formatToParts(new Date(guess))
    .reduce<Record<string, string>>((acc, p) => {
      acc[p.type] = p.value;
      return acc;
    }, {});

  const asIfUtc = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day),
    // Intl emits "24" for midnight under hour12:false in some engines.
    Number(parts.hour) % 24,
    Number(parts.minute),
    Number(parts.second)
  );

  return new Date(guess - (asIfUtc - guess));
}

/**
 * The last instant of the calendar day `dateOnly` names, in `timeZone`.
 *
 * An all-day event has no clock time, so "is it over?" has to mean "has its
 * day finished where it happens?" — otherwise a date-only event authored as
 * midnight UTC counts as past for the whole of the day it actually runs on.
 */
export function endOfZonedDay(dateOnly: Date, timeZone: string): Date {
  const naive = new Date(
    Date.UTC(dateOnly.getUTCFullYear(), dateOnly.getUTCMonth(), dateOnly.getUTCDate(), 23, 59, 59)
  );
  return zonedToInstant(naive, timeZone);
}

/** The last instant of the calendar month `dateOnly` falls in, in `timeZone`. */
export function endOfZonedMonth(dateOnly: Date, timeZone: string): Date {
  // Day 0 of the following month is the last day of this one.
  const lastDay = new Date(Date.UTC(dateOnly.getUTCFullYear(), dateOnly.getUTCMonth() + 1, 0));
  return endOfZonedDay(lastDay, timeZone);
}
