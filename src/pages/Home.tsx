import { useEffect, useRef, useState } from 'react'
import { useMatch, useOutletContext } from 'react-router'
import type { PageContext } from '../App'
import { ProjectList } from '../components/ProjectList'
import { ProjectVideo } from '../components/ProjectVideo'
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
  // The buttons for these are in the sidebar, so App keeps track of them
  const { paused, theme } = useOutletContext<PageContext>()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const [wheelFailed, setWheelFailed] = useState(false)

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
    const { video, poster } = readyProjects[index]
    return (
      <div key={slug} ref={page} className={styles.page} tabIndex={-1}>
        <CaseStudy
          project={readyProjects[index]}
          video={<ProjectVideo src={video} poster={poster} paused={paused} />}
        />
      </div>
    )
  }

  return (
    <>
      {/* An open case study brings its own main heading */}
      {!open && <h1 className="visually-hidden">Projects</h1>}

      {plain ? (
        <ProjectList paused={paused} />
      ) : (
        <ProjectWheel
          paused={paused}
          theme={theme}
          openIndex={open ? index : null}
          onFail={() => setWheelFailed(true)}
        />
      )}
    </>
  )
}
