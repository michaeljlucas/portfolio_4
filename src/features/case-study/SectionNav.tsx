import { useEffect, useRef, type MouseEvent } from 'react'
import type { StudySection } from '../../data/projects'
import { sectionId, sectionLabel } from './sectionId'
import { useCurrentSection } from './useCurrentSection'
import styles from './SectionNav.module.css'

/** Goes to a section without adding to the history, so Back still closes the case study */
function jump(event: MouseEvent, id: string) {
  // Leave "open in a new tab" to the browser
  if (event.metaKey || event.ctrlKey || event.shiftKey) return
  event.preventDefault()
  const section = document.getElementById(id)
  section?.scrollIntoView()
  // The keyboard goes along, so Tab continues from there
  section?.focus({ preventScroll: true })
}

/** The sections of a case study. Beside the story on wide screens, a row of tags on others. */
export function SectionNav({ sections }: { sections: StudySection[] }) {
  const current = useCurrentSection(sections.map(sectionId))
  const list = useRef<HTMLUListElement>(null)

  // Keep the current tag in sight. At the side everything fits, so there this does nothing.
  useEffect(() => {
    const row = list.current
    const tag = row?.querySelector<HTMLElement>('[aria-current]')
    if (row && tag) row.scrollTo({ left: tag.offsetLeft - (row.clientWidth - tag.offsetWidth) / 2 })
  }, [current])

  return (
    <nav className={styles.nav} aria-label="Sections">
      <ul ref={list} className={styles.list}>
        {sections.map((section) => {
          const id = sectionId(section)
          return (
            <li key={id}>
              <a
                className={styles.link}
                href={`#${id}`}
                aria-current={id === current ? 'location' : undefined}
                onClick={(event) => jump(event, id)}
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
