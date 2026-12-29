import { useEffect, useRef, useState } from 'react'
import styles from './SectionGlass.module.css'

/**
 * Phones and tablets: one sheet of glass behind the bar at the top and the section's name.
 * It shows only while a name is stuck there, so it never covers the start of the page.
 */
export function SectionGlass() {
  const glass = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const element = glass.current
    const story = element?.parentElement
    if (!element || !story) return

    function update() {
      // The CSS sets this padding to the place where the names stick
      const line = parseFloat(getComputedStyle(element!).paddingTop)
      const { top, bottom } = story!.getBoundingClientRect()
      setShown(top <= line && bottom > line)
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
  }, [])

  return <div ref={glass} className={`${styles.glass} ${shown ? styles.shown : ''}`} />
}
