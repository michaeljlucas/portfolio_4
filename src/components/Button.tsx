import type { ComponentProps } from 'react'
import styles from './Button.module.css'

/** Takes everything a normal <button> takes: onClick, disabled, aria-label... */
type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  /** A purple light that circles the edge. Use it on one button per screen, the main one. */
  glow?: 'moving' | 'still'
}

export function Button({ type = 'button', glow, ...props }: ButtonProps) {
  return <button type={type} className={glow ? styles.glow : styles.button} data-glow={glow} {...props} />
}
