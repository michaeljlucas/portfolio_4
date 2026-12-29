import { ButtonLink } from '../../components/ButtonLink'
import { readyProjects, type Project } from '../../data/projects'
import styles from './CaseStudy.module.css'

/** A placeholder, until the layout is designed in Figma */
export function CaseStudy({ project }: { project: Project }) {
  // After the last project comes the first one again
  const next = readyProjects[(readyProjects.indexOf(project) + 1) % readyProjects.length]

  return (
    <article className={styles.study}>
      <ButtonLink to="/">All projects</ButtonLink>
      <h1 className={styles.title}>{project.title}</h1>
      <p className={styles.role}>{project.role}</p>
      <p className={styles.overview}>{project.overview}</p>
      <ButtonLink to={`/work/${next.slug}`}>Next project: {next.title}</ButtonLink>
    </article>
  )
}
