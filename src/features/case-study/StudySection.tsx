import type { StudySection as Section } from '../../data/projects'
import { Carousel } from './Carousel'
import { Facts } from './Facts'
import { Picture } from './Picture'
import { SectionHeader } from './SectionHeader'
import { sectionId } from './sectionId'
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

      {section.steps && <Facts facts={section.steps} />}

      {section.insight && (
        <dl className={styles.insight}>
          <div>
            <dt className={styles.saw}>What I saw</dt>
            <dd className={styles.text}>{section.insight.saw}</dd>
          </div>
          <div>
            <dt className={styles.changed}>What changed</dt>
            <dd className={styles.text}>{section.insight.changed}</dd>
          </div>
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
