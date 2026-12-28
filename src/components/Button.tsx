import type { ComponentProps } from 'react'
import styles from './Button.module.css'

/** Takes everything a normal <button> takes: onClick, disabled, aria-label... */
type ButtonProps = Omit<ComponentProps<'button'>, 'className'>

export function Button({ type = 'button', ...props }: ButtonProps) {
  return <button type={type} className={styles.button} {...props} />
}
