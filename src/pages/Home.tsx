import { useState } from 'react'
import { Button } from '../components/Button'
import { ProjectList } from '../components/ProjectList'
import { ProjectWheel } from '../features/wheel/ProjectWheel'
import { useMediaQuery } from '../hooks/useMediaQuery'
import styles from './Home.module.css'

export function Home() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [wheelFailed, setWheelFailed] = useState(false)
  // null means the visitor hasn't pressed the button, so their device setting decides
  const [choice, setChoice] = useState<boolean | null>(null)
  const paused = choice ?? reducedMotion

  return (
    <>
      <h1 className="visually-hidden">Projects</h1>

      <div className={styles.controls}>
        <Button onClick={() => setChoice(!paused)}>
          {paused ? 'Play videos' : 'Pause videos'}
        </Button>
      </div>

      {reducedMotion || wheelFailed ? (
        <ProjectList paused={paused} />
      ) : (
        <ProjectWheel paused={paused} onFail={() => setWheelFailed(true)} />
      )}
    </>
  )
}
