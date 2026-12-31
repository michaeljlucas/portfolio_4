/** How the wheel feels. Tuned by hand in the prototype; see reference/prototype. */
export const wheel = {
  /** Space between cards on the strip, in px */
  cardGap: 24,
  /** Below this view width, in px, the text goes under the card. Same as in the CSS. */
  narrowWidth: 900,
  /** Extra space between cards at rest, to make room for that text, in px */
  narrowTextRoom: 198,
  /** A press that moves less than this is a click, not a drag, in px */
  clickSlop: 4,
  /** Slices each card is cut into, so it can curve. Too few and you see corners. */
  cardSlices: 72,
  /** How far away the viewer is, in px. Closer makes the depth more dramatic. */
  viewerDistance: 1500,
  /** Videos play on cards within this many cards of the front. Phones save their battery. */
  playReach: 1.25,
  playReachPhone: 0.6,
  /** Canvas pixels for each CSS px, at most. More costs a lot and is hard to see. */
  maxSharpness: 2,
  /** Card corner radius in px, the same as --radius-panel. Drawn as a smooth curve that
      reaches twice this far. */
  cornerRadius: 20,
  /** On small cards, the most of the shorter side a corner's curve may take, 0 to 1 */
  cornerMaxShare: 0.17,
  /** Strength of the light behind the cards, 0 to 1 */
  glow: 0.63,
  /** How quickly that light follows the video. Lower is calmer, so cuts don't flash. */
  glowSpeed: 3.2,
  /** How long it keeps moving after everything else has stopped, in ms */
  glowSettle: 1800,
  /** How far it reaches, as a share of the longer side of the window */
  glowReach: 0.6,
  /** It is worked out this many times smaller than the page. It's too soft to tell. */
  glowShrink: 6,
  /** The color under the sidebar: a copy of each card, this many times wider and taller */
  spillWidth: 2.4,
  spillHeight: 1.2,
  /** Only cards within this many cards of the front cast it */
  spillReach: 1.6,
  /** How far inside the sidebar's edge it stops, in px */
  spillInset: 8,
  /** Up to this view width, in px, the sidebar is a bar on top. No color under it, and the
      button sits at the bottom of the window. Same as in the CSS. */
  topBarWidth: 640,
  /** How many cards of quick scrolling it takes to close the full wheel */
  scrollForFullWheel: 1.6,
  /** 1 = the cards close into a full circle */
  curl: 1,
  /** How far the wheel turns sideways, in degrees */
  tilt: 26,
  /** How much it also leans over, as a share of the tilt */
  lean: 0.28,
  /** Phones tilt less, because there is less room */
  tiltPhone: 0.6,
  /** Views narrower than this count as phones, in px */
  phoneWidth: 560,
  /** At rest, how much darker the neighbors of the front card are, 0 to 1 */
  neighborDim: 0.6,
  /** How far the view moves back while spinning, in px */
  pullBack: 0,
  /** Phones need some pull back, or the tilted wheel runs off the edge */
  pullBackPhone: 520,
  /** Quiet time after the last scroll before it settles, in ms */
  settleDelay: 140,
  /** Higher flattens faster */
  flattenSpeed: 6.5,
  /** Higher curls faster */
  curlSpeed: 9,
  /** How many px the cards move for each px of scroll */
  scrollSpeed: 1.5,
  /** The same for each px of dragging. One drag never pulls further than the next card. */
  dragSpeed: 1.6,
  /** A swipe shorter than this goes back to the same card, in px */
  swipeMinDistance: 24,
  /** How fast the finger must be when it lifts to spin the wheel, in px a second.
      Slower swipes move one card. Lower this to make spinning easier. */
  spinSwipeSpeed: 1600,
  /** At this speed the wheel spins as far as it can, in px a second */
  spinFullSpeed: 3200,
  /** How many cards the slowest and the fastest spin go through. With five projects,
      six is once around and on to the next one. */
  spinCards: [6, 8],
  /** How long a spin stays a full wheel before it starts to flatten, in ms */
  spinHold: 1000,
  /** How quickly a spin slows down. Lower coasts for longer. */
  spinSettleSpeed: 2.4,
  /** The finger's speed is measured over this long before it lifts, in ms */
  swipeWindow: 100,
  /** The most one scroll event counts for, in px. Some mice send huge ones. */
  maxScrollStep: 240,
  /** How many cards the strip may be asked to jump ahead of what you see */
  maxLead: 2.5,
  /** How closely the cards follow your scrolling, and how gently they settle */
  followSpeed: 13,
  followSpeedSettling: 5.2,
  /** Extra push toward the next card when settling, in cards. Small scrolls still move on. */
  snapLean: 0.35,
  /** Most energy scrolling can store. 1 is just enough for the full wheel. */
  energyLimit: 1.35,
  /** How much each card of a jump (arrow key or side pill) curls the wheel */
  jumpCurl: 0.45,
  /** How fast energy fades while scrolling, and once it is settling on a card */
  energyFade: 0.8,
  energyFadeSettling: 1.5,
  /** Within this many cards of its target, the wheel lets go of its last energy */
  nearlySettled: 0.06,
  /** How many cards the wheel spins through when the page opens */
  openingSpin: 2.6,
  /** 0 bends evenly with energy. Higher keeps slow scrolling flatter. */
  gentleStart: 0.7,
  /** Opening a project, in seconds */
  openDuration: 0.6,
  closeDuration: 0.6,
  /** How far out of focus the other cards get before the case study appears, in px. 0 keeps
      them sharp. */
  openBlur: 28,
  /** The same for the clicked card, halfway through growing. It starts and lands sharp. */
  growBlur: 8,
  /** When each part happens, as [start, end] shares of the opening. Closing runs them
      backwards. The case study starts once the other cards are gone. */
  /** The clicked card grows until it fills the top of the case study: fast, then easing out */
  cardGrow: [0, 0.6],
  /** The other cards. The clicked one too, when closing a page that was scrolled down. */
  cardBlur: [0, 0.5],
  cardFade: [0.12, 0.5],
  studyFade: [0.6, 1],
  /** How closely a case study follows the mouse wheel. Lower glides for longer. */
  studyScrollSpeed: 7,
  /** How much the light dims behind an open case study, and how much it grows, 0 to 1 */
  openGlowDim: 0.6,
  openGlowGrow: 0.5,
} as const
