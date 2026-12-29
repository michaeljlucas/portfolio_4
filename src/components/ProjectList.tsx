import { Link } from 'react-router'
import { readyProjects } from '../data/projects'
import { ProjectInfo } from './ProjectInfo'
import { ProjectVideo } from './ProjectVideo'
import styles from './ProjectList.module.css'

/** The plain home page, for reduced motion and for browsers without WebGL */
export function ProjectList({ paused }: { paused: boolean }) {
  return (
    <ul className={styles.list}>
      {readyProjects.map((project) => (
        <li key={project.slug} id={project.slug} className={styles.project}>
          {/* For the mouse only. Keyboards and screen readers use the button below. */}
          <Link to={`/work/${project.slug}`} tabIndex={-1} aria-hidden="true">
            <ProjectVideo src={project.video} poster={project.poster} paused={paused} />
          </Link>
          <ProjectInfo project={project} />
        </li>
      ))}
    </ul>
  )
}
