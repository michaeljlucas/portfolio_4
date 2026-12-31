/** Looking at a picture up close */
export const viewer = {
  /** How far you can zoom in. 1 is the whole picture. */
  maxZoom: 5,
  /** How far a tap or the plus button zooms in */
  tapZoom: 2.5,
  /** How much each press of the + and - keys zooms */
  keyZoom: 1.4,
  /** How far each press of an arrow key moves a zoomed picture, in px */
  keyMove: 80,
  /** How strongly a trackpad pinch zooms */
  pinchSpeed: 0.01,
  /** The most one event of the wheel may count for. Mice send far bigger steps than trackpads. */
  pinchLimit: 25,
  /** A finger that moves less than this is a tap, not a drag, in px */
  tapSlop: 8,
  /** A second tap within this time belongs to the first, in ms. So a double tap zooms only once. */
  doubleTap: 350,
  /** The picture moving to the middle and back, and gliding to a new zoom, in ms */
  duration: 380,
  easing: 'cubic-bezier(0.22, 0.9, 0.24, 1)',
} as const
