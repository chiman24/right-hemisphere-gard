# The Right Hemisphere GARD website

This is the website built for The Right Hemisphere GARD. It has five pages: Home,
About (with Lived Experience), Resources, Events and Get Involved.

The GARD plans to rebuild the site on a website builder such as Squarespace or
Wix, so that it can be updated without a developer. This repository is the
reference for that rebuild. Run it on your own computer to see every page, copy
the wording, and read off the colours and fonts.

Website builders cannot import this code. The pages have to be recreated by hand
in the builder, using this site as the model.

- [Run the site on your computer](#run-the-site-on-your-computer)
- [Where everything is](#where-everything-is)
- [Design reference](#design-reference)
- [What is still outstanding](#what-is-still-outstanding)
- [Changing the content here](#changing-the-content-here)
- [Ownership and licence](#ownership-and-licence)

## Run the site on your computer

You need about ten minutes and an internet connection. Nothing here changes the
live website.

### 1. Install Node.js

Node.js is the free program that runs the site.

1. Go to <https://nodejs.org> and download the version marked **LTS**.
2. Open the downloaded file and accept the default options.

You need version 22.12 or newer. Any current LTS download is new enough.

### 2. Get the code

1. On this repository's GitHub page, click the green **Code** button.
2. Click **Download ZIP**.
3. Unzip the file. You get a folder called `right-hemisphere-gard-main`. Move it
   somewhere easy to find, such as your Documents folder.

If you already use Git, you can clone the repository instead.

### 3. Open a terminal in that folder

A terminal is a window where you type commands.

- **Mac:** open the **Terminal** app. Type `cd ` (with a space after it), drag
  the folder from Finder into the Terminal window, and press Return.
- **Windows:** open the folder in File Explorer, right-click an empty area
  inside it, and choose **Open in Terminal**.

### 4. Install and start

Type this and press Return. It downloads what the site needs and takes a minute
or two. You only do it once.

```
npm install
```

Then start the site:

```
npm run dev
```

When you see a line containing `http://localhost:4321`, open that address in
your web browser. The site is now running on your computer.

Leave the terminal window open while you use the site. To stop it, click the
terminal window and press **Ctrl+C**. To start it again later, repeat step 3 and
run `npm run dev`.

### If something goes wrong

| What you see | What to do |
|---|---|
| `npm: command not found`, or `'npm' is not recognized` | Node.js is not installed, or the terminal was open while you installed it. Close the terminal, open a new one and try again. |
| A message that your Node.js version is not supported | Install the current LTS version from <https://nodejs.org> and try again. |
| `Could not read package.json` | The terminal is in the wrong folder. Repeat step 3. On Windows, check you are inside the folder that contains `package.json`, not the one above it. |
| The address is `localhost:4322` or another number | Something else is using 4321. Use the address the terminal shows. |

## Where everything is

Each page of the site is one file in `src/pages/`.

| Page | Address when running | File |
|---|---|---|
| Home | `/` | `src/pages/index.astro` |
| About the GARD | `/about/` | `src/pages/about.astro` |
| Lived Experience | `/lived-experience/` | `src/pages/lived-experience.astro` |
| Resources | `/resources/` | `src/pages/resources.astro` |
| Events | `/events/` | `src/pages/events.astro` |
| Get Involved | `/get-involved/` | `src/pages/get-involved.astro` |
| Privacy | `/privacy/` | `src/pages/privacy.astro` |
| Accessibility | `/accessibility/` | `src/pages/accessibility.astro` |
| Page not found | any wrong address | `src/pages/404.astro` |

The lists on those pages are built from one small text file per item. Open them
in any text editor to copy the wording.

| Content | Folder |
|---|---|
| Events | `src/content/events/` |
| GARDian profiles | `src/content/gardians/` |
| Resources | `src/content/resources/` |
| Lived-experience stories | `src/content/stories/` |
| PDFs that visitors download | `public/resources/` |
| Photos and the event flyer | `src/assets/` |
| Site name, tagline, menu and footer disclaimer | `src/site.config.mjs` |

Each story file holds all of that person's survey answers. The site shows only
the answers marked `featured: true`.

The `docs/` folder holds the original design brief, the approved mockup
(`mockup-3-commons.html`, which opens in a browser) and the client's events PDF.

## Design reference

These values come from `src/styles/global.css`. Use them to match the look in a
website builder.

### Colours

| Name | Hex | Used for |
|---|---|---|
| Ink Navy | `#17233B` | Headings, footer, main buttons |
| Warm Ivory | `#F7F4EE` | Page background |
| Charcoal | `#252A34` | Body text |
| Slate Blue | `#42647E` | Links, secondary headings, icons |
| Mulberry | `#7A3652` | Sparing accent, keyboard-focus outline |
| Soft Mist | `#DDE7EB` | Resource-card backgrounds, dividers |
| Aged Brass | `#B08A4B` | Thin decorative lines only. Too pale for text. |
| Dark Brass | `#836026` | Small brass-coloured text |
| White | `#FFFFFF` | Cards and content panels |

A colour refresh is waiting on the GARD's new logo, so these may change.

### Fonts

Both are free and are in the Google Fonts library that Squarespace and Wix offer.

| Font | Used for | Weight |
|---|---|---|
| Source Serif 4 | Headings | Regular (400) |
| Source Sans 3 | Body text, menus, buttons | Regular for text, Semibold (600) for buttons |

Body text is 17 to 19 pixels with generous line spacing (1.68).

### Shape and layout

- Content is at most 1200 pixels wide and centred.
- Corners are rounded: 8 pixels on small items, 14 on cards, 22 on large
  panels. Buttons and tags are fully rounded pills.
- Shadows are soft and low.
- The menu has no more than five items. Resources is the highlighted one.

### What matters most

The audience includes stroke survivors with changes in attention and vision.
Keep sections short, the menu small, and the contrast high. The colours
above were chosen to meet WCAG AA contrast; check the builder's template does too.

## What is still outstanding

These gaps are in this version and carry over to any rebuild. On the running
site they show as clearly marked placeholders.

- **About:** Shannon Duffy's biography and role, Linda Fetko's role, and the
  remaining GARDian biographies and photos.
- **Events:** the date and place of the May 2027 screening of *RHD: The Hidden
  Diagnosis, Part 2*.
- **Resources:** publication dates for some items, and confirmation that the
  link for the second GARDian-authored book is the right title.
- **Home:** a hero photograph.
- **Privacy and Accessibility pages:** a contact route for questions. The site
  has no contact address yet.
- **Footer:** approved wording for affiliations and acknowledgments.
- **Donations:** switched off until a donation page is approved.
- **Logo:** not yet designed.

To list every placeholder, run `npm run build` and then
`npm run check:placeholders`.

## Changing the content here

To add an event, a GARDian, a resource or a story, copy the `_template.md` file
in the matching folder under `src/content/`, rename the copy, and fill it in.
The site checks each file when it starts and reports mistakes in the terminal.

[DEVELOPER.md](DEVELOPER.md) has the detail. [DEPLOY.md](DEPLOY.md) covers
publishing to the web and is for developers only.

## Ownership and licence

The code is released under the [MIT licence](LICENSE).

The licence does not cover the content. The wording, the survivors' stories,
the photographs, the event flyer and the PDFs in `public/resources/` belong to
The Right Hemisphere GARD, to the people who shared them, or to their
publishers. Do not reuse them elsewhere without permission.
