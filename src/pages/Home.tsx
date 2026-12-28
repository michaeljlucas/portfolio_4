import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { ProjectVideo } from '../components/ProjectVideo'
import { readyProjects } from '../data/projects'
import { useMediaQuery } from '../hooks/useMediaQuery'
import styles from './Home.module.css'

export function Home() {
  const navigate = useNavigate()
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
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

      <ul className={styles.list}>
        {readyProjects.map((project) => {
          const address = `/work/${project.slug}`
          return (
            <li key={project.slug} className={styles.project}>
              {/* For the mouse only. Keyboards and screen readers use the button below. */}
              <Link to={address} tabIndex={-1} aria-hidden="true">
                <ProjectVideo src={project.video} poster={project.poster} paused={paused} />
              </Link>
              <div className={styles.info}>
                <h2 className={styles.title}>{project.title}</h2>
                <p className={styles.description}>{project.description}</p>
                <p className={styles.role}>{project.role}</p>
                <Button onClick={() => navigate(address)}>
                  View case study
                  <span className="visually-hidden">: {project.title}</span>
                </Button>
              </div>
            </li>
          )
        })}
      </ul>
    </>
  )
}
