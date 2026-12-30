import { readyProjects } from '../../data/projects'
import styles from './ProjectPills.module.css'

type ProjectPillsProps = {
  /** Which project is at the front */
  current: number
  onPick: (index: number) => void
}

/** The pills on the right: jump straight to a project */
export function ProjectPills({ current, onPick }: ProjectPillsProps) {
  return (
    <ul className={styles.pills} aria-label="Go to project">
      {readyProjects.map((project, index) => (
        <li key={project.slug}>
          <button
            type="button"
            className={styles.pill}
            data-project={project.slug}
            aria-label={project.title}
            aria-current={index === current ? 'true' : undefined}
            onClick={() => onPick(index)}
          />
        </li>
      ))}
    </ul>
  )
}
