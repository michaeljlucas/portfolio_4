import { ButtonLink } from '../../components/ButtonLink'
import { readyProjects, type Project } from '../../data/projects'
import { usePageTitle } from '../../hooks/usePageTitle'
import { Facts } from './Facts'
import { NextProject } from './NextProject'
import { Picture } from './Picture'
import { SectionGlass } from './SectionGlass'
import { SectionNav } from './SectionNav'
import { StudySection } from './StudySection'
import styles from './CaseStudy.module.css'

/** One case study. Everything on it comes from data/projects.ts. */
export function CaseStudy({ project }: { project: Project }) {
  usePageTitle(project.title)

  // After the last project comes the first one again
  const next = readyProjects[(readyProjects.indexOf(project) + 1) % readyProjects.length]
  const facts = project.facts ?? [{ label: 'Role', text: project.role }]

  return (
    <article className={styles.study}>
      <header className={styles.intro}>
        <ButtonLink to="/">Back to projects</ButtonLink>

        <div className={styles.heading}>
          <h1 className={styles.title}>{project.title}</h1>
          <p className={styles.description}>{project.description}</p>
        </div>

        <Facts facts={facts} />
        {project.hero && <Picture image={project.hero} eager />}

        {project.summary ? (
          <dl className={styles.summary}>
            {project.summary.map((part) => (
              <div key={part.label} className={styles.part}>
                <dt className={styles.label}>{part.label}</dt>
                <dd className={styles.text}>{part.text}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className={styles.overview}>{project.overview}</p>
        )}
      </header>

      <div className={styles.body}>
        <SectionNav sections={project.sections} />
        <div className={styles.story}>
          <SectionGlass />
          {project.sections.map((section) => (
            <StudySection key={section.title} section={section} sections={project.sections} />
          ))}
        </div>
      </div>

      <NextProject project={next} />
    </article>
  )
}
