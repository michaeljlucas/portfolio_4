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

- [x] **Pausing the videos.** "Pause motion" is at the bottom of the sidebar, and in the menu on phones. It stops the videos.
- [ ] **How the motion feels.** Right enough for now. Tune it again once the project name, description and button are on screen. The settings are in `src/config/wheel.ts`; start with `scrollForFullWheel`, `flattenSpeed` and `settleDelay`.

## Case studies

Your reminders and empty image slots show with `npm run dev`, and never on the live site.

- [ ] **Create 3, Problem.** What was wrong with the version before it?
- [ ] **Create 3, Outcome.** What happened after launch?
- [ ] **Create 3, Library.** Four images for the carousel, with captions. Until then the live page shows only the text.
- [ ] **Create 3, System.** Designed in Figma but not built. It needs the real colors, icons and a component.
- [ ] **The other four projects.** They need facts, a three-part summary and an edit of the text. Their section names are done.
- [ ] **Section bar in Figma.** On the site it is taller than Figma's "Section top bar" (42px, not 35), uses the navigation's glass, starts with "Intro", and the list opens inside the bar instead of below it.
- [ ] **Subtitle size in Figma.** The site uses the h3 token (28 on 36). Figma's h3 style is typed in as 24 on 28.

## Wheel on phones

- [x] **Pagination pills.** Circles, all the same size. On phones they are white with a soft shadow, and the current one is in the project's pastel.

## Icons

- [ ] **Dropdown arrow in Figma.** `chevron-down.svg` started as the one from "Section top bar", but is shallower now, with its ends on the middle line. That way only its point moves when it flips.
- [ ] **Redraw all five.** The arrow is bolder than the others. Replace the files in `src/assets/icons/`, keeping the names, the sizes (20px, arrow 16px) and `currentColor` instead of fixed colors.
- [ ] **Browser tab icon.** There isn't one. The old one was Vite's logo.

## Résumé and project text

- [ ] **Résumé PDF.** The 2023 to 2025 Bitcentral job still has punctuation typos.

## Project images

- [ ] **Blurry Insellerate still.** `public/video/insellerate.jpg` was captured mid-movement, so "Next Activity" looks doubled. Export a sharper frame at 960 x 880 under the same name. It shows while the video loads, and to anyone with motion turned off.

- [x] **Looking up close.** Pressing a picture opens it over the page. Pinch, tap, drag, the buttons, or the + - 0 and arrow keys. The settings are in `src/config/viewer.ts`. On phones the intro picture is only a background, so it doesn't open.
- [ ] **Picture viewer in Figma.** It isn't designed there yet, and neither are its close, plus and minus icons.

## Fonts

- [ ] **EB Garamond.** The `--type-title-*` tokens use it, but only Poppins is loaded, so those titles would show in Georgia.

## Speed

- [ ] **Case study pictures.** Phones download the full 1600px files. Smaller copies would save about 400 KB on Create 3. Make them once the pictures are final.

## Still to test

- [ ] **A real phone.** In Firefox at phone size, page text showed clearly through the top bar. Check the blur there.
