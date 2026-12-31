import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ProjectInfo } from '../../components/ProjectInfo'
import { readyProjects } from '../../data/projects'
import type { Theme } from '../../hooks/useTheme'
import { CaseStudy } from '../case-study/CaseStudy'
import { smoothScroll } from '../case-study/smoothScroll'
import { createWheel } from './createWheel'
import { ProjectPills } from './ProjectPills'
import styles from './ProjectWheel.module.css'

type ProjectWheelProps = {
  paused: boolean
  theme: Theme
  /** Which project's case study is open, or null for the wheel */
  openIndex: number | null
  /** Called if this browser can't draw the wheel */
  onFail: () => void
}

/**
 * The wheel and everything around it. createWheel draws and moves the cards, and only
 * tells React when a different card comes to the front, or the wheel starts or stops.
 */
export function ProjectWheel({ paused, theme, openIndex, onFail }: ProjectWheelProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const area = useRef<HTMLDivElement>(null)
  const cardSpace = useRef<HTMLDivElement>(null)
  const layers = useRef<HTMLDivElement>(null)
  const info = useRef<HTMLDivElement>(null)
  const studyPage = useRef<HTMLDivElement>(null)
  const wheel = useRef<ReturnType<typeof createWheel>>(null)

  const navigate = useNavigate()
  const [front, setFront] = useState(0)
  const [settled, setSettled] = useState(false)
  // Keeps the old text while it fades out, and changes it only once the wheel settles
  const [shown, setShown] = useState(0)

  // The case study on the page. It stays a moment after closing, while it fades out.
  const [study, setStudy] = useState(openIndex)

  // These always see the latest props, without restarting the wheel when they change
  const handleFail = useEffectEvent(onFail)
  const handleOpen = useEffectEvent((index: number) => {
    navigate(`/work/${readyProjects[index].slug}`)
  })

  const handleClose = useEffectEvent(() => navigate('/'))

  useEffect(() => {
    wheel.current = createWheel({
      canvas: canvas.current!,
      area: area.current!,
      cardSpace: cardSpace.current!,
      glass: document.getElementById('sidebar'),
      media: readyProjects,
      findCover: () => studyPage.current?.querySelector('[data-cover]') ?? null,
      onChange(front, settled) {
        setFront(front)
        setSettled(settled)
        if (settled) setShown(front)
      },
      onOpen: (index) => handleOpen(index),
      onClose: () => handleClose(),
      onStudyChange(index) {
        setStudy(index)
        // Back on the wheel. Closing left the keyboard nowhere, so return it to the button.
        const lost = document.activeElement === document.body
        if (index === null && lost) info.current?.querySelector('button')?.focus()
      },
      // Straight to CSS. Going through React state would redraw the page 60 times a second.
      onStudyFade: (opacity) =>
        layers.current?.style.setProperty('--study-opacity', String(opacity)),
      onOpened: () => studyPage.current?.focus(),
      onFail: () => handleFail(),
    })
    if (!wheel.current) handleFail()
    return () => wheel.current?.stop()
  }, [])

  useEffect(() => {
    wheel.current?.setPaused(paused)
  }, [paused])

  // The wheel paints with the page's color, and has to look it up again when that changes
  useEffect(() => {
    wheel.current?.updateColors()
  }, [theme])

  useEffect(() => {
    wheel.current?.setOpen(openIndex)
  }, [openIndex])

  // Each case study is a new page, so it starts again when the study changes
  useEffect(() => {
    if (studyPage.current) return smoothScroll(studyPage.current)
  }, [study])

  const open = openIndex !== null

  return (
    <div ref={layers}>
      {/* The canvas is only a picture. The text and buttons around it do the talking. */}
      <canvas ref={canvas} className={styles.canvas} aria-hidden="true" />

      {/* Inert means it can't be clicked, focused or read aloud */}
      <div className={`${styles.around} ${open ? styles.away : ''}`} inert={open}>
        <div ref={area} className={styles.area}>
          {/* CSS decides where the resting card goes, and the wheel draws it there.
              On phones the pills lie over the card, so they live inside its space. */}
          <div ref={cardSpace} className={styles.cardSpace}>
            <ProjectPills current={front} onPick={(index) => wheel.current?.goTo(index)} />
          </div>
          <div
            ref={info}
            className={`${styles.info} ${settled ? styles.settled : ''}`}
            // Screen readers announce the new project when the wheel settles
            aria-live="polite"
          >
            <ProjectInfo project={readyProjects[shown]} main />
          </div>
        </div>
      </div>

      {study !== null && (
        // The key gives each project a new page, so it starts at the top.
        // tabIndex -1 lets our code move the keyboard here, without adding a Tab stop.
        <div key={study} ref={studyPage} className={styles.study} tabIndex={-1} inert={!open}>
          <div className={styles.studyPage}>
            <CaseStudy project={readyProjects[study]} />
          </div>
        </div>
      )}
    </div>
  )
}
