import type { ReactNode } from 'react'
import { Link } from 'react-router'
import styles from './Button.module.css'

type ButtonLinkProps = {
  to: string
  children: ReactNode
}

/** Looks like Button, but goes to another page. A real link can be opened in a new tab. */
export function ButtonLink({ to, children }: ButtonLinkProps) {
  return (
    <Link className={styles.button} to={to}>
      {children}
    </Link>
  )
}
