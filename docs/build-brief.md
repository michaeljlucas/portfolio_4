# Build brief

What to build, in what order, and how to know each piece works.

- **Look and components:** Figma, "Portfolio Design System"
- **Motion:** `reference/prototype`. Run `npm run dev`, then open `http://localhost:5173/reference/prototype/index.html`

## What's already in this repo

| Path | What it is |
|---|---|
| `src/styles/tokens.css` | Every Figma variable as CSS, for light and dark |
| `src/config/wheel.ts` | Your tuned slider numbers |
| `src/data/projects.ts` | Six projects: text, videos and images |
| `src/assets/icons/` | Five thin-line icons |
| `public/video/` | Six looping videos (960 x 880) and a still for each |
| `public/images/` | Your photo and the case study images |

## Settled decisions

1. **Light by default, with a dark mode.** The switch is in the sidebar, and in the menu on phones. A visitor's choice is remembered.
2. **The site works without the wheel.** Build a plain list of cards first, then put the wheel on top. People without WebGL, or with motion turned off, get the plain version.
3. **Text is real text.** The wheel draws only the videos. Titles, buttons and links are normal HTML.
4. **The wheel's maths and drawing stay outside React.** React says "here are the projects, here are the settings". A plain TypeScript module does the frame-by-frame work. Putting 60 updates a second through React state would be slow.
5. **Real addresses.** Each case study is at `/work/create-3`, so it can be linked in an application. The prototype uses `#create3` only because it is a single file.
6. **The chat ships only if it works.** Leave it out until then.

## Folder plan

```
src/
  components/     Button, Icon, NavLink, Sidebar
  features/
    wheel/        ProjectWheel.tsx, createWheel.ts, motion.ts, shaders.ts, glow.ts
    case-study/   CaseStudy.tsx
  pages/          Home.tsx
  config/  data/  styles/
```

---

## Step 1. Clear the starter and add the tokens

Remove Vite's demo page, styles and images. Import `tokens.css` first in `main.tsx`, then a small `global.css` for the page background, base text style, box sizing and focus outline. Load Poppins. Set the page title and description in `index.html`.

**Done when:** an empty black page shows one line of text in Poppins, using only tokens, and `build` and `lint` pass.

**Be able to explain:** why components use `--color-bg-page` and never `--neutral-1000`.

## Step 2. Icon, Button and NavLink

- `Icon` takes a `name` and draws the right SVG. The type should only accept names that exist.
- `Button` has default, hover and focus looks.
- `NavLink` has `type` (internal or external), `icon`, `label` and `compact`. External links get the arrow and open in a new tab.

**The glass look** is a style of its own, so write it once and share it:

| | Panel (sidebar) | Control (buttons) |
|---|---|---|
| Fill | `--color-glass-surface` | `--color-glass-item-active` |
| Border | `--color-glass-border` | `--color-glass-item-active-border` |
| `backdrop-filter` | `blur(26px) saturate(1.7)` | `blur(18px) saturate(1.7) brightness(.6)` |
| Top edge | `inset 0 1px 0 var(--color-glass-highlight)` | same |

**Smooth corners:** where the browser supports `corner-shape`, use `corner-shape: superellipse(2.13)` and double the radius. Everywhere else, keep the plain radius. Put it behind `@supports` so nothing breaks.

**Done when:** every state matches Figma, and you can tab to each one and see where you are.

**Be able to explain:** why the corner radius is doubled. (The smooth curve starts twice as far from the corner as a circle does.)

## Step 3. Sidebar

70px closed, 326px open. It opens on hover, keyboard focus or tap, and slides **over** the page so nothing behind it moves. Under 640px it becomes a bar across the top.

Details worth copying from the prototype: a 50ms wait before opening and 160ms before closing, so brushing past it doesn't trigger it. The photo and icons never move; only widths and labels change.

**Done when:** it works by mouse, keyboard and touch, and links keep their names for screen readers while closed.

## Step 4. Home, without the wheel

A plain scrolling list of project cards, each with its video, title, text and "View case study". Add routing: `/` and `/work/:slug`. Use React Router, and add a `vercel.json` rewrite so refreshing a case study doesn't give a "not found" page.

Only play a video while it is on screen. Show the still until it loads.

**Done when:** you could launch this version. It is also what people see with motion turned off, so it should look good, not like a fallback.

## Step 5. The motion maths, with tests

`motion.ts`: small functions with no drawing, no React and no browser. Numbers in, numbers out.

| Function | What it does |
|---|---|
| `wrap(offset, count)` | Keeps an offset within half a turn, so the list loops |
| `snapTarget(position, direction)` | Which card to settle on. One notch of a mouse wheel moves one card |
| `addScroll(energy, amount)` | Quick scrolling builds up energy, which then fades |
| `targetBend(energy)` | Turns energy into 0 (flat) to 1 (full wheel) |
| `stepBend(bend, speed, target, dt)` | Moves smoothly toward the target, one frame at a time |

Add Vitest and test each one.

**Done when:** tests cover looping past the last card, one notch moving exactly one card, slow scrolling staying nearly flat and fast scrolling reaching a full wheel.

**Be able to explain:** why this was worth separating. (You can test how it behaves without a screen.)

## Step 6. The wheel

The core idea is one formula. Imagine all six cards on one long strip. For a point `s` pixels along it, with a bend amount `k`:

```
y = -sin(k * s) / k
z = (cos(k * s) - 1) / k
```

When `k` is nearly 0 the strip is flat. When `k` is `1 / R`, where `R = strip length / 2π`, it closes into a circle. Everything in between is a partly curled strip. So the wheel isn't an animation of cards; it is one strip being bent.

Build it in this order, and look at the result each time:

1. One flat card with a still image
2. Six cards, scrolling and looping
3. Bend, driven by a temporary slider
4. Bend driven by `motion.ts`
5. Tilt, shading, and dim backs for the far cards
6. Smooth corners, drawn in the shader
7. Videos in place of stills

Take the sizes, the shading and the corner function from the prototype's shaders.

**Watch out for**
- Draw far cards first, or near ones will show through wrongly.
- Only send a new video frame to the graphics card when there is one (`requestVideoFrameCallback`), and only play the cards near the front.
- Stop drawing when nothing is changing.
- Clean everything up when the component unmounts. React's Strict Mode mounts twice in development, which will expose anything you forget.

**Keyboard and screen readers:** arrow keys move one card, Enter opens it, and the pills on the right are real buttons with project names. The settled project's title is announced.

**Done when:** it feels like the prototype side by side, and holds 60 frames a second on your Mac.

**Be able to explain:** the formula above, in your own words, with a hand gesture. This is the interview answer.

## Step 7. The glow

Like LEDs behind a TV. The front video is shrunk to a 32 x 30 picture that changes slowly, so cuts don't flash. Its edge colors are then spread out from the card, blurred, darkened and given fine grain. It is worked out at a sixth of the screen size and scaled up, because nobody can see the difference.

At rest, the cards also cast a little color under the closed sidebar, so the glass has something to blur.

**Done when:** it matches the prototype, text stays readable on all six projects, and the wheel is still smooth.

## Step 8. Case studies and the fly-through

**Design the layout in Figma first.** The one in the prototype was only a stand-in.

Then the opening move, which takes `openDuration`: the clicked card grows until its video fills the top two thirds of the window while the others blur and fade out, and then the case study fades in on top, with its title over the video. Going to the next project only fades, without the cards. Closing plays it backwards. The address changes to `/work/...`, and the browser's Back button closes it.

Move keyboard focus to the case study when it opens and back to the button when it closes. If someone lands directly on `/work/create-3`, show the page with no animation.

**Done when:** open, close, next project, Back and a direct link all work.

## Step 9. Before launch

- Lighthouse: accessibility 95 or higher, and a fast first load. Text should appear before any video.
- Try it on a phone, an ordinary laptop, Safari and Firefox.
- Turn on "reduce motion" and use the whole site.
- Use the whole site with only the keyboard.
- Page titles and link preview images for each case study.
- Replace the README with a short one: what it is, how it works, a GIF of the wheel. Hiring managers will read it.
- Swap over the domain only when this version is better than the current one in every way.

---

## Still needed from you

- [ ] Résumé PDF and LinkedIn address
- [ ] What AI Lab is, or leave it out
- [ ] Case study layout in Figma
- [ ] Anytime TV: a case study, or permission to drop it. It is marked `draft` in the data
- [ ] An edit of all the project text. Known problem: Insellerate's messenger section has no text of its own yet
- [ ] A check that names and phone numbers in the Insellerate and 360 Estates images are made up or fine to show
