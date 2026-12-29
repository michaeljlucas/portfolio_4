# Notes to revisit

Things we chose to leave for later. Tick them off or delete them as they're settled.
The bigger list of what's needed before launch is at the end of `build-brief.md`.

## Differences from Figma

- [ ] **Sidebar photo.** Figma uses a different photo from the site. To switch, replace `public/images/me.jpg` and keep the name.
- [ ] **Sidebar shadow.** Figma's is 35% black, typed in by hand with no variable. The site uses `--color-shadow-ambient` (10%), so it looks lighter. To match, add a variable in Figma, export the tokens again, then use it in `src/components/Sidebar.module.css`.
- [ ] **Chat box.** It's in the Figma sidebar but not on the site. The brief says to add it only once it works.
- [ ] **AI Lab link.** Built but hidden. When the page exists, delete the `hidden: true` line in `src/data/links.ts`.
- [ ] **Role line under each project.** Figma uses `text/muted`. The site uses `--color-text-secondary`, because the glow brought the contrast under 4.5:1 on Insellerate. Change it in Figma to match.

## Wheel

- [ ] **How the motion feels.** Right enough for now. Tune it again once the project name, description and button are on screen. The settings are in `src/config/wheel.ts`; start with `scrollForFullWheel`, `flattenSpeed` and `settleDelay`.

## Case studies

Your reminders and empty image slots show with `npm run dev`, and never on the live site.

- [ ] **Create 3, Problem.** What was wrong with the version before it?
- [ ] **Create 3, Outcome.** What happened after launch?
- [ ] **Create 3, Library.** Four images for the carousel, with captions. Until then the live page shows only the text.
- [ ] **Create 3, System.** Designed in Figma but not built. It needs the real colors, icons and a component.
- [ ] **The other four projects.** They need facts, a three-part summary, and a one-word `tag` for each section. Without tags, the navigation shows the full titles, which are too long for it.
- [ ] **Phone spacing.** The section tags stick under the top bar. Check the spacing, and the page text that shows around the bar while scrolling.
- [ ] **Subtitle size in Figma.** The site uses the h3 token (28 on 36). Figma's h3 style is typed in as 24 on 28.

## Wheel on phones

- [ ] **Pagination pills.** They lie over the video and are hard to see on some, like 360 Estates and Insellerate Marketing. One idea: white pills with a soft shadow.

## Icons

- [ ] **Redraw all five.** The arrow is bolder than the others. Replace the files in `src/assets/icons/`, keeping the names, the sizes (20px, arrow 16px) and `currentColor` instead of fixed colors.
- [ ] **Browser tab icon.** There isn't one. The old one was Vite's logo.

## Résumé and project text

- [ ] **Résumé PDF.** Contact details are in it on purpose for now. Decide before launch whether the phone number stays. Fix the punctuation typos in the summary and the 2023 to 2025 Bitcentral job.
- [ ] **360 Estates camera count.** The résumé says the rig started with 12 GoPros. The case study in `src/data/projects.ts` says 20, then 8, then 3. Make them agree.

## Project images

- [ ] **Blurry Insellerate still.** `public/video/insellerate.jpg` was captured mid-movement, so "Next Activity" looks doubled. Export a sharper frame at 960 x 880 under the same name. It shows while the video loads, and to anyone with motion turned off.

## Fonts

- [ ] **EB Garamond.** The `--type-title-*` tokens use it, but only Inter is loaded, so those titles would show in Georgia.

## Speed

- [ ] **Case study pictures.** Phones download the full 1600px files. Smaller copies would save about 400 KB on Create 3. Make them once the pictures are final.

## Still to test

- [ ] **Sidebar and glass** in Safari, Firefox and on a real phone. So far they've only been tested in Chrome.
