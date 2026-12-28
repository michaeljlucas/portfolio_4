import { useEffect, useRef } from 'react'
import { readyProjects } from '../../data/projects'
import { createWheel } from './createWheel'
import styles from './ProjectWheel.module.css'

/** Hands the canvas to createWheel, and tidies up when the page changes */
export function ProjectWheel() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const wheel = useRef<ReturnType<typeof createWheel>>(null)

  useEffect(() => {
    const images = readyProjects.map((project) => project.poster)
    wheel.current = createWheel(canvas.current!, images)
    return () => wheel.current?.stop()
  }, [])

  return (
    <>
      <canvas ref={canvas} className={styles.canvas} />
      {/* Temporary: bends the strip by hand. Scrolling takes over in part 4. */}
      <label className={styles.slider}>
        Bend
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          defaultValue="0"
          onChange={(event) => wheel.current?.setBend(Number(event.target.value))}
        />
      </label>
    </>
  )
}
