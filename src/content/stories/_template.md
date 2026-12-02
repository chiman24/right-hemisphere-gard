---
# Copy this file to a real slug and fill it in. Files starting with `_` are
# excluded by the collection's glob, so this template is never published.
#
# NOTHING GOES ON THIS PAGE WITHOUT A SIGNED RELEASE. `consentOnFile` must be
# true before a story can build, and the brief also requires a review and
# withdrawal process: the contributor sees the page before it goes live and
# can ask for it to come down at any time.

name: 'Full Name'
sharedDate: 2026-07-02
category: 'Stroke Survivor'
# intro: >-
#   One sentence of context in the editor's voice — who they are, not what
#   happened to them. Keep medical detail out unless they put it there
#   themselves and the release covers it.

# # Their words, pulled out at size. Never an editor's paraphrase.
# pullQuote: 'A sentence they actually said.'

# The contributors were given question prompts. If the content that comes back
# uses them, put each pair here and the page renders the question above the
# answer. If it does not, delete `responses` entirely and write the story in
# the Markdown body below instead — the page handles either, or both.
#
# The page shows only the answers marked `featured: true`: pick two, from
# different questions. With none marked, the first two are shown. Change the
# picks by moving the flag; no code change is needed. Leave out blank answers,
# and caregiver-only questions answered by a survivor.
responses:
  - prompt: 'What changed first, and when did you notice?'
    featured: true
    response: >-
      Their answer, in their words.
  - prompt: 'What do people most often misunderstand?'
    featured: true
    response: >-
      Their answer, in their words.

consentOnFile: true
consentNote: 'Signed release on file, dated YYYY-MM-DD. Reviewed by the contributor on YYYY-MM-DD.'

order: 10

# Optional portrait — same rules as gardians. Without one the page renders a
# labelled placeholder plate and still reads correctly.
# portrait: '../../assets/stories/full-name.webp'
# portraitAlt: 'Full Name, photographed ...'
# portraitRights: 'Signed release on file, dated YYYY-MM-DD.'

# pending: 'Placeholder: awaiting the contributor's approved text.'
---

Anything that does not fit a question-and-answer shape goes here, as ordinary
Markdown, and renders as prose beneath the responses.
