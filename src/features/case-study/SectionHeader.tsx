import { useEffect, useId, useRef, useState } from 'react'
import { Icon } from '../../components/Icon'
import type { StudySection } from '../../data/projects'
import { jumpToSection } from './jumpToSection'
import { sectionId, sectionLabel } from './sectionId'
import { useStuck } from './useStuck'
import styles from './SectionHeader.module.css'

type SectionHeaderProps = {
  section: StudySection
  sections: StudySection[]
}

/**
 * Phones and tablets: the section's name, which stays at the top while you read the section.
 * Only while it is up there, it is a button that opens a list of the other sections.
 * Wide screens have SectionNav instead.
 */
export function SectionHeader({ section, sections }: SectionHeaderProps) {
  const header = useRef<HTMLDivElement>(null)
  const place = useStuck(header)
  const stuck = place === 'stuck'
  const [wantsOpen, setOpen] = useState(false)
  const open = wantsOpen && stuck
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()

  // Scrolled away with the list open: start closed next time
  if (wantsOpen && !stuck) setOpen(false)

  // While the list is open: Escape, touching anything else or tabbing past the end closes it
  useEffect(() => {
    const element = header.current
    if (!open || !element) return

    function closeIfOutside(target: EventTarget | null) {
      if (target instanceof Node && !element?.contains(target)) setOpen(false)
    }
    const listeners = new AbortController()
    const { signal } = listeners
    document.addEventListener('pointerdown', (event) => closeIfOutside(event.target), { signal })
    element.addEventListener('focusout', (event) => closeIfOutside(event.relatedTarget), { signal })
    element.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape') return
        // Escape also closes the case study, so don't let this one get that far
        event.stopPropagation()
        setOpen(false)
        button.current?.focus()
      },
      { signal },
    )
    return () => listeners.abort()
  }, [open])

  return (
    <div ref={header} className={`${styles.header} ${styles[place] ?? ''} ${open ? styles.open : ''}`}>
      {stuck ? (
        <button
          ref={button}
          type="button"
          className={styles.button}
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
          onClick={() => setOpen(!open)}
        >
          <span className={styles.label}>{sectionLabel(section)}</span>
          <span className="visually-hidden">, show other sections</span>
          <span className={styles.arrow}>
            <Icon name="chevron-down" />
          </span>
        </button>
      ) : (
        <p className={styles.name}>{sectionLabel(section)}</p>
      )}

      {open && (
        <nav id={listId} className={styles.panel} aria-label="Other sections">
          <ul className={styles.list}>
            {sections
              .filter((other) => other !== section)
              .map((other) => {
                const id = sectionId(other)
                return (
                  <li key={id}>
                    <a
                      className={styles.link}
                      href={`#${id}`}
                      onClick={(event) => {
                        setOpen(false)
                        jumpToSection(event, id)
                      }}
                    >
                      {sectionLabel(other)}
                    </a>
                  </li>
                )
              })}
          </ul>
        </nav>
      )}
    </div>
  )
}
