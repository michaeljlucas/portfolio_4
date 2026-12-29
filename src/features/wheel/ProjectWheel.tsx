import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ProjectInfo } from '../../components/ProjectInfo'
import { readyProjects } from '../../data/projects'
import { createWheel } from './createWheel'
import { ProjectPills } from './ProjectPills'
import styles from './ProjectWheel.module.css'

type ProjectWheelProps = {
  paused: boolean
  /** Called if this browser can't draw the wheel */
  onFail: () => void
}

/**
 * The wheel and everything around it. createWheel draws and moves the cards, and only
 * tells React when a different card comes to the front, or the wheel starts or stops.
 */
export function ProjectWheel({ paused, onFail }: ProjectWheelProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const cardSpace = useRef<HTMLDivElement>(null)
  const wheel = useRef<ReturnType<typeof createWheel>>(null)

  const navigate = useNavigate()
  const [front, setFront] = useState(0)
  const [settled, setSettled] = useState(false)
  // Keeps the old text while it fades out, and changes it only once the wheel settles
  const [shown, setShown] = useState(0)

  // These always see the latest props, without restarting the wheel when they change
  const handleFail = useEffectEvent(onFail)
  const handleOpen = useEffectEvent((index: number) => {
    navigate(`/work/${readyProjects[index].slug}`)
  })

  useEffect(() => {
    wheel.current = createWheel({
      canvas: canvas.current!,
      area: area.current!,
      cardSpace: cardSpace.current!,
      glass: document.getElementById('sidebar'),
      media: readyProjects,
      onChange(front, settled) {
        setFront(front)
        setSettled(settled)
        if (settled) setShown(front)
      },
      onOpen: (index) => handleOpen(index),
      onFail: () => handleFail(),
    })
    if (!wheel.current) handleFail()
    return () => wheel.current?.stop()
  }, [])

  useEffect(() => {
    wheel.current?.setPaused(paused)
  }, [paused])

  return (
    <>
      {/* The canvas is only a picture. The text and buttons around it do the talking. */}
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />

      <div ref={area} className={styles.area}>
        {/* Empty: CSS decides where the resting card goes, and the wheel draws it there */}
        <div ref={cardSpace} className={styles.cardSpace} />
        <div
          className={`${styles.info} ${settled ? styles.settled : ''}`}
          // Screen readers announce the new project when the wheel settles
          aria-live="polite"
        >
          <ProjectInfo project={readyProjects[shown]} />
        </div>
      </div>

      <ProjectPills current={front} onPick={(index) => wheel.current?.goTo(index)} />
    </>
  )
}
