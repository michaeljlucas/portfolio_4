import { useEffect, useState, type RefObject } from 'react'

/**
 * True while a sticky element is held at the top of the window. CSS can stick it there,
 * but can't tell us when. So on every scroll, compare its section with the line it sticks to.
 */
export function useStuck(ref: RefObject<HTMLElement | null>) {
  const [stuck, setStuck] = useState(false)

  useEffect(() => {
    const element = ref.current
    const section = element?.parentElement
    if (!element || !section) return

    function update() {
      // Not a number on wide screens, where the element is hidden. Then this is false.
      const line = parseFloat(getComputedStyle(element!).top)
      const { top, bottom } = section!.getBoundingClientRect()
      // A jump can stop a fraction of a pixel short, so allow one
      setStuck(top <= line + 1 && bottom > line + 1)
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

  return stuck
}
