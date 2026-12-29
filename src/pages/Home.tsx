import { useEffect, useRef, useState } from 'react'
import { useMatch } from 'react-router'
import { Button } from '../components/Button'
import { ProjectList } from '../components/ProjectList'
import { readyProjects } from '../data/projects'
import { CaseStudy } from '../features/case-study/CaseStudy'
import { ProjectWheel } from '../features/wheel/ProjectWheel'
import { useMediaQuery } from '../hooks/useMediaQuery'
import { NotFound } from './NotFound'
import styles from './Home.module.css'

/**
 * The projects, and the case study that opens on top of them. One page handles both
 * addresses, so the wheel is still there when a case study closes.
 */
export function Home() {
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [wheelFailed, setWheelFailed] = useState(false)
  // null means the visitor hasn't pressed the button, so their device setting decides
  const [choice, setChoice] = useState<boolean | null>(null)
  const paused = choice ?? reducedMotion

  // The address decides which project is open
  const slug = useMatch('/work/:slug')?.params.slug
  const index = readyProjects.findIndex((project) => project.slug === slug)
  const open = index >= 0
  const plain = reducedMotion || wheelFailed

  // The wheel moves the keyboard itself. Without it, do that here: into a case study when it
  // opens, and back to that project's button when it closes. Never when the page first loads.
  const page = useRef<HTMLDivElement>(null)
  const lastSlug = useRef(slug)
  useEffect(() => {
    if (slug === lastSlug.current) return
    const from = lastSlug.current
    lastSlug.current = slug
    if (!plain) return
    if (slug) page.current?.focus()
    else if (from) document.getElementById(from)?.querySelector('button')?.focus()
  }, [slug, plain])

  if (slug && !open) return <NotFound />
  // Without the wheel, a case study is simply another page
  if (plain && open) {
    return (
      <div key={slug} ref={page} className={styles.page} tabIndex={-1}>
        <CaseStudy project={readyProjects[index]} />
      </div>
    )
  }

  return (
    <>
      {/* An open case study brings its own main heading */}
      {!open && <h1 className="visually-hidden">Projects</h1>}

      <div className={`${styles.controls} ${open ? styles.away : ''}`} inert={open}>
        <Button onClick={() => setChoice(!paused)}>
          {paused ? 'Play videos' : 'Pause videos'}
        </Button>
      </div>

      {plain ? (
        <ProjectList paused={paused} />
      ) : (
        <ProjectWheel
          paused={paused}
          openIndex={open ? index : null}
          onFail={() => setWheelFailed(true)}
        />
      )}
    </>
  )
}
