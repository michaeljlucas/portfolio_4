import { Button } from '../components/Button'
import { NavLink } from '../components/NavLink'
import styles from './ComponentStates.module.css'

/** Temporary: every component in one place, to compare with Figma. Delete in step 4. */
export function ComponentStates() {
  return (
    <main className={styles.page}>
      <section className={styles.plain}>
        <Button>View case study</Button>
        <NavLink type="internal" icon="ai-lab" label="AI Lab" href="#ai-lab" />
        <NavLink type="internal" icon="ai-lab" label="Current page" href="#current" current />
        <NavLink type="external" icon="people" label="LinkedIn" href="https://example.com" />
        <NavLink type="external" icon="document" label="Resume" href="https://example.com" />
        <div className={styles.row}>
          <NavLink compact type="internal" icon="ai-lab" label="AI Lab" href="#ai-lab" />
          <NavLink compact type="internal" icon="chat" label="Current page" href="#current" current />
          <NavLink compact type="external" icon="people" label="LinkedIn" href="https://example.com" />
        </div>
      </section>

      {/* Over a picture, so the blur has something to blur */}
      <section className={styles.picture}>
        <Button>View case study</Button>
        <div className={styles.panel}>
          <NavLink type="internal" icon="ai-lab" label="AI Lab" href="#ai-lab" />
          <NavLink type="external" icon="people" label="LinkedIn" href="https://example.com" />
        </div>
      </section>
    </main>
  )
}
