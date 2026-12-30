import { useNavigate } from 'react-router'
import type { Project } from '../data/projects'
import { Button } from './Button'
import styles from './ProjectInfo.module.css'

type ProjectInfoProps = {
  project: Project
  /** Makes this the main button. Only for the wheel, which shows one project at a time. */
  main?: boolean
}

/** The text beside a project's card */
export function ProjectInfo({ project, main }: ProjectInfoProps) {
  const navigate = useNavigate()

  return (
    <div className={styles.info}>
      <h2 className={styles.title}>{project.title}</h2>
      <p className={styles.description}>{project.description}</p>
      <p className={styles.role}>{project.role}</p>
      <Button main={main} onClick={() => navigate(`/work/${project.slug}`)}>
        View case study
        <span className="visually-hidden">: {project.title}</span>
      </Button>
    </div>
  )
}
