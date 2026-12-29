import { useEffect, useRef } from 'react'
import { readyProjects } from '../../data/projects'
import { createWheel } from './createWheel'
import styles from './ProjectWheel.module.css'

/** Hands the canvas to createWheel, and tidies up when the page changes */
export function ProjectWheel() {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const images = readyProjects.map((project) => project.poster)
    const wheel = createWheel(canvas.current!, images)
    return () => wheel?.stop()
  }, [])

  return <canvas ref={canvas} className={styles.canvas} />
}
