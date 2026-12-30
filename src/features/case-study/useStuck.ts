import { useEffect, useState, type RefObject } from 'react'

/** waiting: not at the top yet. stuck: held at the top. passed: pushed away again. */
type Place = 'waiting' | 'stuck' | 'passed'

/**
 * Where a sticky element is. CSS can stick it to the top of the window, but can't tell us
 * when. So on every scroll, compare its section with the line it sticks to.
 */
export function useStuck(ref: RefObject<HTMLElement | null>) {
  const [place, setPlace] = useState<Place>('waiting')

  useEffect(() => {
    const element = ref.current
    const section = element?.parentElement
    if (!element || !section) return

    function update() {
      // Not a number on wide screens, where the element is hidden. Then it is always passed.
      const line = parseFloat(getComputedStyle(element!).top)
      // A jump can stop a fraction of a pixel short, so allow one
      if (section!.getBoundingClientRect().top > line + 1) setPlace('waiting')
      // The end of its section pushes it up, until all of it is above the line
      else setPlace(element!.getBoundingClientRect().bottom > line + 1 ? 'stuck' : 'passed')
    }

    update()
    // Capture also hears scrolling inside other elements, like the page over the wheel
    const options = { capture: true, passive: true }
    window.addEventListener('scroll', update, options)
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update, options)
      window.removeEventListener('resize', update)
    }
  }, [ref])

  return place
}
