import type { StudySection } from '../../data/projects'
import { jumpToSection } from './jumpToSection'
import { sectionId, sectionLabel } from './sectionId'
import { useCurrentSection } from './useCurrentSection'
import styles from './SectionNav.module.css'

/** The sections of a case study. Beside the story, on wide screens. See SectionHeader for others. */
export function SectionNav({ sections }: { sections: StudySection[] }) {
  const current = useCurrentSection(sections.map(sectionId))

  return (
    <nav className={styles.nav} aria-label="Sections">
      <ul className={styles.list}>
        {sections.map((section) => {
          const id = sectionId(section)
          return (
            <li key={id}>
              <a
                className={styles.link}
                href={`#${id}`}
                aria-current={id === current ? 'location' : undefined}
                onClick={(event) => jumpToSection(event, id)}
              >
                {sectionLabel(section)}
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
