import { Icon } from './Icon'
import reveal from '../styles/reveal.module.css'
import styles from './PauseButton.module.css'

type PauseButtonProps = {
  paused: boolean
  onPausedChange: (paused: boolean) => void
  /** Icon only, for the closed sidebar. The label stays for screen readers. */
  compact?: boolean
}

/** Stops everything that moves by itself: the videos and the glowing button */
export function PauseButton({ paused, onPausedChange, compact }: PauseButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${compact ? styles.compact : ''}`}
      onClick={() => onPausedChange(!paused)}
    >
      <Icon name={paused ? 'play' : 'pause'} />
      <span className={`${styles.label} ${compact ? reveal.hidden : reveal.shown}`}>
        {paused ? 'Play motion' : 'Pause motion'}
      </span>
    </button>
  )
}
