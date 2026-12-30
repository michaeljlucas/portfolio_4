import styles from './Tile.module.css'

type TileProps = {
  label: string
  text: string
  /**
   * dark: the normal one.
   * project: the project's pastel, for the result that matters most.
   * white: a second highlight. In light mode it is black. Use at most one light tile in a group.
   */
  tone?: 'dark' | 'project' | 'white'
  /** small: for a word or two. large: for one tile that fills the row. */
  size?: 'small' | 'large'
}

/** A solid block for one idea. Goes inside a <dl>, which pairs each label with its text. */
export function Tile({ label, text, tone = 'dark', size }: TileProps) {
  return (
    <div className={`${styles.tile} ${styles[tone]} ${size ? styles[size] : ''}`}>
      <dt className={styles.label}>{label}</dt>
      <dd className={styles.text}>{text}</dd>
    </div>
  )
}
