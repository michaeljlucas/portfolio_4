import { viewer } from '../../config/viewer'
import { clamp } from '../wheel/motion'
import { keepOnScreen, measure, WHOLE_PICTURE, zoomAt, type Point, type View } from './zoom'

type ZoomOptions = {
  /** The whole screen around the picture. Fingers may start anywhere on it. */
  stage: HTMLElement
  picture: HTMLElement
  /** Called when the picture changes between whole and zoomed */
  onZoom: (zoomed: boolean) => void
  /** Called when someone presses beside the picture */
  onPressBeside: () => void
}

/** Safari on a Mac reports a trackpad pinch with its own event, which TypeScript doesn't know */
type GestureEvent = UIEvent & { scale: number; clientX: number; clientY: number }

const MIDDLE: Point = { x: 0, y: 0 }

/** No gliding for people who ask their device for less motion */
export function glideTime() {
  return matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : viewer.duration
}

/**
 * Pinching, dragging, tapping, the trackpad and the keyboard all change one "view", and
 * show() puts that on the screen.
 */
export function createZoom({ stage, picture, onZoom, onPressBeside }: ZoomOptions) {
  let view = WHOLE_PICTURE
  /** Where each finger is now, or the mouse while its button is down */
  const fingers = new Map<number, Point>()
  let start: Point = MIDDLE
  let startedOnPicture = false
  let isTap = false
  let lastTap = -Infinity
  let gestureStartScale = 1

  /** From a place on the screen to a place counted from its middle */
  const fromMiddle = (event: { clientX: number; clientY: number }): Point => ({
    x: event.clientX - stage.clientWidth / 2,
    y: event.clientY - stage.clientHeight / 2,
  })

  function show(next: View) {
    const size = { width: picture.offsetWidth, height: picture.offsetHeight }
    const screen = { width: stage.clientWidth, height: stage.clientHeight }
    view = keepOnScreen(next, size, screen)
    picture.style.transform = `translate(${view.x}px, ${view.y}px) scale(${view.scale})`
    onZoom(view.scale > 1)
  }

  /** The same, but moving there instead of jumping */
  function glideTo(next: View) {
    const from = getComputedStyle(picture).transform
    show(next)
    // Without an end, an animation goes to where the picture really is
    picture.animate({ transform: [from, picture.style.transform] }, {
      duration: glideTime(),
      easing: viewer.easing,
    })
  }

  function toggle(point = MIDDLE) {
    glideTo(view.scale > 1 ? WHOLE_PICTURE : zoomAt(view, viewer.tapZoom, point))
  }

  function handleDown(event: PointerEvent) {
    // Only the main mouse button
    if (event.button !== 0) return
    // Keeps sending us this finger, even when it leaves the window
    stage.setPointerCapture(event.pointerId)
    // A second finger makes it a pinch
    isTap = fingers.size === 0
    start = fromMiddle(event)
    startedOnPicture = event.target === picture
    fingers.set(event.pointerId, start)
  }

  function handleMove(event: PointerEvent) {
    if (!fingers.has(event.pointerId)) return
    const before = measure([...fingers.values()])
    const finger = fromMiddle(event)
    fingers.set(event.pointerId, finger)
    const after = measure([...fingers.values()])

    if (Math.hypot(finger.x - start.x, finger.y - start.y) > viewer.tapSlop) isTap = false
    if (isTap) return

    const growth = before.apart > 0 && after.apart > 0 ? after.apart / before.apart : 1
    const zoomed = zoomAt(view, view.scale * growth, before)
    show({ ...zoomed, x: zoomed.x + after.x - before.x, y: zoomed.y + after.y - before.y })
  }

  function handleUp(event: PointerEvent) {
    fingers.delete(event.pointerId)
  }

  // Click comes last, after the finger is up, so nothing under the viewer can catch it
  function handleClick(event: MouseEvent) {
    if (!isTap) return
    if (!startedOnPicture) return onPressBeside()
    if (event.timeStamp - lastTap < viewer.doubleTap) return
    lastTap = event.timeStamp
    toggle(fromMiddle(event))
  }

  function handleWheel(event: WheelEvent) {
    event.preventDefault()
    // The case study behind this listens too, and would scroll
    event.stopPropagation()
    // Browsers report a trackpad pinch as the wheel with ctrl held down
    if (event.ctrlKey || event.metaKey) {
      const amount = clamp(event.deltaY, -viewer.pinchLimit, viewer.pinchLimit)
      show(zoomAt(view, view.scale * Math.exp(-amount * viewer.pinchSpeed), fromMiddle(event)))
    } else {
      show({ ...view, x: view.x - event.deltaX, y: view.y - event.deltaY })
    }
  }

  function handleGesture(event: Event) {
    event.preventDefault()
    // On an iPhone the fingers above already do this
    if (fingers.size > 0) return
    const gesture = event as GestureEvent
    if (event.type === 'gesturestart') gestureStartScale = view.scale
    else show(zoomAt(view, gestureStartScale * gesture.scale, fromMiddle(gesture)))
  }

  function handleKey(event: KeyboardEvent) {
    // Escape would also close the case study, and the arrows would move the carousel.
    // This stops our own code only: the browser still closes the viewer on Escape.
    event.stopPropagation()
    // Leave browser shortcuts alone, like cmd + plus
    if (event.altKey || event.ctrlKey || event.metaKey) return

    const { x, y, scale } = view
    const step = viewer.keyMove
    const views: Record<string, View> = {
      '+': zoomAt(view, scale * viewer.keyZoom, MIDDLE),
      '=': zoomAt(view, scale * viewer.keyZoom, MIDDLE),
      '-': zoomAt(view, scale / viewer.keyZoom, MIDDLE),
      '0': WHOLE_PICTURE,
      ArrowLeft: { x: x + step, y, scale },
      ArrowRight: { x: x - step, y, scale },
      ArrowUp: { x, y: y + step, scale },
      ArrowDown: { x, y: y - step, scale },
    }
    if (!views[event.key]) return
    event.preventDefault()
    glideTo(views[event.key])
  }

  const listeners = new AbortController()
  const { signal } = listeners
  stage.addEventListener('pointerdown', handleDown, { signal })
  stage.addEventListener('pointermove', handleMove, { signal })
  stage.addEventListener('pointerup', handleUp, { signal })
  stage.addEventListener('pointercancel', handleUp, { signal })
  stage.addEventListener('click', handleClick, { signal })
  // passive: false is what allows preventDefault
  stage.addEventListener('wheel', handleWheel, { signal, passive: false })
  stage.addEventListener('gesturestart', handleGesture, { signal })
  stage.addEventListener('gesturechange', handleGesture, { signal })
  // Capture gets the key before anything else on the page does
  document.addEventListener('keydown', handleKey, { signal, capture: true })
  window.addEventListener('resize', () => show(view), { signal })

  return { toggle: () => toggle(), stop: () => listeners.abort() }
}
