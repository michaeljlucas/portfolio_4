import { useEffect, useRef } from 'react'
import { readyProjects } from '../../data/projects'
import { createWheel } from './createWheel'
import styles from './ProjectWheel.module.css'

/** Hands the canvas to createWheel, and tidies up when the page changes */
export function ProjectWheel() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const images = readyProjects.map((project) => project.poster)
    const stop = createWheel(ref.current!, images)
    return () => stop?.()
  }, [])

  return <canvas ref={ref} className={styles.canvas} />
}
