import { NavLink as RouterLink } from 'react-router'
import { Icon, type IconName } from './Icon'
import styles from './NavLink.module.css'
import reveal from '../styles/reveal.module.css'

type NavLinkProps = {
  /** Internal links go to a page on this site, external links leave it */
  type: 'internal' | 'external'
  icon: IconName
  label: string
  href: string
  /** Icon only, for the closed sidebar. The label stays for screen readers. */
  compact?: boolean
}

export function NavLink({ type, icon, label, href, compact }: NavLinkProps) {
  const className = `${styles.link} ${styles[type]} ${compact ? styles.compact : ''}`
  const fade = compact ? reveal.hidden : reveal.shown

  if (type === 'internal') {
    // The router changes page without a reload, and marks the current page for us
    return (
      <RouterLink className={className} to={href}>
        <Icon name={icon} />
        <span className={`${styles.label} ${fade}`}>{label}</span>
      </RouterLink>
    )
  }

  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      <Icon name={icon} />
      <span className={`${styles.label} ${fade}`}>{label}</span>
      <span className="visually-hidden">(opens in a new tab)</span>
      <span className={fade}>
        <Icon name="arrow-out" />
      </span>
    </a>
  )
}
