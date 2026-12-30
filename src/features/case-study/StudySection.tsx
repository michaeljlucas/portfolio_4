import type { StudySection as Section } from '../../data/projects'
import { Carousel } from './Carousel'
import { Picture } from './Picture'
import { SectionHeader } from './SectionHeader'
import { sectionId } from './sectionId'
import { Tile } from './Tile'
import styles from './StudySection.module.css'

/** One part of the story: a heading, a few sentences, and whatever backs it up */
export function StudySection({ section, sections }: { section: Section; sections: Section[] }) {
  const id = sectionId(section)

  return (
    // tabIndex -1 lets the navigation move the keyboard here, without adding a Tab stop
    <section id={id} className={styles.section} aria-labelledby={`${id}-title`} tabIndex={-1}>
      <SectionHeader section={section} sections={sections} />
      <div className={styles.heading}>
        {/* Phones and tablets show it in the header above */}
        {section.tag && <p className={styles.tag}>{section.tag}</p>}
        <h2 id={`${id}-title`} className={styles.title}>
          {section.title}
        </h2>
        <p className={styles.body}>{section.body}</p>
      </div>

      {section.steps && (
        <dl className={styles.steps}>
          {section.steps.map((step) => (
            <Tile key={step.text} label={step.label} text={step.text} size="small" />
          ))}
        </dl>
      )}

      {section.insight && (
        <dl className={styles.insight}>
          <Tile label="What I saw" text={section.insight.saw} />
          <Tile label="What changed" text={section.insight.changed} tone="white" />
        </dl>
      )}

      {section.images.length > 0 && (
        <div className={`${styles.images} ${section.images.length > 1 ? styles.pair : ''}`}>
          {section.images.map((image) => (
            <Picture key={image.src} image={image} />
          ))}
        </div>
      )}

      {section.carousel && <Carousel images={section.carousel} label={section.title} />}
      {section.note && <p className={styles.note}>{section.note}</p>}
    </section>
  )
}
