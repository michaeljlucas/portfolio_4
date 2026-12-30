import { Link } from 'react-router'
import type { Project } from '../../data/projects'
import styles from './NextProject.module.css'

/** The way on at the end of a case study. The whole card is one link. */
export function NextProject({ project }: { project: Project }) {
  return (
    // In the next project's pastel, not this one's
    <Link className={styles.card} to={`/work/${project.slug}`} data-project={project.slug}>
      <div className={styles.words}>
        <p className={styles.label}>Next project</p>
        <h2 className={styles.title}>{project.title}</h2>
        <p className={styles.description}>{project.description}</p>
        {/* Only looks like a button. A real one can't be inside a link. */}
        <span className={styles.button}>View case study</span>
      </div>
      <img className={styles.picture} src={project.poster} alt="" loading="lazy" />
    </Link>
  )
}
