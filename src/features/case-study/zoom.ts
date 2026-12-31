import { viewer } from '../../config/viewer'
import { clamp } from '../wheel/motion'

/* The sums behind zooming a picture. Every point is counted from the middle of the screen, in px. */

export type Point = { x: number; y: number }
export type Size = { width: number; height: number }

/** How big the picture is, and how far its middle is from the middle of the screen */
export type View = Point & { scale: number }

export const WHOLE_PICTURE: View = { x: 0, y: 0, scale: 1 }

/** Zooms so that whatever is under the fingers stays under the fingers */
export function zoomAt(view: View, scale: number, point: Point): View {
  const newScale = clamp(scale, 1, viewer.maxZoom)
  // Twice as big means everything is twice as far from that point
  const growth = newScale / view.scale
  return {
    x: point.x - (point.x - view.x) * growth,
    y: point.y - (point.y - view.y) * growth,
    scale: newScale,
  }
}

/** Stops the picture at its edges. A side that fits on the screen stays in the middle. */
export function keepOnScreen(view: View, picture: Size, screen: Size): View {
  const roomX = Math.max(0, (picture.width * view.scale - screen.width) / 2)
  const roomY = Math.max(0, (picture.height * view.scale - screen.height) / 2)
  return { x: clamp(view.x, -roomX, roomX), y: clamp(view.y, -roomY, roomY), scale: view.scale }
}

/** The point between the fingers, and how far apart they are. One finger is 0 apart. */
export function measure(fingers: Point[]) {
  const [a, b = a] = fingers
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) }
}
