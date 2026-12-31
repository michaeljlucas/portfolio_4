# Portfolio

Michael's portfolio. Home is a wheel of project videos that curls while you scroll and flattens when it settles. Clicking a card grows it until its video fills the top two thirds of the window, and then its case study's title fades in over the video.

Read `docs/build-brief.md` before starting any step. It has the order of work, the settled decisions and the "done when" checks.

## How to work with Michael

- He is a designer and front-end developer building this partly to learn, and he will be asked about it in interviews. He needs to be able to explain every file.
- Work on **one step of the brief at a time**. Say what you plan to write and why in a few plain sentences, then write it. Stop at the end of the step.
- Prefer small, readable code over clever code. Explain any new term in plain words the first time.
- When he asks for a hint, give a hint, not the finished code.
- Tell him directly when something is a bad idea. Don't soften it.

## Stack

React 19, TypeScript, Vite, Oxlint. Plain CSS with CSS Modules (`Button.module.css` next to `Button.tsx`). WebGL2 without a library for the wheel. Ask before adding a dependency.

## Commands

- `npm run dev`: the site. The reference prototype is at `/reference/prototype/index.html`
- `npm run build`: type check and build
- `npm run lint`

Run build and lint before calling a step done.

## Rules

- **Tokens:** use semantic tokens from `src/styles/tokens.css`. No raw colors, and no raw sizes when a token exists. The file is exported from Figma, so don't rename anything in it.
- **Wheel settings:** read them from `src/config/wheel.ts`. No magic numbers for motion elsewhere.
- **Content:** project text and image lists live in `src/data/projects.ts`, never inside components. Don't invent project facts, dates, results or quotes.
- **Prototype:** `reference/prototype` shows how things should look and move. Match its behaviour, not its code. Never import from it.
- **Accessibility:** everything works by keyboard, focus is always visible, and `prefers-reduced-motion` turns off the wheel and the fly-through.
- **Secrets:** the repo is public. No keys or private details in any commit.
