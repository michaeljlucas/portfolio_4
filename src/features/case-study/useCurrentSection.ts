import { useEffect, useState } from 'react'

/** A section counts as current once its top passes this share of the window's height */
const READING_LINE = 0.3

/** Follows the scrolling, and says which of these sections is being read */
export function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState(ids[0])
  // Joined into one text, because a new array each time would restart the effect
  const key = ids.join(' ')

  useEffect(() => {
    const sections = key.split(' ').flatMap((id) => document.getElementById(id) ?? [])
    const page = sections[0]?.closest('article')

    function update() {
      // A jump stops a section this far down, which is lower than that in a short window
      const stop = sections[0] ? parseFloat(getComputedStyle(sections.at(-1)!).scrollMarginTop) : 0
      const line = Math.max(window.innerHeight * READING_LINE, stop + 1)
      const passed = sections.filter((section) => section.getBoundingClientRect().top <= line)
      // The last section can be too short to ever reach the line, so the end counts too
      const atEnd = page && page.getBoundingClientRect().bottom <= window.innerHeight
      const section = atEnd ? sections.at(-1) : (passed.at(-1) ?? sections[0])
      // React does nothing when it is the same section as before
      if (section) setCurrent(section.id)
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
  }, [key])

  return current
}
