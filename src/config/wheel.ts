/** How the wheel feels. Tuned by hand in the prototype; see reference/prototype. */
export const wheel = {
  /** Card corner radius in px. Drawn as a smooth curve that reaches twice this far. */
  cornerRadius: 32,
  /** Strength of the light behind the cards, 0 to 1 */
  glow: 0.63,
  /** How many cards of quick scrolling it takes to close the full wheel */
  scrollForFullWheel: 1.6,
  /** 1 = the cards close into a full circle */
  curl: 1,
  /** How far the wheel turns sideways, in degrees */
  tilt: 26,
  /** How far the view moves back while spinning, in px */
  pullBack: 0,
  /** Phones need some pull back, or the tilted wheel runs off the edge */
  pullBackPhone: 520,
  /** Quiet time after the last scroll before it settles, in ms */
  settleDelay: 140,
  /** Higher flattens faster */
  flattenSpeed: 6.5,
  /** Opening a project, in seconds */
  openDuration: 1.15,
  closeDuration: 0.85,
} as const
