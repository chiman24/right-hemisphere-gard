---
# Copy this file to a real slug (e.g. `spring-community-conversation.md`) and
# fill it in. Files starting with `_` are excluded by the collection's glob
# pattern, so this template is never published.
#
# The schema in src/content.config.ts validates every field at build time. A
# broken event fails `npm run build` rather than shipping a dead end.

title: 'Community conversation: living with right hemisphere stroke'
# A blank line inside the block starts a new paragraph on the card. Single
# line breaks are just wrapping and fold into spaces, so wrap however you like.
summary: >-
  One or two plain-language sentences on what the event is and who it is for.
  Say what will actually happen, not why it matters.

  A second paragraph, if the first is getting long.

# Date, or date + time for a timed event. `end` is optional.
start: 2026-04-14T18:00:00
end: 2026-04-14T19:30:00
timezone: 'America/New_York'

# in-person | online | hybrid
#   in-person / hybrid  -> `venue` required
#   online     / hybrid -> `joinUrl` or `registrationUrl` required
format: 'online'
# venue: 'Name, street, city'
registrationUrl: 'https://example.org/register'
# joinUrl: 'https://example.org/join'

# One or more of: survivor-family | clinician-researcher | donor-supporter | all
audiences: ['all']

# scheduled | cancelled | postponed
# Anything other than `scheduled` requires a statusNote, shown on the card.
status: 'scheduled'
# statusNote: 'Postponed while a new date is confirmed.'

# Optional flyer or poster, relative to this file. If you set it, all three
# of the fields below are required — the build fails otherwise.
#   flyerAlt     what the image shows, for anyone who cannot see it. Do not
#                just retype the poster: put its facts in `summary` and let
#                the alt describe what the picture adds.
#   flyerCredit  shown under the image.
#   flyerRights  not shown. Who owns it, and whether we have permission.
# flyer: '../../assets/events/my-event-flyer.webp'
# flyerAlt: 'Event flyer showing ...'
# flyerCredit: 'Flyer by ...'
# flyerRights: 'Owned by ...; written permission on file (date).'

# Use while details are still being confirmed. Rendered visibly and caught by
# `npm run check:placeholders`, so it cannot reach production unnoticed.
# pending: 'Placeholder: venue and registration link to be confirmed.'
---
