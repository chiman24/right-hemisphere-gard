// ---------------------------------------------------------------
// Site-wide configuration. Everything else reads from here.
//
// STATUS: awaiting domain + content handoff.
// Outstanding values are marked TODO. Find what's left in the build with:
//   npm run check:placeholders
// ---------------------------------------------------------------
// The About section's pages, rendered as the header's About dropdown.
export const ABOUT_PAGES = [
  {
    label: 'About the GARD',
    href: '/about/',
    summary: 'The Right Hemisphere GARDians: the people who carry the work.'
  },
  {
    label: 'Lived Experience',
    href: '/lived-experience/',
    summary: 'Survivors of right hemisphere stroke, in their own words.'
  }
];

export const SITE = {
  name: 'The Right Hemisphere GARD',

  // The client's chosen line. Hero heading on the home page, and the footer.
  tagline: 'Connection creates clarity',

  // PREVIEW DOMAIN, not the client's. This points at the password-protected
  // demo stack in the developer's own AWS account. Feeds `site` in
  // astro.config.mjs, the canonical tag, and the OG tags — so it has to be
  // committed, since the build runs in CI from this repo. Replace it with the
  // client's real domain on domain day (see DEPLOY.md).
  url: 'https://gard.onwuemene.com',

  description:
    'The Right Hemisphere GARD brings survivors, families, clinicians, and researchers together to share knowledge, strengthen resources, and help shape work that reflects lived experience.',

  // Primary navigation. The client's rule is no more than five top-level
  // pages, so check that before adding an item here.
  //
  // `key: true` gives Resources the strongest emphasis: resource access is the
  // site's main goal.
  //
  // `children` turns an item into a link-plus-disclosure pair in the header.
  nav: [
    { label: 'Home', href: '/' },
    { label: 'About', href: '/about/', children: ABOUT_PAGES },
    { label: 'Resources', href: '/resources/', key: true },
    { label: 'Events', href: '/events/' },
    { label: 'Get Involved', href: '/get-involved/' }
  ],

  // The donation platform is not confirmed. While `enabled` is false the header
  // shows a non-interactive placeholder chip and the footer says so in words —
  // the brief forbids publishing a dead or "coming soon" payment link.
  // On activation: set `enabled: true` and `url` to the external destination.
  donate: {
    enabled: false,
    url: null,
    label: 'Support the Right Hemisphere GARD'
  },

  // Brief, Footer Structure: a medical-information disclaimer is required.
  disclaimer:
    'The Right Hemisphere GARD website provides general educational information. It is not medical advice, diagnosis, or treatment, and it is not an emergency service. Contact a qualified clinician for individual guidance. In an emergency, contact local emergency services.',

  // TODO: approved institutional affiliations, funders, or acknowledgments.
  acknowledgment: null
};
