---
name: add-gardian-headshot
description: Add or replace a GARDian's headshot on the Right Hemisphere GARD site's About page roster. Moves the image into src/assets/gardians/, wires the portrait fields into the person's file in src/content/gardians/, and checks that the circular crop doesn't cut off the top of their head. Use this whenever someone has dropped in, sent, or mentioned a photo, headshot, portrait or picture of a GARDian, board member, volunteer or roster person, even if they only say "I added Jane's photo" or "can you put this picture on the About page".
---

# Add a GARDian headshot

The About page (`/about/`) lists the Right Hemisphere GARDians. Each person is a Markdown file in `src/content/gardians/`, rendered by `src/components/GardianProfile.astro` as a **circle**: 8rem wide on desktop, 5rem on phones. If there's no photo, the circle shows the person's initials.

Headshots arrive as portrait-orientation photos, usually with very little space above the head. A circle cropped from the middle of a portrait photo cuts off the top of the head. That's why the component anchors the crop to the top of the photo (`object-position: 50% 0`). Most of this skill is about keeping that true for each new photo.

## 1. Find and look at the image

- The image is usually dropped at the repo root (`git status` shows it as untracked), or the user gives a path. If it's ambiguous, ask which file it is and who it's of.
- Open the image with the Read tool, and get its size: `sips -g pixelWidth -g pixelHeight <file>` on macOS, or `file <file>`.
- Note two things for later: how much space is **above the head** (the top of the hair compared with the top of the photo), and whether the person is centred left to right.

## 2. Move it into the assets folder

- Destination: `src/assets/gardians/<slug>.<ext>`, where `<slug>` matches the person's content file (for example `shannon-duffy`). Keep the original format. Astro turns it into small WebP files at build time, so a large original is fine and doesn't need compressing.
- Use `git mv` if the file is already tracked, otherwise `mv`. Create the folder if needed.

## 3. Update the person's content file

Open `src/content/gardians/<slug>.md`. If it doesn't exist, copy `_template.md` (its comments explain each field), set `order`, and ask the user for the name if you can't tell it from the filename.

Set all three portrait fields. The schema in `src/content.config.ts` fails the build if `portrait` is set without the other two:

```yaml
portrait: '../../assets/gardians/<slug>.<ext>'
portraitAlt: '<Name>, <what the photo shows: expression, glasses, clothing, setting>.'
portraitRights: '<Who supplied it> on <YYYY-MM-DD>. <Release status>.'
```

- **portraitAlt** describes what a sighted visitor sees, briefly. Don't guess anything the photo doesn't show, such as role, age or health. Avoid gendered pronouns; the name is enough.
- **portraitRights** is never shown on the site. It records where the photo came from and whether a signed portrait release exists, which the site's brief requires before publishing someone's likeness. If no one has said a release is on file, write "Signed release to be confirmed." and add a `# TODO(asset): confirm a signed portrait release is on file.` comment so it gets chased before go-live.
- Clean up the old markers. Delete any `TODO(asset): <slug>.jpg`-style headshot comment, and remove "headshot" or "photo" from the `pending` line. If nothing else is outstanding, delete `pending` entirely.

## 4. Get the crop right

The crop setting is shared by every GARDian, so **don't change `object-position` in GardianProfile.astro to suit one photo**: it would move everyone else's crop. Fix the photo instead.

The top-anchored crop takes a square from the top of the photo. Compare that with what you noted in step 1:

- **Little space above the head (the usual case):** it just works. Change nothing.
- **Lots of space above the head**, for example a waist-up shot or a landscape photo: the circle would be mostly background, with the face low and small. Pre-crop the file to a square that starts a little above the hair. Keep the original and write the crop beside it, then point `portrait` at the cropped file:
  ```bash
  # sips: --cropToHeightWidth H W   --cropOffset Y X   (Y/X = top-left corner)
  sips --cropToHeightWidth 1100 1100 --cropOffset 180 0 in.jpg --out src/assets/gardians/<slug>.jpg
  ```
- **Person off-centre left or right:** pre-crop the same way, with an X offset that centres them.
- **Hair already touching the top edge:** the circle will clip it a little, and no crop can fix that. Tell the user, and suggest a photo with more space above the head if it bothers them.

## 5. Build and look at it

1. Run `npm run build`. A schema error here usually means `portraitAlt` or `portraitRights` is missing, or the path is wrong. The path is relative to the content file, so it starts `../../assets/`.
2. Run `npm run check:links`.
3. Run `npx astro preview --port 4329`. In this Astro version it starts as a background daemon and returns at once; stop it afterwards with `npx astro preview stop`.
4. With Playwright, open `http://localhost:4329/about/`. Screenshot just the photo at device scale: target `.roster__list article:nth-child(N) .gardian__photo`, where N is the person's position in `order`, with `scale: "device"`. Save it under `.playwright-mcp/`, which is gitignored and the only folder Playwright can write to. Then view the screenshot.
5. Check: the whole head is inside the circle, the face is roughly in the upper middle, and nothing is stretched. Resize to 390×844 and check again: the circle is smaller on phones, but the crop is the same.

If it looks wrong, go back to step 4. Don't touch the shared CSS.

## 6. Report

Tell the user briefly:
- where the image now lives;
- what changed in the content file;
- what you saw in the crop check, and any pre-crop you made;
- whether the portrait release still needs confirming.

Leave the changes uncommitted unless the user asks you to commit.
