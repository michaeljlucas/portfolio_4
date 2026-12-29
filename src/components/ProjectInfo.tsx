import { useNavigate } from 'react-router'
import type { Project } from '../data/projects'
import { Button } from './Button'
import styles from './ProjectInfo.module.css'

/** The text beside a project's card */
export function ProjectInfo({ project }: { project: Project }) {
  const navigate = useNavigate()

  return (
    <div className={styles.info}>
      <h2 className={styles.title}>{project.title}</h2>
      <p className={styles.description}>{project.description}</p>
      <p className={styles.role}>{project.role}</p>
      <Button onClick={() => navigate(`/work/${project.slug}`)}>
        View case study
        <span className="visually-hidden">: {project.title}</span>
      </Button>
    </div>
  )
}
