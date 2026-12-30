import { wheel } from '../../config/wheel'
import { clamp, follow } from '../wheel/motion'

/** Closer to the target than anyone could see, in px */
const CLOSE_ENOUGH = 0.5

/**
 * Makes a page glide when it is scrolled with a mouse wheel or trackpad. The scrolling
 * only sets a target, and every frame moves the page part of the way there.
 * Touch, the keyboard and the scrollbar are left to the browser.
 * Returns a function that turns it off again.
 */
export function smoothScroll(page: HTMLElement) {
  let position = 0
  let target = 0
  let lastFrame = 0
  /** The frame we are waiting for, or 0 when the page is still */
  let nextFrame = 0

  function frame(now: number) {
    const dt = Math.max(0, now - lastFrame) / 1000
    lastFrame = now
    position = follow(position, target, dt, wheel.studyScrollSpeed)
    if (Math.abs(target - position) < CLOSE_ENOUGH) position = target
    // Instant, because the CSS would add a glide of its own
    page.scrollTo({ top: position, behavior: 'instant' })
    nextFrame = position === target ? 0 : requestAnimationFrame(frame)
  }

  function stopGliding() {
    cancelAnimationFrame(nextFrame)
    nextFrame = 0
  }

  function handleWheel(event: WheelEvent) {
    // With ctrl it is a pinch, which should zoom the page as usual
    if (event.ctrlKey || event.shiftKey) return
    // Sideways belongs to the carousel
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
    if (scrollsByItself(event.target, page)) return
    event.preventDefault()

    if (!nextFrame) {
      // Something else may have moved the page since the last glide
      position = page.scrollTop
      target = position
      lastFrame = performance.now()
      nextFrame = requestAnimationFrame(frame)
    }
    target = clamp(target + event.deltaY, 0, page.scrollHeight - page.clientHeight)
  }

  const listeners = new AbortController()
  const { signal } = listeners
  // passive: false is what allows preventDefault
  page.addEventListener('wheel', handleWheel, { signal, passive: false })
  // A key or a click may scroll the page too, so let go of it first
  window.addEventListener('keydown', stopGliding, { signal, capture: true })
  window.addEventListener('pointerdown', stopGliding, { signal, capture: true })

  return () => {
    stopGliding()
    listeners.abort()
  }
}

/** True inside something with its own up and down scrolling, like the list of sections */
function scrollsByItself(target: EventTarget | null, page: HTMLElement) {
  let element = target instanceof Element ? target : null
  while (element && element !== page) {
    const canScroll = /auto|scroll/.test(getComputedStyle(element).overflowY)
    if (canScroll && element.scrollHeight > element.clientHeight) return true
    element = element.parentElement
  }
  return false
}
