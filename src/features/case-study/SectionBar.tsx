import { useEffect, useId, useRef, useState, type CSSProperties, type RefObject } from 'react'
import { Icon } from '../../components/Icon'
import type { StudySection } from '../../data/projects'
import { jumpToSection } from './jumpToSection'
import { INTRO_ID, sectionId, sectionLabel } from './sectionId'
import { useCurrentSection } from './useCurrentSection'
import { useScrolledPast } from './useScrolledPast'
import styles from './SectionBar.module.css'

type SectionBarProps = {
  sections: StudySection[]
  /** The bar appears once this has scrolled away */
  title: RefObject<HTMLElement | null>
  /** The bar leaves again after this */
  story: RefObject<HTMLElement | null>
}

/**
 * Phones and tablets: a bar under the main navigation that says which section you are in.
 * Pressing it makes the bar grow and show the other sections, like the menu above it.
 * Wide screens have SectionNav instead.
 */
export function SectionBar({ sections, title, story }: SectionBarProps) {
  const bar = useRef<HTMLElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()

  const pastTitle = useScrolledPast(title, bar)
  const pastStory = useScrolledPast(story, bar)
  const shown = pastTitle && !pastStory

  const [wantsOpen, setOpen] = useState(false)
  const open = wantsOpen && shown
  // Scrolled away with the list open: start closed next time
  if (wantsOpen && !shown) setOpen(false)

  // The top of the page counts as a section too
  const places = [
    { id: INTRO_ID, label: 'Intro' },
    ...sections.map((section) => ({ id: sectionId(section), label: sectionLabel(section) })),
  ]
  const current = useCurrentSection(places.map((place) => place.id))

  // While the list is open: Escape, touching anything else or tabbing past the end closes it
  useEffect(() => {
    const element = bar.current
    if (!open || !element) return

    function closeIfOutside(target: EventTarget | null) {
      if (target instanceof Node && !element?.contains(target)) setOpen(false)
    }
    const listeners = new AbortController()
    const { signal } = listeners
    document.addEventListener('pointerdown', (event) => closeIfOutside(event.target), { signal })
    element.addEventListener('focusout', (event) => closeIfOutside(event.relatedTarget), { signal })
    // On the whole page, because clicking a button doesn't move the focus to it in Safari
    document.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape') return
        // Escape also closes the case study. Capture gets it first, and stops it there.
        event.stopPropagation()
        setOpen(false)
        button.current?.focus()
      },
      { signal, capture: true },
    )
    return () => listeners.abort()
  }, [open])

  return (
    <>
      <div className={`${styles.glass} ${shown ? styles.shown : ''}`} />
      <div className={`${styles.dim} ${open ? styles.dimmed : ''}`} />
      <nav
        ref={bar}
        className={`${styles.bar} ${shown ? styles.shown : ''} ${open ? styles.open : ''}`}
        aria-label="Sections"
      >
        <button
          ref={button}
          type="button"
          className={styles.button}
          aria-expanded={open}
          aria-controls={listId}
          onClick={() => setOpen(!open)}
        >
          <span className={styles.label}>{places.find(({ id }) => id === current)?.label}</span>
          <span className="visually-hidden">, show other sections</span>
          <span className={styles.arrow}>
            <Icon name="chevron-down" />
          </span>
        </button>

        <div id={listId} className={styles.drop}>
          <div className={styles.clip}>
            <ul className={styles.list}>
              {places
                .filter(({ id }) => id !== current)
                .map(({ id, label }, index) => (
                  // Its place in the line, so the CSS can start each one after the one above it
                  <li key={id} className={styles.item} style={{ '--place': index } as CSSProperties}>
                    <a
                      className={styles.link}
                      href={`#${id}`}
                      onClick={(event) => {
                        setOpen(false)
                        jumpToSection(event, id)
                      }}
                    >
                      {label}
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </nav>
    </>
  )
}
