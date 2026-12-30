import { useEffect, useState, type RefObject } from 'react'

/** True once the end of an element has scrolled up to the top of the bar, or further */
export function useScrolledPast(
  element: RefObject<HTMLElement | null>,
  bar: RefObject<HTMLElement | null>,
) {
  const [past, setPast] = useState(false)

  useEffect(() => {
    function update() {
      if (!element.current || !bar.current) return
      // Its place in the CSS. Measuring the bar itself would include its slide.
      const line = parseFloat(getComputedStyle(bar.current).top)
      setPast(element.current.getBoundingClientRect().bottom <= line)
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
  }, [element, bar])

  return past
}
