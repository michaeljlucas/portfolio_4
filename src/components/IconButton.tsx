import type { ComponentProps } from 'react'
import { Icon, type IconName } from './Icon'
import styles from './IconButton.module.css'

type IconButtonProps = Omit<ComponentProps<'button'>, 'className' | 'children' | 'disabled'> & {
  icon: IconName
  /** There is no visible text, so screen readers need this name */
  'aria-label': string
}

/**
 * A square button with only an icon. To switch it off, use aria-disabled: a truly
 * disabled button drops the keyboard focus, and the person would lose their place.
 */
export function IconButton({ icon, type = 'button', ...props }: IconButtonProps) {
  return (
    <button type={type} className={styles.button} {...props}>
      <Icon name={icon} />
    </button>
  )
}
