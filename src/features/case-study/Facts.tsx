import type { Fact } from '../../data/projects'
import styles from './Facts.module.css'

/** Up to four short facts in a row. Also used for the steps of a project. */
export function Facts({ facts }: { facts: Fact[] }) {
  return (
    // dl is a list of names and values, so screen readers read each pair together
    <dl className={styles.facts}>
      {facts.map((fact) => (
        <div key={fact.label + fact.text}>
          <dt className={styles.label}>{fact.label}</dt>
          <dd className={styles.text}>{fact.text}</dd>
        </div>
      ))}
    </dl>
  )
}
