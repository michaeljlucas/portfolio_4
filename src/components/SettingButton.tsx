import { Icon, type IconName } from './Icon'
import reveal from '../styles/reveal.module.css'
import styles from './SettingButton.module.css'

type SettingButtonProps = {
  icon: IconName
  /** What pressing it does. Changes with the setting. */
  label: string
  /** The longest that label gets. Holds the width, so nothing beside it jumps. */
  longestLabel?: string
  /** Icon only. The label stays for screen readers. */
  compact?: boolean
  onPress: () => void
}

/** A setting in the sidebar: pausing motion, or light and dark */
export function SettingButton({ icon, label, longestLabel, compact, onPress }: SettingButtonProps) {
  return (
    <button
      type="button"
      className={`${styles.button} ${compact ? styles.compact : ''}`}
      onClick={onPress}
    >
      <Icon name={icon} />
      <span
        className={`${styles.label} ${compact ? reveal.hidden : reveal.shown}`}
        data-longest={longestLabel}
      >
        {label}
      </span>
    </button>
  )
}
