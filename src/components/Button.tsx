import type { ComponentProps } from 'react'
import styles from './Button.module.css'

/** Takes everything a normal <button> takes: onClick, disabled, aria-label... */
type ButtonProps = Omit<ComponentProps<'button'>, 'className'> & {
  /** The violet blue one. Use it on one button per screen. */
  main?: boolean
}

export function Button({ type = 'button', main, ...props }: ButtonProps) {
  return <button type={type} className={main ? styles.main : styles.button} {...props} />
}
