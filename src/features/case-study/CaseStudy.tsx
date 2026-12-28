import { useParams } from 'react-router'
import { ButtonLink } from '../../components/ButtonLink'
import { readyProjects } from '../../data/projects'
import { NotFound } from '../../pages/NotFound'
import styles from './CaseStudy.module.css'

/** A placeholder until step 8. It proves the addresses work. */
export function CaseStudy() {
  const { slug } = useParams()
  const project = readyProjects.find((project) => project.slug === slug)

  if (!project) return <NotFound />

  return (
    <article className={styles.study}>
      <ButtonLink to="/">All projects</ButtonLink>
      <h1 className={styles.title}>{project.title}</h1>
      <p className={styles.role}>{project.role}</p>
      <p className={styles.overview}>{project.overview}</p>
    </article>
  )
}
