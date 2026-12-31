import { useRef, type ReactNode } from 'react'
import { readyProjects, type Project } from '../../data/projects'
import { usePageTitle } from '../../hooks/usePageTitle'
import { Facts } from './Facts'
import { NextProject } from './NextProject'
import { Picture } from './Picture'
import { SectionBar } from './SectionBar'
import { INTRO_ID } from './sectionId'
import { SectionNav } from './SectionNav'
import { StudySection } from './StudySection'
import { Tile } from './Tile'
import styles from './CaseStudy.module.css'

type CaseStudyProps = {
  project: Project
  /** Lies behind the title at the top. The wheel leaves this out, and puts its own video there. */
  video?: ReactNode
}

/** One case study. Everything on it comes from data/projects.ts. */
export function CaseStudy({ project, video }: CaseStudyProps) {
  usePageTitle(project.title)
  const title = useRef<HTMLHeadingElement>(null)
  const story = useRef<HTMLDivElement>(null)

  // After the last project comes the first one again
  const next = readyProjects[(readyProjects.indexOf(project) + 1) % readyProjects.length]
  const facts = project.facts ?? [{ label: 'Role', text: project.role }]

  return (
    // data-project picks the pastel. See the end of tokens.css.
    <article className={styles.study} data-project={project.slug}>
      <SectionBar sections={project.sections} title={title} story={story} />

      {/* tabIndex -1 lets the bar move the keyboard here, without adding a Tab stop */}
      <header id={INTRO_ID} className={styles.intro} tabIndex={-1}>
        {/* createWheel looks for data-cover, to know where the opened card should go */}
        <div className={styles.cover} data-cover aria-hidden="true">
          {video}
        </div>

        <div className={styles.opening}>
          <h1 ref={title} className={styles.title}>
            {project.title}
          </h1>
        </div>

        <p className={styles.description}>{project.description}</p>
        <Facts facts={facts} />
        {/* The phone version was cropped to go behind the title, so it isn't used here */}
        {project.hero && <Picture image={{ ...project.hero, phoneSrc: undefined }} />}

        {project.summary ? (
          <dl className={styles.summary}>
            {project.summary.map((part, index, parts) => (
              <Tile
                key={part.label}
                label={part.label}
                text={part.text}
                // The last one is the outcome
                tone={index === parts.length - 1 ? 'project' : 'dark'}
              />
            ))}
          </dl>
        ) : (
          project.overview && (
            <dl className={styles.overview}>
              <Tile label="About" text={project.overview} tone="project" size="large" />
            </dl>
          )
        )}
      </header>

      <div className={styles.body}>
        <SectionNav sections={project.sections} />
        <div ref={story} className={styles.story}>
          {project.sections.map((section) => (
            <StudySection key={section.title} section={section} />
          ))}
        </div>
      </div>

      <NextProject project={next} />
    </article>
  )
}
